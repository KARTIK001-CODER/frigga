# SprintDesk

SprintDesk is a project and task management SaaS application for small development teams. Users can register and log in, create and manage projects, add team members, create/assign/manage tasks, track task status and priority, comment on tasks, and monitor project progress.

This repository currently contains **Phase 1: Foundation** — project scaffolding, routing/layout placeholders, and a backend health check. Authentication and CRUD features are not implemented yet.

## Technologies

### Frontend (`client/`)
- React 19 + Vite 8
- Tailwind CSS 4 via the `@tailwindcss/vite` plugin
- React Router DOM 7
- Axios
- Lucide React

### Backend (`server/`)
- Node.js (ES modules)
- Express 5
- MongoDB Atlas via Mongoose 9
- dotenv, cors
- nodemon (development)

## Folder Structure

```
sprintdesk/
├── client/
│   └── src/
│       ├── assets/
│       ├── components/      # Button, FormInput, LoadingState, EmptyState, ErrorState
│       ├── layouts/         # Sidebar, Header, MainContent, AppLayout
│       ├── pages/           # Login, Register, Dashboard, Projects, Tasks, Settings, NotFound
│       ├── services/        # api.js (Axios instance + health check)
│       ├── hooks/
│       ├── context/
│       ├── utils/           # cn.js
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── tests/               # health.test.js (node --test)
│   └── src/
│       ├── config/          # env.js, db.js
│       ├── controllers/     # healthController.js
│       ├── middleware/      # errorHandler.js (notFound, errorHandler)
│       ├── models/
│       ├── routes/          # healthRoutes.js
│       ├── services/
│       ├── utils/
│       ├── app.js
│       └── server.js
├── docs/
│   └── CODE0_USAGE.md
├── README.md
└── .gitignore
```

## Installation

```bash
# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

## Environment Setup

Copy `server/.env.example` to `server/.env` and fill in your values:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Never commit `.env` files — they are ignored by Git.

## Run Commands

Frontend and backend run independently.

```bash
# Terminal 1 — frontend (http://localhost:5173)
cd client
npm run dev

# Terminal 2 — backend (http://localhost:5000)
cd server
npm run dev      # nodemon
# or
npm start        # node src/server.js

# Backend tests
cd server
npm test
```

## Health Endpoint

`GET /api/health` returns the actual server status and the real MongoDB connection state (derived from `mongoose.connection.readyState`, with an admin `ping` when connected). The database status is never hardcoded.

- Connected: HTTP 200 — `{ "success": true, "status": "ok", "server": "running", "database": "connected", "timestamp": "..." }`
- Not configured / disconnected: HTTP 503 with `"database": "disconnected"`

Unknown routes return a 404 JSON error via the centralized error handler.

## Current Implementation Status

Phase 1 (this foundation) includes:
- Vite + React frontend with Tailwind CSS (v4 Vite integration), React Router layout (Sidebar/Header/MainContent), and placeholder pages: Login, Register, Dashboard, Projects, Tasks, Settings.
- Reusable UI components: Button, FormInput, LoadingState, EmptyState, ErrorState.
- Express backend (app.js/server.js split) with CORS, JSON middleware, centralized error handling, not-found middleware, and `GET /api/health` reporting real database state.
- Automated backend tests (Node built-in test runner) covering the health endpoint, unknown routes, and centralized error handling: `cd server && npm test`.

Not yet implemented (later phases): authentication, project CRUD, task CRUD, team members, comments.

## Documentation

See `docs/CODE0_USAGE.md` for the CodeZero development experience log (recorded from actual CodeZero activity only).
