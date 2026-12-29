# TrueTab design

TrueTab is **Aaron Draplin meets modern Apple**: Draplin's field-badge graphics (thick ink lines, chunky condensed all-caps lettering, stamps in teal, mustard and burnt orange on warm paper) on an Apple-clean app (generous space, big soft corners, pill controls, soft shadows). It never copies Draplin's actual logos or any delivery app's screens. Tokens live at the top of `src/styles.css`; the look is in its "Draplin × Apple" section, the last one.

## Look

- Warm cream `paper` (#f5efe3), near-white `paper-raised` cards, navy-black `ink` (#1b2330). Teal `accent` (#0b6a62) for links, focus, primary buttons, the no-photo band and the first letter of the brand. Mustard `marker` for the hero underline, text selection, the current step number and buy-one-get-one stamps. Burnt-orange `flare` only for the **Top pick** stamp and outline.
- Thick lines: `--rule` (2px ink) outlines cards, the search panel, buttons, page tabs, the data notice, tables and the map; `--rule-heavy` (4px ink) runs under the top bar and over the footer. Inactive pills use a 2px `line` outline.
- Seven text sizes only, as tokens: `--text-xs` 12, `--text-sm` 14, `--text-md` 16, `--text-lg` 20, `--text-xl` 24, `--text-2xl` 34, `--text-3xl` 44 (prices), plus the fluid hero and section titles. Don't add new pixel sizes.
- Two typefaces: **Barlow Condensed** 700–800, ALL CAPS, for anything that names or counts (headings, the brand, prices, buttons, tabs, chips, tags, labels); **Figtree** for everything you read (sentences, help, order lines, tables). Numbers use tabular figures so prices line up.
- Rounded: 8px small, 12px inputs and action buttons, 20px cards and panels, full pills for buttons, tabs, chips and tags.
- Selected states are solid `ink` pills with `paper` text (page tabs, step pills, card tabs, cuisine chips). In the dark theme, step pills, card tabs and chips are solid `accent` (teal) instead, so they stand apart from the grey ones.
- Tags are small stamps: condensed caps with a 2px outline in their own color. **Top pick** is burnt orange with an ink outline, tilted 3° like a sticker; it's the only thing on the page that isn't straight.
- Soft shadows only (an offset and a blur, never a hard block shadow): a light lift on cards, the search panel and primary buttons, a deeper one on the top pick. The top bar and the cuisine row are frosted glass.
- Dark theme: deep navy paper (#10151d), slate cards, cream ink and lines, a brighter teal, orange and the same mustard.
- The hero headline is condensed caps; its highlight ("actually") is a mustard `marker` underline in light, teal text in dark. On load it types itself in letter by letter (about 1.5s, with a teal caret), then the underline draws in. Pure CSS timing after app.js splits the letters; skipped for reduced motion; screen readers get the whole line at once.

## Photos

- Every result card starts with a 16:9 photo area. It shows the restaurant's `photo`, or else a photo of a dish in that order, with a "Photo: <who>" caption.
- Without a photo it's a slim 64px band instead, like a sign: the cuisine in cream condensed caps on solid teal on the left, the tags on the right (plus "Add a photo" once the photo form is connected). Never a stand-in picture of someone else's food.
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
- Each result has one row of four labeled icon buttons under its price: Getting it, Save, Share, Split (line icons, grey; two per row on phones with the icon beside the label, four across on wider screens; a finished action turns green, an open Split turns ink). Messages appear under the row. Split the bill opens below the row.
- Share images (1080 square) match the Draplin look: cream paper, the TRUETAB wordmark with the teal T over a heavy ink rule, and a white card with rounded corners, a thick ink outline and a soft shadow. Inside: the restaurant in condensed caps, a dashed divider, "Estimated total" and the total in big condensed numbers on a mustard marker bar, then the cheapest way, the deal check in teal and the order lines (price right-aligned, "+ N more" when they don't fit). Under the card: the date and estimate note, and the site address in teal caps. Never dark, so they read the same everywhere they're posted.
- Above the results: Show map and Use my location (ghost pills). The map is a 360px rounded box of OpenStreetMap tiles with teal numbered pins (white border) in result order, a blue dot for you, and the OpenStreetMap credit under it. Pickup results can show a green "Pickup saves est. $X vs Uber Eats delivery · 1.2 mi away" line under the cheapest way.
- Under each name: one row of links, Directions (Google Maps) · Google · Yelp · Tripadvisor (reviews), each 44px tall. Directions is the one teal, underlined link; the review sites are muted grey, underlined on hover and focus. The street address and where the prices came from sit in the Order tab.
- Settings hidden in another step are always summarized in one visible line ("Search settings: ..."). On phones, once results show, the search folds to just that line and a full-width **Change search** button; tapping it opens the form at the current step, and Show results folds it again. Laptops keep the full sidebar.
- Cuisine is a filter above the results: one horizontally scrolling row of chips with counts that sticks under the top bar while you scroll. "All" is selected by default; a cuisine with no results is greyed out. It never remembers a choice between visits.
- **Tonight** sits under the hero lead: a large solid `accent` pill (56px) with one line of help. With Show results, it's one of the two filled buttons; both start a search.
- **Intro screen** (first visit only): headline, one-line lead, three short points under thin ink rules (three columns on laptops), then Find food (filled) and Tonight (outlined), and the one-line notice. No tabs or search until one is pressed. 34px headline on phones.
- **After the intro** the top of the app is only Tonight (filled), its help line and the notice (menus checked date · app prices estimated · How the numbers work); the headline stays for screen readers. How it works has "See the intro again". **Install the app** and **Share TrueTab** live in the footer.
- On phones (480px and under) the three page tabs share the width and may wrap to two lines rather than scroll.
- App icon: TrueTab's own mascot, a chubby, round, smiling cream receipt (the "tab") in a cute kawaii style on a teal square with a lighter teal circle: thick ink outline, zigzag torn bottom, mustard band, small dot eyes set wide apart, a tiny curved smile, soft pink blush and little waving arms. An original character; never borrow a known one (no bows, whiskers or other famous traits). The SVG is generated by `scripts/icon.js` (run `node scripts/icon.js img/icon.svg`). Everything sits inside the center safe circle so Android's round mask and iPhone's rounded corners never cut it. `img/icon.svg`; PNGs at 180, 192 and 512 are rendered from it with headless Chrome.
- Each result card always shows its photo or band, name, links, tags, estimated total and cheapest way to order; the order, price breakdown, ways to order and deal check are its tabs (Order, Price, Ways, Deal: short so they fit one row). "Portions marked ~ are estimated" is said once in the summary, not on every card.
- On laptops (64rem and up) the search form is a left sidebar and the results fill the right in two columns; before the first search, the right side says where results will appear.
- The theme toggle is a 44px icon button (moon in light, sun in dark), labeled for screen readers with what it switches to.

## Meaning

- Budget tags: `success` Fits budget, `warning` Just over, `danger` Over budget. Always a word, never color alone.
- Dish badges: Cheaper (`success`), About the same (neutral), Pricier (`danger`).
- **Verified** (teal stamp, in the Deal tab): a special the restaurant sent in and Nick confirmed with them, with the date it was confirmed.
- Estimated portions are marked with "~" and the words "Estimated ... (typical for this dish)".
- Every big total sits under an "Estimated total" label. Smaller amounts, like per person, start with "est."

## Copy

- Plain and specific. "What does your budget actually get you?" Sentence case everywhere.
- Say "sample" on every invented restaurant name and in the notice until real data replaces it.
