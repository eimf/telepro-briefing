# Database Schema

PostgreSQL, managed with Prisma (`apps/api/prisma/schema.prisma`). Six models
and seven enums model the whole warehouse domain.

## Entity relationship diagram

```
        ┌─────────┐          ┌─────────┐
        │  Zone   │ 1      * │   Bin   │
        │─────────│──────────│─────────│
        │ id      │          │ id      │
        │ name(u) │          │ code(u) │
        └─────────┘          │ type    │
                             │ zoneId ─┼──► Zone.id
                             └────┬────┘
                                  │ 1
                                  │
                                  │ *
        ┌─────────┐          ┌────┴────┐          ┌─────────┐
        │   Job   │ 1      * │  Item   │ *      1 │  User   │
        │─────────│──────────│─────────│          │─────────│
        │ id      │          │ id      │          │ id      │
        │ name    │          │ barcode(u)         │ email(u)│
        │ status  │          │ status  │          │ role    │
        └────┬────┘          │ binId  ─┼──► Bin    └────┬────┘
             │               │ jobId  ─┼──► Job         │
             │               └────┬────┘                │
             │ 1                  │ 1                    │ 1
             │                    │                      │
             │ *                  │ *                    │ *
             └───────────────► ┌──┴──────────────────────┴──┐
                               │          Movement           │
                               │─────────────────────────────│
                               │ id · type · itemId · userId │
                               │ jobId? · fromBinId? toBinId?│
                               │ createdAt                   │
                               └─────────────────────────────┘
```

## Enums

| Enum | Values |
| --- | --- |
| `Role` | `WORKER`, `ADMIN` |
| `BinType` | `NORMAL`, `DAMAGED`, `STAGING` |
| `ItemStatus` | `IN_BIN`, `STAGING`, `DISPATCHED`, `DAMAGED` |
| `LengthUnit` | `EA`, `FT`, `CM`, `M` |
| `JobStatus` | `OPEN`, `STAGING`, `DISPATCHED` |
| `MovementType` | `RECEIVE`, `ASSIGN`, `SCAN_OUT`, `STAGE`, `DISPATCH`, `DAMAGE` |

## Tables

### User

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `email` | String | unique |
| `name` | String | |
| `passwordHash` | String | bcrypt hash |
| `role` | Role | default `WORKER` |
| `createdAt` | DateTime | default `now()` |

Relations: has many `Movement`.

### Zone

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `name` | String | unique |

Relations: has many `Bin`. Zones are the top-level warehouse sections
(Alpha–Echo in the demo).

### Bin

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `code` | String | unique (e.g. `A1-3`, `DMG-1`, `STG-1`) |
| `type` | BinType | default `NORMAL` |
| `zoneId` | String | FK → Zone.id |

Indexes: `code`, `zoneId`. Relations: belongs to `Zone`, has many `Item`.

### Item

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `barcode` | String | unique |
| `description` | String | |
| `quantityEa` | Int | default 1 |
| `length` | Float? | optional |
| `lengthUnit` | LengthUnit | default `EA` |
| `status` | ItemStatus | default `IN_BIN` |
| `storedAt` | DateTime | default `now()` — drives aging |
| `binId` | String? | FK → Bin.id (nullable) |
| `jobId` | String? | FK → Job.id (nullable) |

Indexes: `barcode`, `storedAt`, `status`, `binId`. Relations: belongs to `Bin?`
and `Job?`, has many `Movement`.

### Job

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `name` | String | |
| `status` | JobStatus | default `OPEN` |
| `createdAt` | DateTime | default `now()` |

Relations: has many `Item`, has many `Movement`.

### Movement (audit log)

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | String (cuid) | PK |
| `type` | MovementType | |
| `itemId` | String | FK → Item.id |
| `userId` | String | FK → User.id |
| `jobId` | String? | FK → Job.id |
| `fromBinId` | String? | prior bin |
| `toBinId` | String? | destination bin |
| `createdAt` | DateTime | default `now()` |

Indexes: `itemId`, `type`. Every inventory state change writes one `Movement`,
giving a full, replayable history and powering the inbound/outbound counters.

## Relationships & cardinality

- `Zone (1) ── (many) Bin`
- `Bin (1) ── (many) Item` (an item is in at most one bin; `binId` nullable)
- `Job (1) ── (many) Item` (an item belongs to at most one job; `jobId` nullable)
- `Item (1) ── (many) Movement`
- `User (1) ── (many) Movement`
- `Job (1) ── (many) Movement`

## Indexes & performance

Indexes target the query hot paths:

- `Item.barcode` — scan lookups (`findUnique` by barcode).
- `Item.storedAt` — aging filters and default ordering.
- `Item.status` — search excludes `DISPATCHED`/`DAMAGED`.
- `Item.binId` — per-bin item counts on the map.
- `Bin.code` — assign-by-code lookups.
- `Movement.itemId`, `Movement.type` — history queries and dashboard counters.

See [performance-optimization.md](./performance-optimization.md) for query
patterns and the reasoning behind date-range aging filters.

## Migration history

- `20260830004024_init` — the initial migration creating all six tables,
  enums, foreign keys, and indexes.

Migrations are applied with `prisma migrate deploy` on release (baked into the
API's Railway release step). Locally, use `npm run prisma:migrate` (`prisma
migrate dev`).

Prisma's client is generated for two `binaryTargets`: `native` (host/macOS dev)
and `linux-musl-openssl-3.0.x` (the Alpine container on Railway).

## Query optimization tips

- **Filter aging by date range, not computed value.** The search query converts
  aging buckets into `storedAt` comparisons so the `storedAt` index is used
  rather than scanning + computing per row.
- **Always paginate `Item` reads.** Search caps `pageSize` at 100 and orders by
  the indexed `storedAt`.
- **Count with the same `where`.** Search runs `findMany` + `count` in
  `Promise.all` with an identical filter so totals stay consistent and both use
  the same index.
- **Use `_count` for per-relation counts.** Job listing uses Prisma's `_count`
  select instead of loading items just to count them.
