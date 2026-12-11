# Testing and Debugging

## Current status

- **Phase 2 backend automated suite:** executed successfully on 10 December 2026.
- **Result:** 28 tests passed across 1 suite.
- **Phase 3 browser verification:** executed against a live API and ephemeral MongoDB on 10 December 2026.
- **Frontend automated tests:** 20 tests passed across 5 files on 10 December 2026.
- **Real MongoDB persistence:** verified against a local Docker MongoDB 7 instance on 10 December 2026, including survival of an API restart and a database container restart.

No passing result is claimed unless the command was actually run.

## Automated backend tests

### Command

```powershell
cd server
npm test
```

Root shortcut:

```powershell
npm run test:server
```

### Test environment

- Jest with Supertest
- `mongodb-memory-server` for an isolated MongoDB instance
- Executed with `--runInBand`
- Test database is cleared after every test
- Unique indexes are initialized before tests run

The first run downloads a MongoDB binary for `mongodb-memory-server` (about 880 MB in this environment), which can take several minutes. The Jest timeout is set to 180 seconds to accommodate that cold start; later runs take a few seconds.

### Covered workflows

| Area | Coverage |
| --- | --- |
| Health | Connected database status and response shape |
| Route handling | Unknown route returns a consistent `404` |
| Security | Unapproved CORS origin returns `403` |
| Request parsing | Malformed JSON returns `400`; body over 100 KB returns `413` |
| Services | Create, list, filter, update, delete, duplicate-name conflict |
| Service integrity | Referenced services cannot be deleted |
| Incidents | Create, detail, update, delete, populated service |
| Incident validation | Required fields, enums, invalid service relationship, invalid ids |
| Incident queries | Search, severity filter, status filter, pagination, literal regex characters |
| Deployments | Create, list, filter, search, update, delete |
| Deployment validation | Invalid date, missing service, invalid id |
| Dashboard | Counts, status distribution, severity distribution, service health, recent activity |

### Actual result

```text
Test Suites: 1 passed, 1 total
Tests:       28 passed, 28 total
Snapshots:   0 total
Time:        ~4.2 s
```

## Test design notes

- Controllers are tested through the real Express app and real HTTP semantics using Supertest, not mocked database calls.
- Tests create records through Mongoose directly only to prepare state; API mutations are exercised through the API.
- Filters and dashboard statistics are verified against known seeded records.
- The unique service-name test also verifies case-insensitive duplicate handling.
- Search tests include a literal `(` to verify that user input is escaped before being converted to a regular expression.

## Debugging log

### MongoDB handshake failed under Jest

The first automated run failed during test-database setup with:

```text
MongooseServerSelectionError: Missing required sub-document 'driver' in the client metadata document
```

The same MongoDB memory instance connected normally outside Jest. The MongoDB 7 driver used by Mongoose loads its default OS adapter through a dynamic `import()`, which the Jest CommonJS VM did not support in this environment. The driver's client metadata was therefore empty and the MongoDB server rejected the handshake.

**Fix:** the test setup supplies Node's built-in `os` module through the driver's `runtimeAdapters` option. The application runtime is unaffected. After the fix, all 28 tests passed.

This is a test-environment compatibility issue, not a production database issue.

## Seed script verification

The demo seed script was executed against a real ephemeral MongoDB instance (not mocked) on 10 December 2026. It connected, inserted the demo records, and disconnected cleanly.

```text
Demo data seeded: 5 services, 6 incidents, 6 deployments.
services=5 incidents=6 deployments=6
incident.service=Payments API
deployment.service=Payments API
```

The final two lines confirm that the inserted incidents and deployments were stored with valid service references and that Mongoose population resolves them correctly. The script also refuses to run when `NODE_ENV=production` and requires `--reset` before replacing existing local records.

## Real MongoDB persistence verification (performed 10 December 2026)

Environment: Docker Desktop 29.10.1, container `opspulse-mongo` running `mongo:7` on `127.0.0.1:27017` with the named volume `opspulse-mongo-data`, Express API on port 5000, `server/.env` pointing at `mongodb://127.0.0.1:27017/opspulse`. The demo seed was loaded into this database, not into an in-memory instance.

### Procedure and results

| Check | Observed result |
| --- | --- |
| Health with real MongoDB | `GET /api/health` returned `200` with `database: connected`, `server: running` |
| Seed against Docker MongoDB | `Demo data seeded: 5 services, 6 incidents, 6 deployments.` |
| Create service | `POST /api/services` returned a persisted record with a MongoDB ObjectId |
| Create incident | `POST /api/incidents` linked to the new service; populated service returned |
| Create deployment | `POST /api/deployments` linked to the same service; validation rejected an invalid status with field details |
| Referenced-service delete | `DELETE /api/services/:id` returned `409` while incident and deployment referenced it |
| API restart | API process stopped and started again; service, incident, and deployment were all readable by id afterwards |
| Database restart | `docker restart opspulse-mongo`; records were still readable after the container returned to service |
| Dashboard aggregation | `/api/dashboard/stats` returned 6 incidents, 2 open, 2 investigating, 2 resolved, 2 critical, 5 services after the probe records were removed |
| Cleanup | Probe incident, deployment, and service were deleted; collection counts returned to the seeded state |

The probe records were removed after verification, so the database contains only the documented demo data. The Docker volume remains outside the repository and is not committed.

## Manual API checklist

Completed against the real MongoDB instance described above unless noted.

- [x] Start the API with a real `.env` and verify `/api/health` returns `200`.
- [x] Create a service and confirm it survives an API restart in MongoDB.
- [x] Create an incident linked to that service.
- [x] Verify populated service data in the incident response.
- [x] Filter incidents by search, severity, status, and service (covered by automated tests and Phase 3 browser run).
- [x] Record a deployment and verify deployment history ordering (recent-deployment ordering covered by the dashboard response).
- [x] Attempt to delete a referenced service and verify `409`.
- [x] Delete the dependent records and confirm the service can then be deleted.
- [x] Verify dashboard numbers match the records in MongoDB.
- [x] Verify error responses never contain a stack trace.

## Phase 3 browser verification (performed 10 December 2026)

Environment: ephemeral `mongodb-memory-server` on port 27018, Express API on port 5000, Vite dev server on port 5173, browser viewport 874 px wide. Demo data was seeded with the project's seed script.

### Static checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `npm run lint` (client) | Clean, no warnings |
| Production build | `npm run build` (client) | Build succeeded, routes code-split |

### Workflow results

| Workflow | Observed result |
| --- | --- |
| API health | `GET /api/health` returned `200` with `database: connected` |
| Dashboard data | Stats returned 6 incidents, 2 open, 2 investigating, 2 resolved, 2 critical, 5 services |
| Dashboard charts | Donut rendered 3 sectors with correct counts; severity bars matched the distribution |
| Incident list | 6 rows with populated service names, badges, and pagination summary |
| Incident search | Searching `checkout` returned 1 matching incident; clearing restored all 6 |
| Incident validation | Submitting an empty form showed title, service, and description field errors without closing the dialog |
| Incident create | Created through the UI; API returned the record with `Critical` severity, `Investigating` status, and the selected service |
| Incident detail update | Status changed to `Resolved` with notes; API and UI both reflected the change, and the save button disabled again |
| Incident edit | Severity changed to `High` and assignee updated; detail view refreshed with new values |
| Incident delete | Confirmation dialog showed the record title; delete removed it and the list returned to 6 rows |
| Service create/edit/delete | Created `QA Verification Service`, changed health to `Operational`, deleted it; API count confirmed 0 after deletion |
| Service delete confirmation | Cancel kept the row; confirming removed it |
| Deployment list | 6 rows with versions, environments, statuses, and dates |
| Deployment create | Created `v9.9.9-qa` with `Failed` status; API returned the populated service |
| Deployment status filter | `Failed` filter returned the 2 expected deployments |
| Deployment edit | Changed status to `Successful`; API confirmed the update |
| Deployment delete | Removed `v9.9.9-qa`; list returned to 6 rows |
| Empty state | A search with no matches showed the "No incidents match these filters" state with an action |
| Invalid incident link | `/incidents/123` showed "Incident not found" without a retry loop |
| Not-found route | Unknown path rendered the 404 page with working links |
| Mobile navigation | Hamburger opened the sidebar with an overlay; clicking the overlay closed it |

### Defects found and fixed during verification

1. **Incidents page crash — `TypeError: Cannot read properties of null (reading 'map')`.** The async data hook initialises `data` to `null`, and destructuring defaults (`{ data: services = [] }`) only apply to `undefined`. The services list was therefore `null` on first render. Fixed by defaulting the value explicitly (`serviceData ?? []`) in the incidents list, incident detail, and deployments pages.
2. **Status donut missing in screenshots.** Recharts mount animation left the pie in its initial state when captures were taken. Charts now render with `isAnimationActive={false}`, producing stable output.
3. **Invalid-id detail view showed raw "Validation failed".** The detail page now treats `404` and an `id` validation `400` as "Incident not found" with a clear explanation.
4. **Lint warnings from setState-in-effect.** Form reset, page reset, and filtering effects were refactored to derived state and event handlers, removing the warnings.

## Automated frontend tests

### Command

```powershell
cd client
npm test
```

Root shortcut:

```powershell
npm run test:client
```

### Environment

- Vitest with the jsdom environment
- React Testing Library and `@testing-library/user-event`
- `jest-dom` matchers and automatic cleanup registered in `src/test/setup.js`
- API modules mocked per test; no network access required

### Actual result (10 December 2026)

```text
Test Files  5 passed (5)
     Tests  20 passed (20)
  Duration  16.86s
```

### Covered files

| File | Coverage |
| --- | --- |
| `src/utils/format.test.js` | Date and label formatting helpers |
| `src/components/common/Badge.test.jsx` | Severity and status badge variants |
| `src/components/common/Pagination.test.jsx` | Page controls, boundary disabling, callbacks |
| `src/hooks/useAsyncData.test.js` | Loading, success, and error paths |
| `src/components/incidents/IncidentForm.test.jsx` | Required-field validation, trimmed create payload, server field-error mapping, edit prefill |

### Still manual

- Full page-level flows, empty states, and cross-page navigation remain covered by the Phase 3 browser verification above.
- No component test currently asserts the deployment form or the dashboard charts.

## Known testing limitations

- Automated backend tests use `mongodb-memory-server`; the real-MongoDB checks above were executed manually against Docker.
- MongoDB Atlas (hosted) has not been used. Persistence was verified against a local Docker MongoDB 7 container.
- Frontend automated coverage is 20 component and hook tests, not full end-to-end browser automation.
- Screenshots reflect a 874 px viewport, not a wide desktop view.
- No test result should be inferred for functionality that has not been exercised.
