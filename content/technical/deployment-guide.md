# Deployment Guide

Telepro WMS deploys entirely on Railway (API, web, and Postgres) in a single
`telepro` project connected to the GitHub repo for auto-deploy on push. A Vercel
config is kept as an alternative host for the frontend.

## Prerequisites

- Node.js 20+
- Docker (for local Postgres)
- A Railway account + the Railway CLI (`railway`)
- npm (workspaces enabled)

## Local installation

```bash
npm install                                   # install all workspaces
npm run build --workspace=@wms/types          # build shared types first

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

npm run db:up                                 # local Postgres on :5433
npm run prisma:migrate --workspace=@wms/api   # apply migrations
npm run db:seed --workspace=@wms/api          # seed demo data

npm run dev:api                               # NestJS on :3001
npm run dev:web                               # Vite on :5173
```

Root scripts: `npm run build` (all workspaces), `npm run test`, `npm run lint`,
`npm run db:up` / `npm run db:down`.

> Local dev servers are long-running. Start them yourself in a terminal; don't
> expect them to run as part of a build step.

## Environment configuration

### API (`apps/api`)

| Variable | Purpose | Example |
| --- | --- | --- |
| `DATABASE_URL` | Postgres connection string | `postgresql://…` / `${{Postgres.DATABASE_URL}}` |
| `JWT_SECRET` | Secret for signing JWTs (required) | a long random string |
| `CORS_ORIGIN` | Allowed origin(s), comma-separated | `https://telepro.cc` |
| `PORT` | Listen port | `3001` |

The API throws on startup if `JWT_SECRET` is unset. Never commit secrets; see
`apps/api/.env.example` and `.env.production.example`.

### Web (`apps/web`)

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_URL` | API base URL, baked at build time | `https://api.telepro.cc/api` |

`VITE_*` variables are inlined at build time, so the web image must be rebuilt
when the API URL changes.

## Docker

Both apps ship a `Dockerfile`. Notes that matter for Prisma on Alpine:

- The API image runs `apk add openssl libc6-compat` because Prisma needs
  OpenSSL on musl.
- The Prisma schema declares
  `binaryTargets = ["native", "linux-musl-openssl-3.0.x"]` so the generated
  client works both on the host and in the Alpine container.
- The web image builds the SPA and serves `dist` statically via `serve -s dist`.

Local Postgres is provided by `docker-compose.yml` (`npm run db:up` /
`npm run db:down`).

## Railway topology

Everything runs in the Railway `telepro` project, auto-deploying on push to the
connected GitHub repo.

- **Database** — Railway PostgreSQL plugin (`Postgres` service). Exposes
  `DATABASE_URL` over private networking (`postgres.railway.internal`).
- **API** (`telepro` service) — built from `apps/api/Dockerfile` (config
  `apps/api/railway.json`). On release it runs `prisma migrate deploy` then
  starts. Variables: `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `JWT_SECRET`,
  `CORS_ORIGIN=https://telepro.cc`, `PORT=3001`. Public URL
  `https://api.telepro.cc` (custom domain, Cloudflare CNAME set to **DNS only**)
  plus the generated `*.up.railway.app` fallback.
- **Web** (frontend service) — built from `apps/web/Dockerfile` (config
  `apps/web/railway.json`), served as a static SPA. Build arg/variable
  `VITE_API_URL=https://api.telepro.cc/api`. Public URL `https://telepro.cc`.

## Seeding the production database

The DB is private, so seed from inside Railway's network over SSH:

```bash
railway ssh --service telepro "cd /repo/apps/api && npx prisma db seed"
```

One-time setup: register an SSH key (`railway ssh keys add`) and trust the host
(`ssh-keyscan -t ed25519 ssh.railway.com >> ~/.ssh/known_hosts`).

## CI/CD

Deploys are push-triggered by Railway's GitHub integration: pushing to the
connected branch rebuilds the changed service and runs the release step
(`prisma migrate deploy` for the API). A minimal GitHub Actions gate can run the
existing checks before merge:

```yaml
name: ci
on: [push, pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build --workspace=@wms/types
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| API exits on boot with a JWT error | `JWT_SECRET` unset | set it in the service variables |
| Prisma "engine not found" in container | missing musl binary target/OpenSSL | confirm `binaryTargets` + `apk add openssl libc6-compat` |
| Browser CORS error | origin not allowed | add it to `CORS_ORIGIN` (comma-separated) |
| Web calls the wrong API | stale `VITE_API_URL` | rebuild the web image (build-time inlining) |
| Login always fails | DB not seeded | run the seed step |
| Custom domain not resolving | Cloudflare proxy on | set the CNAME to **DNS only** |
