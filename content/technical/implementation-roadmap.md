# Implementation Roadmap

Where Telepro WMS is today, and where it goes next. Items marked *talking point*
are described to the client but not built in the demo MVP.

## Current status (shipped in the MVP)

Real and working today:

- **Barcode-driven flow:** receive → assign → search → scan-out → dispatch.
- **Code 128 barcode + bin-code generation** with printable labels
  (`jsbarcode`).
- **Camera scanning** (`@zxing`) with a reliable manual-entry fallback.
- **Inventory aging** computed live: yellow at 90 days (~3 months), red at 180
  days (~6 months) — one shared threshold used by client and server.
- **Damaged-bin segregation** and a review list.
- **Interactive Alpha–Echo warehouse map** (SVG floor plan) with locate + bin
  details.
- **Multi-user auth** with `WORKER`/`ADMIN` roles (JWT).
- **Movement audit log** behind every state change.
- **Dashboard** with inbound/outbound counts, items on hand, and aging buckets.

## Phase 1 — Harden the MVP (near term)

- **Role gating in the UI.** The `@Roles()`/`RolesGuard` and `RequireAuth`
  role prop already exist; wire admin-only actions (bin creation, user
  management) to them.
- **Bin management screen.** Persist generated bin codes (the barcode endpoints
  currently preview only).
- **Server-side rate limiting** (`@nestjs/throttler`) on auth and write routes.
- **Structured logging + error tracking.**
- **Baseline benchmarks** (p50/p95 for search, dashboard, layout).

## Phase 2 — Scale & integrate (mid term)

- **Multi-warehouse.** Add a `Warehouse` entity above `Zone` (additive
  migration); scope search, layout, and stats by warehouse. This supports the
  client's goal of scaling to five warehouses.
- **Legacy system sync** *(talking point today).* Scheduled import/export
  against the client's existing 10-year-old system, using an external
  reference/sync field per item. The fresh-start data model is designed to
  accommodate it.
- **Handheld scanner profiles.** The four physical scanners already behave like
  the camera/manual scan (scanner-agnostic — any device that types a barcode
  into a field works); add device-specific presets if needed.
- **Concurrency-safe code generation.** Replace the sequential lookup with a DB
  sequence/counter.

## Phase 3 — Insight & automation (longer term)

- **Movement history & reporting.** Surface the `Movement` audit trail as
  per-item timelines and exportable reports.
- **Outbound webhooks** for movement events (receive/dispatch/damage) to feed
  downstream systems.
- **Aging automation.** Alerts and suggested actions for red (6+ month) stock
  (sell / repurpose / discard).
- **Pre-aggregated dashboards** for large inventories.

## Planned improvements

- **Performance:** short-TTL caching on read-mostly endpoints; pre-aggregated
  aging counts; slow-query logging.
- **UX:** bulk receive, bulk assign, keyboard-first scanning ergonomics,
  print-batch label sheets.
- **Security:** IP allow-listing / WAF at the platform layer for production
  *(talking point today — firewall/network security is handled at the Railway
  and Vercel edge; both are HTTPS-only)*.

## Technical debt

- Sequential barcode/bin code generation is not concurrency-safe under load.
- Dashboard aging is aggregated in application memory.
- No automated end-to-end tests yet (unit/spec tests exist for services and key
  components).
- Bin creation is not persisted through a UI (barcode endpoints are
  preview-only).

## Long-term vision (1–3 years)

A multi-warehouse inventory platform that stays barcode-first and fast on cheap
hardware, integrates cleanly with legacy systems via sync, and turns the
movement audit trail into operational insight — aging-driven decisions,
throughput reporting, and proactive alerts — without adding operator friction.
