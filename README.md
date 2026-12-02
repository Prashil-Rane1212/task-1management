# Taskflow

A collaborative task board built with React, TanStack Router, TanStack Query, TanStack DB, Express, PostgreSQL, Drizzle ORM, and Zod.

## Requirements

- Node.js 20+
- PostgreSQL 13+

## Run locally

1. Install packages:

   ```sh
   npm install
   ```

2. Create a database and configure the connection:

   ```sh
   Copy-Item .env.example .env
   ```

   Set `DATABASE_URL` in `.env` to your PostgreSQL connection string.

3. Generate and apply database migrations, then start the app:

   ```sh
   npm run db:migrate
   npm run dev
   ```

   The Vite client is at `http://localhost:5173`; the Express API is at `http://localhost:3001`. The development server seeds four sample team members.

## Production

```sh
npm run build
npm start
```

Apply migrations before starting the production server with `npm run db:migrate`. The Express server serves the built client and API on the same port.

## Data strategy

The tasks collection is the client’s single task-list resource. TanStack Query owns the remote cache and request lifecycle; `@tanstack/query-db-collection` synchronizes that cache into one TanStack DB collection for reactive reads. Task list filters and search are sent to `GET /api/tasks` (server-side). Mutations use the REST API and invalidate the task query; the collection then reflects the refreshed server response. TanStack Query also caches users, summary counts, and per-task activity, which are separate resources.

Task create and update operations write their activity records in the same PostgreSQL transaction, preserving an audit trail alongside the corresponding change.

## API

- `GET /api/tasks` supports `status`, `priority`, `assignee`, and `search` query parameters.
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/tasks/:id/activities`
- `GET /api/tasks/stats`
- `GET /api/users`

All API errors use `{ "error": { "code": "...", "message": "...", "details": ... } }`.
