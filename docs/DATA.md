# Data format

All data lives in one file loaded by the page (`data/sample-data.js` now; `data/austin.js` once real data exists). A `.js` file is used instead of `.json` so the page also works when opened straight from disk.

## Top level

| Field | Meaning |
|---|---|
| `meta` | City, `isSample`, date collected, a note |
| `taxRate` | Sales tax as a decimal. Austin uses 0.0825; verify before publishing |
| `appetite` | Portions per person: `adult: 1`, `kid: 0.6` (an estimate to review) |
| `channels` | Ways to order and their fee rules (below) |
| `dishTypes` | Every kind of dish, its food group and its **default portion** |
| `groups` | Broad food groups for dish types |
| `dietTags` | Diet tags the page can filter on (as the menu states them) |
| `deals` | Specials with days, times, channels and source (below) |
| `restaurants` | The restaurants, their cuisines, sources and items |
| `memberships` | DashPass and Uber One: `{ id, label, channelId, monthly, checked, source }`. Recheck the price now and then; visitors can change it on the page |
| `data/gas.js` (its own file) | `{ state, price, week, fetched, source }`: the weekly Texas average, written by `scripts/fetch-gas.js`. Don't edit by hand; `price: null` shows "Gas price unavailable this week" |
| `photoForm`, `checkoutForm`, `supportForm` | Google Forms Nick owns: visitor photos (docs/PHOTO-FORM.md), delivery checkouts (docs/CHECKOUT-FORM.md), and Report a problem. A link only shows once its `url` is set |

## Channels

```js
{ id: "doordash", label: "DoorDash", kind: "delivery", priceKey: "doordash",
  deliveryFee: 2.99, serviceFeePct: 0.15, serviceFeeMin: 3.0,
  smallOrderThreshold: 12, smallOrderFee: 2.5, defaultTipPct: 0.18 }
```

- `priceKey` says which menu price to use: `direct` (the restaurant's own price) or the app's.
- `kind` is `pickup`, `dine-in` or `delivery`. Pickup never has a tip; dine-in and delivery add a tip only when the visitor turns on "Add a tip"; otherwise `defaultTipPct` is used to show what a usual tip would add.
- `requiresOptIn: true` means a restaurant only has this channel if it says `available: true` (used for the restaurant's own delivery).
- A restaurant can override any fee in `channelFees`, or turn a channel off with `available: false`.

## Restaurants and items

```js
{ id: "smash-alley", name: "Smash Alley", neighborhood: "South Lamar", group: "burgers",
  cuisines: ["Burgers"],
  sources: { website: "https://...", instagram: "https://instagram.com/...", facebook: null, do512: null },
  lastChecked: "2026-11-18",
  rating: { stars: 4.4, count: 1220, source: "google" },
  channelFees: { direct: { available: false } },
  items: [
    { id: "sa-fam", name: "Family meal (4 burgers, 2 large fries)", dishType: "burger-family",
      portion: { count: 4, unit: "burgers", serves: 4, source: "restaurant" },
      prices: { direct: 44.0, doordash: 56.0, ubereats: 57.5 } }
  ] }
```

- Leave a price out when the item isn't sold on that channel.
- `portion.source` is `"restaurant"` (the menu says it) or `"reports"` (from customer feedback, with `reports: <count>`). With neither, the dish type's `defaultServes` is used and labeled as an estimate.
- `tags` (optional) lists diet tags the menu states: `vegetarian`, `vegan`, `gluten-free`. When a visitor picks a diet, meals are built only from items carrying every chosen tag.
- `meal: "breakfast"` (optional, on an item) marks a breakfast dish (breakfast tacos, migas). The Meal setting uses it: Match the time leaves breakfast dishes out from 11 am on, Breakfast uses only these, Lunch or dinner never uses them. Mark any item that reads as breakfast, even when its dish type is ordinary (the migas burrito is a `burrito`).
- `hours`: Sunday is 0; `[]` is closed. Open past midnight: end that day at `"24:00"` and start the next day with `["00:00", "02:00"]`.
- `wholeDollars: true` (optional, on a restaurant): its website prints prices like "14" with no $ sign, so the weekly menu watch counts plain whole numbers too.
- `breakfastUntil` (optional, on a restaurant, e.g. `"10:30"`): only when the menu or the counter states when breakfast ends. Breakfast dishes stop being offered at that time. Leave it out when breakfast is served all day or you don't know.
- `checkouts` (optional, on a restaurant): real DoorDash or Uber Eats checkouts, added by hand after review (docs/CHECKOUT-FORM.md), e.g. `{ app: "ubereats", date: "2026-11-30", source: "visitor checkout", items: [{ itemId: "ec-t-pastor", appPrice: 4.75, qty: 2 }], fees: { delivery: 0.99, service: 1.43, smallOrder: 0, other: 0 } }`. Checkouts up to 90 days old replace the 20% markup and typical fees for that restaurant and app (median markup from `appPrice` ÷ restaurant price; median fees; service fee as a share of the app subtotal), and results say how many checkouts they're based on. No names, addresses or anything personal.
- `location` (on a restaurant): `{ lat, lng, source }` for the map and distances. Copy it from the restaurant's pin on a map, or look it up once on OpenStreetMap; `null` until known (the map says it's missing).
- `cuisines` drives the cuisine checkboxes. Use the same spelling everywhere.
- `address` must be in South Austin: 78745, 78748, 78749 or 78704 (a test checks it).
- `sources` are links only, never copied content. `lastChecked` is the date you last looked at them. `sources.facebook` must be the restaurant's own page link (`https://www.facebook.com/<page>`): `check.html` shows that page's latest posts with Facebook's official Page Plugin when you press **Show Facebook posts**, so the weekly check can scan every page in one place. Find the link by hand on the restaurant's website or Google listing. Specials you spot there go into `deals` by hand, with the post's link as `source`; never copy a post's text or photos.
- `history` (optional): earlier prices, newest last, e.g. `history: [{ date: "2026-11-22", direct: 9.49 }]`. On each weekly check, when a price has changed, move the old price and its `lastChecked` date into `history` before updating `prices`. The deal check uses this to catch prices raised shortly before a deal, and `check.html` lists every change from the last 30 days. When a portion changes (the menu now says it feeds fewer, or customer reports say so), add the old one too: `history: [{ date: "2026-11-22", direct: 9.49, serves: 2 }]`, then update `portion.serves`. `check.html` lists portion changes from the last 30 days, smaller ones first.
- **Drinks:** `dishType: "drink"`, the menu's basic soft drink only (no alcohol). Used when a visitor ticks "A soft drink each". Set `includesDrink: true` on a kids' meal whose menu says it comes with one.
- **Catering:** `catering: { source, dated }` on a pack from the restaurant's own catering menu: the link and the menu's date. Never used in the normal search; shown as its own option to groups of 10 or more. The weekly menu watch skips these, so check them by hand.
- `promo: "bogo"` with `pairOf: "<single item id>"` marks a restaurant's own two-for-one item, so the deal check can compare it with buying two singly.
- `costDrivers` (optional): which ingredient prices an item follows, from `beef`, `chicken`, `pork`, `eggs`, `rice`, `bread`. Normally guessed from the item's name (`scripts/weekly-check.js`); set it to override the guess, or `[]` when none fits (e.g. lamb). The weekly reminder uses it to bring a menu forward when those prices jump. Can also be set on a dish type.
- A `defaultServes` of 0 marks an add-on (queso, fries, sides) that doesn't count toward feeding anyone.
- `photo` (optional, on a restaurant or an item): a photo **you took yourself**, or one a visitor sent through the photo form with its consent box ticked (docs/PHOTO-FORM.md; `by` is the name they asked for, or "a TrueTab visitor"), e.g.
  `photo: { src: "img/bee-dumpling/bd-dump-pork.jpg", alt: "Pork dumplings in a takeout tray", by: "Nick Lax", taken: "2026-12-02" }`.
  Never copy photos from a restaurant's site, social pages, Google, Yelp or the delivery apps (they belong to someone else); a restaurant's own photo is fine only with its written OK, and then `by` is the restaurant's name.
  Save it under `img/<restaurant id>/`, about 1200 px wide and under 300 KB (Windows Photos: ... > Resize image). `alt` says what's in the picture for people who can't see it.
  The card shows the restaurant photo, or else a photo of a dish in the order; ordered dishes with a photo get a small thumbnail. With none, the card says "Photo coming soon". When `photoForm.url` is set (top level, see docs/PHOTO-FORM.md), each card also links to the form with the restaurant and dishes filled in. `npm test` checks every photo file exists.

## Deals

```js
{ id: "sa-kids", restaurantId: "smash-alley", title: "Kids eat free with each adult entrée",
  days: [1, 3], start: "16:00", end: "21:00", type: "kids-free", perAdult: 1,
  channels: ["dine-in"], source: "https://instagram.com/p/...", verified: "2026-11-18" }
```

- `days`: 0 = Sunday through 6 = Saturday. `start` and `end` are 24-hour times; the end minute isn't included. Use `"00:00"` to `"24:00"` for all day.
- `type`: `price` (the item costs `value`), `percent` (`value` off, 0.25 = 25%), `amountOff` (`value` dollars off each), `kids-free` (`perAdult` kids eat free per paying adult), `bogo` (buy one, get one free on matching items).
- `starts` (optional, `YYYY-MM-DD`): when the deal began; `verified` is used if it's missing.
- `expires` (optional, `YYYY-MM-DD`): the last day the deal runs. Required for app promotions.
- `submitted` (optional, `YYYY-MM-DD`): the date a restaurant sent this special through the special form (docs/SPECIAL-FORM.md). Such a deal counts only once it also has `verified`, and its Deal tab shows a **Verified** stamp.
- When a special disappears from a menu, don't delete it: set `expires` to the last day you saw it. Give new specials a `starts` date. `check.html` lists specials that started or ended in the last 30 days.
- **App BOGOs** (DoorDash, Uber Eats): enter only what you see in the app yourself. Set `channels` to that app, `source` to "Seen in the Uber Eats app" (or DoorDash), `verified` to the date you saw it, and `expires` to the end date shown (or 7 days out if none is shown). Never collect them with a script.
- A restaurant's own two-for-one items can also be regular items with `promo: "bogo"` and `portion.serves` for both orders.
- `appliesTo`: `{ dishTypes: [...] }` or `{ itemIds: [...] }`. Not needed for `kids-free`.
- `channels`: where it works. Most specials are dine-in or pickup only.
- `source` (a link to where you saw it) and `verified` (the date you confirmed it) are required for real deals.

## Collecting real data (Milestone 2)

1. Pick one neighborhood and one food group.
2. For each restaurant, copy prices from its own website or menu (`direct`), then check DoorDash and Uber Eats by hand for the same items at the same time of day. Write down the date.
3. Record fee rules from a real checkout to one fixed test address. Note the time.
4. Fill in `portion` only from what the menu states. Leave it out otherwise.
5. Record each restaurant's `sources` and today's date as `lastChecked`.
6. Deals: check the restaurant's own site and social posts; use Do512 and happy-hour sites only as leads. Record `source` and `verified`.
7. Ratings: stars and count from Google, with `source: "google"`. Keep to what the Google Places terms allow.

Never automate collection from DoorDash, Uber Eats, Grubhub, Yelp, Instagram, Facebook, Do512 or other listing sites: it breaks their terms of service. Automated feeds only with written permission.
