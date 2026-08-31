# Use Cases

Real-world scenarios that map directly to what Telepro WMS does today.

## Use case 1 — Receiving a delivery

**Who:** A warehouse worker (Will).

**Flow:**

1. A pallet of 3/4" copper pipe arrives.
2. Will opens **Receive**, enters the description, quantity, and length (10 ft).
3. The system generates a barcode and shows a **printable label**.
4. Will prints the label, sticks it on, and moves to **Inventory → Assign** to
   put the item in bin `A1-3`.
5. A search for the item now shows its exact location: "Alpha / A1-3".

**Value:** New stock is scannable and locatable within a minute of arriving —
no clipboard, no guesswork.

## Use case 2 — Finding an item for a job

**Who:** A worker filling a job-site pick list.

**Flow:**

1. Open the **Map** tab and search for the item.
2. Its bin lights up (and pulses) on the Alpha–Echo floor plan.
3. Tap the bin to see what's inside and confirm the count.
4. Walk straight to it.

**Value:** No wandering the floor. The map turns "somewhere in the warehouse"
into "that exact bin."

## Use case 3 — Building and dispatching a job

**Who:** A worker preparing an outbound order.

**Flow:**

1. Open **Jobs**, create a job ("Site 12 pull").
2. Scan each item to the **staging area** — camera or manual entry.
3. When the pick is complete, hit **Close out & dispatch**.
4. The items leave active inventory and the **outbound counter** ticks up.

**Value:** Picks are staged and shipped with a clean record, and stock counts
stay accurate automatically.

## Use case 4 (edge case) — Handling damaged goods

**Who:** Any worker who finds a broken item.

**Flow:**

1. Open **Damaged** and scan the item into the damaged bin.
2. It drops out of normal stock immediately.
3. It appears in the **damaged review list** for a sell / repurpose / discard
   decision.

**Value:** Broken stock never gets picked or shipped by mistake, and there's a
clear list to review later.

## Use case 5 — Catching aging stock

**Who:** A warehouse manager.

**Flow:**

1. Open the **Dashboard**.
2. The aging summary shows counts in green (fresh), yellow (3+ months), and red
   (6+ months).
3. Red items are flagged for a sell/repurpose decision before they become dead
   stock.

**Value:** Slow-moving inventory gets attention on time, not after it's
worthless.

## Success indicators (pilot)

Because these flows are all one or two taps, the pilot targets:

- Faster receiving and put-away with printed labels from day one.
- Near-instant item location via search + map.
- Zero damaged goods re-entering good stock (dedicated bin).
- A complete movement record for every item.

## ROI / value proposition

- **Less time walking the floor** — search and map replace manual hunts.
- **Fewer write-offs** — aging flags surface stock while it still has value.
- **Fewer mistakes** — damaged segregation and automatic stock updates.
- **Faster onboarding** — the workflow is learnable in minutes, so the system
  isn't trapped in one person's head.

## Integration scenarios

- **Legacy system sync** — the client's existing 10-year-old system can be
  integrated later via scheduled import/export, using a per-item reference
  field. *(Planned; see the roadmap.)*
- **Handheld scanners** — the physical scanners behave like the camera/manual
  scan; the app is scanner-agnostic (any device that types a barcode into a
  field works).
- **Multiple warehouses** — the data model is already multi-zone; adding more
  warehouses is a small, additive change. *(Planned.)*
