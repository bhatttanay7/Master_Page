# Dynamic master migration

Run `001_dynamic_masters.sql` once against the PostgreSQL `restro_db` database configured by `backend/.env`.

This migration creates `users_master`, `navigation_menu_master`, `theme_master`, and `page_content_master`, then adds starter data.

From pgAdmin4, open Query Tool for `restro_db`, open the migration file, and execute it. The migration is intentionally not idempotent; do not run it again after it succeeds.

Then start the API from `backend` with `npm run dev`, and start the UI from `frontend` with `npm run dev`. The UI expects the API at `http://localhost:5000/api`; set `VITE_API_URL` in the frontend environment to override it.
