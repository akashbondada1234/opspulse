# OpsPulse API Documentation

Base URL for local development: `http://localhost:5000/api`

All requests and responses use JSON. The API does not require authentication in this assessment version.

## Response format

Successful single resource:

```json
{
  "success": true,
  "data": {},
  "message": "Optional success message"
}
```

Successful collection:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

Stack traces and environment values are never returned to clients.

## Health

### `GET /api/health`

Returns the application status, API server status, MongoDB connection state, uptime, and timestamp. Returns `200` when MongoDB is connected and `503` when it is not.

```json
{
  "success": true,
  "data": {
    "application": "ok",
    "server": "running",
    "database": "connected",
    "uptimeSeconds": 42,
    "timestamp": "2026-12-10T15:00:00.000Z"
  }
}
```

## Incidents

### `GET /api/incidents`

Returns incidents sorted by newest first. The related service is populated with `name`, `environment`, and `healthStatus`.

| Query parameter | Type | Description |
| --- | --- | --- |
| `search` | string | Case-insensitive title search |
| `status` | enum | `Open`, `Investigating`, `Resolved` |
| `severity` | enum | `Critical`, `High`, `Medium`, `Low` |
| `service` | ObjectId | Filter by affected service |
| `page` | integer | Page number, minimum `1` |
| `limit` | integer | Page size, `1` to `100`, default `10` |

Example:

```text
GET /api/incidents?status=Open&severity=Critical&page=1&limit=10
```

### `GET /api/incidents/:id`

Returns one incident with its populated service. Returns `404` if it does not exist and `400` for a malformed id.

### `POST /api/incidents`

Required body:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | 3–120 characters |
| `description` | string | 10–2000 characters |
| `severity` | enum | `Critical`, `High`, `Medium`, `Low` |
| `service` | ObjectId | Must reference an existing service |

Optional body:

| Field | Type | Rules |
| --- | --- | --- |
| `status` | enum | Defaults to `Open` |
| `assignedTo` | string | Maximum 80 characters |
| `resolutionNotes` | string | Maximum 2000 characters |

Example:

```json
{
  "title": "Checkout latency spike",
  "description": "Checkout requests exceed the p95 latency threshold in production.",
  "severity": "High",
  "status": "Investigating",
  "service": "675c7f8f22e6a7b4a8f12c34",
  "assignedTo": "Payments Team"
}
```

### `PUT /api/incidents/:id`

Partially updates an incident. Provide at least one allowed field from the create schema. Status and resolution notes can be changed together when resolving an incident.

### `DELETE /api/incidents/:id`

Deletes the incident and returns a success message.

## Services

### `GET /api/services`

Returns services sorted by name. Supports optional `search`, `environment`, and `healthStatus` filters.

### `GET /api/services/:id`

Returns one service. Returns `404` when missing and `400` for a malformed id.

### `POST /api/services`

Required body:

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | 2–80 characters, unique, case-insensitive |

Optional body:

| Field | Type | Rules |
| --- | --- | --- |
| `description` | string | Maximum 500 characters |
| `environment` | enum | `Development`, `Staging`, `Production`; defaults to `Production` |
| `healthStatus` | enum | `Operational`, `Degraded`, `Down`, `Maintenance`; defaults to `Operational` |

Duplicate names return `409 Conflict`.

Example:

```json
{
  "name": "Payments API",
  "description": "Processes card payments and refunds.",
  "environment": "Production",
  "healthStatus": "Operational"
}
```

### `PUT /api/services/:id`

Partially updates a service. Name uniqueness is enforced while excluding the current service.

### `DELETE /api/services/:id`

Deletes a service only when no incidents or deployments reference it. Referenced services return `409 Conflict` with the blocking counts in the message.

## Deployments

### `GET /api/deployments`

Returns deployment history sorted by `deployedAt` descending. The related service is populated.

| Query parameter | Type | Description |
| --- | --- | --- |
| `search` | string | Searches version and release notes |
| `service` | ObjectId | Filter by service |
| `environment` | enum | `Development`, `Staging`, `Production` |
| `status` | enum | `Successful`, `Failed`, `In Progress`, `Rolled Back` |
| `page` | integer | Page number, minimum `1` |
| `limit` | integer | Page size, `1` to `100`, default `10` |

### `GET /api/deployments/:id`

Returns one deployment with its populated service.

### `POST /api/deployments`

Required body:

| Field | Type | Rules |
| --- | --- | --- |
| `service` | ObjectId | Must reference an existing service |
| `version` | string | Maximum 50 characters |
| `environment` | enum | `Development`, `Staging`, `Production` |
| `status` | enum | `Successful`, `Failed`, `In Progress`, `Rolled Back` |

Optional body:

| Field | Type | Rules |
| --- | --- | --- |
| `releaseNotes` | string | Maximum 2000 characters |
| `deployedAt` | ISO 8601 date | Defaults to the current time |

Example:

```json
{
  "service": "675c7f8f22e6a7b4a8f12c34",
  "version": "v2.8.1",
  "environment": "Production",
  "status": "Successful",
  "releaseNotes": "Improved retry handling for processor timeouts.",
  "deployedAt": "2026-12-09T12:00:00.000Z"
}
```

### `PUT /api/deployments/:id`

Partially updates a deployment. Provide at least one allowed field.

### `DELETE /api/deployments/:id`

Deletes the deployment record.

## Dashboard

### `GET /api/dashboard/stats`

Calculates statistics directly from MongoDB using counts, aggregation pipelines, and recent-record queries.

```json
{
  "success": true,
  "data": {
    "totalIncidents": 6,
    "openIncidents": 2,
    "investigatingIncidents": 2,
    "resolvedIncidents": 2,
    "criticalIncidents": 2,
    "totalServices": 2,
    "incidentStatusDistribution": [
      { "label": "Open", "count": 2 },
      { "label": "Investigating", "count": 2 },
      { "label": "Resolved", "count": 2 }
    ],
    "incidentSeverityDistribution": [
      { "label": "Critical", "count": 2 },
      { "label": "High", "count": 1 },
      { "label": "Medium", "count": 1 },
      { "label": "Low", "count": 2 }
    ],
    "serviceHealthDistribution": [
      { "label": "Operational", "count": 1 },
      { "label": "Degraded", "count": 0 },
      { "label": "Down", "count": 1 },
      { "label": "Maintenance", "count": 0 }
    ],
    "recentIncidents": [],
    "recentDeployments": [],
    "generatedAt": "2026-12-10T15:00:00.000Z"
  }
}
```

## Status codes

| Code | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Validation failure, malformed id, invalid JSON, or invalid relationship |
| `403` | Origin rejected by CORS |
| `404` | Route or resource not found |
| `409` | Duplicate service name or referenced-service deletion conflict |
| `413` | Request body exceeds the 100 KB limit |
| `500` | Unexpected internal server error |
| `503` | Health check cannot confirm database connectivity |

## Quick examples

```powershell
curl.exe http://localhost:5000/api/health
curl.exe "http://localhost:5000/api/incidents?status=Open&limit=5"
curl.exe -X POST http://localhost:5000/api/services `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Payments API\",\"environment\":\"Production\",\"healthStatus\":\"Operational\"}'
```

Use Postman or the React client for CRUD requests that need a service ObjectId.
