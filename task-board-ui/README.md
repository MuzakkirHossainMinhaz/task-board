# Task Board UI

The React frontend for Task Board, a practice project integrating a Go/Gin REST API with a web UI. The board supports creating, editing, completing, deleting, filtering, and searching tasks.

## Requirements

- Node.js and npm
- The Task Board API and MongoDB for task data

## Run locally

From this directory:

```sh
npm install
```

Copy `.env.example` to `.env.local` and adjust the API address if needed:

```env
VITE_API_PROXY_TARGET=http://localhost:8080
VITE_API_BASE_URL=
```

Start the API and MongoDB first, then run:

```sh
npm run dev
```

Vite serves the frontend at `http://localhost:5173` and proxies `/tasks` requests to `VITE_API_PROXY_TARGET`. Restart Vite after changing environment variables.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_PROXY_TARGET` | API origin used by Vite's development proxy | `http://localhost:8080` |
| `VITE_API_BASE_URL` | API origin embedded in the frontend build; leave empty to use same-origin `/tasks` routes | Empty |

For a deployed frontend, configure `VITE_API_BASE_URL` to the public API origin at build time, for example `https://api.example.com`. Vite variables are public and embedded in built files: never put credentials or secrets in them. The API must allow the deployed frontend's origin through `CORS_ALLOWED_ORIGINS`.

## Checks and production build

```sh
npm run lint
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static hosting provider. Configure the provider's build-time environment before running the build.
