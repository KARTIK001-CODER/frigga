# CodeZero Development Experience

This document records actual CodeZero-assisted development activities for SprintDesk. Entries are added only after the activity really happens — prompts and responses are recorded verbatim from the CodeZero session, then independently verified before any suggestion is accepted.

## Phase 1 – Foundation

Activities performed by CodeZero during Phase 1 scaffolding:

### Activity A: Project scaffolding via planned workflow
1. **Objective:** Create the SprintDesk Phase 1 foundation (Vite/React/Tailwind frontend, Express/MongoDB backend, health endpoint, docs) under the CodeZero planned-development workflow.
2. **Prompt given to CodeZero:** The full Phase 1 request (project overview, stack, architecture, frontend/backend foundation, CodeZero integration activities, design direction, security/quality, env vars, testing, documentation, final report) was given as the work request. The plan was then revised per follow-up feedback: use the currently supported Tailwind Vite integration, make `/api/health` report real MongoDB state, add automated backend tests, keep frontend/backend independently runnable.
3. **Actual CodeZero response / suggestions:** CodeZero opened work item `6b1f8698d7eb80308e12c0a0`, produced a plan (frontend setup, backend setup, tests, documentation, verification phases), waited for human approval, then ran tasks one at a time with evidence per task (Vite scaffold, dependency installs, Tailwind v4 `@tailwindcss/vite` configuration, layout/components/pages, Express app with CORS/JSON/error handling, health endpoint using `mongoose.connection.readyState` + admin ping, Node built-in tests).
4. **Independent verification:** Client built successfully (`npm run build` passed). Backend tests passed (`npm test`: 3/3 — health accuracy, 404 handling, centralized 500). Health endpoint behaviour verified without `MONGODB_URI` (reports `disconnected`, HTTP 503) rather than a hardcoded value.
5. **Changes made:** Scaffolding, configuration, components, pages, routes, middleware, tests, and docs were created as described in the plan; the test script was adjusted to an explicit file path after `node --test tests/` failed on Windows.
6. **Final outcome:** Phase 1 foundation complete and verified; authentication and CRUD intentionally left for Phase 2.
