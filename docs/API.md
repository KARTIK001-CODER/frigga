# SprintDesk API Reference

Base URL: `http://localhost:5000/api`

All authenticated routes require:
```
Authorization: Bearer <jwt_token>
```

## Response Format

- **Success**: `{ "success": true, "message": "...", "data": { ... } }`
- **Error**: `{ "success": false, "status": <http_status>, "message": "..." }`

---

## Health

- `GET /api/health` — Returns `{ success, status, server, database, timestamp }`. HTTP `200` when MongoDB is connected, `503` when disconnected.

---

## Authentication

- `POST /api/auth/register`
  - Body: `{ name, email, password }` (public registration always sets `role: "member"`).
  - Returns `201` with `{ user, token }`.
- `POST /api/auth/login`
  - Body: `{ email, password }`.
  - Returns `200` with `{ user, token }`, or `401` on invalid credentials.
- `GET /api/auth/me` *(Protected)*
  - Returns `200` with `{ user }`.

---

## Projects *(Protected)*

- `POST /api/projects`
  - Body: `{ name, description?, members? }` (`members` is an optional array of User IDs; owner is always included and duplicates are removed).
  - Returns `201` with `{ project }`.
- `GET /api/projects`
  - Query: `page` (default `1`), `limit` (default `10`, max `100`), `search` (case-insensitive project name).
  - Returns `200` with `{ projects, pagination }`, scoped to projects where the user is `owner` or in `members`.
- `GET /api/projects/:id`
  - Returns `200` with `{ project }`, `400` for invalid ID, `403` if user lacks access, `404` if not found.
- `PATCH /api/projects/:id` *(Owner only)*
  - Body: `{ name?, description?, members? }`.
  - Returns `200` with `{ project }`.
- `DELETE /api/projects/:id` *(Owner only)*
  - Deletes the project and cascades to all related tasks and comments.

---

## Tasks *(Protected)*

- `POST /api/tasks`
  - Body: `{ title, project, description?, assignee?, status?, priority?, dueDate? }`.
  - `status`: `todo | in_progress | in_review | done`.
  - `priority`: `low | medium | high | urgent`.
  - Returns `201` with `{ task }`.
- `GET /api/tasks`
  - Query: `project?`, `status?`, `priority?`, `assignee?`, `search?`, `page?`, `limit?`.
  - Returns `200` with `{ tasks, pagination }`.
- `GET /api/tasks/:id`
  - Returns `200` with `{ task }`.
- `PATCH /api/tasks/:id`
  - Body: `{ title?, description?, status?, priority?, assignee?, dueDate? }`.
  - Returns `200` with `{ task }`.
- `DELETE /api/tasks/:id` *(Task creator or project owner)*
  - Deletes the task and its comments.

---

## Comments *(Protected)*

- `GET /api/tasks/:taskId/comments` (and `GET /api/comments?task=<taskId>`)
  - Returns `200` with `{ comments }` sorted chronologically.
- `POST /api/tasks/:taskId/comments` (and `POST /api/comments`)
  - Body: `{ content }` (or `{ task, content }` on `/api/comments`).
  - Returns `201` with `{ comment }`.
- `DELETE /api/comments/:id` *(Comment author or project owner)*
  - Deletes the comment.
