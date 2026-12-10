# OpsPulse

**Incident & Deployment Management System**

OpsPulse is a MERN application for tracking application incidents, service health, and deployment activity from one operational dashboard. It is being built as a practical engineering assessment project for Frigga Cloud Labs.

> **Development status:** Phase 1 (workspace and project foundation) is complete. CRUD features, dashboard analytics, automated tests, screenshots, and final documentation are still in progress.

## Problem statement

Engineering teams need one reliable place to answer operational questions: Which services are unhealthy? What incidents are open? Who owns them? What was deployed recently? Spreadsheets and chat threads lose this context quickly. OpsPulse centralises that information in a structured system backed by a real database.

## Objectives

- Give teams an accurate, database-driven view of operational health.
- Make incident creation, triage, updates, and resolution straightforward.
- Keep service records and incident/deployment relationships consistent.
- Provide a searchable deployment history.
- Demonstrate clean MERN architecture, API validation, error handling, and testing.

## Planned key features

- Dashboard with incident and service statistics, recent activity, status distribution, and service health.
- Incident CRUD with severity, status, service, assignee, resolution notes, search, filters, and pagination.
- Incident details page with status and resolution updates.
- Service CRUD with environment and health status.
- Referential-integrity protection when deleting services.
- Deployment CRUD with service association, version, environment, status, deployment date, and release notes.
- Responsive SaaS-style interface, reusable components, loading/empty/error states, dialogs, and notifications.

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

### 3. Run both applications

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

Automated backend and frontend tests will be added in later phases. Test commands are already wired at the root:

```powershell
npm test
npm run test:server
npm run test:client
```

No test results are claimed until the suites have actually been executed.

## Code0 usage

Genuine Code0 activities will be recorded in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). No interactions have been fabricated. OpenCode assistance is kept separate from Code0 documentation.

## Known limitations

- Only the project foundation and API health endpoint exist at this stage.
- No live deployment URL or application screenshots are available yet.
- MongoDB connectivity requires a local instance or an Atlas connection string.

## Roadmap

1. Phase 1 - project initialization and environment verification.
2. Phase 2 - MongoDB models, REST APIs, validation, dashboard aggregation, API tests.
3. Phase 3 - React interface and API integration.
4. Phase 4 - end-to-end verification, bug fixes, and automated tests.
5. Phase 5 - screenshots, deployment, final documentation, and submission review.
