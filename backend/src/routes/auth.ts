import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { sign } from "jsonwebtoken";
import { db } from "../db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";

const authRoutes = new Hono();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-for-dev";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["student", "instructor"]).default("student"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

authRoutes.post("/register", zValidator("json", registerSchema), async (c) => {
  const { name, email, password, role } = c.req.valid("json");

  // Check if user exists
  const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existingUser.length > 0) {
    return c.json({ error: "User already exists" }, 400);
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Insert user
  const [newUser] = await db.insert(users).values({
    name,
    email,
    passwordHash,
    role,
  }).returning();

  // Generate JWT
  const token = sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: "7d" });

  return c.json({
    message: "Registration successful",
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  }, 201);
});

authRoutes.post("/login", zValidator("json", loginSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  // Find user
  const userResults = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (userResults.length === 0) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const user = userResults[0];

  // Verify password
  if (!user.passwordHash) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  // Generate JWT
  const token = sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

  return c.json({
    message: "Login successful",
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

export default authRoutes;
