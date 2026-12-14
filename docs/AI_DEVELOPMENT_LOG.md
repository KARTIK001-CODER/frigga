# AI Development Log

This document transparently records how AI coding tools were used across SprintDesk's six development phases, what was independently verified, and what requires manual verification against live cloud services.

## 1. CodeZero (Phase 1 – Foundation)

- **Role:** Used during initial Phase 1 scaffolding (work item `6b1f8698d7eb80308e12c0a0`).
- **Tasks Performed:** Generated the initial Vite + React + Tailwind CSS v4 frontend layout/placeholder pages, Express `app.js`/`server.js` split, `GET /api/health` endpoint checking `mongoose.connection.readyState`, and initial `node --test` health tests.
- **Independent Verification:** Verified `npm run build` on the client and `npm test` (3/3) on the server without `MONGODB_URI` configured (confirming `503` / `disconnected` instead of a hardcoded status).
- **See Also:** [CODE0_USAGE.md](CODE0_USAGE.md) for the Phase 1 CodeZero record.

## 2. Antigravity (Phases 2–6)

### Phase 1 Refinement & Cleanup
- Extracted `server/src/config/env.js` and `db.js`, added `Header` + mobile drawer `Sidebar`, `NotFound` route, and `services/api.js`.
- Verified `npm test` (5/5), `oxlint` (0 errors), and `vite build`.

### Phase 2 – Authentication & User Model
- **Generated/Modified:** `User.js` (with `bcryptjs` hashing, `select: false`, `toJSON` password stripping, `member`/`admin` enum), `jwt.js`, `authMiddleware.js`, `authController.js`, `authRoutes.js`, and `tests/auth.test.js`.
- **Verified:** `npm test` (9/9) using in-memory `Map` stubs for `User` queries, confirming registration validation, role-escalation prevention (`role: 'member'` enforced), duplicate email rejection (`409`), login (`200`/`401`), and `/api/auth/me` (`401`/`200`).

### Phase 3 – Projects, Tasks & Comments Backend APIs
- **Generated/Modified:** `Project.js`, `Task.js`, `Comment.js`, `projectController.js`, `taskController.js`, `commentController.js`, corresponding routes, `httpError.js`, and `tests/projects.test.js`.
- **Verified:** `npm test` (13/13) with in-memory stubs, verifying owner/member access control, pagination, search, and cascading deletes of tasks and comments.

### Phase 4 – Frontend Development & API Integration
- **Generated/Modified:** `AuthContext.jsx`, `ToastContext.jsx`, `ProtectedRoute.jsx`, `authService.js`, `projectService.js`, `taskService.js`, `commentService.js`, `Dashboard.jsx`, `Projects.jsx`, `ProjectDetails.jsx`, `Tasks.jsx` (List + 3-column Board), `TaskFormModal.jsx`, `TaskDetailsModal.jsx`, `Settings.jsx`, and `docs/API.md`.
- **Bugs Found & Fixed:**
  - Fixed relative import paths inside `client/src/components/projects/` and `client/src/components/tasks/` caught by `vite build`.
  - Added `GET/POST /api/tasks/:taskId/comments` routes and populated `project.name` in `taskController.js`.
- **Verified:** `npm test` (13/13), `oxlint` (0 errors), and `vite build`.

### Phase 5 – Integration Audit, Security Hardening & Testing
- **Bugs Found & Fixed:**
  - Added `client/.env.example` and removed the production `localhost:5000` fallback in `client/src/services/api.js`.
  - Masked 5xx error messages in `errorHandler.js` when `NODE_ENV === 'production'`.
  - Validated `assignee` ObjectId in `GET /api/tasks` to return `400` instead of a Mongoose `CastError` `500`.
  - Added **Recently Updated Tasks** to `Dashboard.jsx` and enabled comment deletion for project owners in `TaskDetailsModal.jsx`.
  - Added `tests/tasksAndComments.test.js` (bringing suite to 15/15).

### Phase 6 – Production Readiness & Documentation
- **Generated/Modified:** Added graceful shutdown (`SIGINT`/`SIGTERM`) in `server/src/server.js`, multi-origin CORS parsing in `server/src/app.js`, `client/vercel.json`, `render.yaml`, `docs/INTERNSHIP_SUBMISSION.md`, and updated `README.md`. Removed leftover `server/server_out.txt` and redundant `.gitkeep` files.
- **Not Independently Executed Here:** Live MongoDB Atlas connection and cloud deployment to Render/Vercel require external account credentials and are documented as manual steps.
