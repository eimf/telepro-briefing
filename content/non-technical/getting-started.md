# Getting Started

## Quick start (5 minutes)

The fastest way to see Telepro WMS is the running demo.

1. Open the web app (locally `http://localhost:5173`, or the deployed
   `https://telepro.cc`).
2. Sign in with a demo account:
   - **Admin:** `admin@telepro.demo` / `demo1234`
   - **Worker:** `worker@telepro.demo` / `demo1234`
3. You land on the **Dashboard** — inbound/outbound counts and aging at a
   glance.

The login screen has quick-fill buttons for both demo accounts.

## Hello world — receive your first item

1. Go to **Receive**.
2. Enter a description (e.g. "Test Item"), quantity `1`, unit `EA`.
3. Submit. A barcode is generated and a label appears.
4. Click **Print label**.

You've just added a trackable item.

## Step-by-step tutorial (about 15 minutes)

Follow the full loop end to end:

1. **Sign in** as the worker.
2. **Receive** an item (Receive tab): description, quantity, a measurement
   (ft/cm/m). A barcode is auto-generated. Print the label.
3. **Assign** it to a bin (Inventory → Assign, e.g. `A1-3`), then search to
   confirm its location ("Alpha / A1-3").
4. **Locate on the map** (Map tab): search the item and watch its bin light up
   on the Alpha–Echo floor plan. Tap a bin to see what's inside.
5. **Build a job** (Jobs tab): create a job, scan items to staging (manual or
   the 📷 camera scanner), then **close out & dispatch** — items leave active
   inventory and the outbound counter ticks up.
6. **Damaged bin** (Damaged tab): scan an unsellable item into the damaged bin;
   it drops out of normal stock and shows in the review list.
7. Back on the **Dashboard**, note the aging summary — red items (6+ months)
   are flagged for a sell/repurpose decision; yellow appears at 3 months.

## Common first steps

- Receive a few items and print labels.
- Assign them to different bins and find them on the map.
- Create a job and dispatch it to see the counters move.
- Flag one item as damaged to see segregation in action.

## Running it yourself (for developers)

If you want to run the stack locally, see
[../technical/deployment-guide.md](../technical/deployment-guide.md). In short:
Node 20+, Docker for Postgres, then install, migrate, seed, and start the API
(`:3001`) and web (`:5173`).

## Video tutorials

Walkthrough recordings aren't part of the MVP yet. The step-by-step tutorial
above mirrors the intended demo flow.

## Community & support

This is a pilot delivered directly to the client, so support runs through the
project team rather than public forums. For how to get help and where to report
issues, see [faq.md](./faq.md).
