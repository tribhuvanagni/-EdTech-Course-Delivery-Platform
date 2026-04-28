import { db } from "./index";
import { users, courses, lessons } from "./schema";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding database...");

  // Clear existing data (optional, but good for idempotent seeds)
  await db.delete(lessons);
  await db.delete(courses);
  await db.delete(users);

  // 1. Create Users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("password123", salt);

  console.log("Creating users...");
  const [instructor1] = await db.insert(users).values({
    name: "John Doe (Instructor)",
    email: "instructor@example.com",
    passwordHash,
    role: "instructor",
  }).returning();

  const [student1] = await db.insert(users).values({
    name: "Jane Smith (Student)",
    email: "student@example.com",
    passwordHash,
    role: "student",
  }).returning();

  // 2. Create Courses
  console.log("Creating courses...");
  const [course1] = await db.insert(courses).values({
    instructorId: instructor1.id,
    title: "Mastering Next.js 14 & App Router",
    description: "Learn how to build scalable React applications from scratch using the newest Next.js App Router, Server Components, and Server Actions.\n\nThis course is designed for intermediate React developers.",
    price: 49.99,
    category: "Web Development",
    thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    isPublished: true,
  }).returning();

  const [course2] = await db.insert(courses).values({
    instructorId: instructor1.id,
    title: "Fullstack Architecture with Bun & PostgreSQL",
    description: "Build incredibly fast backends using the Bun runtime, Hono.js, and PostgreSQL. Deploy to production with confidence.",
    price: 29.99,
    category: "Backend Development",
    thumbnailUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    isPublished: true,
  }).returning();

  // 3. Create Lessons
  console.log("Creating lessons...");
  await db.insert(lessons).values([
    {
      courseId: course1.id,
      title: "1. Introduction to App Router",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      durationSeconds: 120,
      position: 1,
      isFree: true,
    },
    {
      courseId: course1.id,
      title: "2. Server Components deep dive",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      durationSeconds: 350,
      position: 2,
      isFree: false,
    },
    {
      courseId: course2.id,
      title: "1. Why Bun is so fast",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      durationSeconds: 150,
      position: 1,
      isFree: true,
    }
  ]);

  console.log("✅ Seeding complete!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seeding failed", err);
  process.exit(1);
});
