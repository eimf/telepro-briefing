# Architecture

Telepro WMS is a barcode-driven warehouse inventory management system built as a
monorepo with a NestJS API, a React SPA, and a shared TypeScript types package.

## System overview

```
┌─────────────────────────────────────────────────────────────────┐
│                          Browser (client)                        │
│  React 18 SPA · Redux Toolkit + RTK Query · React Router · Vite   │
│  jsbarcode (label render) · @zxing (camera scan)                  │
└───────────────┬───────────────────────────────────────────────┘
                │  HTTPS · JSON · Bearer JWT
                │  baseUrl = VITE_API_URL (e.g. https://api.telepro.cc/api)
                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        NestJS API (apps/api)                      │
│  Global prefix /api · ValidationPipe (whitelist+transform)        │
│  JwtAuthGuard on all business routes · CORS by CORS_ORIGIN        │
│                                                                   │
│  Auth · Items · Jobs · Bins(Layout) · Barcode · Stats · Health    │
└───────────────┬───────────────────────────────────────────────┘
                │  Prisma Client (5.20)
                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       PostgreSQL (Prisma)                         │
│  User · Zone · Bin · Item · Job · Movement                        │
└─────────────────────────────────────────────────────────────────┘
```

Data flows one direction for writes (client → API → Postgres) with the API as
the single authority. The client never talks to the database directly.

## Technology stack

| Layer | Technology | Version | Where |
| --- | --- | --- | --- |
| Frontend framework | React + React DOM | 18.3.1 | `apps/web` |
| Client state / data | Redux Toolkit + RTK Query | 2.2.7 | `apps/web/src/app` |
| Routing | react-router-dom | 6.26.2 | `apps/web/src/App.tsx` |
| Styling | Tailwind CSS | 3.4.13 | `apps/web` |
| Build tool | Vite | 5.4.8 | `apps/web` |
| Barcode render | jsbarcode | 3.11.6 | `features/barcode` |
| Camera scan | @zxing/browser + @zxing/library | 0.1.5 / 0.21.3 | `features/barcode` |
| API framework | NestJS | 10.4.4 | `apps/api` |
| ORM | Prisma | 5.20.0 | `apps/api/prisma` |
| Auth | @nestjs/jwt + passport-jwt + bcryptjs | 10.2.0 / 4.0.1 / 2.4.3 | `apps/api/src/auth` |
| Database | PostgreSQL | — | Railway plugin |
| Shared types | `@wms/types` (workspace) | 0.1.0 | `packages/types` |
| Language | TypeScript | 5.5.4 | all workspaces |

## Repository layout

```
telepro/
├── apps/
│   ├── api/        NestJS API + Prisma schema/seed
│   └── web/        React + RTK + Tailwind frontend
├── packages/
│   └── types/      Shared TypeScript domain types (@wms/types)
├── context/        Client meeting notes, transcript, email
└── docker-compose.yml   Local Postgres
```

## Core components

### API (`apps/api/src`)

Each domain is a NestJS module registered in `app.module.ts`:

- **AuthModule** (`auth/`) — email/password login, JWT issuance, the
  `JwtStrategy`, `JwtAuthGuard`, a `@CurrentUser()` param decorator, and a
  `@Roles()` decorator + `RolesGuard` for role gating.
- **ItemsModule** (`items/`) — receive, search (paginated), assign to bin,
  mark damaged, list damaged. Owns the aging-aware search query.
- **JobsModule** (`jobs/`) — create jobs, scan items to staging, unstage
  (return to bin), dispatch (close-out), delete, and job detail. All state
  changes run inside a Prisma transaction and log a `Movement`.
- **BinsModule** (`bins/`) — exposes the warehouse `layout` (zones → bins with
  item counts) that drives the map.
- **BarcodeModule** (`barcode/`) — generates the next unique item/bin code
  without persisting (preview endpoints).
- **StatsModule** (`stats/`) — dashboard aggregates (inbound/outbound counts,
  items on hand, aging buckets).
- **HealthController** (`health/`) — unauthenticated liveness check.
- **PrismaModule** (`prisma/`) — a single shared `PrismaService`.

### Web (`apps/web/src`)

- **`app/`** — the Redux store (`store.ts`) and the central RTK Query slice
  (`api.ts`). Feature endpoints are injected with `api.injectEndpoints` so
  server state stays colocated with each feature.
- **`features/`** — `auth`, `barcode`, `items`, `jobs`, `map`. Each holds its
  RTK Query slice and feature-specific components.
- **`pages/`** — route-level screens: Dashboard, Receive, Inventory, Jobs,
  Damaged, Barcodes, Map.
- **`components/AppLayout.tsx`** — the authenticated shell (header, nav, sign
  out).

### Shared types (`packages/types`)

`@wms/types` is the single source of truth for the client/server contract:
domain types (`Item`, `Job`, `Bin`, `User`, enums), request/response DTOs, and
the aging logic (`AGING_YELLOW_DAYS = 90`, `AGING_RED_DAYS = 180`,
`computeAging`) so both apps bucket aging identically.

## Design patterns

- **Layered modules (controller → service → Prisma).** Controllers handle HTTP
  and validation; services hold business logic; Prisma is the data layer.
- **DTO validation at the edge.** A global `ValidationPipe` with
  `whitelist: true`, `transform: true`, `forbidNonWhitelisted: true` strips and
  validates every request body/query against `class-validator` DTOs.
- **Transactional writes with an audit trail.** Every inventory state change
  (receive, assign, stage, dispatch, damage) runs in `prisma.$transaction` and
  writes a `Movement` row, giving a complete, replayable history.
- **Shared contract via a types package.** No drift between client and server
  shapes; the aging thresholds live in exactly one place.
- **Injected API endpoints (RTK Query).** One `createApi` slice; features add
  endpoints and cache tags (`Item`, `Bin`, `Job`, `Dashboard`) so mutations
  auto-refresh the right queries.
- **Progressive enhancement for scanning.** Manual barcode entry is always
  available; the ZXing camera scanner is lazy-loaded only when opened.

## Data flow — example: scan an item out to a job

1. Worker types or scans a barcode in the Jobs screen (`ScanInput`).
2. `useScanOutMutation` POSTs `/api/jobs/:id/scan-out` with a Bearer token.
3. `JwtAuthGuard` validates the token; `ValidationPipe` validates the body.
4. `JobsService.scanOut` checks item eligibility (must be `IN_BIN`), then in a
   transaction: sets the item to `STAGING`, moves it to the staging bin, sets
   `jobId`, logs a `STAGE` movement, and flips the job to `STAGING`.
5. The response is the updated `JobDetail`. RTK Query invalidates the `Job`,
   `Item`, and `Dashboard` tags, so the job panel and dashboard refetch.

## Authentication & authorization

- Login (`POST /api/auth/login`) verifies the password with bcrypt and signs a
  JWT containing `{ sub, email, role, name }`.
- The client stores the token + user in `localStorage` and attaches
  `Authorization: Bearer <token>` on every request via RTK Query
  `prepareHeaders`.
- `JwtAuthGuard` protects all business endpoints; `/api/health` and
  `/api/auth/login` are open.
- Roles are `WORKER` and `ADMIN`. A `@Roles()` decorator + `RolesGuard` exist
  for role gating; the demo runs both roles through the same screens.

## Scalability considerations

- **Indexed hot paths.** `Item.barcode`, `Item.storedAt`, `Item.status`,
  `Item.binId`, `Bin.code`, and `Movement.itemId/type` are indexed. Search and
  aging filters use `storedAt` ranges to stay index-friendly.
- **Pagination by default.** Inventory search is paginated (default page size
  20, capped at 100) so large inventories never load in full.
- **Multi-zone today, multi-warehouse tomorrow.** The schema already models
  Zone → Bin → Item. Scaling to multiple warehouses is an additive migration:
  a `Warehouse` entity above `Zone`.
- **Stateless API.** JWT auth means the API holds no session state and can run
  multiple instances behind a load balancer.
- **Small client bundle.** The heavy camera-scanning library is code-split and
  fetched only on demand.
