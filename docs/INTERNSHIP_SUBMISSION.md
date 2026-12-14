# SprintDesk – Internship Submission

## 1. Project Name
**SprintDesk** – Project & Task Management SaaS for Small Development Teams

## 2. Problem Statement
Small development teams often struggle with either overly complex enterprise tools or scattered spreadsheets and chat threads. They need a lightweight, structured workspace to organize projects, assign tasks with clear priorities and due dates, track progress, and discuss work in context.

## 3. Solution Overview
SprintDesk is a full-stack MERN application that provides JWT-authenticated workspaces where teams can create projects, manage project members, track tasks in both a List view and a Kanban Board view, comment on tasks, and monitor real-time progress on a dashboard.

## 4. Main Features
- **Authentication:** User registration, login, session persistence (`/api/auth/me`), and protected routes.
- **Projects:** Create, search, paginate, view details, edit (owner-only), manage members by User ID, and delete with cascading cleanup of tasks and comments.
- **Tasks:** Create, edit, delete, filter (by search, project, status, priority, assignee), switch between List view and 3-column Board view (`To Do`, `In Progress`, `Done`), and update statuses inline.
- **Comments:** View chronological task comments, add comments, and delete comments (author or project owner).
- **Dashboard:** Live-computed counts (total projects, total tasks, completed, in progress, overdue), recent projects with completion progress bars, assigned tasks, recently updated tasks, and upcoming deadlines.

## 5. Technology Stack
- **Frontend:** React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router DOM 7, Axios, Lucide React.
- **Backend:** Node.js (ES modules), Express 5, Mongoose 9, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`.
- **Database:** MongoDB Atlas.
- **Deployment Targets:** Vercel (frontend) + Render (backend) + MongoDB Atlas (database).

## 6. Architecture Explanation
- **Frontend (`client/`):** A React SPA using `AuthContext` for JWT session state, `ProtectedRoute` for route guarding, and dedicated service modules (`authService`, `projectService`, `taskService`, `commentService`) built on a shared Axios instance (`api.js`) that attaches `Authorization: Bearer <token>` and handles `401` responses.
- **Backend (`server/`):** Separates Express configuration (`app.js`) from server startup and graceful shutdown (`server.js`). Routes delegate to controllers, which validate inputs, enforce owner/member authorization, interact with Mongoose models, and forward errors to centralized `errorHandler.js`.

## 7. Database Models
- **User:** `name`, `email` (unique, lowercase), `password` (bcrypt-hashed, `select: false`), `role` (`member` | `admin`, default `member`), timestamps.
- **Project:** `name`, `description`, `owner` (`User` ref), `members` (`User` refs), timestamps.
- **Task:** `title`, `description`, `project` (`Project` ref), `assignee` (`User` ref), `createdBy` (`User` ref), `status` (`todo` | `in_progress` | `in_review` | `done`), `priority` (`low` | `medium` | `high` | `urgent`), `dueDate`, timestamps.
- **Comment:** `task` (`Task` ref), `author` (`User` ref), `content`, timestamps.

## 8. Important API Endpoints
- `GET /api/health` – Server and real MongoDB connection status.
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id`
- `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id`
- `GET /api/tasks/:taskId/comments`, `POST /api/tasks/:taskId/comments`, `DELETE /api/comments/:id`

## 9. Security and Validation
- Passwords hashed with `bcryptjs` (salt rounds: 12); password hashes excluded via `select: false` and `toJSON`.
- Public registration enforces `role: 'member'` (prevents self-assigned admin).
- Protected endpoints verify JWT via `protect` middleware; project/task/comment controllers enforce owner/member permissions on the server.
- MongoDB ObjectIds are validated with `mongoose.isValidObjectId` before querying.
- Production 5xx errors mask internal details (`Internal Server Error`).

## 10. Testing Performed
- **Backend (`npm test`):** 15 automated tests across `health.test.js`, `auth.test.js`, `projects.test.js`, and `tasksAndComments.test.js` using Node's built-in test runner (with in-memory `Map` stubs for Mongoose queries in the sandbox).
- **Frontend:** `npm run lint` (`oxlint`, 0 errors) and `npm run build` (`vite build` production bundle).

## 11. Deployment Links
- **Frontend (Vercel):** _Pending manual deployment (see README.md Deployment section)._
- **Backend (Render):** _Pending manual deployment (see README.md Deployment section)._

## 12. GitHub Repository Link
- https://github.com/KARTIK001-CODER/frigga

## 13. AI Tools Used
- **CodeZero:** Phase 1 foundation scaffolding.
- **Antigravity:** Phases 2–6 implementation, integration audit, security hardening, automated tests, and documentation.

## 14. What I Independently Verified
- Reviewed all backend controllers, models, middleware, and frontend services/pages.
- Ran `cd server && npm test` (15/15 passing), `cd client && npm run lint` (0 errors), and `cd client && npm run build` (clean production build).
- Confirmed `.env` files are gitignored and no secrets are committed.

## 15. Known Limitations
- Adding members to a project requires knowing their User ID (no public `/api/users` directory endpoint).
- Automated backend tests use in-memory stubs when no live MongoDB instance is configured; live MongoDB Atlas end-to-end verification must be run after setting `server/.env`.

---

## 3–5 Minute Demo Script

1. **Introduction (30s):**
   "SprintDesk is a MERN project and task management tool built for small dev teams. It uses React, Tailwind CSS, and Axios on the frontend, and Express, Mongoose, and JWT on the backend."
2. **Registration & Login (45s):**
   Open `/register`, create a new account (or log in at `/login`), and point out that the backend hashes the password with `bcryptjs`, issues a JWT, and `AuthContext` persists the session via `/api/auth/me`.
3. **Dashboard (30s):**
   Show the overview cards (projects, tasks, completed, in progress, overdue) and explain that all metrics are computed from real API data, not hardcoded.
4. **Creating a Project (45s):**
   Go to `/projects`, create a project, open `/projects/:id` to show project details, progress bar, members, and owner-only Edit/Delete controls.
5. **Creating, Assigning & Updating a Task (60s):**
   Go to `/tasks`, create a task assigned to a project member, switch between **List** and **Board** views, and change the task status from `To Do` to `In Progress` / `Done`.
6. **Comments (30s):**
   Click a task title to open the Task Details modal, add a comment, and show that comments load chronologically and can be deleted by the author or project owner.
7. **Architecture & AI Workflow (45s):**
   Briefly explain the `routes -> controllers -> models` separation on the backend, `services -> context -> pages` on the frontend, and how CodeZero was used for Phase 1 foundation while Antigravity was used for Phases 2–6 with independent test/build verification.
