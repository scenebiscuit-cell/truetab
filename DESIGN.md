# TrueTab design

TrueTab looks like a modern food-ordering app: bright, photo-first, rounded and easy to scan. It is inspired by apps like Uber Eats and Grubhub, but it has its own name, teal accent and wording; it never copies their logos, colors or screens. Tokens live at the top of `src/styles.css`; the app-style pieces are in its "App look" section.

## Look

- White `paper` and cards, light grey `paper-sunken` for chips and inactive controls, near-black `ink`. One accent, teal `accent`, for links, focus, the "Top pick" tag and the first letter of the brand.
- Six text sizes only, as tokens: `--text-xs` 12, `--text-sm` 14, `--text-md` 16, `--text-lg` 20, `--text-xl` 24, `--text-2xl` 34 (plus the fluid hero and section titles). Don't add new pixel sizes.
- Figtree for everything: heavy (800) for headings, the brand and prices; 400–700 for reading. Numbers use tabular figures so prices line up.
- Rounded: 8px small, 12px inputs, 16px cards, full pills for buttons, tabs, chips and tags.
- In the dark theme, selected step pills, card tabs and cuisine chips are solid `accent` (teal) pills instead, so they stand apart from the grey ones.
- Selected states are solid `ink` pills with `paper` text (step tabs, card tabs, cuisine chips); page tabs are a grey segmented switcher whose selected tab is a raised white pill.
- Soft shadows only: a light lift on the search panel and the top pick. The top bar and the cuisine row are frosted glass.
- Dark theme: near-black paper, dark grey cards, light ink, a brighter teal.
- The hero highlight ("actually") is a yellow `marker` underline in light; teal text in dark.

## Photos

- Every result card starts with a 16:9 photo area. It shows the restaurant's `photo`, or else a photo of a dish in that order, with a "Photo: <who>" caption.
- Without a photo it's a slim 64px band instead: the cuisine on the left and the tags on the right, over a soft teal wash (plus "Add a photo" once the photo form is connected). Never a stand-in picture of someone else's food.
- Ordered dishes that have a photo get a 48px rounded thumbnail in the Order tab (decorative: `alt=""`, the dish name is next to it).
- Photos are Nick's own, a visitor's sent through the photo form with consent and approved by Nick, or a restaurant's with its written OK (docs/DATA.md, docs/PHOTO-FORM.md). Once the form is connected, the placeholder says "Photo coming soon · Add yours" and the Order tab ends with "Ate here? Send a photo of your food." Never from the delivery apps, Google, Yelp or a restaurant's site without permission.
- Tags sit over the top-right of the photo with a small shadow so they read on any picture.

## Layout

- Show one thing at a time. Page tabs (Feed my group, Compare a dish, How it works), then tabs inside a view (search steps, How it works topics, each card's details). Every tab is at least 44px tall and works with Left/Right/Home/End.
- On phones the four step pills are one row: the current step shows its name, the others only their number (names kept for screen readers).
- Dropdowns use one teal chevron (drawn in CSS) on every browser; checkboxes and radios are 22px in the accent color.
- Empty lists (My orders) are a dashed box with a short next step and a **Find a spot** button, never bare grey text.
- Feed my group is step by step: numbered step pills, Back / Next, and a solid `accent` **Show results** button on every step (filled, like Tonight; nothing else is). On phones Show results is a full-width bar and Back / Next are plain links. Results appear after Show results (or Tonight), the page lands on the first result, then results update live.
- Step 2 has a Meal select (Match the time, Breakfast, Lunch or dinner, Anything); the settings line names it unless it's Match the time.
- Page tabs are four: Feed my group, Compare a dish, My orders, How it works. On phones they share the width at 14px (13px under 360px) and wrap to two lines.
- Each result has one row of four labeled icon buttons under its price: Getting it, Save, Share, Split (line icons, 52px tall, grey; a finished action turns green, an open Split turns ink). Messages appear under the row. Split the bill opens below the row.
- Share images: white, a teal top bar, TrueTab wordmark with the teal T, Figtree 800 for the name and total, muted grey for labels, teal for the deal line and the site address. Never dark, so they read the same everywhere they're posted.
- Above the results: Show map and Use my location (ghost pills). The map is a 360px rounded box of OpenStreetMap tiles with teal numbered pins (white border) in result order, a blue dot for you, and the OpenStreetMap credit under it. Pickup results can show a green "Pickup saves est. $X vs Uber Eats delivery · 1.2 mi away" line under the cheapest way.
- Under each name: one row of links, Directions (Google Maps) · Google · Yelp · Tripadvisor (reviews), each 44px tall. Directions is the one teal, underlined link; the review sites are muted grey, underlined on hover and focus. The street address and where the prices came from sit in the Order tab.
- Settings hidden in another step are always summarized in one visible line ("Search settings: ...").
- Cuisine is a filter above the results: one horizontally scrolling row of chips with counts that sticks under the top bar while you scroll. "All" is selected by default; a cuisine with no results is greyed out. It never remembers a choice between visits.
- **Tonight** sits under the hero lead: a large solid `accent` pill (56px) with one line of help. With Show results, it's one of the two filled buttons; both start a search.
- The hero is short: headline, one-line lead, Tonight, and a one-line notice (menus checked date · app prices estimated · How the numbers work). Smaller on phones (34px headline). **Install the app** and **Share TrueTab** live in the footer.
- On phones (480px and under) the three page tabs share the width and may wrap to two lines rather than scroll.
- App icon: white T on teal, square (`img/icon.svg`; PNGs at 180, 192 and 512 are rendered from it).
- Each result card always shows its photo or band, name, links, tags, estimated total and cheapest way to order; the order, price breakdown, ways to order and deal check are its tabs (Order, Price, Ways, Deal: short so they fit one row). "Portions marked ~ are estimated" is said once in the summary, not on every card.
- On laptops (64rem and up) the search form is a left sidebar and the results fill the right in two columns; before the first search, the right side says where results will appear.
- The theme toggle is a 44px icon button (moon in light, sun in dark), labeled for screen readers with what it switches to.

## Meaning

- Budget tags: `success` Fits budget, `warning` Just over, `danger` Over budget. Always a word, never color alone.
- Dish badges: Cheaper (`success`), About the same (neutral), Pricier (`danger`).
- Estimated portions are marked with "~" and the words "Estimated ... (typical for this dish)".
- Every big total sits under an "Estimated total" label. Smaller amounts, like per person, start with "est."

## Copy

- Plain and specific. "What does your budget actually get you?" Sentence case everywhere.
- Say "sample" on every invented restaurant name and in the notice until real data replaces it.
