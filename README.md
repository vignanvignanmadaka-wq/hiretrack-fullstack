# HireTrack — Full-Stack Job Application & ATS Resume Matcher

[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=111827)](https://react.dev/)
[![Express.js](https://img.shields.io/badge/Express-4-111827?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Node Test](https://img.shields.io/badge/Tests-node%3Atest-339933?style=flat-square&logo=nodedotjs&logoColor=white)](backend/tests/api.test.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](LICENSE)

A full-stack portfolio project built with a **React + Vite frontend** and an **Express.js REST API backend** featuring JWT authentication, a 5-stage Kanban job pipeline, live metrics, and an ATS resume-to-job-description keyword analyzer.

```mermaid
flowchart LR
  UI["React 18 + Vite UI"] -->|"Bearer JWT"| API["Express 4 REST API"]
  API --> Auth["scrypt + HS256 JWT Auth"]
  API --> Pipeline["5-Stage Kanban CRUD + Stats"]
  API --> ATS["ATS Resume vs. JD Keyword Scorer"]
  API --> Store["JSON Store / SQL DDL Schema"]
```

## Architecture

| Layer | Tech Stack | Highlights |
| --- | --- | --- |
| **Frontend** | React 18, Vite, CSS3 | Auth screen + Demo login, 5-column Kanban board, live search, pipeline metrics, ATS keyword match UI |
| **Backend** | Node.js, Express 4, Crypto (`scrypt` + HMAC-SHA256 JWT) | Stateless Bearer JWT auth, RESTful CRUD routes, input validation, ATS keyword extraction engine |
| **Database** | Relational SQL schema (`backend/database/schema.sql`) + JSON persistence | PostgreSQL/SQLite-ready schema (`users`, `applications`, `ats_scans`) with zero-dependency local JSON store (`backend/data/hiretrack.json`) |
| **Tests** | Node built-in test runner (`node:test`) | End-to-end API integration test covering auth, CRUD, stats, and ATS matching (`backend/tests/api.test.js`) |

## Project Structure

```text
hiretrack-fullstack/
├── backend/
│   ├── database/schema.sql         # PostgreSQL / SQLite DDL schema
│   ├── src/
│   │   ├── app.js                  # Express app, CORS, routes, error handler
│   │   ├── server.js               # HTTP server entrypoint
│   │   ├── middleware/authMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js       # POST /api/auth/register, /login, GET /me
│   │   │   ├── applicationRoutes.js# CRUD + /api/applications/stats
│   │   │   └── atsRoutes.js        # POST /api/ats/analyze, GET /history
│   │   ├── store/dataStore.js      # Seed data & persistence layer
│   │   └── utils/
│   │       ├── auth.js             # scrypt password hashing & JWT signing/verification
│   │       └── atsMatcher.js       # Resume vs. JD keyword extraction & scoring
│   └── tests/api.test.js
└── frontend/
    ├── index.html
    ├── vite.config.js              # Dev proxy `/api` -> `http://localhost:5000`
    └── src/
        ├── App.jsx
        ├── api/client.js           # Fetch wrapper with JWT Bearer header
        └── components/
            ├── AuthView.jsx
            ├── StatsBar.jsx
            ├── KanbanBoard.jsx
            └── AtsAnalyzer.jsx
```

## API Endpoints

- `GET /api/health` — Service health check
- `POST /api/auth/register` — Register user and receive JWT
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/applications?status=...&q=...` — List & filter applications
- `GET /api/applications/stats` — Pipeline counts and response rate
- `POST /api/applications` — Create application
- `PATCH /api/applications/:id` — Update application details or Kanban stage
- `DELETE /api/applications/:id` — Delete application
- `POST /api/ats/analyze` — Score resume text against a job description

## Running Locally

### 1. Prerequisites
Install **Node.js (v18+ LTS)** from https://nodejs.org/

### 2. Start the Backend API
```bash
cd backend
cp .env.example .env
npm install
npm test
npm run dev
```

### 3. Start the Frontend (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` and click **Demo User Login** (`demo@hiretrack.dev`) or register a new account.
