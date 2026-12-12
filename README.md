# OpsBoard

OpsBoard is a lightweight incident command center for small engineering teams. It gives responders one place to report service disruptions, track investigation progress, and record resolution.

## Features

- Responsive incident-command dashboard with live totals for open, investigating, and resolved incidents
- Report and edit incidents with required title and service, severity, and a 1,000-character description
- Move incidents through the guarded workflow: **Open → Investigating → Resolved**, with a reopen path
- Search incidents by title or service, filter by status and severity, and sort by newest, oldest, or severity
- Delete incidents with a confirmation step
- Validation, loading/empty/error states, and clear action feedback
- REST API backed by MongoDB and an automated Node test suite

## Technology

- **MongoDB** and **Mongoose**
- **Express 5** and **Node.js**
- **React 19** and **Vite**
- **node:test** and **Supertest**

## Architecture

```text
React + Vite
    │ /api (Vite development proxy)
    ▼
Express routes → controllers → Mongoose model
    │
    ▼
MongoDB
```

### API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/incidents?search=&status=&severity=` | Search and filter the latest 100 incidents |
| `GET` | `/api/incidents/stats` | Get counts by workflow status |
| `POST` | `/api/incidents` | Create an incident |
| `PUT` | `/api/incidents/:id` | Update incident details |
| `PATCH` | `/api/incidents/:id/status` | Apply an allowed status transition |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

## Requirements

- Node.js **20.19+ or 22.12+** (Vite 8 requires `^20.19.0 || >=22.12.0`)
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Setup and run (Windows PowerShell)

Use `npm.cmd` in PowerShell if its execution policy blocks the `npm.ps1` launcher. On macOS, Linux, or Command Prompt, use `npm` instead.

1. Start MongoDB Community Server (or prepare an Atlas database).
2. In a terminal, configure and start the API:

   ```powershell
   cd .\server
   Copy-Item .env.example .env
   # Edit .env and set MONGO_URI if your MongoDB URL differs from the local default.
   npm.cmd install
   npm.cmd run dev
   ```

3. In a **second** terminal, start the React app:

   ```powershell
   cd .\client
   npm.cmd install
   npm.cmd run dev
   ```

4. Open the Vite URL printed in the client terminal (normally `http://localhost:5173`).

Do not commit `.env` or publish database credentials. For a production frontend, configure the API URL and deployment environment for your host; the Vite proxy in this project is for local development.

## Testing and production build

The API tests cover the workflow rules, required-field validation, invalid IDs, malformed JSON, and unknown routes. They do not require a running MongoDB instance.

```powershell
cd .\server
npm.cmd test

cd ..\client
npm.cmd run build
```

For a manual end-to-end check, create an incident, search and filter it, edit it, move it to investigating, resolve it, and reopen it. Verify the dashboard counts change after each status update.

## Screenshots / demo

The screenshots show the incident form, inbox, workflow updates, and filtered empty state.

![Incident inbox showing open and resolved reports](./screenshots/open-and-resolved-incidents.png)

![Report incident form](./screenshots/report-incident-form.png)

![Incident moved to investigating](./screenshots/incident-investigating.png)

![Incident moved to resolved](./screenshots/incident-resolved.png)

![Investigating filter with no matching incidents](./screenshots/investigating-filter-no-results.png)

## Code0 development activity log

The assessment asks for 3–5 specific Code0 activities. Record your **actual** Code0 sessions below, including what you asked, what you independently checked, and the result. Do not claim a task or verification you did not perform.

| Activity | How Code0 helped | What I independently verified | Outcome |
|---|---|---|---|
| Explain the incident lifecycle from report to resolution | Traced the workflow across the React form, API controller, Mongoose model, status transitions, and dashboard. | Compared the explanation with the cited source files and ran `npm.cmd test` (5 tests passed), including workflow-transition and validation cases. The report-and-resolve workflow was also exercised in the app. | The explanation matched the implemented lifecycle and identified scope limits such as the 100-incident cap and lack of comments or audit history. |
| Explain search and severity filtering | Described case-insensitive substring search across title and service, exact severity matching, combined filters, debounce, and clearing filters. | Checked the frontend filter state and debounce in `client/src/App.jsx` and the title/service and severity query construction in `server/src/controllers/incidentController.js`. Live API requests for `search=payment` and `severity=critical` returned HTTP 200 with no matching records; browser-control verification was not completed. | Confirmed the documented filter logic matches the implementation. The API accepted both requests, but populated-result behavior through browser controls remains unverified. |
| Explain server validation and API error handling | Traced editable-field allowlisting, Mongoose constraints, JSON parsing, invalid-ID checks, status-transition conflicts, and missing-incident responses. | Reviewed `server/src/controllers/incidentController.js`, `server/src/middleware/errorHandler.js`, and `server/tests/api.test.js`; ran `npm.cmd test` (5 passed). Confirmed the transition test covers the helper directly, not the endpoint's HTTP 409 response. | The explanation matched the implementation. Identified that the 409 endpoint response is not directly covered by the current tests. |
| Create a manual incident-workflow test checklist | Generated a checklist covering reporting, required fields, editing, investigation, resolution, reopening, count updates, and persistence after refresh. | Ran the checklist in the app using a disposable incident and confirmed the requested workflow works. | Confirmed the main incident lifecycle and dashboard counts work end to end. |
| Verify setup instructions against project configuration | Compared the README run commands, package scripts, environment example, and Vite API proxy; flagged an outdated Node.js minimum and the fixed proxy port. | Checked the Vite 8.4.2 engine requirement (`^20.19.0 || >=22.12.0`), both package scripts, `server/.env.example`, and `client/vite.config.js`. Updated this README to correct the Node.js minimum and document the fixed proxy-port caveat. | Confirmed the setup commands and default port configuration align; the documentation now reflects Vite's actual Node.js requirement. |

## Known limitations

- No authentication or role-based access; anyone who can reach the API can modify incidents.
- The list endpoint returns at most the latest 100 matching incidents; pagination is not implemented.
- No incident comments, assignment, notifications, or audit history.
- Concurrent edits use last-write-wins behavior.
- The Vite development proxy targets `http://localhost:5000`; changing the API `PORT` requires updating `client/vite.config.js`.
