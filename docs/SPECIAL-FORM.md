# "Send your special": the restaurant form

Restaurant owners and managers can tell TrueTab about a special: a lunch plate, a family deal, kids eat free. It goes to a Google Form you own. **Nothing reaches the site until you've confirmed it**, and confirmed specials show a teal **Verified** stamp in the result's Deal tab, with "Sent in by the restaurant and confirmed by Nick on …".

The link shows in How it works, under About, as **Own a restaurant? Send your special** once the form is connected. It's also worth mentioning in the restaurant report pitch (`PITCH.md`).

## 1. Make the form (about 10 minutes, once)

1. Go to https://forms.google.com and start a blank form. Title: **Send TrueTab your special**.
2. Description: *For restaurant owners and staff in 78745. Nick checks every special with the restaurant before it shows on TrueTab. It's free, and nobody can pay to change rankings.*
3. Add these questions, in this order:

| Question | Type | Required |
|---|---|---|
| Restaurant name and address | Short answer | Yes |
| Your name and role (owner, manager…) | Short answer | Yes |
| Best way to confirm with you: the restaurant's phone number or business email | Short answer | Yes |
| The special, in a sentence (e.g. "Lunch plate with rice and beans, $9.99") | Short answer | Yes |
| Which items does it apply to? | Paragraph | Yes |
| Days | Checkboxes: Monday … Sunday, Every day | Yes |
| Hours (e.g. 11 am to 3 pm) | Short answer | Yes |
| Where does it work? | Checkboxes: Dine in · Pickup · Delivery on DoorDash · Delivery on Uber Eats | Yes |
| Start date | Date | No |
| End date (leave blank if it's ongoing) | Date | No |
| Link to where it's posted (menu, Instagram, Facebook), if anywhere | Short answer | No |
| I work at this restaurant and the details are correct. | Checkboxes, one box: **Yes** | Yes |

4. Settings (gear icon) → Responses: **Collect email addresses: Do not collect** (they give a business contact instead).
5. Click **Publish**, then copy the form's link (the **Send** button → link icon).

## 2. Connect it to TrueTab

In `data/austin-78745.js`, set `specialForm`:

```js
specialForm: { url: "https://docs.google.com/forms/d/e/1FAIpQL.../viewform" },
```

Or send the link to Claude and ask it to connect the form.

## 3. Verify each one (on your weekly check)

Only add a special after **all** of these:

- The restaurant is real and in the area, and the person works there: call or email using the number or email **on the restaurant's own website or Google listing**, not just the one in the form.
- The price, items, days, hours and channels match what they told you on that call or email (or what's printed on their menu or posted on their own page).
- It isn't something TrueTab can't count fairly (e.g. "with any drink purchase" when drinks aren't in the data). If so, add it with a `note` saying so, or skip it.

Then add it to `deals` in `data/austin-78745.js` like any other deal (docs/DATA.md), plus two dates:

```js
{ id: "ec-lunch-plate", restaurantId: "el-chilito", title: "Lunch plate with rice and beans, $9.99",
  days: [1, 2, 3, 4, 5], start: "11:00", end: "15:00", type: "price", value: 9.99,
  appliesTo: { itemIds: ["ec-plate"] }, channels: ["pickup", "dine-in"],
  source: "Sent in by the restaurant, confirmed by phone", submitted: "2026-12-11", verified: "2026-12-12" }
```

- `submitted`: the date the form came in. `verified`: the date you confirmed it. A special with `submitted` and no `verified` never counts, and `npm test` fails until it's verified.
- Give it `expires` if they gave an end date.
- Write back to say it's live (or why not). Never promise a ranking: the deal check grades it like every other deal, and it may come out "Not worth it".

Delete form answers you don't use. Don't copy the contact person's name, phone or email into the data or the site.
