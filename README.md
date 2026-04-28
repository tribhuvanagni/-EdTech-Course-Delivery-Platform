# LearnFlow — EdTech Course Delivery Platform

LearnFlow is a high-performance, production-grade EdTech platform designed for scalability and low latency. It allows students to discover courses, enroll, track their progress in real-time, and provides instructors with tools to manage curriculum.

## 🚀 Architecture & Tech Stack

### Frontend
- **Next.js 14+**: Utilizing App Router, Server Components, and Streaming SSR.
- **Tailwind CSS**: Modern styling with a clean, responsive design.
- **TypeScript**: Full type safety across the client application.
- **Client State**: Native React hooks with local storage for auth persistence.

### Backend
- **Hono.js**: An ultra-fast web framework running on Node.js (compatible with Bun/Cloudflare Workers).
- **Drizzle ORM**: Type-safe ORM for database interactions.
- **REST API**: Modular route architecture with built-in validation (Zod).
- **Authentication**: JWT-based stateless authentication with Role-Based Access Control (RBAC).

### Database & Caching
- **SQLite (LibSQL)**: Lightweight and fast local database for easy setup.
- **In-Memory Caching**: Optimized cache utility for course data and frequently accessed APIs.

---

## 📂 Project Structure

```bash
learnflow/
├── frontend/                # Next.js Application
│   ├── app/                 # Routes, Layouts, and Pages
│   ├── components/          # Reusable UI components (Navbar, etc.)
│   ├── lib/                 # API wrappers and utilities
│   └── public/              # Static assets
├── backend/                 # Hono.js API Server
│   ├── src/
│   │   ├── routes/          # API Route handlers (Auth, Courses, etc.)
│   │   ├── db/              # Drizzle Schema and Migrations
│   │   ├── middleware/      # Auth & Role validation
│   │   └── lib/             # Cache and Utility functions
├── database/                # Schema definitions and SQL scripts
├── docker/                  # Production Dockerfiles (Frontend/Backend)
└── docker-compose.yml       # Full-stack orchestration (PostgreSQL/Redis ready)
```

---

## 🛠️ Installation & Setup

Follow these steps to get the project running locally on your machine.

### Prerequisites
- **Node.js** (v18+)
- **npm** (v9+)

### 1. Clone and Prepare
Navigate to the root directory `edtech_course_delivery_system`.

### 2. Set Up Backend
```bash
cd backend
npm install --legacy-peer-deps
```

**Initialize Database:**
```bash
# Generate the SQLite schema
npx drizzle-kit generate:sqlite

# Push the schema to the local database file
npx drizzle-kit push:sqlite

# Populate the database with test courses and users
npm run seed
```

**Start Backend Server:**
```bash
npm run dev
```
*The API will be available at `http://localhost:8000/api/v1`*

### 3. Set Up Frontend
Open a **new terminal** window and navigate to the frontend directory.
```bash
cd frontend
npm install
npm run dev
```
*The Web UI will be available at `http://localhost:3000`*

---

## 🧪 Test Credentials

I have included a seed script that populates the database with the following accounts for testing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@example.com` | `password123` |
| **Instructor** | `instructor@example.com` | `password123` |

---

## 🏁 End-to-End Testing Flow

1. **Login**: Go to `localhost:3000/login` and use the student credentials.
2. **Browse**: Click on **Courses** to see the catalog populated from the SQLite database.
3. **Enroll**: Open a course and click **Enroll Now**. The payment is currently mocked to succeed automatically.
4. **Learn**: Go to your **Dashboard**, find your enrolled course, and open a lesson.
5. **Track**: Watch the video player. Your progress is synced to the server automatically every 10 seconds.

## 📦 Production Deployment (Docker)
While optimized for local development using SQLite, the project includes `docker-compose.yml` and optimized `Dockerfile`s in the `docker/` folder for deploying to a production environment with PostgreSQL and Redis.
