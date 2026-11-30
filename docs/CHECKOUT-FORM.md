# Delivery checkouts: the Google Form (F1)

App prices on TrueTab are estimates: the restaurant's price plus 20%, then typical fees. Real checkouts fix that. When you (or a visitor) send what DoorDash or Uber Eats actually charged at a restaurant, TrueTab uses that restaurant's real markup and fees for 90 days and says "Based on 2 real Uber Eats checkouts (latest Nov 30)".

## 1. Make the form (about 10 minutes, once)

1. Go to https://forms.google.com and start a blank form. Title: **Send TrueTab a delivery checkout**.
2. Description: *Thanks! Copy the numbers from your DoorDash or Uber Eats checkout or receipt. Please don't include your name, address or card. Nick checks every checkout, and the numbers are used to make TrueTab's app price estimates more accurate.*
3. Add these questions, in this order:

| Question | Type | Required |
|---|---|---|
| Restaurant | Short answer | Yes |
| App | Multiple choice: DoorDash, Uber Eats | Yes |
| Date of the order | Date | Yes |
| Items and their app prices (one per line, like "2 × Al pastor taco $4.75 each") | Paragraph | Yes |
| Delivery fee | Short answer (number; 0 if free) | Yes |
| Service fee | Short answer (number) | Yes |
| Small-order fee | Short answer (number; 0 if none) | No |
| Any other fees (name and amount) | Short answer | No |
| Did you have a membership or promo (DashPass, Uber One, a coupon)? | Multiple choice: No, Yes (please say which) | Yes |
| Screenshot of the checkout (optional; crop out your address) | File upload: image, 1 file, 10 MB | No |

4. Settings → Responses: **Collect email addresses: Do not collect**. Turn off **Limit to 1 response**.
5. **Publish**. If you keep the screenshot question, senders need a Google sign-in; leave it out to let anyone send.

## 2. Connect it to TrueTab

1. In the form editor: **⋮** → **Get pre-filled link**, type `RESTAURANT` in the Restaurant box, **Get link** → **Copy link**.
2. In `data/austin-78745.js`, fill in `checkoutForm`:

```js
checkoutForm: { url: "https://docs.google.com/forms/d/e/1FAIpQL.../viewform", restaurantField: "entry.123456" },
```

   `url` is everything before the `?`; `restaurantField` is the `entry.` number before `RESTAURANT`. Or send the link to Claude.

Then every estimated app result shows "Ordered from here on Uber Eats? Send your checkout" with the restaurant filled in.

## 3. Add a checkout to the data (on your weekly check)

Skip a checkout when it used a membership or promo (fees are lower than most people pay), or when the numbers don't add up. Then add it to that restaurant's `checkouts` list:

```js
checkouts: [
  { app: "ubereats", date: "2026-11-30", source: "visitor checkout",
    items: [{ itemId: "ec-t-pastor", appPrice: 4.75, qty: 2 }],
    fees: { delivery: 0.99, service: 1.43, smallOrder: 0, other: 0 } }
]
```

- `app`: `"doordash"` or `"ubereats"`. `source`: `"Nick's checkout"` or `"visitor checkout"`.
- `items`: each item's **app price for one** (`appPrice`) and how many (`qty`, 1 if left out). Match each to the item's `id` in the menu; skip items TrueTab doesn't list.
- `fees`: the dollar amounts. Leave out tip and tax (TrueTab works those out).
- Never add the sender's name, address or anything else personal. Delete the response and screenshot from Google once it's added.

Checkouts older than 90 days stop counting, so the site falls back to the typical markup until a new one comes in.
