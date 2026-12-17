# TrueTab: rules for Claude

Read README.md, PLAN.md and docs/DATA.md before changing anything.

## How Nick works

- One small, testable step at a time; end with "how to check it worked."
- Explain new concepts in one or two plain sentences before using them.
- Windows PC with PowerShell. Start every command block with `cd C:\Projects\truetab`.
- New branch from the current main for every change, then a pull request. Never push to main. Merge only when Nick says "merge."
- When referring back to earlier steps or drafts, paste them in full.

## Automatic price updates (Nick's decision, 2026-12-17)

The one exception to "merge only when Nick says merge." Nick reviews these afterwards, in batches (docs/PRICE-UPDATES.md).

- A pull request from a branch named `auto-prices/<date>` that changes only `data/austin-78745.js` may go live without Nick: `.github/workflows/auto-prices.yml` merges it when `scripts/price-guard.js` and `npm test` both pass. The guard allows only restaurant prices (each within 30%), the old price saved to `history`, and a newer `lastChecked`.
- The weekly menu watch (`.github/workflows/weekly-menus.yml`) merges its own report, `data/menu-watch.js`. It never changes a price.
- Never merge these by hand, and never loosen the guard, to get a change through. If the guard holds a pull request, it waits for Nick.
- Everything else still waits for "merge": new restaurants or items, deals, portions, names, code, styles and these rules.
- Prices still come only from the restaurant's own website or from Nick. Rule 5 is unchanged.

## Hard rules

1. No build step and no dependencies. Plain HTML, CSS and vanilla JS.
2. Math stays in `src/engine.js` (no page code there). `src/app.js` is the only file that touches the page.
3. Every money total shown to visitors is labeled as an estimate.
4. Every portion size shows its source: restaurant, customer reports, or estimate. Never hide a guess.
5. Never scrape DoorDash, Uber Eats, Grubhub or Yelp. Real data is collected by hand (docs/DATA.md).
6. Sample data stays fictional and is labeled "(sample)". Never commit real customer data or secrets.
7. Don't weaken tests to make them pass. Run `npm test` before every pull request.
8. Bump the `?v=` date in `index.html` when scripts or styles change.
9. Design follows DESIGN.md. Check both themes with axe-core before shipping.
10. Credit line: "Created by Nick Lax."
