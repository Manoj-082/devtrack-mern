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

> **Transparency Note on Code0 Setup:** I installed the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and completed the prerequisite GitHub Copilot CLI setup. However, Code0 was unable to load models because GitHub rejected CLI access for my account with an upstream policy/authorization error (`HTTP 403 Forbidden`). Below I document both the real Code0 troubleshooting experience and the 4 AI-assisted development tasks completed and independently verified while building DevTrack (using Antigravity IDE as the fallback coding assistant so the project stayed on schedule).

### Task 1: Code0 & GitHub Copilot CLI Setup and Diagnostics
- **How AI assisted:** After installing Code0 in VS Code, it reported that GitHub Copilot CLI was missing from `PATH`. With AI assistance, I inspected the existing `copilot` binary (`Get-Command copilot`) and confirmed `C:\Users\MANOJ\AppData\Local\Programs\Microsoft VS Code\bin\copilot-shim\copilot.exe` was only VS Code's shim rather than the standalone CLI. After installing GitHub Copilot CLI and signing in, Code0 returned:
  - `Failed to load models: access denied by Copilot policy.` (Request ID: `7841:287E64:512794:5FB58C:6B2640E0`)
  - `Request models.list failed` — `HTTP 403 Forbidden`: `unauthorized: not authorized to use this Copilot feature` (`x-github-request-id`: `0879:3575CB:42F5727:479BFEE:6B264195`, `x-copilot-service-request-id`: `2b920fd1-a69a-4c4f-85cc-c0e81a8175c2`)
- **What I independently verified:** Ran `Get-Command copilot` and `copilot --version` locally, checked GitHub Copilot policy/account settings at `https://github.com/settings/copilot`, and reproduced the exact `403 Forbidden` response in VS Code.
- **Final outcome:** Pinpointed the issue as an account/policy entitlement block on GitHub's side rather than a local code or install issue, and documented the exact Request IDs transparently instead of fabricating Code0 transcripts.

### Task 2: Backend API Scaffolding & Schema Validation (`server/`)
- **How AI assisted:** Helped design and implement the Express + Mongoose backend (`models/Task.js`, `routes/taskRoutes.js`, `server.js`), including trimmed/length-capped `title` validation, `priority`/`status` enums, `timestamps: true`, `GET /api/tasks` query filtering (`?status=`, `?priority=`), allow-listed `PATCH` updates with `runValidators: true`, explicit `400` / `404` handling for invalid ObjectIds and missing tasks, and `GET /api/health`.
- **What I independently verified:** Verified syntax across all backend files with `node --check`, tested Mongoose schema rules via `validateSync()` (confirming empty titles and invalid enum values are rejected, titles are trimmed, and defaults apply), and confirmed 4 Express routes registered cleanly.
- **Final outcome:** Clean, well-structured REST API with predictable status codes, proper `try/catch` error handling, and malformed-JSON middleware.

### Task 3: Debugging Local MongoDB Startup (`ECONNREFUSED 127.0.0.1:27017`)
- **How AI assisted:** When `npm start` failed with `connect ECONNREFUSED 127.0.0.1:27017`, AI helped diagnose the root cause by checking for `mongod` and `C:\Program Files\MongoDB\Server` and guiding me to test `Start-Service MongoDB` (which returned `NoServiceFoundForGivenName`).
- **What I independently verified:** Confirmed MongoDB was not installed as a Windows service, set up a working local MongoDB instance on `127.0.0.1:27017`, restarted the Express server, and verified the full MERN stack running locally at `http://localhost:5000` and `http://localhost:5173`.
- **Final outcome:** Resolved the startup failure and verified persistent task storage in MongoDB.

### Task 4: React Frontend, Glassmorphism UI & End-to-End Verification (`client/`)
- **How AI assisted:** Built the responsive React + Vite frontend (`App.jsx`, `App.css`, `index.css`) with no external UI libraries — task creation form with live character counter, status filter bar (`All`, `Todo`, `In Progress`, `Done`) with `AbortController` race-condition protection, inline `PATCH` status updates, `DELETE` actions, error/success banners, and a dark aurora glassmorphism theme.
- **What I independently verified:** Verified the production bundle compiles cleanly (`npm run build` via Vite `v6.4.6` succeeded with 0 errors), tested creating tasks across `Low`, `Medium`, and `High` priorities, updated a task's status to `Done`, confirmed live header stat counters updated accurately, and captured the screenshots in `screenshots/`. Also checked `git status` and `.gitignore` rules to confirm `server/.env`, `node_modules/`, and `client/dist/` are excluded from Git.
- **Final outcome:** Functional, visually polished full-stack application verified locally and cleanly prepared for public GitHub submission.

---

## Known Limitations

- **No Authentication / Multi-User Support**: All tasks are shared in a single workspace with no user login or ownership model.
- **No In-Place Title/Description Editing**: The UI currently supports updating task status via dropdown; full task editing would need an edit modal or inline form (the backend `PATCH /api/tasks/:id` route already supports updating `title`, `description`, `priority`, and `status`).
- **Priority Filter Not Exposed in UI**: The backend supports `?priority=` query filtering, while the frontend currently displays status filter tabs only.
- **Hardcoded API Base URL**: The client connects directly to `http://localhost:5000/api/tasks` instead of reading from a Vite environment variable (`VITE_API_URL`) or dev proxy.
- **No Pagination or Search**: All matching tasks are returned in a single query, which is ideal for lightweight tracking but not intended for very large datasets.
- **Local MongoDB Dependency**: Requires a running MongoDB instance at startup; the server exits if the initial database connection fails.
