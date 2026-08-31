# Telepro WMS — Documentation

A barcode-driven warehouse inventory management system. This folder holds the
full documentation, split into a technical layer and a non-technical layer. It
lives inside the interactive briefing (see [`../`](../)) and is the content the
presentation loads into its doc modal.

## 📘 Technical documentation

For engineers, integrators, and operators.

- [Architecture](./technical/architecture.md) — system overview, stack, modules,
  data flow, and scaling.
- [API Reference](./technical/api-reference.md) — every endpoint, auth, DTOs,
  responses, and errors.
- [Database Schema](./technical/database-schema.md) — models, enums,
  relationships, indexes, migrations.
- [Deployment Guide](./technical/deployment-guide.md) — local setup, env vars,
  Docker, Railway, seeding, CI/CD.
- [Performance Optimization](./technical/performance-optimization.md) — query
  patterns, code splitting, caching, bottlenecks.
- [Implementation Roadmap](./technical/implementation-roadmap.md) — what's
  shipped and what's next.

## 📗 Non-technical documentation

For stakeholders, new users, and anyone evaluating the product.

- [Overview](./non-technical/overview.md) — what it is, the problem, the
  solution, who it's for.
- [Use Cases](./non-technical/use-cases.md) — real-world scenarios and value.
- [Features & Benefits](./non-technical/features-benefits.md) — every feature,
  plainly explained.
- [Getting Started](./non-technical/getting-started.md) — quick start and a
  step-by-step tutorial.
- [FAQ](./non-technical/faq.md) — common questions and troubleshooting.

## 🎬 Interactive briefing

Open [`../index.html`](../index.html) in a browser (served over HTTP) for an
animated, scroll-driven walkthrough of the project (powered by anime.js). See
the [briefing README](../README.md) for how to run and deploy it.

## Quick facts

- **Stack:** React + RTK Query (web), NestJS + Prisma (api), PostgreSQL,
  shared `@wms/types`.
- **Demo logins:** `admin@telepro.demo` / `demo1234`,
  `worker@telepro.demo` / `demo1234`.
- **Aging thresholds:** yellow at 90 days (~3 months), red at 180 days
  (~6 months).
- **Zones:** Alpha, Beta, Charlie, Delta, Echo.
