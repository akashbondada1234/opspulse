# OpsPulse

**Incident & Deployment Management System**

OpsPulse is a MERN application for tracking application incidents, service health, and deployment activity from one operational dashboard. It was built as a practical engineering assessment project for Frigga Cloud Labs.

Repository: https://github.com/akashbondada1234/opspulse

> **Status:** All five phases are complete: foundation, REST API, React interface, verification, and final documentation. CRUD workflows, filters, validation, notifications, and responsive layouts were exercised in a browser against the live API. Persistence was verified against a local Docker MongoDB instance, including API and database restarts. Automated tests pass (28 backend, 20 frontend). Three genuine Code0 sessions are documented. A hosted demo URL has not been deployed; screenshots and the local run instructions provide the demonstration.

## Problem statement

Engineering teams need one reliable place to answer operational questions: Which services are unhealthy? What incidents are open? Who owns them? What was deployed recently? Spreadsheets and chat threads lose this context quickly. OpsPulse centralises that information in a structured system backed by a real database.

## Objectives

- Give teams an accurate, database-driven view of operational health.
- Make incident creation, triage, updates, and resolution straightforward.
- Keep service records and incident/deployment relationships consistent.
- Provide a searchable deployment history.
- Demonstrate clean MERN architecture, API validation, error handling, and testing.

## Key features

Implemented in the API:

- Dashboard statistics calculated from MongoDB: total, open, investigating, resolved, and critical incidents; total services; incident status and severity distributions; service health distribution; recent incidents and deployments.
- Incident CRUD with severity, status, service reference, assignee, resolution notes, title search, filters, and pagination.
- Service CRUD with environment and health status, case-insensitive unique names, and referential-integrity protection against unsafe deletion.
- Deployment CRUD with service association, version, environment, status, deployment date, release notes, search, filters, and pagination.
- Input validation with `express-validator` and Mongoose schema rules.
- Centralised error handling with consistent JSON responses and safe messages.
- Health endpoint reporting application, server, and database connectivity.

Implemented in the React client:

- Dashboard with stat cards, an incident status donut, a severity bar chart, recent incidents and deployments, and a service health breakdown.
- Incidents list with debounced title search, severity/status/service filters, pagination, create/edit modals, and delete confirmation.
- Incident details page with status and resolution updates, metadata, and a timeline.
- Services list with search and environment/health filters plus create, edit, and delete.
- Deployments list with search and service/environment/status filters, pagination, and create/edit/delete.
- Client-side validation mirrored from the API, server field-error mapping, loading skeletons, empty states, retryable error states, toast notifications, and a 404 page.
- Responsive layout with a collapsible sidebar, accessible dialogs, focus handling, and a skip link.

## Technology stack

**Frontend:** React, Vite, JavaScript, React Router, Axios, Recharts, Lucide React, React Hot Toast

**Backend:** Node.js, Express, JavaScript

**Database:** MongoDB, Mongoose

**Testing:** Jest, Supertest, React Testing Library, Vitest

**Security and tooling:** dotenv, Helmet, CORS, express-validator, Git, GitHub, Postman, Docker, Code0

## Architecture

The client and API are separate applications. React talks to Express only through a central Axios service. Express follows a model/controller/route/middleware structure. Mongoose models own schema validation and references; controllers own business rules; routes stay thin.

```text
React pages/components
        |
        v
Axios service (client/src/services/api.js)
        |
        v
Express routes -> validation middleware -> controllers -> Mongoose models -> MongoDB
                                      |
                                      v
                            central error middleware
```

Backend responsibilities:

- `models/` — Mongoose schemas, enums, indexes, and references.
- `controllers/` — CRUD rules, relationship checks, aggregation.
- `routes/` — endpoint definitions only.
- `middleware/` — request validation, 404 handling, central error handling.
- `validators/` — `express-validator` rules per resource.
- `utils/` — async wrapper, pagination, regex escaping, shared constants.

Frontend responsibilities:

- `pages/` — route-level screens, lazily loaded with code splitting.
- `components/common/` — buttons, modals, confirmations, pagination, and state components.
- `components/<resource>/` — resource tables, forms, and dashboard widgets.
- `hooks/` — async data loading and debounced search.
- `services/api.js` — the single Axios instance and endpoint functions; response errors are normalised here.
- `styles/` — design tokens, layout, and page styles.

## Database design

**Service**

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, 2–80 chars, case-insensitive unique index |
| `description` | String | Optional, max 500 chars |
| `environment` | Enum | `Development`, `Staging`, `Production` |
| `healthStatus` | Enum | `Operational`, `Degraded`, `Down`, `Maintenance` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

**Incident**

| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | Required, 3–120 chars |
| `description` | String | Required, 10–2000 chars |
| `severity` | Enum | `Critical`, `High`, `Medium`, `Low` |
| `status` | Enum | `Open`, `Investigating`, `Resolved` |
| `service` | ObjectId | Required reference to `Service` |
| `assignedTo` | String | Optional, max 80 chars |
| `resolutionNotes` | String | Optional, max 2000 chars |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

**Deployment**

| Field | Type | Notes |
| --- | --- | --- |
| `service` | ObjectId | Required reference to `Service` |
| `version` | String | Required, max 50 chars |
| `environment` | Enum | `Development`, `Staging`, `Production` |
| `status` | Enum | `Successful`, `Failed`, `In Progress`, `Rolled Back` |
| `releaseNotes` | String | Optional, max 2000 chars |
| `deployedAt` | Date | Required, defaults to now |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

Indexes cover common filters and sort orders, including incident status/severity, service and creation date, and deployment date.

## API documentation

Full endpoint reference, query parameters, payloads, and status codes: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Application and database health |
| `GET/POST /api/incidents` | List or create incidents |
| `GET/PUT/DELETE /api/incidents/:id` | Read, update, or delete an incident |
| `GET/POST /api/services` | List or create services |
| `GET/PUT/DELETE /api/services/:id` | Read, update, or delete a service |
| `GET/POST /api/deployments` | List or create deployments |
| `GET/PUT/DELETE /api/deployments/:id` | Read, update, or delete a deployment |
| `GET /api/dashboard/stats` | Database-driven dashboard statistics |

## Screenshots

Captured from the running application with seeded demo data on 10 December 2026. The browser viewport was 874 px wide, so the layout is shown in its responsive (collapsed sidebar) form.

| Dashboard | Incidents |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Incidents list](screenshots/incidents-list.png) |

| Incident details | Services |
| --- | --- |
| ![Incident details](screenshots/incident-details.png) | ![Services list](screenshots/services-list.png) |

| Deployments | Create incident form |
| --- | --- |
| ![Deployments list](screenshots/deployments-list.png) | ![Create incident](screenshots/incident-create-modal.png) |

The genuine Code0 session recorded in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md):

| Code0 chat in VS Code |
| --- |
| ![Code0 chat](screenshots/code0-chat.png) |

## Repository structure

```text
opspulse/
|-- client/          React application
|-- server/          Express API and MongoDB models
|-- docs/            API, testing, and Code0 documentation
|-- screenshots/     Application screenshots
|-- package.json     Root development scripts
`-- README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB: a local server, a Docker container, or a hosted connection string
- Git
- Optional: Docker Desktop, if you want the same local database used during verification

## Local setup

### 0. Clone the repository

```powershell
git clone https://github.com/akashbondada1234/opspulse.git
cd opspulse
```

### 1. Install dependencies

From the repository root in Windows PowerShell:

```powershell
npm install
npm run install:all
```

### 2. Configure the API

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` and provide your own MongoDB connection string. Never commit this file.

To run the same local database used for the verification described below:

```powershell
docker volume create opspulse-mongo-data
docker run -d --name opspulse-mongo -p 127.0.0.1:27017:27017 -v opspulse-mongo-data:/data/db mongo:7
```

Then use `MONGODB_URI=mongodb://127.0.0.1:27017/opspulse`. The named volume keeps data across container restarts.

### 3. Seed optional demo data

The seed script is clearly labelled as demo data. It is disabled when `NODE_ENV=production` and refuses to overwrite existing records unless you pass `--reset`.

```powershell
npm run seed
```

This creates 5 services, 6 incidents, and 6 deployments for local testing. To replace existing local data:

```powershell
npm run seed -- --reset
```

### 4. Run both applications

```powershell
npm run dev
```

- React: `http://localhost:5173`
- API health check: `http://localhost:5000/api/health`

Individual commands:

```powershell
npm run dev:server
npm run dev:client
```

## Environment variables

`server/.env`

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

The Vite development server proxies `/api` requests to the API. For separately hosted frontends, set `VITE_API_URL` in `client/.env`.

## Testing

Backend tests use Jest, Supertest, and `mongodb-memory-server`. They exercise the real Express app and a real MongoDB instance without touching your development data.

```powershell
npm run test:server
```

Latest run (11 December 2026):

```text
Test Suites: 1 passed, 1 total
Tests:       28 passed, 28 total
```

Covered areas include service CRUD and duplicate-name conflicts, incident CRUD with populated services, search/filters/pagination, deployment CRUD and date validation, invalid ids, unsafe service deletion, malformed JSON, body-size limits, CORS rejection, unknown routes, health status, and dashboard aggregation.

Frontend tests use Vitest and React Testing Library:

```powershell
npm run test:client
```

Latest run (11 December 2026): 5 test files and 20 tests passed, covering formatting helpers, badges, pagination, the data hook, and incident form validation and payloads.

Run both suites from the repository root:

```powershell
npm test
```

Real persistence was verified against the local Docker MongoDB container: records created through the API remained readable after stopping and restarting the API and after restarting the database container. A referenced service returned `409` on delete, and probe records were removed afterwards.

Full test notes, the manual checklist, the real-MongoDB verification log, the browser verification log, and the debugging log are in [docs/TESTING.md](docs/TESTING.md). Phase 3 was additionally exercised end to end in a browser against a live API: services, incidents, and deployments were each created, edited, and deleted, and search, filters, validation, confirmations, toasts, empty states, and error states were checked.

## AI development experience (Code0)

Code0 (the CodeZero VS Code extension) was installed, signed in with Frigga, and connected to the GitHub Copilot CLI. I used it for application understanding, error-path tracing, and test review, and I treated every answer as a claim to check rather than as code to paste. Three specific tasks are documented:

| Task | How Code0 helped | What I independently verified | Final outcome |
| --- | --- | --- | --- |
| Understanding the React-to-Express request flow | Searched the workspace with `rg` and file reads, then named the entry points, Axios service, Vite proxy, routes, controllers, and models | Read the same files and observed a live `GET /api/services` through the Vite proxy returning seeded data | Flow confirmed; corrected two of my own assumptions about the Axios interceptor and StrictMode double-fetching |
| Tracing duplicate-service error handling | Located the validator, `ensureUniqueName` in the controller, the error middleware, and the form's error mapping | Sent a duplicate `POST` and received `409` with the exact message; read `ServiceForm.jsx` to confirm the form-level alert | Confirmed uniqueness is a controller rule, not a validator rule, and that the 409 carries no field-level `errors` array |
| Reviewing service API test coverage | Compared `server/tests/api.test.js` with `serviceController.js` and ranked three uncovered behaviors by risk | Reproduced each claim live: case-variant self-rename `200`, deleting a missing id `404`, and `?search=payments` returning one row | All three gaps were real and are recorded as test backlog; the existing 28 tests still pass |

Exact prompts, Code0's verbatim answers, tool counts, durations, and verification steps are in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). A screenshot of the first session is in `screenshots/code0-chat.png`.

Code0 was not used to generate application code, and no answer was accepted without independent verification. OpenCode assistance is kept separate from Code0 documentation.

## Known limitations

- Persistence was verified against a local Docker MongoDB 7 instance, not a hosted MongoDB Atlas cluster. No hosted demo URL has been deployed.
- Automated frontend coverage is 20 component and hook tests; full-page flows remain covered by the manual browser verification.
- Screenshots were captured at a 874 px viewport, so they show the responsive layout rather than a wide desktop layout.
- The API has no authentication; it is scoped as a non-authenticated assessment application.
- Code0 is installed and was used for three recorded sessions, but the repository was not indexed into its team graph (the Graph view reports `0 nodes`). Code0 chat worked through local file search instead. See [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).
- Development-only tooling currently reports 19 moderate npm advisories from Jest and watcher dependencies. Production dependencies audit clean.

## Roadmap

1. Phase 1 - project initialization and environment verification. **Complete.**
2. Phase 2 - MongoDB models, REST APIs, validation, dashboard aggregation, API tests. **Complete.**
3. Phase 3 - React interface and API integration. **Complete.**
4. Phase 4 - end-to-end verification, bug fixes, real-database persistence checks, and automated frontend tests. **Complete.**
5. Phase 5 - screenshots, final documentation, and submission review. **Complete.** A hosted deployment is not included; the app runs locally against MongoDB and can be deployed to any Node host by setting `MONGODB_URI`, `CLIENT_URL`, and `VITE_API_URL`.
