import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { swaggerUI } from "@hono/swagger-ui";
import authRoutes from "./routes/auth";
import courseRoutes from "./routes/courses";
import lessonRoutes from "./routes/lessons";
import progressRoutes from "./routes/progress";
import paymentRoutes from "./routes/payments";

const app = new Hono().basePath("/api/v1");

// Middleware
app.use("*", logger());
app.use("*", cors({
  origin: ["http://localhost:3000", "http://localhost:3001", "*"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
}));

// Healthcheck
app.get("/health", (c) => c.json({ status: "ok", time: new Date().toISOString() }));

// Swagger UI
app.get("/ui", swaggerUI({ url: "/api/v1/doc" }));
app.get("/doc", (c) => c.json({
  openapi: "3.0.0",
  info: { title: "LearnFlow API", version: "1.0.0" },
  paths: {}
}));

// Mount routes
app.route("/auth", authRoutes);
app.route("/courses", courseRoutes);
app.route("/lessons", lessonRoutes);
app.route("/progress", progressRoutes);
app.route("/payments", paymentRoutes);

const port = process.env.PORT ? parseInt(process.env.PORT) : 8000;
console.log(`Server is running on port ${port}`);

serve({
  fetch: app.fetch,
  port
});
