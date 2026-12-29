# Taskflow frontend

Use Node.js 22.12+ and npm. From backend, start your configured MongoDB and run `node server.js` with MONGO_URL and JWT_SECRET in backend/.env. The default port is 8080.

From frontend run `npm ci` and `npm run dev`. Open the URL printed by Vite. For a different server, set VITE_API_URL in frontend/.env.local to the complete API base including /api and restart Vite. Keep secrets out of VITE variables.

Run `npm run lint` and `npm run build` before submitting. The [Render deployment](../render.yaml) serves `frontend/dist` through Express. The production API defaults to `/api`. Only set `VITE_API_URL` at build time if the API is hosted separately.

Registration calls POST /auth/register then POST /auth/login. The tab stores the JWT in sessionStorage and sends it as a Bearer token. Logout clears the local session. The server expires tokens after one day. GET /dashboard supplies the five totals. GET /tasks supplies tasks for local search and filters. Create uses POST /tasks, edit and completion use PUT /tasks/:id and deletion uses DELETE /tasks/:id. Dates use UTC for overdue checks. The daily quote rotates through DummyJSON quote IDs based on the UTC day.
