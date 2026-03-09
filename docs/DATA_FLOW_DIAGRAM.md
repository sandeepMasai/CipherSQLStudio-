# Data-Flow Diagram (Hand-Drawn)

**Requirement:** Draw this flow by hand and include the image in the repo (e.g. `docs/data-flow-diagram.jpg` or `docs/data-flow-diagram.png`).

## Execute Query flow

1. **User** clicks the "Execute query" button in the Assignment Attempt page.
2. **Frontend (React)** reads the current SQL from the Monaco editor state.
3. **Frontend** sends `POST /api/execute` with body `{ "sql": "<user's SQL>" }`.
4. **Backend (Express)** receives the request; route handler in `routes/execute.js`.
5. **Backend** runs `validateQuery(sql)` (single SELECT/WITH only, no DDL/DML).
6. If invalid → backend responds with `400` and error message → frontend shows error in Results panel.
7. If valid → backend calls `query(sql)` on the PostgreSQL sandbox pool (`db/postgres.js`).
8. **PostgreSQL** executes the query and returns rows + metadata.
9. **Backend** responds with `200` and `{ rows, rowCount, columns }`.
10. **Frontend** updates React state with the result (`setResult({ type: 'success', ...data })`).
11. **Frontend** re-renders; Results panel shows the data in `<ResultsTable>` (table with headers and rows).

Label each step in your diagram (User, Frontend, API call, Backend, DB, State update, Result display).
