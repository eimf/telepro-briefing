# FAQ

## General

**What is Telepro WMS?**
A barcode-driven warehouse inventory management system: receive items, assign
them to bins, print labels, find them fast (including on a warehouse map), pull
them for jobs and dispatch, quarantine damaged goods, and track how long stock
has been sitting. See [overview.md](./overview.md).

**Who is it for?**
Warehouse workers and managers. The pilot is sized for a warehouse of about
5,481 sq ft with four sections (zones Alpha–Echo) and 5–10 users.

**Is this a finished product?**
It's a working demo MVP. The core flow is real and functional; some items are
"talking points" planned for later (see the technical roadmap).

## Using it

**How do I log in?**
Use a demo account — Admin `admin@telepro.demo` / `demo1234` or Worker
`worker@telepro.demo` / `demo1234`. See
[getting-started.md](./getting-started.md).

**Do I need a special scanner?**
No. Any device that can type a barcode into a field works. You can also scan
with the device camera. The four physical scanners in the pilot behave the same
way.

**What barcode format is used?**
Code 128 for generated labels. The camera scanner also reads Code 39, EAN-13,
and QR codes.

**What do the green/yellow/red colors mean?**
Stock aging: green is fresh, yellow is 3+ months old, red is 6+ months old. Red
stock is flagged for a sell/repurpose decision.

**What happens when I dispatch a job?**
Every staged item is marked dispatched, removed from active inventory, and the
outbound counter increases. It's recorded in the movement history.

**Where do damaged items go?**
Into a dedicated damaged bin, out of normal stock, and onto a review list for a
sell/repurpose/discard decision.

## Pricing & licensing

**How much does it cost?**
This is a pilot delivered to the client; commercial terms are handled directly
with the project team, not published here.

**Is it open source?**
The code is delivered to the client under the project's own terms. There's no
public open-source distribution as part of this MVP.

## Technical

**What is it built with?**
A React + TypeScript frontend and a NestJS + TypeScript backend with a
PostgreSQL database (via Prisma). Full detail in
[../technical/architecture.md](../technical/architecture.md).

**Is my data secure?**
Access requires sign-in (JWT-based). Traffic is HTTPS-only. Network/firewall
protection is handled at the hosting-platform edge (Railway/Vercel); production
can add IP allow-listing or a WAF. See the deployment guide and roadmap.

**Can it connect to our existing system?**
Yes, that's planned. The client's 10-year-old system can be integrated later via
scheduled import/export, using a per-item reference field. It's a talking point
today, not built in the demo.

**Can it handle more than one warehouse?**
The data model is already multi-zone. Scaling to multiple warehouses is a small,
additive change on the roadmap.

## Troubleshooting

**The camera won't scan.**
Check camera permissions in the browser, or just type the barcode manually — the
manual field always works.

**Login fails.**
Confirm the credentials above. For a local setup, make sure the database has
been seeded (see the deployment guide).

**A bin code is rejected on assignment.**
The bin must already exist. Use a valid code (e.g. `A1-3`) or check the map for
existing bins.

## Migration

**Moving from a spreadsheet or an old system?**
Start by receiving stock into Telepro WMS (labels print as you go) and, when the
sync integration lands, connect the legacy system for ongoing reconciliation.

## Support

Support runs through the project team for this pilot. Report issues and
questions to the team you're working with; there's no public forum or Discord as
part of the MVP.
