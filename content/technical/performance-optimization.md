# Performance Optimization

Telepro WMS is a demo MVP sized for the pilot warehouse (5,481 sq ft, 4
sections, zones Alpha–Echo, 5–10 users). The design choices below keep it fast
today and give clear headroom to scale.

## Current shape

- Small dataset (single warehouse, low tens of thousands of items at most).
- 5–10 concurrent users.
- Read-heavy on search/dashboard/map; write bursts on receive and dispatch.

## Backend

### Index-friendly queries

Every hot query is backed by an index (see
[database-schema.md](./database-schema.md)):

- **Barcode scans** use `findUnique({ where: { barcode } })` against the unique
  `barcode` index — O(log n).
- **Inventory search** filters on the indexed `status` and orders by the indexed
  `storedAt`.
- **Aging filters use date ranges, not computed values.** Instead of computing
  aging per row and filtering, the query translates a bucket into a `storedAt`
  comparison:
  - `GREEN` → `storedAt > now-90d`
  - `YELLOW` → `now-180d < storedAt ≤ now-90d`
  - `RED` → `storedAt ≤ now-180d`

  This keeps the `storedAt` index usable rather than forcing a full scan.

### Pagination everywhere

`GET /items` is always paginated (default 20, capped at 100) and runs
`findMany` + `count` in a single `Promise.all` with the same `where`, so the two
queries share the index and the totals stay consistent.

### Avoid N+1

- Job listing uses Prisma `_count` to get item counts without loading items.
- Reads that need the bin/zone use a single nested `include`
  (`bin: { include: { zone: true } }`) rather than follow-up queries.
- The dashboard fetches only `storedAt` for on-hand items
  (`select: { storedAt: true }`) and computes aging in memory — three parallel
  queries total (`Promise.all`).

### Transactions scoped tight

State changes (receive/assign/stage/dispatch/damage) run in
`prisma.$transaction` so the item update and its `Movement` log commit together.
Dispatch iterates only the staged items, not the whole job.

## Frontend

### Code splitting

The camera scanner (`@zxing/browser` + `@zxing/library`) is the heaviest
dependency and is loaded with `React.lazy`/`Suspense` — it's only fetched when a
user actually opens the camera. Manual barcode entry (the common path) needs no
extra download.

### Cache + auto-invalidation (RTK Query)

The client uses one RTK Query cache with tags `Item`, `Bin`, `Job`,
`Dashboard`. Queries are deduped and cached; mutations invalidate exactly the
affected tags so only the relevant screens refetch. For example, `scanOut`
invalidates `Job`, `Item`, and `Dashboard`, refreshing the job panel and the
dashboard counters without a manual reload.

### Light rendering

- The warehouse map is a single hand-drawn SVG (no canvas/WebGL), so it renders
  cheaply and stays crisp at any zoom.
- The barcode pulse on the map uses native SVG `<animate>` rather than a JS
  animation loop.
- Tailwind's content globbing ships only the classes actually used.

## Benchmarks

Formal benchmarks are not part of the MVP. Given the pilot data volumes and
indexed access paths, search/dashboard/map responses are expected to be well
within interactive latency on the Railway-hosted Postgres. Establishing a
baseline (p50/p95 for the top endpoints) is a roadmap item.

## Known bottlenecks / limits

- **Sequential code generation.** `generateItemBarcode` and `generateBinCode`
  loop to find a free code. Fine at demo scale; under heavy concurrent receiving
  this should move to a DB sequence or a dedicated counter to avoid contention.
- **In-memory aging aggregation.** The dashboard loads all on-hand `storedAt`
  values and buckets them in JS. Cheap now; at large scale, pre-aggregate with
  grouped date-range counts.
- **No server-side rate limiting.** Handled at the platform edge today.

## Caching strategy (future)

- Short-TTL cache on `GET /stats/dashboard` and `GET /layout` (read-mostly).
- CDN/edge caching for the static SPA (already the case on Railway/Vercel).
- HTTP caching headers on immutable assets (Vite fingerprints filenames).

## Monitoring & profiling

- Railway service metrics/logs for CPU, memory, and request volume.
- `GET /health` as a liveness probe.
- Add structured request logging + slow-query logging (Prisma `log: ['query']`
  in a profiling build) to find hotspots before scaling.

See [implementation-roadmap.md](./implementation-roadmap.md) for the planned
performance work.
