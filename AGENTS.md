# Stack

Node.js and Express with body-parser; static HTML, CSS and browser JavaScript. Data is stored in `data/db.json`.

# Module map

- `routes/customers.js` — customer listing and Khata settlements.
- `routes/orders.js` — order listing, creation and cancellation.
- `routes/products.js` — product and active coupon listings.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview and export.
- `lib/coupons.js` — coupon normalization, validation and discounts.
- `lib/dates.js` — date formatting, normalization and fiscal years.
- `lib/inventory.js` — stock lookup, checking, reservation, release and summary.
- `lib/invoice.js` — invoice figure calculation and printable HTML rendering.
- `lib/ledger.js` — customer balances, credit charges and settlements.
- `lib/orders.js` — order creation, lookup, cancellation and filtering.
- `lib/pricing.js` — subtotal, discount and checkout total calculation.
- `lib/reports.js` — dashboard summaries and invoice reconciliation.
- `lib/store.js` — JSON store reads, writes and audit entries.
- `lib/tax.js` — GST rate lookup and CGST/SGST split.

# Commands

- Start the app: `node server.js` (also configured as `npm start`).
- Run Node's test runner: `node --test`. The repository currently has no test files; the package test script is a failing placeholder.

# Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

# Current ticket

Invoice total and GST breakdown do not match what the customer was billed. Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
