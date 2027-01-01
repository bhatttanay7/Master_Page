# Restro Control Room

## Render deployment

The root `render.yaml` deploys the Express API and Vite frontend together as one
Render Web Service. Create a Render Blueprint from this repository's `main`
branch and leave the root directory unset. Render builds `frontend/dist`, and
Express serves the frontend and `/api` from the same service.

When prompted, set `DATABASE_URL` to the Neon connection string. The blueprint
sets `PGSSL=true` and generates `JWT_SECRET`; Render supplies `PORT`. Do not
commit connection strings or `.env` files.

## Copy local `restro_db` data to Neon

The local `backend/.env` should keep the Neon URL in `DATABASE_URL`. From
PowerShell at the repository root, enter the local `restro_db` connection URL
at the secure prompt and run the transfer:

```powershell
$sourceUrl = Read-Host "Local restro_db connection URL" -AsSecureString
$env:SOURCE_DATABASE_URL = [System.Net.NetworkCredential]::new("", $sourceUrl).Password
npm.cmd --prefix backend run db:transfer
Remove-Item Env:SOURCE_DATABASE_URL
```

The transfer creates the schema in Neon and replaces the four Restro master
tables there with the local source rows in one transaction. It truncates those
tables in the target, so use a dedicated empty Neon database or back it up
first. The source and target URLs must be different. The root `.gitignore`
ignores `.env` files throughout the project.

If you do not need to copy local rows and only want the schema and starter data,
run `npm.cmd --prefix backend run db:init` with the Neon `DATABASE_URL`
configured.

After the initial Render deployment, push code changes to `main`; the same
Render service can deploy them. You do not need a new service or database for
ordinary updates.

## Local development

Install dependencies in the `backend` and `frontend` folders. Start the API
from `backend` with `npm run dev`, then start the frontend from `frontend` with
`npm run dev`. Configure the local PostgreSQL URL and JWT secret in
`backend/.env`; see `backend/.env.example`.
