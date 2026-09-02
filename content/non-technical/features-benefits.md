# Features & Benefits

Every feature listed here is real and working in the demo MVP.

## 📥 Receive & auto-barcode

**What:** Enter an item's description, quantity, and measurement (each / ft / cm
/ m). The system generates a unique Code 128 barcode and a printable label.

**Benefit:** New stock becomes scannable and trackable immediately — no manual
barcode assignment, no separate label tool.

## 🏷️ Printable labels

**What:** Render a barcode label on screen and print it (item labels and bin
labels).

**Benefit:** Consistent, scannable labels on every item and bin, straight from
the browser.

## 📷 Barcode scanning (camera + manual)

**What:** Scan with the device camera (supports Code 128, Code 39, EAN-13, QR)
or type the barcode by hand — both feed the same field.

**Benefit:** Fast scanning where the camera is handy, with a rock-solid manual
fallback that always works. The camera code only loads when you open it, so the
app stays light.

## 🗺️ Interactive warehouse map

**What:** An SVG floor plan of zones Alpha–Echo. Search an item and its bin
lights up and pulses; tap any bin to see what's in it. Colors show bin type
(normal, staging, damaged). Bins wrap onto multiple rows, so a zone with many
bins stays fully visible without clipping.

**Benefit:** Turns "it's in the warehouse somewhere" into "it's in that exact
bin" — no floor-walking to locate stock.

## 🔎 Search & bin assignment

**What:** Search inventory by barcode or description with paging, and assign or
move any item to a bin by code (e.g. `A1-3`).

**Benefit:** Find anything in seconds and keep every item's location precise and
current.

## 🧰 Jobs: stage & dispatch

**What:** Create a job, scan items into a staging area, then close out and
dispatch. Dispatched items leave active inventory automatically. Staged items
can be removed back to their bins if picked by mistake, and unshipped jobs can
be deleted (staged items are returned automatically); dispatched jobs are kept
as an outbound record.

**Benefit:** Clean, repeatable outbound picking with accurate stock counts and a
recorded outcome.

## 🚧 Damaged-goods segregation

**What:** Scan an item into the damaged bin; it drops out of normal stock and
lands in a review list.

**Benefit:** Broken stock can't be picked or shipped by mistake, and there's a
clear list for sell/repurpose/discard decisions.

## 🚦 Inventory aging

**What:** Stock is color-coded by age — green (fresh), yellow (3+ months), red
(6+ months) — shown on the dashboard and as a search filter.

**Benefit:** Slow-moving stock gets flagged before it becomes a write-off.

## 📊 Dashboard

**What:** At-a-glance inbound and outbound counts, items on hand, and the aging
breakdown, with a quick alert when red stock exists.

**Benefit:** A single screen that answers "how's the warehouse doing right now?"

## 👥 Multi-user with roles

**What:** Sign-in with worker and admin roles; each action is tied to a user.

**Benefit:** Shared access with accountability — every movement is attributable.

## 🧾 Movement audit trail

**What:** Every receive, assign, stage, dispatch, and damage event is logged.

**Benefit:** A reliable history of what moved, when, and by whom.

## Competitive advantages

- **Barcode-first and fast** — built for the scan-heavy reality of a warehouse.
- **Works with what you have** — any device that types a barcode works; the
  camera is a bonus, not a requirement.
- **Aging built in** — write-off prevention isn't an add-on, it's on the
  dashboard.
- **Clean, modern, learnable** — minutes to onboard, not weeks.

## Performance benefits

- Instant lookups on indexed barcodes.
- Paginated search that stays fast as inventory grows.
- A lightweight map (SVG, not heavy graphics).
- The heavy camera library loads only when needed.

## User-experience enhancements

- One consistent scan input across Jobs and Damaged screens.
- Live-updating dashboard and job panels (no manual refresh).
- Accessible labels and clear color legends on the map.
