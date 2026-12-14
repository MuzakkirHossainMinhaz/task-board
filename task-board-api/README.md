# Task Board API

A Go REST API built with Gin for the Task Board practice project. It provides task CRUD and completion endpoints backed by MongoDB.

## Requirements

- Go 1.27 or newer
- MongoDB (local or hosted)

## Configure and run

Copy `.env.example` to `.env` and set values for your environment:

```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017
MONGODB_DATABASE=task-board
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Then start the API from this directory:

```sh
go mod download
go run .
```

The API loads `.env` when present. Environment variables supplied by the shell or deployment platform take precedence over values in the file. MongoDB must be reachable using `MONGODB_URI`.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | HTTP port the API listens on | `8080` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://localhost:27017` |
| `MONGODB_DATABASE` | Database containing the `tasks` collection | `task-board` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of allowed browser origins | `http://localhost:5173` |

For deployment, use the MongoDB provider's connection URI and set `CORS_ALLOWED_ORIGINS` to the exact public frontend origin(s), without a trailing slash. Configure these values in the hosting platform's secret/environment settings rather than committing a populated `.env` file.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | API welcome response |
| `GET` | `/tasks` | List tasks |
| `POST` | `/tasks` | Create a task |
| `PUT` | `/tasks/:id` | Update a task |
| `PATCH` | `/tasks/:id/complete` | Toggle task completion |
| `DELETE` | `/tasks/:id` | Delete a task |

Responses use JSON. Task IDs are MongoDB ObjectIDs. Invalid IDs return `400`; missing tasks return `404`.

## Tests

```sh
go test ./...
```

Store integration tests are skipped unless `TASK_BOARD_TEST_MONGODB_URI` points to a reachable test MongoDB instance.
