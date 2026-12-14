# SprintDesk

SprintDesk is a MERN-based project and task management SaaS application for small development teams. Users can register and log in, create and manage projects, add team members, create/assign/manage tasks, track task status and priority, comment on tasks, and monitor project progress.

This repository currently includes **Phase 1–4**: Foundation, JWT Authentication, Projects/Tasks/Comments Backend APIs, and the full React Frontend integrated with the backend.

## Technologies

### Frontend (`client/`)
- React 19 + Vite 8
- Tailwind CSS 4 (`@tailwindcss/vite`)
- React Router DOM 7
- Axios (with JWT request interceptor & 401 handling)
- Lucide React

### Backend (`server/`)
- Node.js (ES modules)
- Express 5
- MongoDB Atlas via Mongoose 9
- `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`
- `nodemon` (development)

## Available Pages & Workflows

- **Login (`/login`) & Register (`/register`)**: JWT authentication with session persistence via `/api/auth/me` and `ProtectedRoute` guarding all workspace routes.
- **Dashboard (`/`)**: Live overview statistics (total projects, total tasks, completed, in-progress, overdue), recent projects with completion progress bars, tasks assigned to the logged-in user, and upcoming deadlines.
- **Projects (`/projects`) & Project Details (`/projects/:id`)**: Search by name, pagination, create project modal, owner-only edit/delete with confirmation dialog, member list, and project task overview.
- **My Tasks (`/tasks`)**: List view (responsive table with inline status updates) and 3-column Board view (`To Do`, `In Progress`, `Done`), filters (search, project, status, priority, assignee), create/edit/delete task modals, and a Task Details modal with comments.
- **Settings (`/settings`)**: Logged-in user profile details and logout action.

## Installation & Environment Setup

```bash
# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

Copy `server/.env.example` to `server/.env` and set your values:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Optional frontend environment variable in `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files — they are ignored by Git.

## Run Commands

```bash
# Terminal 1 — backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client
npm run dev

# Backend tests
cd server
npm test

# Frontend lint & production build
cd client
npm run lint
npm run build
```

## Documentation

- [docs/API.md](docs/API.md) — Backend REST API endpoints, request/response formats, and authorization rules.
- [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md) — CodeZero development experience log from Phase 1.

## Application Screenshots

_Screenshots can be added here after running the client and server locally with a configured MongoDB Atlas database._
