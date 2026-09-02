# API Reference

Base URL: all routes are served under the global prefix `/api`
(set in `apps/api/src/main.ts`). In production that is
`https://api.telepro.cc/api`; locally `http://localhost:3001/api`.

- **Format:** JSON request and response bodies.
- **Auth:** Bearer JWT in the `Authorization` header on every route except
  `POST /auth/login` and `GET /health`.
- **Validation:** a global `ValidationPipe` runs with `whitelist: true`,
  `transform: true`, `forbidNonWhitelisted: true`. Unknown fields are rejected
  with `400`.
- **CORS:** allowed origins come from `CORS_ORIGIN` (comma-separated), default
  `*`.

## Authentication

### `POST /auth/login`

Public. Verifies email/password (bcrypt) and returns a signed JWT.

Request:

```json
{ "email": "admin@telepro.demo", "password": "demo1234" }
```

Validation: `email` must be a valid email; `password` min length 6.

Response `200`:

```json
{
  "token": "<jwt>",
  "user": { "id": "…", "email": "admin@telepro.demo", "name": "Ana Admin", "role": "ADMIN" }
}
```

Errors: `401 Invalid email or password`.

The JWT payload is `{ sub, email, role, name }` and is verified with
`JWT_SECRET`. The client sends it back as `Authorization: Bearer <token>`.

### `GET /auth/me`

Auth required. Returns the current user from the token.

```json
{ "id": "…", "email": "admin@telepro.demo", "name": "Ana Admin", "role": "ADMIN" }
```

## Items

### `POST /items/receive`

Auth required. Receives an item into inventory. If `barcode` is omitted, one is
auto-generated (`ITM-1XXXXX`). Item starts `IN_BIN`, unassigned; a `RECEIVE`
movement is logged.

Request:

```json
{
  "barcode": "ITM-100011",          // optional; omit to auto-generate
  "description": "3/4\" Copper Pipe",
  "quantityEa": 40,
  "length": 10,                      // optional; positive number
  "lengthUnit": "FT"                 // EA | FT | CM | M
}
```

Validation: `description` string ≤ 200; `quantityEa` integer ≥ 1; `length`
optional positive number; `lengthUnit` one of `EA|FT|CM|M`; `barcode` optional
string ≤ 64.

Response `201`: the created `Item`.

```json
{
  "id": "…", "barcode": "ITM-100011", "description": "3/4\" Copper Pipe",
  "quantityEa": 40, "length": 10, "lengthUnit": "FT",
  "status": "IN_BIN", "storedAt": "2026-08-30T00:00:00.000Z",
  "binId": null, "bin": null, "aging": "GREEN"
}
```

### `GET /items`

Auth required. Paginated inventory search. Excludes `DISPATCHED` and `DAMAGED`
items (damaged items have their own list).

Query params:

| Param | Type | Notes |
| --- | --- | --- |
| `q` | string ≤ 200 | matches barcode or description, case-insensitive |
| `aging` | `GREEN` \| `YELLOW` \| `RED` | filter by aging bucket |
| `page` | int ≥ 1 | default 1 |
| `pageSize` | int ≥ 1 | default 20, capped at 100 |

Response `200`:

```json
{
  "items": [ /* Item[] */ ],
  "total": 42,
  "page": 1,
  "pageSize": 20
}
```

Aging filter maps to `storedAt` date ranges: `GREEN` = newer than 90 days,
`YELLOW` = 90–179 days, `RED` = 180+ days.

### `POST /items/:id/assign`

Auth required. Assigns an item to a bin by bin code. Validates the bin exists;
sets the item `IN_BIN` in that bin and logs an `ASSIGN` movement.

Request: `{ "binCode": "A1-3" }` (string ≤ 32).

Response `200`: the updated `Item` (with `bin` and `bin.zone` populated).

Errors: `400 Bin "…" does not exist`; `404 Item not found`.

### `GET /items/damaged`

Auth required. Lists all `DAMAGED` items (oldest first) for salvage/sell/discard
review. Returns `Item[]`.

### `POST /items/damaged`

Auth required. Scans an item into the damaged bin. Sets status `DAMAGED`, moves
it to the `DAMAGED` bin, clears `jobId`, and logs a `DAMAGE` movement.

Request: `{ "barcode": "ITM-100007" }` (string ≤ 64).

Response `200`: the updated `Item`.

Errors: `400 No item with that barcode`; `400 Dispatched items cannot be marked
damaged`; `400 No damaged bin configured`.

## Jobs

### `GET /jobs`

Auth required. Lists jobs (newest first) with an `itemCount`. Returns `Job[]`.

```json
[ { "id": "…", "name": "Site 12 pull", "status": "OPEN", "createdAt": "…", "itemCount": 0 } ]
```

### `POST /jobs`

Auth required. Creates a job (`status: OPEN`). Request: `{ "name": "Site 12 pull" }`.
Response `201`: the created `Job`.

### `GET /jobs/:id`

Auth required. Returns a `JobDetail` (the job plus its `items[]`).

Errors: `404 Job not found`.

### `POST /jobs/:id/scan-out`

Auth required. Scans an item into the job's staging area. The item must be
`IN_BIN`. Moves it to the staging bin, sets `STAGING` + `jobId`, logs a `STAGE`
movement, and flips the job `OPEN → STAGING`.

Request: `{ "barcode": "ITM-100001" }`.

Response `200`: the updated `JobDetail`.

Errors (all `400` unless noted): `Job not found` (`404`), `Job is already
dispatched`, `No item with that barcode`, `Damaged items cannot be scanned
out`, `Item has already been dispatched`, `Item is already staged for a job`,
`No staging bin configured`.

### `POST /jobs/:id/unstage`

Auth required. Removes a staged item from the job and returns it to its original
bin. Recovers the bin from the item's latest `STAGE` movement, sets the item
back to `IN_BIN` (clearing `jobId`), and logs an `ASSIGN` movement. If no staged
items remain, the job reverts `STAGING → OPEN`.

Request: `{ "barcode": "ITM-100001" }`.

Response `200`: the updated `JobDetail`.

Errors (all `400` unless noted): `Job not found` (`404`), `Job is already
dispatched; items cannot be unstaged`, `No item with that barcode`, `Item is
not staged for this job`, `Cannot determine the item's original bin`.

### `POST /jobs/:id/dispatch`

Auth required. Closes out the job: every staged item becomes `DISPATCHED` (bin
cleared), a `DISPATCH` movement is logged per item, and the job becomes
`DISPATCHED`. This drives the outbound counter.

Response `200`: the updated `JobDetail`.

Errors: `404 Job not found`; `400 Job is already dispatched`; `400 No staged
items to dispatch`.

### `DELETE /jobs/:id`

Auth required. Deletes an `OPEN` or `STAGING` job. Any staged items are first
returned to their original bins (`IN_BIN`); movement history is preserved by
detaching its `jobId` rather than deleting the rows. `DISPATCHED` jobs cannot be
deleted — they are kept as an outbound audit record.

Response `200`: `{ "id": "…" }`.

Errors: `404 Job not found`; `400 Dispatched jobs cannot be deleted (kept as an
outbound record)`; `400 Cannot determine original bin for item …`.

## Warehouse layout

### `GET /layout`

Auth required. Returns the full warehouse layout for the map: an array of zones,
each with its bins and per-bin item counts.

```json
[
  {
    "id": "…", "name": "Alpha",
    "bins": [ { "id": "…", "code": "A1-1", "type": "NORMAL", "itemCount": 1 } ]
  }
]
```

## Barcodes

Both endpoints preview the next code without persisting anything.

### `GET /barcodes/item/next`

Auth required. Response: `{ "code": "ITM-100011" }`.

### `GET /barcodes/bin/next`

Auth required. Query: `type` (`NORMAL` default, or `DAMAGED`/`STAGING`),
`zonePrefix` (e.g. `A` for NORMAL bins). Response: `{ "code": "A4-1" }`.

## Stats

### `GET /stats/dashboard`

Auth required. Aggregates for the dashboard.

```json
{
  "inboundCount": 12,               // count of RECEIVE movements
  "outboundCount": 3,               // count of DISPATCH movements
  "totalItems": 9,                  // items on hand (IN_BIN + STAGING)
  "aging": { "GREEN": 3, "YELLOW": 3, "RED": 3 }
}
```

Aging is computed live from each on-hand item's `storedAt` using the shared
`computeAging` helper.

## Health

### `GET /health`

Public. Liveness check.

```json
{ "status": "ok", "timestamp": "2026-08-30T00:00:00.000Z" }
```

## Error handling

Errors follow NestJS's default shape:

```json
{ "statusCode": 400, "message": "Bin \"A9-9\" does not exist", "error": "Bad Request" }
```

`message` may be a string or an array of strings (validation errors). The web
client surfaces the first message inline.

| Status | Meaning |
| --- | --- |
| `400` | Validation failed or a business rule was violated |
| `401` | Missing/invalid token, or bad credentials on login |
| `403` | Authenticated but lacking the required role |
| `404` | Resource not found (job/item) |

## Rate limiting & webhooks

Not implemented in the MVP. Rate limiting is handled at the platform edge
(Railway/Vercel); an application-level throttle (`@nestjs/throttler`) and
outbound webhooks for movement events are on the roadmap. See
[implementation-roadmap.md](./implementation-roadmap.md).
