# Testing and Debugging

## Current status

- **Phase 2 backend automated suite:** executed successfully on 10 December 2026.
- **Result:** 28 tests passed across 1 suite.
- **Frontend automated tests:** not implemented yet.
- **Real MongoDB Atlas persistence:** pending configuration of a MongoDB connection string.
- **Screenshots and responsive checks:** pending frontend implementation.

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

## Manual API checklist

These checks are planned for Phase 4 with a real MongoDB connection. They have not been marked complete yet.

- [ ] Start the API with a real `.env` and verify `/api/health` returns `200`.
- [ ] Create a service and confirm it survives an API restart in MongoDB.
- [ ] Create an incident linked to that service.
- [ ] Verify populated service data in the incident response.
- [ ] Filter incidents by search, severity, status, and service.
- [ ] Record a deployment and verify deployment history ordering.
- [ ] Attempt to delete a referenced service and verify `409`.
- [ ] Delete the dependent records and confirm the service can then be deleted.
- [ ] Verify dashboard numbers match the records in MongoDB.
- [ ] Verify error responses never contain a stack trace.

## Frontend testing plan

- Incident creation, editing, and deletion.
- Search and filter behavior, including request cancellation or stale-response handling.
- Service create/edit/delete and blocked deletion messaging.
- Deployment create/edit/delete.
- Loading, empty, and API error states.
- Confirmation dialog behavior.
- Responsive navigation and tables.

## Known testing limitations

- Automated tests use an in-memory MongoDB, not MongoDB Atlas.
- Actual data persistence across an API restart still needs verification.
- Frontend tests and browser-level checks are not implemented yet.
- No test result should be inferred for functionality that has not been exercised.
