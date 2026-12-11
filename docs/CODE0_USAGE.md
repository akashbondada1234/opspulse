# Code0 Usage Log

This document records genuine development activities completed with the **CodeZero (Code0) VS Code extension** during the OpsPulse project. Every prompt below was typed into Code0 in VS Code, and every response was produced by Code0. Each activity also records how the result was checked independently.

OpenCode assistance is not documented here and is not counted as Code0 usage.

## Environment

| Item | Value |
|---|---|
| Date | 11 December 2026 |
| Extension | `frigga.code0` v2.3.0 |
| Editor | VS Code 1.150.0 |
| Repository | `C:\Users\Akash\OneDrive\Documents\Default Project\opspulse` |
| Code0 account | Signed in with Frigga (free organisation tier) |
| AI provider | GitHub Copilot CLI 1.0.124, signed in as `akashbondada1234` |
| Provider path setting | `code0.providerPaths.copilot` points at the native `copilot.exe` |

Evidence: `screenshots/code0-chat.png` shows Code0 answering Activity 1 inside VS Code, including the tool count and duration reported by the extension.

## Setup checklist

- [x] Install the extension (`frigga.code0`) and confirm it with `code --list-extensions`
- [x] Sign in to Code0 with a Frigga account
- [x] Confirm Code0 discovers the local `opspulse` repository
- [x] Install and sign in the GitHub Copilot CLI so Code0 can reach a model
- [x] Complete three genuine Code0 activities and record prompts, responses, and verification
- [ ] Index `opspulse` into the team graph

### Repository indexing note

Code0 lists `opspulse` as **"open here · not indexed by CodeZero"**, and the Graph view reports `0 nodes · 0 edges`. The **Add a repository…** tree item and the related command did not open a repository picker during these sessions, so indexing was not completed.

Chat still worked because Code0 searched the working tree directly: the Activity 1–3 transcripts show `rg`, `view`, and file-search tool calls against the local checkout rather than graph lookups. No claim is made that the graph or cross-repository features were used.

---

## Activity 1 - Explaining the React-to-Express request flow

- **Task performed:** Confirm how the React client reaches the Express API, as a check of the architecture before final documentation.
- **Prompt provided to Code0:** "Explain how the React client talks to the Express API in this repo. Name the files and the request flow in 6 short numbered steps."
- **Code0 assistance received:** Code0 searched the workspace (`**/{package.json,vite.config.*,src,server,index…}`, `**/*.{js,jsx,ts,tsx}`, plus `rg` for the React entry point) and answered:

  > The React client uses Axios helpers under `/api`, with Vite proxying requests to the Express server during development.
  >
  > 1. `client/src/main.jsx` starts React and renders `client/src/App.jsx`, whose React Router loads pages such as `Incidents.jsx`.
  > 2. `client/src/pages/Incidents.jsx` builds query parameters and calls `incidentsApi.list(params)` inside `client/src/hooks/useAsyncData.js`.
  > 3. `client/src/services/api.js` sends requests through Axios with the base URL `/api`—or `VITE_API_URL` when configured—and unwraps successful response bodies in an interceptor.
  > 4. `client/vite.config.js` proxies `/api` requests to `http://localhost:5000` in development.
  > 5. `server/server.js` receives the request, applies JSON/CORS middleware, then routes `/api/incidents` into `server/routes/incidentRoutes.js`. Validators run first, followed by the matching controller.
  > 6. `server/controllers/incidentController.js` queries the Mongoose model—`server/models/Incident.js`—and returns JSON. Axios delivers that response to `useAsyncData`, which updates the React page or reports normalized errors through `server/middleware/errorMiddleware.js`.

  Reported by Code0: `1m 54s · 25k tokens · 15 tools`.
- **Changes made after review:** None. This was a verification activity, not an implementation task.
- **Independent verification:** I read `client/src/services/api.js`, `client/vite.config.js`, `client/src/hooks/useAsyncData.js`, `client/src/pages/Services.jsx`, `server/server.js`, and `server/routes/serviceRoutes.js` and confirmed each step. I then started MongoDB, the API, and Vite and observed `GET /api/services` through the Vite proxy returning the seeded services in the browser. Code0 used the incidents module as its example; the services module follows the same route.
- **Final result:** The explanation matched the code. Two notes were added to my own understanding: the Axios interceptor returns `response.data`, so `.then((response) => response.data)` reads the API envelope's `data`, and React StrictMode causes a duplicate `GET` in development only.

## Activity 2 - Tracing duplicate-service error handling

- **Task performed:** Verify the full error path for a duplicate service name before relying on it in the testing documentation.
- **Prompt provided to Code0:** "Trace what happens when a client POSTs a service name that already exists. List the exact validator, controller, and error middleware files, the HTTP status, and the JSON response shape. Then say how the React form displays that error."
- **Code0 assistance received:** Code0 inspected the route, validator, controller, middleware, and form, then answered:

  > For `POST /api/services`, a duplicate name passes the name-format validator, then the controller detects the existing service and throws an HTTP 409 error. The validator does not check uniqueness.
  >
  > - **Validator:** `server/validators/serviceValidators.js` checks that name is present and 2–80 characters. `server/routes/serviceRoutes.js` runs it with `validateRequest` before the controller.
  > - **Controller:** `server/controllers/serviceController.js` — `createService` calls `ensureUniqueName`; its case-insensitive lookup finds the duplicate and throws `HttpError(409, 'A service with that name already exists')`.
  > - **Error middleware:** `server/middleware/errorMiddleware.js` formats the error as 409 Conflict with `{ "success": false, "message": "A service with that name already exists" }`. There is no `errors` array for this case.
  > - **React form:** the API client carries the response message into the caught error. In `client/src/components/services/ServiceForm.jsx`, since there are no field errors, it sets that message as `formError` and displays it in a form-level alert above the fields—not inline under the service name.

  Reported by Code0: `37s · 27k tokens · 16 tools`.
- **Changes made after review:** None.
- **Independent verification:** I sent a duplicate `POST http://localhost:5173/api/services` through the Vite proxy and received **409** with message `A service with that name already exists`. I then read `ServiceForm.jsx` lines 87–95 and confirmed the form maps `error.errors` to fields and falls back to `error.message` in `formError`.
- **Final result:** Confirmed. The uniqueness check is in the controller, not the validator, and the 409 has no field-level `errors` array, which is why the UI shows a form-level alert.

## Activity 3 - Reviewing service API test coverage

- **Task performed:** Identify gaps in the backend test suite before final submission.
- **Prompt provided to Code0:** "Review server/tests/api.test.js against server/controllers/serviceController.js. List up to three service behaviors that the test file does not cover, ordered by risk, and give one concrete assertion for each. Do not modify any files."
- **Code0 assistance received:** Code0 compared the controller branches with the test assertions and answered:

  > **High** – Updating a service to its own name is not verified. The duplicate check excludes the current ID, so case-variant self-updates should succeed:
  > `expect(updateResponse.status).toBe(200);`
  >
  > **Medium** – Updating or deleting a nonexistent service is not covered. Only nonexistent GET requests are tested:
  > `expect((await request(app).delete(\`/api/services/${new mongoose.Types.ObjectId()}\`)).status).toBe(404);`
  >
  > **Medium** – Service search and name-order sorting are untested. Filtering is covered, but `buildSearchFilter(req.query.search)` and `.sort({ name: 1 })` are not:
  > `expect((await request(app).get('/api/services?search=payments')).body.data.map((service) => service.name)).toEqual(['Payments API']);`

  Reported by Code0: `32s · 30k tokens · 3 tools`.
- **Changes made after review:** No test files were changed in this activity. The three gaps are recorded here as backlog items.
- **Independent verification:** Each claimed behavior was exercised live through the Vite proxy:
  - Case-variant self-rename (`"Code0 Probe"` → `"CODE0 PROBE"`) returned **200** and the new name.
  - Deleting a nonexistent ObjectId returned **404**.
  - `GET /api/services?search=payments` returned only **Payments API** (`total: 1`).
  - The probe service was deleted afterwards; the seeded total returned to 5 services.
- **Final result:** All three gaps were real. The existing backend suite still passes 28/28; these are coverage additions rather than failing tests.

---

## What is not claimed

- Code0 did not index `opspulse` into the team graph, and the Graph view remained at 0 nodes.
- Code0 did not modify or generate application code during the activities above; it explained, traced, and reviewed, and every conclusion was verified independently.
- No prompt, response, timing, or tool count in this document is reconstructed from memory of another tool or fabricated.
