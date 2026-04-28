import { Hono } from "hono";
import Stripe from "stripe";
import { db } from "../db";
import { payments, enrollments } from "../db/schema";
import { authMiddleware } from "../middleware/auth";
import { eq } from "drizzle-orm";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-04-10",
});

const paymentRoutes = new Hono();

// Create checkout session
paymentRoutes.post("/checkout", authMiddleware, async (c) => {
  const user = c.get("user");
  const { courseId, amount } = await c.req.json();

  if (!process.env.STRIPE_SECRET_KEY) {
    // Mock checkout for dev
    return c.json({ url: `http://localhost:3000/courses/${courseId}?mock_payment=success` });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: `Course Enrollment: ${courseId}` },
          unit_amount: amount * 100, // cents
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `http://localhost:3000/courses/${courseId}?success=true`,
    cancel_url: `http://localhost:3000/courses/${courseId}?canceled=true`,
    client_reference_id: `${user.id}_${courseId}`,
  });

  return c.json({ url: session.url });
});

// Webhook
paymentRoutes.post("/webhook", async (c) => {
  const sig = c.req.header("stripe-signature");
  const body = await c.req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig || "", process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch (err: any) {
    return c.text(`Webhook Error: ${err.message}`, 400);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const [userIdStr, courseIdStr] = session.client_reference_id.split("_");
    const userId = parseInt(userIdStr);
    const courseId = parseInt(courseIdStr);

    // Create payment record
    await db.insert(payments).values({
      userId,
      courseId,
      amount: session.amount_total / 100,
      status: "completed",
      providerPaymentId: session.id,
    });

    // Create enrollment
    await db.insert(enrollments).values({
      userId,
      courseId,
      status: "active",
    });
  }

  return c.json({ received: true });
});

export default paymentRoutes;
