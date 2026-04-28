import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "../db";
import { lessons, courses, enrollments } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, roleMiddleware } from "../middleware/auth";

const lessonRoutes = new Hono();

// Get lessons for a course (Only if enrolled or if lesson is free)
lessonRoutes.get("/course/:courseId", authMiddleware, async (c) => {
  const courseId = parseInt(c.req.param("courseId"));
  const user = c.get("user");

  // Check enrollment
  const enrollment = await db.select().from(enrollments)
    .where(and(eq(enrollments.courseId, courseId), eq(enrollments.userId, user.id)))
    .limit(1);

  const isEnrolled = enrollment.length > 0 && enrollment[0].status === "active";
  const isInstructorAdmin = user.role === "instructor" || user.role === "admin";

  const allLessons = await db.select().from(lessons)
    .where(eq(lessons.courseId, courseId))
    .orderBy(lessons.position);

  // Filter video URL if not enrolled and not free
  const accessibleLessons = allLessons.map((l) => ({
    ...l,
    videoUrl: (isEnrolled || isInstructorAdmin || l.isFree) ? l.videoUrl : null
  }));

  return c.json({ data: accessibleLessons });
});

// Add lesson (Instructor/Admin)
const createLessonSchema = z.object({
  courseId: z.number(),
  title: z.string().min(3),
  videoUrl: z.string().url(),
  durationSeconds: z.number().default(0),
  position: z.number(),
  isFree: z.boolean().default(false),
});

lessonRoutes.post(
  "/",
  authMiddleware,
  roleMiddleware(["instructor", "admin"]),
  zValidator("json", createLessonSchema),
  async (c) => {
    const user = c.get("user");
    const data = c.req.valid("json");

    // Check course ownership
    const courseResult = await db.select().from(courses).where(eq(courses.id, data.courseId)).limit(1);
    if (courseResult.length === 0) return c.json({ error: "Course not found" }, 404);
    if (courseResult[0].instructorId !== user.id && user.role !== "admin") {
      return c.json({ error: "Forbidden" }, 403);
    }

    const [newLesson] = await db.insert(lessons).values(data).returning();

    return c.json({ message: "Lesson created", data: newLesson }, 201);
  }
);

export default lessonRoutes;
