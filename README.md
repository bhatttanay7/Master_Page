# Restro Control Room

## Render deployment

The root `render.yaml` deploys the Express API and Vite frontend together as one
Render Web Service. It expects the Render service to use the repository root.
The build installs the backend and frontend dependencies and builds
`frontend/dist`; Express serves that build and the `/api` endpoints from the
same service.

Create a Render Blueprint from this repository's default branch and apply the
`restro-control-room` service. Leave the root directory unset so Render uses the
repository root.

Render will prompt for `DATABASE_URL`. Set it to the Neon connection string in
Render's environment settings; do not add the connection string to this
repository or `render.yaml`. The blueprint generates `JWT_SECRET` and enables
PostgreSQL SSL.

## PostgreSQL / Neon

No new Neon project is required. For clean separation, create a dedicated
database such as `restro_db` in your existing Neon project and set the Render
service's `DATABASE_URL` to its connection string. You can reuse an existing
database if you intentionally want Restro data there, but back it up first.
Never commit connection strings or `.env` files.

After creating the Render service and setting `DATABASE_URL`, run this migration
once against the Restro database, either in the Neon SQL Editor or from the
Render Shell:

```powershell
npm run db:init --prefix backend
```

The `render.yaml` configures `PGSSL=true` for Neon and generates a
`JWT_SECRET`. Render supplies `PORT`. The frontend uses `/api` in production, so
no separate `VITE_API_URL` is needed for this single-service deployment.

After the initial deployment, push updates to the connected branch and let the
same Render service deploy them. You do not need another service or database
for ordinary code changes.

## Local development

Install the frontend and backend dependencies in their respective folders.
Start the API from `backend` with `npm run dev`, then start the frontend from
`frontend` with `npm run dev`. Set the database connection and JWT secret in
`backend/.env`; see `backend/.env.example`.