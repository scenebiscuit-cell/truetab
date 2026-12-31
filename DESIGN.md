# TrueTab design

TrueTab is **Aaron Draplin meets modern Apple**: Draplin's field-badge graphics (thick ink lines, chunky condensed all-caps lettering, stamps in teal, mustard and burnt orange on warm paper) on an Apple-clean app (generous space, big soft corners, pill controls, soft shadows). It never copies Draplin's actual logos or any delivery app's screens. Tokens live at the top of `src/styles.css`; the look is in its "Draplin × Apple" section, the last one.

## Look

- Warm cream `paper` (#f5efe3), near-white `paper-raised` cards, navy-black `ink` (#1b2330). Teal `accent` (#0b6a62) for links, focus, primary buttonsand the first letter of the brand. Mustard `marker` for the hero underline, text selection, the current step number and buy-one-get-one stamps. Burnt-orange `flare` only for the **Top pick** stamp and outline.
- Thick lines: `--rule` (2px ink) outlines cards, the search panel, buttons, page tabs, tables and the map; `--rule-heavy` (4px ink) runs under the top bar and over the phone tab bar. Inactive pills use a 2px `line` outline.
- Seven text sizes only, as tokens: `--text-xs` 12, `--text-sm` 14, `--text-md` 16, `--text-lg` 20, `--text-xl` 24, `--text-2xl` 34, `--text-3xl` 44 (prices), plus the fluid hero and section titles. Don't add new pixel sizes.
- Two typefaces: **Barlow Condensed** 700–800, ALL CAPS, for anything that names or counts (headings, the brand, prices, buttons, tabs, chips, tags, labels); **Figtree** for everything you read (sentences, help, order lines, tables). Numbers use tabular figures so prices line up.
- Rounded: 8px small, 12px inputs and action buttons, 20px cards and panels, full pills for buttons, tabs, chips and tags.
- Selected states are solid `ink` pills with `paper` text (page tabs, step pills, card tabs, cuisine chips). In the dark theme, step pills, card tabs and chips are solid `accent` (teal) instead, so they stand apart from the grey ones.
- Tags are small stamps: condensed caps with a 2px outline in their own color. **Top pick** is burnt orange with an ink outline, tilted 3° like a sticker; it's the only thing on the page that isn't straight.
- Soft shadows only (an offset and a blur, never a hard block shadow): a light lift on cards, the search panel and primary buttons, a deeper one on the top pick. The top bar is frosted glass on wide screens.
- Dark theme: deep navy paper (#10151d), slate cards, cream ink and lines, a brighter teal, orange and the same mustard.
- The hero headline is condensed caps; its highlight ("actually") is a mustard `marker` underline in light, teal text in dark. On load it types itself in letter by letter (about 1.5s, with a teal caret), then the underline draws in. Pure CSS timing after app.js splits the letters; skipped for reduced motion; screen readers get the whole line at once.

## Photos

- A result card can start with a 128px-tall photo. It shows the restaurant's `photo`, or else a photo of a dish in that order, with a "Photo: <who>" caption.
- Without a photo the card simply starts with the name. Never a stand-in picture of someone else's food.
- Ordered dishes that have a photo get a 48px rounded thumbnail in the Order tab (decorative: `alt=""`, the dish name is next to it).
- Photos are Nick's own, a visitor's sent through the photo form with consent and approved by Nick, or a restaurant's with its written OK (docs/DATA.md, docs/PHOTO-FORM.md). Once the form is connected, the Info tab says "Ate here? Send a photo of your food." Never from the delivery apps, Google, Yelp or a restaurant's site without permission.

## Layout

### One screen

The home page (`src/home.css`, loaded only by `index.html`) fits on one screen (Nick, 2026-12-27). The page itself never scrolls.

- The frame is a top bar, one view and (except on phones) a one-line footer. If a list or a tab has more than fits, only that box scrolls. Aim for zero: measure before adding a line to a card.
- Phones (under 48rem) show one stage at a time: **search**, then the **list** of spots, then one **spot**. "All results" and the phone's own Back button return to the list. **Change** returns to the search. The four views are a bar along the bottom with an icon and a name each.
- Tablets (48rem and up) show the list and the open spot side by side, with the search folded to one line above.
- Laptops (64rem and up) start with a welcome (mascot, headline) beside the search. After that: search, list, open spot, in three columns.
- Shorter windows drop help lines and the order preview in each row, and tighten padding, before anything scrolls. Under 480px tall (a phone on its side, or 200% zoom) the page scrolls normally, so nothing gets cut off.
- Spacing comes from the `--space` tokens: 24px around cards and panels (16px on phones), 16px between groups, 4–8px inside a group. Use `gap`, not one-off margins.

### Parts

- Each list row: result number, name, cuisine and cheapest way, what you'd order, "est." total, and one stamp (Top pick, BOGO, the deal check, or a budget tag when it doesn't fit). The open spot's row is tinted `accent-soft` with an ink outline. The first spot opens by itself on wide screens.
- Each spot's card always shows its name, tags, estimated total, cheapest way, what pickup saves, and four actions (I got this, Save, Share, Split). Everything else is a tab: Order, Price, Options, Deal, Info. A small round ? beside a number opens a short note on how it was figured (one shared box, `.tip-box`); use it for math, not for instructions. Info holds the address, review links and where the prices came from. A price-may-be-off warning always stays in Order. Opening Split hides the tabs until it's closed.
- The hero has two versions. First visit: "What does your budget actually get you?" typed in. After someone has searched once on that device: their usual group ("Lunch for 4, up to $40"), filled into the form, over the best spot for them right now, which opens with one tap. It updates as they change the search.
- The search has four step pills (Budget, When, Diet, Costs). Phones show only the current pill's name. Budget, adults and kids have − and + buttons (44px). **Tonight** and **Show results** stay in one place under every step; Show results is the only filled button.
- Sort only appears when there's more than one way to sort.
- Every tab is at least 44px tall and works with Left/Right/Home/End.
- Above the list: a **Spot or dish** search box, a sort (Cheapest, Nearest) and Map, then one sideways-scrolling row of chips with counts, then one summary line. Laptops put all but the summary on one row. **In budget** comes first and hides everything over budget; then All and the cuisines. "All" is always selected at the start; a cuisine with no results is greyed out. A new search clears the box and the chips.
- A row found by its menu says so in teal ("Has Pad Thai, $13.75") in place of the order preview. With a location shared, rows start with the distance.
- Long names wrap to two lines; they're never cut off. Up and Down move through the list.
- On phones an open spot has "2 of 41" and previous / next arrows beside All results.
- **Top pick** stays with the best spot for the whole search, even when a filter or Nearest moves it down.
- The map takes the open spot's place (on phones, the list's place). Teal numbered pins match the list; a pin opens that spot. Pins that would overlap become one round `ink` group with a count, and tapping it zooms in. Drag to move, pinch or scroll to zoom, or use the + and − buttons; Show all brings every spot back. Use my location sits above the map until it's used.
- My orders has three tabs: Saved orders, My savings, Memberships.
- On phones the main buttons never leave the screen: Find food and Tonight on the first-visit screen, and Tonight and Show results under the search, stay pinned to the bottom when the content above is taller than the screen.
- On phones a first-time visitor goes from the intro straight to the search; the headline isn't repeated. Returning visitors keep their welcome ("Lunch for 4, up to $40").
- Tonight has its own order (deals first), so the sort box is hidden while Tonight is showing.
- Directions sits beside the area under each spot's name.
- **Install** is in the top bar when the browser allows it. Share, Report a problem and Send your special are in How it works, About.
- Compare a dish shows each portion size and its source under the dish name, so the table fits a phone.
- Dropdowns use one teal chevron (drawn in CSS) on every browser; checkboxes and radios are 22px in the accent color.
- Empty lists (My orders) are a dashed box with a short next step and a **Find a spot** button, never bare grey text.
- Step 2 has a Meal select (Match the time, Breakfast, Lunch or dinner, Anything); the settings line names it unless it's Match the time.
- Share images (1080 square) match the Draplin look: cream paper, the TRUETAB wordmark with the teal T over a heavy ink rule, and a white card with rounded corners, a thick ink outline and a soft shadow. Inside: the restaurant in condensed caps, a dashed divider, "Estimated total" and the total in big condensed numbers on a mustard marker bar, then the cheapest way, the deal check in teal and the order lines (price right-aligned, "+ N more" when they don't fit). Under the card: the date and estimate note, and the site address in teal caps. Never dark, so they read the same everywhere they're posted.
- **Intro screen** (first visit only): headline, one-line lead, three short points under thin ink rules (three columns on laptops), then Find food (filled) and Tonight (outlined), and the one-line notice. No tabs or search until one is pressed. 34px headline on phones. After it, the one-screen app below (and the welcome back hero once someone has searched).
- App icon: TrueTab's own mascot, a chubby, round, smiling cream receipt (the "tab") in a cute kawaii style on a teal square with a lighter teal circle: thick ink outline, zigzag torn bottom, mustard band, small dot eyes set wide apart, a tiny curved smile, soft pink blush and little waving arms. An original character; never borrow a known one (no bows, whiskers or other famous traits). The SVG is generated by `scripts/icon.js` (run `node scripts/icon.js img/icon.svg`). Everything sits inside the center safe circle so Android's round mask and iPhone's rounded corners never cut it. `img/icon.svg`; PNGs at 180, 192 and 512 are rendered from it with headless Chrome.
- The theme toggle is a 44px icon button (moon in light, sun in dark), labeled for screen readers with what it switches to.

## Meaning

- Budget tags: `success` Fits budget, `warning` Just over, `danger` Over budget. Always a word, never color alone.
- Dish badges: Cheaper (`success`), About the same (neutral), Pricier (`danger`).
- **Verified** (teal stamp, in the Deal tab): a special the restaurant sent in and Nick confirmed with them, with the date it was confirmed.
- Estimated portions are marked with "~" and the words "Estimated ... (typical for this dish)".
- Every big total sits under an "Estimated total" label. Smaller amounts, like per person, start with "est."

## Copy

- Plain and specific. "What does your budget actually get you?" Sentence case everywhere.
- Say "sample" on every invented restaurant name until real data replaces it.
