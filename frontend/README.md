# Taskflow frontend

[Live app](https://taskflow-jatin.onrender.com/) · [Project setup](../README.md#run-locally) · [API reference](../API.md)

The React frontend includes a temporary planner, a personal dashboard, task search, a Kanban board and a calendar.

## Development

Start the backend first. From this directory run the following commands.

```bash
npm ci
npm run dev
```

Vite uses `http://localhost:8080/api` by default. In production, Express serves the React build and the client uses the relative path `/api`. See [frontend configuration](FRONTEND.md) for overrides and session behavior.
