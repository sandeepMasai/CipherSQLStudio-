# CipherSQLStudio

A browser-based SQL learning platform where students practice SQL against pre-configured assignments with real-time execution and LLM-powered hints.

## Features

- **Assignment listing** – Browse assignments with difficulty, title, and description
- **Attempt interface** – Question panel, sample data viewer, SQL editor (Monaco), results table
- **Query execution** – Run SELECT queries against PostgreSQL sandbox with validation
- **Get hint** – LLM integration that returns guidance only (no full solutions)

## Tech Stack

| Layer      | Technology        |
|-----------|-------------------|
| Frontend  | React 18, Vite    |
| Styling   | Vanilla SCSS (mobile-first, BEM-style) |
| Editor    | Monaco Editor     |
| Backend   | Node.js, Express  |
| Sandbox   | PostgreSQL        |
| Persistence | MongoDB         |
| Hints     | OpenAI-compatible API (e.g. OpenAI, Gemini) |

## Project structure

```
├── frontend/          # React app
│   ├── src/
│   │   ├── api/       # API client
│   │   ├── components/
│   │   ├── pages/
│   │   └── styles/    # SCSS (variables, mixins, partials)
│   └── ...
├── backend/           # Express API
│   ├── src/
│   │   ├── db/        # PostgreSQL & MongoDB
│   │   ├── routes/    # assignments, execute, hints
│   │   └── utils/     # query validator
│   └── scripts/      # seed DB, init sandbox SQL
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL (for sandbox)
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set SANDBOX_DATABASE_URL, MONGODB_URI, OPENAI_API_KEY (or other LLM)
npm install
```

Create the sandbox database and load sample tables:

```bash
# Create DB: createdb cipher_sandbox (or use your URL)
psql $SANDBOX_DATABASE_URL -f scripts/init-sandbox.sql
```

Seed MongoDB with assignments:

```bash
node scripts/seed-assignments.js
```

Start the API:

```bash
npm run dev
```

Runs at `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`. Vite proxies `/api` to the backend.

### Environment variables

See `backend/.env.example`. Required:

- `SANDBOX_DATABASE_URL` – PostgreSQL connection string for the sandbox
- `MONGODB_URI` – MongoDB connection (e.g. `mongodb://localhost:27017` or Atlas URI)
- `OPENAI_API_KEY` (or `LLM_API_KEY`) – for the hints endpoint

Optional: `OPENAI_API_URL`, `LLM_MODEL`, `PORT`, `FRONTEND_ORIGIN`, `MONGODB_DB`.

## Data-flow diagram (compulsory)

You must provide a **hand-drawn** data-flow diagram for the “Execute Query” flow:

1. User clicks **Execute query** in the browser.
2. Frontend sends `POST /api/execute` with `{ sql }`.
3. Backend validates the SQL (single SELECT/WITH, no DDL/DML).
4. Backend runs the query against PostgreSQL (sandbox).
5. Backend returns `{ rows, rowCount, columns }`.
6. Frontend updates state and renders the results table.

Include: API calls, database access, and state updates. Keep the diagram and add it to the repo (e.g. `docs/data-flow-diagram.jpg` or in the README).

## Security

- Only **SELECT** (and **WITH … SELECT**) is allowed; DROP, INSERT, UPDATE, etc. are blocked.
- Only a single statement is allowed (no `;`-chained commands).
- System catalogs (`pg_*`) are disallowed.
- Table names in the backend are taken from assignment metadata (MongoDB), not from user input.

## License

MIT (or as required by your assignment).
