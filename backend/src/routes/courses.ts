import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "../db";
import { courses, users } from "../db/schema";
import { eq, ilike, and } from "drizzle-orm";
import { authMiddleware, roleMiddleware } from "../middleware/auth";
import { cacheGet, cacheSet, cacheDelete } from "../lib/redis";

const courseRoutes = new Hono();

// Get all courses (public, with caching)
courseRoutes.get("/", async (c) => {
  const search = c.req.query("search");
  
  const cacheKey = `courses:all:${search || "none"}`;
  const cachedCourses = await cacheGet(cacheKey);
  if (cachedCourses) {
    return c.json({ data: cachedCourses, source: "cache" });
  }

  let query = db.select({
    id: courses.id,
    title: courses.title,
    description: courses.description,
    price: courses.price,
    category: courses.category,
    thumbnailUrl: courses.thumbnailUrl,
    instructor: {
      id: users.id,
      name: users.name,
    }
  }).from(courses).leftJoin(users, eq(courses.instructorId, users.id)).where(eq(courses.isPublished, true));

  if (search) {
    // Basic search on title or category (Postgres ILIKE)
    // Needs raw SQL or drizzle helper for OR, keeping it simple
    query = db.select({
      id: courses.id,
      title: courses.title,
      description: courses.description,
      price: courses.price,
      category: courses.category,
      thumbnailUrl: courses.thumbnailUrl,
      instructor: {
        id: users.id,
        name: users.name,
      }
    }).from(courses)
      .leftJoin(users, eq(courses.instructorId, users.id))
      .where(
        and(
          eq(courses.isPublished, true),
          ilike(courses.title, `%${search}%`)
        )
      );
  }

  const result = await query;
  await cacheSet(cacheKey, result, 600); // cache for 10 minutes

  return c.json({ data: result, source: "db" });
});

// Get single course details
courseRoutes.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  const cacheKey = `courses:${id}`;
  
  const cachedCourse = await cacheGet(cacheKey);
  if (cachedCourse) {
    return c.json({ data: cachedCourse, source: "cache" });
  }

  const courseResult = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  if (courseResult.length === 0) {
    return c.json({ error: "Course not found" }, 404);
  }

  const courseData = courseResult[0];
  await cacheSet(cacheKey, courseData, 600);

  return c.json({ data: courseData, source: "db" });
});

// Create course (Instructor/Admin)
const createCourseSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  price: z.string().or(z.number()).transform(v => String(v)),
  category: z.string(),
  thumbnailUrl: z.string().url().optional(),
});

courseRoutes.post(
  "/", 
  authMiddleware, 
  roleMiddleware(["instructor", "admin"]), 
  zValidator("json", createCourseSchema),
  async (c) => {
    const user = c.get("user");
    const data = c.req.valid("json");

    const [newCourse] = await db.insert(courses).values({
      instructorId: user.id,
      title: data.title,
      description: data.description,
      price: data.price,
      category: data.category,
      thumbnailUrl: data.thumbnailUrl,
    }).returning();

    // Invalidate cache
    await cacheDelete("courses:all:none");

    return c.json({ message: "Course created", data: newCourse }, 201);
  }
);

// Publish/Unpublish
courseRoutes.put(
  "/:id/publish", 
  authMiddleware, 
  roleMiddleware(["instructor", "admin"]), 
  async (c) => {
    const id = parseInt(c.req.param("id"));
    const user = c.get("user");
    
    // Check ownership
    const courseResult = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
    if (courseResult.length === 0) return c.json({ error: "Course not found" }, 404);
    if (courseResult[0].instructorId !== user.id && user.role !== "admin") {
      return c.json({ error: "Forbidden" }, 403);
    }

    const { isPublished } = await c.req.json();

    const [updated] = await db.update(courses)
      .set({ isPublished: Boolean(isPublished) })
      .where(eq(courses.id, id))
      .returning();

    await cacheDelete("courses:all:none");
    await cacheDelete(`courses:${id}`);

    return c.json({ message: "Course updated", data: updated });
  }
);

export default courseRoutes;
