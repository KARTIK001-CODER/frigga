# SprintDesk

SprintDesk is a MERN-based project and task management SaaS application for small development teams. It provides a focused workspace to organize projects, assign tasks with priorities and due dates, collaborate via task comments, and monitor progress.

## Features

- **JWT Authentication**: Register, sign in, persistent sessions via `/api/auth/me`, and protected routes.
- **Project Management**: Create, search, paginate, view details (`/projects/:id`), edit, and delete projects (owner-only edit/delete with cascading cleanup of related tasks and comments).
- **Task Management**: List view (with inline status updates) and 3-column Kanban Board view (`To Do`, `In Progress`, `Done`), filters (search, project, status, priority, assignee), create/edit/delete modals, and due-date tracking.
- **Task Comments**: Chronological comment threads inside Task Details, add comments, and delete comments (author or project owner).
- **Dashboard**: Live-computed statistics (total projects, total tasks, completed, in progress, overdue), recent projects with completion progress bars, assigned tasks, recently updated tasks, and upcoming deadlines.

## Technology Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router DOM 7, Axios, Lucide React.
- **Backend**: Node.js (ES modules), Express 5, Mongoose 9, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`.
- **Database**: MongoDB Atlas.
- **Tooling**: Node built-in test runner (`node --test`), `oxlint`, `nodemon`.

## Architecture

- **Frontend (`client/`)**: React SPA using `AuthContext` for JWT session management, `ProtectedRoute` for route guarding, `ToastContext` for feedback, and service modules (`authService`, `projectService`, `taskService`, `commentService`) backed by a shared Axios instance (`src/services/api.js`) that injects `Authorization: Bearer <token>` and handles `401` responses.
- **Backend (`server/`)**: Separates Express app setup (`src/app.js`) from server startup and graceful `SIGINT`/`SIGTERM` shutdown (`src/server.js`). Requests flow through `routes -> middleware -> controllers -> models` with centralized error handling (`src/middleware/errorHandler.js`).

## Project Structure

```text
sprintdesk/
├── client/
│   ├── .env.example
│   ├── vercel.json          # SPA rewrite rules for Vercel
│   └── src/
│       ├── components/      # Reusable UI, modals, ProtectedRoute
│       ├── context/         # AuthContext, ToastContext
│       ├── hooks/           # useAuth, useToast
│       ├── layouts/         # AppLayout, Sidebar, Header, MainContent
│       ├── pages/           # Login, Register, Dashboard, Projects, ProjectDetails, Tasks, Settings, NotFound
│       ├── services/        # api.js, authService, projectService, taskService, commentService
│       └── utils/           # cn.js, format.js
├── server/
│   ├── .env.example
│   ├── tests/               # health.test.js, auth.test.js, projects.test.js, tasksAndComments.test.js
│   └── src/
│       ├── config/          # env.js, db.js
│       ├── controllers/     # healthController, authController, projectController, taskController, commentController
│       ├── middleware/      # authMiddleware.js, errorHandler.js
│       ├── models/          # User.js, Project.js, Task.js, Comment.js
│       ├── routes/          # healthRoutes, authRoutes, projectRoutes, taskRoutes, commentRoutes
│       └── utils/           # jwt.js, httpError.js
├── docs/
│   ├── API.md
│   ├── AI_DEVELOPMENT_LOG.md
│   ├── CODE0_USAGE.md
│   └── INTERNSHIP_SUBMISSION.md
├── render.yaml              # Render deployment blueprint for backend
└── README.md
```

## Installation

```bash
cd server && npm install
cd ../client && npm install
```

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
- `PORT`: Server port (default `5000`; Render sets this automatically).
- `MONGODB_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: Secret key used to sign and verify JWT tokens.
- `CLIENT_URL`: Allowed frontend origin(s) for CORS (comma-separated if multiple, e.g. `https://your-app.vercel.app,http://localhost:5173`).

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
- `VITE_API_URL`: Backend API base URL (e.g. `http://localhost:5000/api` locally, or `https://your-api.onrender.com/api` in production).

Never commit `.env` files.

## Running Locally

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

## API Documentation

See [docs/API.md](docs/API.md) for endpoint paths, request bodies, response formats, and authorization rules.

## Testing

```bash
# Backend automated tests
cd server
npm test

# Frontend lint & production build
cd client
npm run lint
npm run build
```

## Deployment

Deployment configuration files are included (`render.yaml` for Render backend, `client/vercel.json` for Vercel SPA routing).

### Manual Deployment Steps
1. **MongoDB Atlas**: Create a free M0 cluster, create a database user, allow network access (`0.0.0.0/0` for Render free tier or specific IPs), and copy the connection URI.
2. **Backend (Render)**:
   - Create a Web Service from this repo with Root Directory `server` (or use `render.yaml`), Build Command `npm install`, Start Command `npm start`.
   - Set environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (your Vercel URL).
   - Verify `https://<your-render-service>.onrender.com/api/health` returns HTTP `200` with `"database": "connected"`.
3. **Frontend (Vercel)**:
   - Import this repo with Root Directory `client`, Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`.
   - Set `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
   - Deploy and verify login, registration, route refreshes, projects, tasks, and comments.

## Screenshots

_No screenshots are committed yet because live MongoDB Atlas and cloud deployments have not been provisioned in this environment._

## Limitations

- Adding members to a project uses comma-separated User IDs because there is no public `/api/users` directory endpoint.
- Backend automated tests (`auth.test.js`, `projects.test.js`, `tasksAndComments.test.js`) use in-memory `Map` stubs for Mongoose queries when no live MongoDB instance is configured.
- Live deployment to Render/Vercel and MongoDB Atlas requires manual account setup and credentials.
