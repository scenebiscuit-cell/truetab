# TrueTab

**What does your budget actually get you?** TrueTab compares Austin restaurants across dine-in, pickup, the restaurant's own delivery, DoorDash and Uber Eats, using the **all-in price**: menu prices plus delivery fee, service fee, small-order fee and tax, plus a tip if you choose to add one. Set a budget range, who you're feeding, when, and what you like, and it finds the best meal for your money at each spot, including any deal running at that time. Cheap lunch or nice dinner: the range decides.

Created by Nick Lax.

> **Status: real data for South Austin (44 restaurants in 78745, 78748, 78749 and 78704), collected 2026-11-22 to 2026-12-29 from restaurants' own websites and Toast ordering pages.** DoorDash and Uber Eats prices are estimated, not collected. `data/sample-data.js` is fictional and used only by the tests.

## Features

- **Tonight:** one big button on the home page searches right now for your usual group and budget (remembered on your device after a search; never sent anywhere), open places only, deals first, top 5 with See all.
- **My savings:** "I'm getting this" on a result logs it on your device only (date, restaurant, way to order, total, and the estimated saving against the cheapest delivery app that spot is on; none is claimed for spots on no app). The **My orders** tab shows this month's total and the list, with Copy and Clear.
- **Share as image:** each result can be turned into a 1080 x 1080 picture (restaurant, who it feeds, estimated total and per person, cheapest way, deal verdict, the order with "est." on estimated prices, the date made and when the menu was checked, scenebiscuit.com/truetab). Drawn in the browser; phones open the share sheet, computers download the PNG.
- **Split the bill:** a tab on each result. Add people by first name and what each is getting; tax (and tip, if added) split by what each ordered, fees evenly or by what each ordered; each person's share and a Copy for Venmo line. Leftover rounding pennies go to whoever places the order, and the page says how many. Shares always add up to the all-in total to the cent. Names stay on the page; TrueTab never handles payments.
- **My usual orders:** "Save as usual" on a result keeps that order (restaurant, way to order, items and what they cost then) on your device. The My orders tab shows today's estimated total, "Up $2.60 since Nov 23" (or down, or the same), a "Deal on now" tag when a running deal covers one of its items, and any item no longer on the menu.
- **Find it in the list:** type a spot or a dish ("pad thai") and the list shows who has it and what it costs. Sort by Cheapest or Nearest, or keep only what's In budget.
- **Map and "worth the drive?":** Map draws the results as numbered pins on OpenStreetMap tiles (no map library; credited). Close pins group together; drag, pinch or use + and − to look around. Use my location (optional, never saved or sent) adds you to the map and a straight-line distance with a rough drive time. Pickup results say what pickup saves over the cheapest delivery when it's at least the "Worth the drive" amount in step 4 ($5 by default).
- **Directions:** each card has a Directions link that opens Google Maps (or its app on a phone) with directions to that restaurant. A plain link: no Google account, key or script.
- **Gas cost:** with your location shared, pickup and dine-in results show a rough round trip (straight line x 2 x 1.3) and its gas cost at your car's MPG (default 25) and the weekly Texas average from the U.S. Energy Information Administration, e.g. "6.3 mi round trip, about $0.96 in gas (Texas average $3.79, week of Nov 24)". Shown next to the total, never added. "Worth the drive" uses the saving after gas. MPG and ZIP stay on your device. Setup: `docs/GAS-PRICE.md`.
- **Feed my group, step by step:** 1 Budget, 2 When, 3 Diet, 4 Costs (spend at least, and an optional "Add a tip" checkbox), with Back and Next, and **Show results** on every step so you can search as soon as you've said what matters. Each restaurant shows its cheapest order that feeds everyone, the cheapest way to get it, cost per person, and a Fits / Just over / Over budget tag.
- **Cuisine filter and diet:** results start with every cuisine; chips above the results (with counts) narrow them, and All brings everything back. Vegetarian, vegan and gluten-free meals are built only from items the menu tags that way. Not an allergy guarantee, and the page says so.
- **Meal:** Match the time (default: breakfast dishes like migas only before 11 am), Breakfast, Lunch or dinner, or Anything. Breakfast dishes are marked in the data.
- **Intro screen:** a first visit opens on a short intro with **Find food** and **Tonight**. After that (remembered on the device), in the installed app, and from links to a result, the site opens straight on the search. How it works has "See the intro again".
- **Drinks and sides:** step 1 can add a soft drink each and one side to share to every total (`withExtras`). Cards say when a spot has no price on file for them.
- **Cheaper at lunch or dinner:** a card says when the same meal costs at least $1 less at noon or 6 pm that day, with the special's hours (`lunchVsDinner`).
- **Groups of 10 or more:** the card shows what the restaurant's own catering packs would cost next to the cheapest order, with the date of the catering menu (`cateringOption`). On file so far: El Chilito.
- **Is a delivery membership worth it?** (My orders): DashPass or Uber One against how often you order, counting only the delivery fee it removes, plus what delivery still costs over pickup (`membershipValue`).
- **Deals:** set prices, percent off, dollars off and kids eat free, applied only on their days, hours and ways to order. Each card shows the deal and how much it saves.
- **App price estimator:** DoorDash and Uber Eats menu prices estimated from the restaurant's price plus 20% (set by `defaultMarkupPct` in the data file, explained on each result), then typical fees. Always labeled "est."
- **Report a problem:** a link in How it works, About, and "Wrong price or info? Report it" on each result open the support form (a Google Form Nick owns, `supportForm` in the data).
- **Real checkouts:** when people send what DoorDash or Uber Eats actually charged at a restaurant (a Google Form, reviewed by Nick, `docs/CHECKOUT-FORM.md`), that restaurant's app estimates use the real markup and fees for 90 days and say "Based on 2 real checkouts". Otherwise they say "Typical app markup (no real checkouts yet)".
- **Deal check:** every deal is graded Real deal, Small saving or Not worth it, with reasons: savings versus the same order, versus the cheapest way to order without any deal, versus similar dishes nearby, and versus the item's recent prices.
- **Kids' meals, card surcharges, to-go fees and opening hours** are counted when the menu states them.
- **Reviews side by side:** links to each restaurant's Google, Yelp and Tripadvisor pages. Live ratings are planned.
- **Restaurant report** (`report.html`, linked from the checklist): a 2-page value check for one restaurant, with ranks, app vs. pickup, promo verdicts, portions and tested suggestions. Competitors are anonymized by default. Print it to PDF.
- **Deals this week** (`calendar.html`, linked from the footer (on phones, How it works, About), the checklist and the post draft): every verified deal on a Monday-to-Sunday grid with hours, ways to order, its deal-check verdict and a See it link that opens the results at that day and time on that restaurant. Expired deals drop off. Prints on one landscape page.
- **Weekly post draft** (`post.html`, linked from the checklist): "78745 Real Deals" written from the data, with a list of things to check before posting. Copy, edit, post.
- **Weekly reminder, driven by market prices:** every Monday a GitHub issue lists what to check by hand that week. A menu is due every 60 days, or sooner when government price data shows restaurant prices in the South up 2% or an ingredient it uses (beef, chicken, pork, eggs, rice, bread) up 8% since its last check. Up to 10 a week, deals re-verified weekly. Only `scripts/fetch-market.js` goes online, and only to the U.S. Bureau of Labor Statistics; nothing visits a restaurant's site or an app.
- **Data checklist** (`check.html`): which restaurants are due for a weekly check, with links to their website and social pages, plus menu price changes found in the last 30 days.
- **Honest portions:** every item says where its portion size came from: the restaurant, customer reports, or a typical amount for that kind of dish. Cards say "Some portions estimated" when any guess was used.
- **Price breakdown** for every order, and a comparison of every way to order from that spot.
- **Compare a dish:** the same kind of dish across restaurants, with price per portion and a Cheaper / About the same / Pricier tag against the typical price.
- **One screen, no page scrolling:** search, then a list of every spot with its estimated total, then the spot you tap. Phones show one of those at a time; laptops show all three side by side.
- **Installs like an app:** an **Install** button in the top bar (one tap on Android and in Chrome or Edge; Add to Home Screen steps on iPhone) and **Share TrueTab**. Installed, it opens full screen and still shows the last menus it loaded when offline. Friends testing it: `docs/TESTERS.md`.
- Light and dark themes, keyboard friendly, no accessibility issues found by axe-core.

## How the math works

- **All-in price** (`allInPrice` in `src/engine.js`): subtotal + delivery fee + service fee (a percentage with a minimum) + small-order fee (under a threshold) + tax on the food + tip on the food (only when the visitor adds one; otherwise the breakdown shows what a usual tip would add, not counted). Pickup has no fees or tip.
- **Feeding a group** (`cheapestOrder`): adults count as 1 portion, kids as 0.6. The engine finds the cheapest mix of menu items that covers the group, counting in twelfths of a portion so "3 tacos per adult" and "serves 1.25" both work. Sides and add-ons don't count toward feeding anyone.
- **Deals** (`activeDeals`, `itemsWithDeals`): the engine prices the order with and without the deals running at that day and time and keeps the cheaper one. Kids eat free removes those kids' portions from what gets bought.
- **Best value** (`valueScore`): stars above 3, divided by cost per person. A 3-star place adds no value.
- **Limits:** fees change with distance, time and promotions, so every total is an estimate and is labeled "est." Tax is applied to the food only.

## Run it

No build step and no installs. Open `index.html` in a browser, or serve the folder with GitHub Pages.

Tests use Node's built-in test runner:

```powershell
cd C:\Projects\truetab
npm test
```

## Files

| Path | What it does |
|---|---|
| `index.html` | The page |
| `src/engine.js` | All the math. No page code, so it can be tested in Node |
| `src/app.js` | The only file that touches the main page |
| `src/report.js` | Restaurant report and weekly post: ranks, app gap, promo check, portions, tested suggestions, post text. No page code |
| `report.html` | Restaurant report builder (print to PDF) |
| `calendar.html` | Deals this week (F4), from `dealCalendar` in `src/report.js` |
| `post.html` | Weekly "Real Deals" post draft |
| `src/styles.css` | Styles shared by every page: colors, type, buttons, cards (see DESIGN.md) |
| `src/home.css` | The home page's one-screen layout (index.html only) |
| `data/austin-78745.js` | Real South Austin data the page uses (named for where it started) |
| `data/sample-data.js` | Fictional sample data for tests |
| `check.html` | Weekly data checklist |
| `tests/engine.test.js` | 43 engine tests (sample data) |
| `tests/real-data.test.js` | 22 checks on the real data, including breakfast vs. dinner and real checkouts |
| `scripts/fetch-market.js` | Fetches monthly price data from the BLS public API (its only web access) |
| `scripts/weekly-check.js` | Writes the weekly hand-check list from the data and the price data (no web access) |
| `.github/workflows/weekly-check.yml` | Runs it every Monday and opens the GitHub issue |
| `tests/weekly-check.test.js` | 11 tests for the weekly list and market triggers, including that only the BLS is ever contacted |
| `tests/report.test.js` | 15 restaurant report and weekly post tests (real data) |
| `docs/DATA.md` | The data format and how to collect real data |
| `manifest.webmanifest`, `sw.js`, `img/icon*` | Installable app: name and icon, and the offline copy (network first, so prices are always fresh online) |
| `tests/app-files.test.js` | 2 checks that the app manifest, icons and offline files exist |
| `docs/TESTERS.md` | How friends install and test TrueTab |
| `data/gas.js` | Weekly Texas gas price, written by `scripts/fetch-gas.js` |
| `scripts/fetch-gas.js`, `.github/workflows/weekly-gas.yml` | Every Tuesday, fetch EIA's Texas gas price (api.eia.gov only, key in the `EIA_API_KEY` secret) and open a pull request |
| `docs/GAS-PRICE.md` | One-time gas price setup |
| `docs/CHECKOUT-FORM.md` | How to set up the delivery checkout form and add checkouts to the data |
| `docs/PHOTO-FORM.md` | How to set up and review the visitor photo form |
| `PLAN.md` | Milestones, decisions and the money plan |
| `PITCH.md` | Restaurant report listing, outreach message and sample report |
