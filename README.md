# DevTrack — Lightweight Task & Issue Tracker

DevTrack is a clean, full-stack **MERN** (MongoDB, Express, React, Node.js) task and issue tracking application designed for fast, distraction-free day-to-day task management. It provides a RESTful Express/Mongoose API backed by MongoDB and a responsive React + Vite frontend with priority-coded task cards, status filtering, and clear error handling.

---

## Features

- **Create Tasks** with a required title (trimmed, max 100 characters), optional description, and priority (`Low`, `Medium`, `High`).
- **Filter by Status** across `All`, `Todo`, `In Progress`, and `Done` using server-side query filtering (`?status=`).
- **API Priority Filtering** supported on the backend via `?priority=`.
- **Priority Color-Coded Glassmorphism Cards**:
  - Modern dark aurora glass UI (`backdrop-filter` translucency, hairline borders, responsive layout)
  - **High** — Red accent border and badge
  - **Medium** — Amber accent border and badge
  - **Low** — Green accent border and badge
- **Inline Status Updates** via a dropdown on each task card (`PATCH /api/tasks/:id`).
- **Delete Tasks** directly from each card (`DELETE /api/tasks/:id`).
- **Health Check Endpoint** (`GET /api/health`) reporting API and MongoDB connection state.
- **Loading, Empty & Error States** with a loading spinner, dismissible error banner with Retry action, and responsive mobile-friendly layout.

---

## Technologies Used

### Backend (`/server`)
- **Node.js** — JavaScript runtime
- **Express** (`^4.21.2`) — REST API framework
- **Mongoose** (`^8.10.1`) — MongoDB object modeling & schema validation
- **CORS** (`^2.8.5`) — Cross-origin resource sharing
- **dotenv** (`^16.4.7`) — Environment variable loading

### Frontend (`/client`)
- **React** (`^19.0.0`) — Component-based UI library
- **Vite** (`^6.2.0`) — Fast development server and bundler
- **Vanilla CSS** (`App.css`, `index.css`) — Custom responsive styling without external UI libraries

### Database
- **MongoDB** — Local instance (`mongodb://127.0.0.1:27017/devtrack`)

---

## Architecture

DevTrack follows a standard decoupled client-server MERN architecture:

```text
React + Vite Client (localhost:5173)
            │
            │  HTTP / JSON (fetch)
            ▼
Express REST API (localhost:5000)
  ├── GET    /api/health
  ├── GET    /api/tasks?status=&priority=
  ├── POST   /api/tasks
  ├── PATCH  /api/tasks/:id
  └── DELETE /api/tasks/:id
            │
            │  Mongoose ODM
            ▼
MongoDB (mongodb://127.0.0.1:27017/devtrack)
```

### Folder Structure

```text
devtrack-mern/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── .env
│   ├── package.json
│   ├── server.js
│   ├── models/
│   │   └── Task.js
│   └── routes/
│       └── taskRoutes.js
├── .gitignore
└── README.md
```

### Data Model (`Task`)

| Field | Type | Constraints / Default |
| :--- | :--- | :--- |
| `title` | `String` | Required, trimmed, max 100 characters |
| `description` | `String` | Optional, trimmed, default `""` |
| `priority` | `String` | Enum: `Low`, `Medium`, `High` (default: `Medium`) |
| `status` | `String` | Enum: `Todo`, `In Progress`, `Done` (default: `Todo`) |
| `createdAt` / `updatedAt` | `Date` | Automatically managed via `timestamps: true` |

---

## Setup & Installation

### Prerequisites
- **Node.js** (v18 or later recommended)
- **npm**
- **MongoDB** running locally on `127.0.0.1:27017` (or a valid MongoDB Atlas connection string)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd devtrack-mern
```

### 2. Install Backend Dependencies
```bash
cd server
npm install
```

### 3. Configure Backend Environment
The `server/.env` file is already configured for local development:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
```
Adjust `MONGO_URI` if you use a different MongoDB host or MongoDB Atlas.

### 4. Install Frontend Dependencies
```bash
cd ../client
npm install
```

---

## Running Instructions

Ensure MongoDB is running before starting the backend server.

### Terminal 1 — Start the Backend API
```bash
cd server
npm start
```
For auto-restart on file changes during development:
```bash
npm run dev
```
The API will run at `http://localhost:5000`. Verify it by visiting `http://localhost:5000/api/health`.

### Terminal 2 — Start the Frontend Client
```bash
cd client
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Build Frontend for Production
```bash
cd client
npm run build
```

---

## Screenshots

### Header, Stats & Create Task Form
![DevTrack Header and Create Task Form](screenshots/app-demo-2.png)

### Task List with Priority-Coded Glass Cards & Status Filters
![DevTrack Task List View](screenshots/app-demo.png)

---

## AI Development Experience (Code0)

> **Note on Code0:** I installed the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and set up its prerequisite GitHub Copilot CLI. Code0 could not fetch models because GitHub returned an upstream `HTTP 403 Forbidden` policy/authorization error for my account (exact details below). To stay on schedule, I used Antigravity IDE as a supporting AI assistant while owning the architecture, testing, debugging, UI direction, and verification myself.

### Task 1: Code0 & GitHub Copilot CLI Setup and Root-Cause Check
- **My goal:** Get Code0 running inside VS Code to assist with code review and debugging.
- **How AI helped:** Helped trace the initial `"GitHub Copilot CLI is not installed"` error to VS Code's shim (`C:\Users\MANOJ\AppData\Local\Programs\Microsoft VS Code\bin\copilot-shim\copilot.exe`) and pointed to the official Copilot CLI install steps.
- **What I independently verified:** Ran `Get-Command copilot` and `copilot --version`, installed the CLI, authenticated with GitHub, checked `https://github.com/settings/copilot`, and confirmed the block came from GitHub's API rather than a local bug:
  - `Failed to load models: access denied by Copilot policy.` (Request ID: `7841:287E64:512794:5FB58C:6B2640E0`)
  - `Request models.list failed` — `HTTP 403 Forbidden`: `unauthorized: not authorized to use this Copilot feature` (`x-github-request-id`: `0879:3575CB:42F5727:479BFEE:6B264195`, `x-copilot-service-request-id`: `2b920fd1-a69a-4c4f-85cc-c0e81a8175c2`)
- **Final outcome:** Isolated the exact upstream authorization blocker and documented it transparently instead of claiming unused Code0 runs.

### Task 2: Backend API Architecture & Schema Validation (`server/`)
- **My goal:** Build a clean, reliable REST API for task CRUD operations and filtering (`GET`, `POST`, `PATCH`, `DELETE`, plus `/api/health`).
- **How AI helped:** Used AI to draft boilerplate for `models/Task.js`, `routes/taskRoutes.js`, and `server.js` following my schema rules (`title` required/trimmed/max 100 chars, `priority` and `status` enums, `timestamps: true`) and error-handling conventions.
- **What I independently verified:** Reviewed every route and middleware myself, checked syntax across all server files with `node --check`, ran Mongoose `validateSync()` checks to confirm blank titles and invalid enum values are rejected, and confirmed invalid ObjectIds return `400` and missing records return `404`.
- **Final outcome:** Clean, maintainable Express + Mongoose API with predictable HTTP status codes and safe allow-listed updates (`runValidators: true`).

### Task 3: Resolving Local MongoDB Connection (`ECONNREFUSED 127.0.0.1:27017`)
- **My goal:** Get the backend connected to a real local MongoDB database and confirm data persists across refreshes.
- **How AI helped:** Used AI to narrow down why `npm start` failed with `ECONNREFUSED 127.0.0.1:27017` and to compare local service setup vs. MongoDB Atlas options.
- **What I independently verified:** Checked Windows services (`Start-Service MongoDB` returned `NoServiceFoundForGivenName`), confirmed MongoDB wasn't installed yet, set up local MongoDB on `127.0.0.1:27017`, ran the backend and frontend together, and verified tasks stayed saved after page reloads.
- **Final outcome:** Working full-stack local environment with persistent MongoDB storage.

### Task 4: Frontend Polish (Glassmorphism UI), Testing & Git Submission (`client/`)
- **My goal:** Make DevTrack visually sharp and responsive without external UI libraries, verify all user flows, and publish safely to GitHub.
- **How AI helped:** After I reviewed the initial layout and chose a glassmorphism direction, AI helped translate that into responsive CSS tokens, translucent cards, aurora backdrop gradients, and inline SVG icons in `App.css`, `index.css`, and `App.jsx` while keeping my existing API logic intact.
- **What I independently verified:** Verified the production build (`npm run build` via Vite `v6.4.6` passed with 0 errors), tested creating `Low`, `Medium`, and `High` priority tasks in the browser, updated a task's status to `Done`, confirmed live summary counts and filters updated accurately, captured the demo screenshots in `screenshots/`, and double-checked `git status` and `.gitignore` to ensure `server/.env`, `node_modules/`, and `client/dist/` were excluded.
- **Final outcome:** Clean, tested MERN application ready for public GitHub submission.

---

## Known Limitations

- **No Authentication / Multi-User Support**: All tasks are shared in a single workspace with no user login or ownership model.
- **No In-Place Title/Description Editing**: The UI currently supports updating task status via dropdown; full task editing would need an edit modal or inline form (the backend `PATCH /api/tasks/:id` route already supports updating `title`, `description`, `priority`, and `status`).
- **Priority Filter Not Exposed in UI**: The backend supports `?priority=` query filtering, while the frontend currently displays status filter tabs only.
- **Hardcoded API Base URL**: The client connects directly to `http://localhost:5000/api/tasks` instead of reading from a Vite environment variable (`VITE_API_URL`) or dev proxy.
- **No Pagination or Search**: All matching tasks are returned in a single query, which is ideal for lightweight tracking but not intended for very large datasets.
- **Local MongoDB Dependency**: Requires a running MongoDB instance at startup; the server exits if the initial database connection fails.
