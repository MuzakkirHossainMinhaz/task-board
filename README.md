# Task Board

A minimal task-board project built to practice Go backend programming and connect a REST API to a React frontend. The backend is written in Go with Gin and MongoDB; the UI is built with React, TypeScript, and Vite.

## Preview

![Task Board application screenshot](./docs/images/task-board-preview.png)

## Project layout

- [`task-board-api/`](./task-board-api/) — Go/Gin API, MongoDB persistence, and API tests.
- [`task-board-ui/`](./task-board-ui/) — React frontend and Vite development server.

## Local development

Requirements: Go 1.27+, Node.js/npm, and MongoDB.

1. Start a local MongoDB server, or prepare a hosted MongoDB database.
2. In `task-board-api/`, copy `.env.example` to `.env`, configure MongoDB, then run:

   ```sh
   go mod download
   go run .
   ```

3. In `task-board-ui/`, copy `.env.example` to `.env.local`, then run:

   ```sh
   npm install
   npm run dev
   ```

4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend proxies task requests to the local API at `http://localhost:8080`.

Use separate terminals for the API and frontend. See the [API guide](./task-board-api/README.md) and [UI guide](./task-board-ui/README.md) for detailed setup and commands.

## Environment and deployment

- API settings (`PORT`, `MONGODB_URI`, `MONGODB_DATABASE`, `CORS_ALLOWED_ORIGINS`) are documented in the API's `.env.example`.
- Frontend settings (`VITE_API_PROXY_TARGET`, `VITE_API_BASE_URL`) are documented in the UI's `.env.example`.
- For deployment, configure environment variables in the hosting platforms rather than committing populated `.env` files. Set the API's allowed CORS origins to the deployed frontend origin.
- `VITE_*` values are public build-time configuration included in frontend assets. Do not put passwords, tokens, or other secrets in frontend variables.
- Deploy the API as a Go service with access to MongoDB. Build the UI with `npm run build` and deploy its `dist/` directory to static hosting, setting `VITE_API_BASE_URL` before building.

## Verification

```sh
# API
cd task-board-api
go test ./...

# Frontend
cd ../task-board-ui
npm run lint
npm run build
```
