# OpsPulse

**Incident & Deployment Management System**

OpsPulse is a MERN application for tracking application incidents, service health, and deployment activity from one operational dashboard. It is being built as a practical engineering assessment project for Frigga Cloud Labs.

> **Development status:** Phase 1 (project foundation) and Phase 2 (database models, REST API, dashboard aggregation, and backend tests) are complete and verified. The React interface is still the default Vite starter and will be replaced in Phase 3. MongoDB Atlas persistence and screenshots are not yet available.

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

Still planned for the React client:

- Responsive SaaS-style interface, reusable components, loading/empty/error states, confirmation dialogs, and notifications.

## Technology stack

**Frontend:** React, Vite, JavaScript, React Router, Axios, Recharts, Lucide React, React Hot Toast

**Backend:** Node.js, Express, JavaScript

**Database:** MongoDB, Mongoose

**Testing:** Jest, Supertest, React Testing Library, Vitest

**Security and tooling:** dotenv, Helmet, CORS, express-validator, Git, GitHub, Postman, MongoDB Atlas, Code0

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
- MongoDB Atlas cluster or a local MongoDB instance
- Git

## Local setup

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

Executed Phase 2 result (10 December 2026):

```text
Test Suites: 1 passed, 1 total
Tests:       28 passed, 28 total
```

Covered areas include service CRUD and duplicate-name conflicts, incident CRUD with populated services, search/filters/pagination, deployment CRUD and date validation, invalid ids, unsafe service deletion, malformed JSON, body-size limits, CORS rejection, unknown routes, health status, and dashboard aggregation.

Full test notes, the manual checklist, and the debugging log are in [docs/TESTING.md](docs/TESTING.md). Frontend tests are not implemented yet.

## Code0 usage

Genuine Code0 activities will be recorded in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). No interactions have been fabricated. OpenCode assistance is kept separate from Code0 documentation.

## Known limitations

- The React client is still the default Vite starter; the OpsPulse UI is Phase 3 work.
- Real MongoDB Atlas persistence has not been verified yet because no connection string is configured. Automated tests use an in-memory MongoDB.
- No screenshots, live demo URL, or frontend tests exist yet.
- The API has no authentication; it is scoped as a non-authenticated assessment application.
- Development-only tooling currently reports 19 moderate npm advisories from Jest and watcher dependencies. Production dependencies audit clean.

## Roadmap

1. Phase 1 - project initialization and environment verification. **Complete.**
2. Phase 2 - MongoDB models, REST APIs, validation, dashboard aggregation, API tests. **Complete.**
3. Phase 3 - React interface and API integration.
4. Phase 4 - end-to-end verification, bug fixes, and automated frontend tests.
5. Phase 5 - screenshots, deployment, final documentation, and submission review.
