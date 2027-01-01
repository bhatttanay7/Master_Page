# Restro Control Room

## Start the frontend

```bash
npm install
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. To use a different backend URL, set `VITE_API_URL` in a frontend `.env` file.

## Database setup

Run the one-time PostgreSQL schema migration described in [the backend migration guide](../backend/migrations/README.md) before starting the API. It creates the users, navigation, theme, and page-content masters and adds starter data. Back up the database first.

## Workspace masters

- **Users** manages user records in `users_master`.
- **Navigation menus** configures active sidebar, topbar, and footer links, their destinations, Lucide icons, and display order.
- **Color themes** manages colors; activating a theme applies it across the workspace.
- **Page content** manages each page's title, section label, and description.

## Follow One Request

The sidebar click changes the active page in `src/app/App.jsx`. The app chooses the matching page component. There is no URL router in this beginner version; navigation is React state.

For example, loading Users follows this path:

1. `src/components/layout/WorkspaceLayout.jsx` calls `onNavigate("users")` when you click the Users menu item.
2. `src/app/App.jsx` looks up `UsersPage` in its `pages` object and renders it.
3. `src/pages/users/UsersPage.jsx` runs `loadUsers()` when the page opens.
4. `src/pages/users/usersApi.js` sends `GET /users` using Axios.
5. `src/services/api.js` adds the API base URL, making the request `GET http://localhost:5000/api/users`.
6. `backend/routes/userRoutes.js` maps `GET /` to `getUsers` in `backend/controllers/userController.js`.
7. The controller calls `backend/models/userModel.js`, which runs PostgreSQL SQL against `users_master`.
8. The API returns JSON, and `UsersPage.jsx` stores it with `setUsers()` so React draws the table.

Creating, editing, and deleting follow the same path. The page's button calls its handler; that handler calls the matching function in that page's `*Api.js`; Express routes the request to a controller; the controller calls a model; the model updates PostgreSQL; then the page reloads its rows.

## Page API Map

| Page | Page code | API helper | Express routes |
| --- | --- | --- | --- |
| Users | `src/pages/users/UsersPage.jsx` | `src/pages/users/usersApi.js` | `backend/routes/userRoutes.js` |
| Navigation menus | `src/pages/navigation-menus/NavigationMenusPage.jsx` | `src/pages/navigation-menus/navigationMenusApi.js` | `backend/routes/menuRoutes.js` |
| Themes | `src/pages/themes/ThemesPage.jsx` | `src/pages/themes/themesApi.js` | `backend/routes/themeRoutes.js` |
| Page content | `src/pages/page-content/PageContentPage.jsx` | `src/pages/page-content/pageContentApi.js` | `backend/routes/contentRoutes.js` |

Each page owns its state, fetch, form, table, and create/update/delete handlers. Shared code is limited to the overall workspace shell, Axios setup, and dynamic icon lookup.
