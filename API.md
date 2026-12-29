# Taskflow API

| Environment | Base URL |
| --- | --- |
| Production | `https://taskflow-jatin.onrender.com/api` |
| Local | `http://localhost:8080/api` |

[GET /health](https://taskflow-jatin.onrender.com/api/health) is public and returns HTTP 200 with `{"status":"ok"}` when the server responds.

Send request bodies as JSON with `Content-Type: application/json`. All endpoints except health, registration and login require `Authorization: Bearer <token>`.

## Authentication

| Method | Path | Request | Success |
| --- | --- | --- | --- |
| POST | `/auth/register` | name, email, password | 201 with message and user |
| POST | `/auth/login` | email, password | 200 with message, token and user |
| GET | `/auth/profile` | Bearer token | 200 with message and decoded JWT claims |

The user returned at registration and login includes `id`, `name` and `email`. Registration requires a nonblank name, valid email and password of at least 8 characters and at most 72 UTF-8 bytes. Login supplies the token.

### Example session

Use a test database. These commands create a user and a task. Choose a different email if the example account already exists.

```bash
API=http://localhost:8080/api
curl -sS "$API/auth/register" -H 'Content-Type: application/json' \
  -d '{"name":"Demo User","email":"demo@example.com","password":"ExampleOnly-927!"}'

TOKEN=$(curl -fsS "$API/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"ExampleOnly-927!"}' | \
  node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).token")

curl -sS "$API/tasks" -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Prepare demo","description":"Review the calendar","priority":"High","status":"Pending","dueDate":"2030-05-20"}'

curl -sS "$API/tasks?search=demo&priority=High" -H "Authorization: Bearer $TOKEN"
curl -sS "$API/dashboard" -H "Authorization: Bearer $TOKEN"
```

## Tasks

| Method | Path | Success |
| --- | --- | --- |
| POST | `/tasks` | 201 with message and task |
| GET | `/tasks` | 200 with message and tasks, newest first |
| GET | `/tasks/:id` | 200 with message and task |
| PUT | `/tasks/:id` | 200 with message and updated task |
| DELETE | `/tasks/:id` | 200 with confirmation message |

Replace `:id` with a task's MongoDB `_id`. Only the authenticated owner's records are available.

| Field | Rules |
| --- | --- |
| title | Required, nonblank string |
| description | Optional string, empty by default |
| priority | Low, Medium (default) or High |
| status | Pending (default), In Progress or Completed |
| dueDate | Required date. Send YYYY-MM-DD for a calendar day |

The server sets `userId`, `createdAt` and `updatedAt`. PUT accepts a subset of editable fields. To complete a task, send `{"status":"Completed"}`.

GET /tasks accepts optional query parameters `search` (case-insensitive title substring, up to 100 characters), `status` and `priority`. Combine them with `&`. Encode spaces as in `status=In%20Progress`.

## Dashboard

GET `/dashboard` returns five counts for the signed-in user. Overdue tasks are unfinished tasks due before midnight UTC at the start of today. They also count toward their regular status.

Example response

```json
{
  "totalTasks": 6,
  "pendingTasks": 2,
  "inProgressTasks": 1,
  "completedTasks": 3,
  "overdueTasks": 1
}
```

## Errors

Errors normally return a JSON object with a `message` field.

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid fields, filters, task ID or empty update |
| 401 | Invalid credentials or missing, invalid or expired token |
| 404 | Task missing or owned by another account |
| 409 | Email already registered |
| 500 | Unexpected server error |
