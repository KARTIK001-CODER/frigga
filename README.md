# SprintDesk

SprintDesk is a MERN-based project and task management SaaS application for small development teams.

## Features

- **JWT Authentication**: Register, login, session persistence (`/api/auth/me`), and protected routes.
- **Project Management**: Create, search, paginate, view details, edit, and delete projects (owner-only edit/delete with cascading cleanup of tasks and comments).
- **Task Management**: List view (with inline status updates) and 3-column Board view (`To Do`, `In Progress`, `Done`), filters (search, project, status, priority, assignee), create/edit/delete modals, and due-date tracking.
- **Task Comments**: View chronological comments, add comments, and delete comments (author or project owner).
- **Dashboard**: Live-computed statistics (projects, tasks, completed, in progress, overdue), recent projects with completion progress, assigned tasks, recently updated tasks, and upcoming deadlines.

## Technology Stack

- **Frontend (`client/`)**: React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router DOM 7, Axios, Lucide React.
- **Backend (`server/`)**: Node.js (ES modules), Express 5, MongoDB Atlas / Mongoose 9, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`.

## Architecture & Folder Structure

```text
sprintdesk/
├── client/
│   ├── .env.example
│   └── src/
│       ├── components/      # Button, Badge, Modal, ConfirmDialog, ProtectedRoute, project/task modals
│       ├── context/         # AuthContext, ToastContext
│       ├── hooks/           # useAuth, useToast
│       ├── layouts/         # AppLayout, Sidebar, Header, MainContent
│       ├── pages/           # Login, Register, Dashboard, Projects, ProjectDetails, Tasks, Settings, NotFound
│       ├── services/        # api.js, authService.js, projectService.js, taskService.js, commentService.js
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
└── docs/
    ├── API.md
    └── CODE0_USAGE.md
```

## Installation & Environment Setup

1. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. Configure environment variables:
   - Copy `server/.env.example` to `server/.env` and set `PORT`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
   - Copy `client/.env.example` to `client/.env` and set `VITE_API_URL` (e.g., `http://localhost:5000/api`).
   - Never commit `.env` files.

## Running Locally

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

## Testing & Verification Commands

```bash
# Backend automated tests (Node built-in test runner)
cd server
npm test

# Frontend lint & production build
cd client
npm run lint
npm run build
```

## API Documentation

See [docs/API.md](docs/API.md) for all endpoints, request/response formats, and authorization rules.

## Known Limitations

- Member selection when creating or editing projects uses User IDs because there is no public `/api/users` directory endpoint.
- Automated backend tests (`auth.test.js`, `projects.test.js`, `tasksAndComments.test.js`) use in-memory `Map` stubs for Mongoose model queries when no live MongoDB instance is configured.
