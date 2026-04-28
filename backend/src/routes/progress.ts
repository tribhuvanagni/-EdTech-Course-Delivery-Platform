import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "../db";
import { progress } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

const progressRoutes = new Hono();

// Get progress for a specific lesson
progressRoutes.get("/:lessonId", authMiddleware, async (c) => {
  const lessonId = parseInt(c.req.param("lessonId"));
  const user = c.get("user");

  const progressResult = await db.select().from(progress)
    .where(and(eq(progress.lessonId, lessonId), eq(progress.userId, user.id)))
    .limit(1);

  if (progressResult.length === 0) {
    return c.json({ data: { watchedSeconds: 0, isCompleted: false } });
  }

  return c.json({ data: progressResult[0] });
});

// Update progress (e.g. called every 10 seconds while watching)
const updateProgressSchema = z.object({
  watchedSeconds: z.number(),
  isCompleted: z.boolean().optional(),
});

progressRoutes.put(
  "/:lessonId",
  authMiddleware,
  zValidator("json", updateProgressSchema),
  async (c) => {
    const lessonId = parseInt(c.req.param("lessonId"));
    const user = c.get("user");
    const { watchedSeconds, isCompleted } = c.req.valid("json");

    // Check if progress exists
    const existing = await db.select().from(progress)
      .where(and(eq(progress.lessonId, lessonId), eq(progress.userId, user.id)))
      .limit(1);

    let updated;
    if (existing.length === 0) {
      const [inserted] = await db.insert(progress).values({
        userId: user.id,
        lessonId,
        watchedSeconds,
        isCompleted: isCompleted || false,
      }).returning();
      updated = inserted;
    } else {
      const [mod] = await db.update(progress)
        .set({
          watchedSeconds: Math.max(existing[0].watchedSeconds, watchedSeconds), // Only go up
          isCompleted: existing[0].isCompleted || isCompleted || false,
          updatedAt: new Date(),
        })
        .where(eq(progress.id, existing[0].id))
        .returning();
      updated = mod;
    }

    return c.json({ message: "Progress updated", data: updated });
  }
);

export default progressRoutes;
