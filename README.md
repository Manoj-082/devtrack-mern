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

*Replace the placeholders below with **3–5 real development tasks** where you used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). For each task, explain how Code0 helped, what you independently verified, and the final outcome.*

### Task 1: [e.g., Component Review / Refactoring]
- **How Code0 helped:** _Placeholder — describe what you asked Code0 and what it suggested._
- **What I independently verified:** _Placeholder — describe how you tested/checked the code yourself._
- **Final outcome:** _Placeholder — describe what changed and the result._

### Task 2: [e.g., Backend API Validation & Edge Cases]
- **How Code0 helped:** _Placeholder — describe what you asked Code0 and what it suggested._
- **What I independently verified:** _Placeholder — describe how you tested/checked the code yourself._
- **Final outcome:** _Placeholder — describe what changed and the result._

### Task 3: [e.g., Debugging / Error Handling]
- **How Code0 helped:** _Placeholder — describe what you asked Code0 and what it suggested._
- **What I independently verified:** _Placeholder — describe how you tested/checked the code yourself._
- **Final outcome:** _Placeholder — describe what changed and the result._

### Task 4: [e.g., Testing Workflows & Documentation]
- **How Code0 helped:** _Placeholder — describe what you asked Code0 and what it suggested._
- **What I independently verified:** _Placeholder — describe how you tested/checked the code yourself._
- **Final outcome:** _Placeholder — describe what changed and the result._

---

## Known Limitations

- **No Authentication / Multi-User Support**: All tasks are shared in a single workspace with no user login or ownership model.
- **No In-Place Title/Description Editing**: The UI currently supports updating task status via dropdown; full task editing would need an edit modal or inline form (the backend `PATCH /api/tasks/:id` route already supports updating `title`, `description`, `priority`, and `status`).
- **Priority Filter Not Exposed in UI**: The backend supports `?priority=` query filtering, while the frontend currently displays status filter tabs only.
- **Hardcoded API Base URL**: The client connects directly to `http://localhost:5000/api/tasks` instead of reading from a Vite environment variable (`VITE_API_URL`) or dev proxy.
- **No Pagination or Search**: All matching tasks are returned in a single query, which is ideal for lightweight tracking but not intended for very large datasets.
- **Local MongoDB Dependency**: Requires a running MongoDB instance at startup; the server exits if the initial database connection fails.
