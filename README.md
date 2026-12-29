# Taskflow · Task Management System

**[Open Taskflow](https://taskflow-jatin.onrender.com/)** · [API reference](API.md) · [Service health](https://taskflow-jatin.onrender.com/api/health)

Taskflow helps you organize daily work in a list, a Kanban board or a calendar. Sign in to save tasks to your personal workspace. The planner on the welcome page is temporary and clears when you leave it.

Built for the CHALKSNBOARD Software Engineering Intern assignment.

## Features

- Register and sign in with email and password. Each account has its own tasks.
- Create, edit, complete, reopen and delete tasks. Search titles and filter by priority or status.
- Move cards between Kanban columns or select a calendar date to add a task.
- Track total, pending, in-progress, completed and overdue tasks. View completion rate, upcoming deadlines and the next seven days of work.
- Switch between light and dark themes. A daily quote from [DummyJSON](https://dummyjson.com/quotes) includes loading and retry states.

## Try the live app

Open [taskflow-jatin.onrender.com](https://taskflow-jatin.onrender.com/). Choose **Create account** to save tasks, or try the temporary planner without signing in. The free Render service may take about a minute to wake up after inactivity.

## Run locally

Use Node.js 22.12 or newer, npm, Git and either a running local MongoDB instance or a MongoDB Atlas connection string. The commands below use a macOS or Linux shell.

### 1. Get the project

```bash
git clone https://github.com/Jatin0650n-12/task-management-system.git
cd task-management-system
```

### 2. Configure and start the API

```bash
cd backend
npm ci
cp -n .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `backend/.env`. Keep it private. The default `MONGO_URL` uses a local MongoDB server on port 27017. For Atlas, replace it with your database connection string and allow connections from your IP address.

```bash
npm start
```

The API starts after MongoDB connects. Open [localhost:8080](http://localhost:8080/) to check that it responds. Leave this terminal running.

### 3. Start the frontend

Open a second terminal at the repository root.

```bash
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173/). Choose **Create account** to get started. If the API runs elsewhere, set `VITE_API_URL` in `frontend/.env.local` to the full API base, including `/api`, and restart Vite. Never put credentials in frontend environment variables.

## Implementation

| Directory | Responsibilities |
| --- | --- |
| `frontend/src` | React, Vite, Axios, Lucide icons and responsive CSS |
| `backend/routes` and `backend/controllers` | Express REST endpoints, validation and user-scoped queries |
| `backend/models` | Mongoose schemas for users and tasks |
| `backend/middleware` | JWT verification for protected requests |

Passwords are hashed with bcryptjs. The browser stores the JWT in session storage. Signing out clears the local session. A previously issued token remains valid until its one-day expiry.

See the [API reference](API.md) for request examples, response formats and error codes.

## Production deployment

The [Render Blueprint](render.yaml) builds React and runs Express as one service. Express serves the files in `frontend/dist` and handles requests under `/api` on the same domain. MongoDB Atlas stores account and task data.

To deploy your own copy, connect the repository to Render as a Blueprint. Provide `MONGO_URL` through Render’s environment settings and allow the service’s outbound IP ranges in Atlas. Render generates `JWT_SECRET`. Keep database credentials out of Git. After deployment, check `/api/health` for `{"status":"ok"}`.

## Checks

Run `npm run lint` and `npm run build` from `frontend`. The production build goes to `frontend/dist`.

For a manual check, register a test account, create a high-priority task due yesterday and confirm the overdue count increases. Move it to Completed, refresh and verify that it stays completed and leaves the overdue count. Sign in with another test account to check that the first account's tasks stay private.

If the frontend cannot reach the API, check the backend terminal for MongoDB connection errors and confirm the frontend API URL matches the backend port.
