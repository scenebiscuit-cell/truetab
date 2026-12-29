# Keeping prices accurate

Prices change. This is how TrueTab notices and fixes them with as little of your time as possible, and what still needs you.

## What runs by itself

**1. Weekly menu watch (every Monday, on GitHub).** For each restaurant that posts prices on its own website, a script opens that one page and checks whether every price in our data is still on it. It never changes a price. It writes one of four results to `data/menu-watch.js`:

| Result | Meaning | What the site shows |
|---|---|---|
| match | Every price we list is still on the page | "Still matched the menu page on (date) (automatic check)" |
| changed | Some of our prices are gone from the page | "The menu has changed since; some prices may be out of date." |
| unreadable | The page shows too few prices to compare (prices load by script, or it's a PDF) | Nothing extra |
| error | The page didn't load this week | Nothing extra |

`check.html` shows the result for every restaurant, and names the items whose prices disappeared.

**2. Price updates that go live without waiting for you.** When a menu has changed, Claude reads the restaurant's own website, updates the prices, moves each old price into the item's `history`, sets `lastChecked`, and opens a pull request from a branch named `auto-prices/<date>`. A GitHub job then checks it (`scripts/price-guard.js`) and merges it only if:

- the only file changed is `data/austin-78745.js`
- the only things changed in it are restaurant prices, their history and checked dates
- no price moved more than 30%
- every test passes

If any of those fails, the pull request stays open with a comment saying why, and waits for you. New items, removed items, deals, portions and new restaurants always wait for you.

**3. An age warning.** A result says "over 30 days ago; prices may be out of date" when neither a full check nor a matching automatic check has happened in 30 days.

## Toast menus: five minutes a week, by hand

Moreno Burger Co., Somos and Me Con Bistro only post prices on Toast, which scripts may not read. The Monday issue lists them every week. For each one:

1. Open `check.html`, go to **Weekly check: Toast menus**, and open the restaurant.
2. Open its Toast menu from the link. Change any price that's different. Tick **I checked every price here today**, even when nothing changed.
3. Press **Copy the result**, then paste it to Claude. Or apply it yourself:

```powershell
cd C:\Projects\truetab; Get-Clipboard | node scripts/apply-prices.js
```

The script reads only what you pasted. It saves the old prices to `history`, sets `lastChecked`, and says if a change is big enough to need your review. The change then goes through the same `auto-prices/<date>` pull request and guard as any other price update.

## Your part: review in batches

Open `check.html` whenever you like (once a week is plenty):

- **Price changes in the last 30 days** lists every price that changed, automatic ones included, with the old and new price. Spot-check a few against the restaurant's menu.
- A wrong price? Tell Claude, or fix it in `data/austin-78745.js`. The old value is in `history`, so nothing is lost.
- To undo a whole automatic update, tell Claude "revert the price update from (date)".

## What can't be automated (yet)

- **Restaurants whose only online menu is a Toast ordering page** (today: Moreno Burger Co., Somos, Me Con Bistro). Rule 5 says never read those by script. They need the weekly look above, or a receipt: when you order there, the receipt is the price. Later: Toast's partner program, with the restaurant's permission (M6c).
- **DoorDash and Uber Eats prices.** No price feed exists for outsiders. They stay estimates, improved by real checkouts (docs/CHECKOUT-FORM.md).
- **A match isn't proof.** The watch checks that a price like "9.49" is still somewhere on the page, not that it's still next to the same dish. It catches most changes; your batch review and your receipts catch the rest.

## When adding a restaurant

Prefer ones with prices on their own website (`sources.website`): those are watched every week for free. A Toast-only restaurant has to be rechecked by hand.

## Setup (once)

GitHub → the repo → **Settings → Actions → General** → tick **Allow GitHub Actions to create and approve pull requests** (the gas price job needs the same box). To run the watch right away: **Actions → Weekly menu watch → Run workflow**.
