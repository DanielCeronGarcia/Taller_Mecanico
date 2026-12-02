# Repository Guidelines

## Project Structure & Module Organization

This monorepo supports the Taller Mecánico system. `backend/` contains the FastAPI service: endpoints live in `app/api/`, models in `app/models/`, Pydantic schemas in `app/schemas/`, business logic in `app/services/`, and security/configuration in `app/core/`. Tests are in `backend/tests/`.

`frontend/` is a Vue 3 + TypeScript/Vite application. Place page-level components in `src/views/`, shared application state in `src/stores/`, HTTP calls in `src/services/`, and routes in `src/router/`. Keep user-facing workflow notes in `docs/`. MySQL development infrastructure is defined in `docker-compose.yml`.

For the complete Markdown map, start with [the documentation orchestrator](frontend/src/spec/orquestador/ORQUESTADOR.md). Update that index whenever a Markdown document is added, moved, renamed, or removed.

## Build, Test, and Development Commands

Run commands from the relevant package directory:

- `docker compose up -d` — start the local MySQL service.
- `cd backend; pip install -r requirements.txt` — install Python dependencies.
- `cd backend; uvicorn app.main:app --reload` — serve the API locally.
- `cd backend; pytest tests -q` — run unit and integration tests against the test SQLite database.
- `cd frontend; npm install` — install web dependencies.
- `cd frontend; npm run dev` — start the Vite development server.
- `cd frontend; npm run build` — type-check with `vue-tsc` and produce a production build.
- `cd frontend; npm test` — run Vitest tests.

## Coding Style & Naming Conventions

Use four spaces for Python and two spaces for TypeScript, Vue, JSON, and CSS. Follow the nearby code: Python modules and functions use `snake_case`; Vue components and views use `PascalCase` filenames such as `CustomersView.vue`; TypeScript variables and functions use `camelCase`.

Keep route handlers focused on HTTP concerns; put reusable domain work in `app/services/`. Define request and response contracts in `app/schemas/schemas.py`. Preserve strict TypeScript compatibility—`frontend/tsconfig.json` enables `strict`—and avoid committing generated `.js` copies or build output unless a project decision requires them.

## Testing Guidelines

Name Python tests `test_*.py` and test functions `test_*`. Add unit coverage for schema validation and services, and integration coverage for protected routes, permissions, duplicate handling, and error responses. Reuse fixtures from `backend/tests/conftest.py`; tests reset the database automatically. Add colocated Vitest tests for new frontend behavior when practical.

## Commit & Pull Request Guidelines

The current history uses short Spanish, imperative-style summaries (for example, `Primer commit del proyecto`). Continue with concise messages that describe one change, e.g. `Agrega validación de placas`. Keep commits scoped.

PRs should explain the behavior change, list validation commands run, link relevant issues, and include screenshots for visible frontend changes. Never commit `backend/.env`, credentials, local databases, logs, `node_modules`, or uploaded runtime files.
