# "How many people did this feed?": the Google Form

Most portions on TrueTab are estimates (marked **~**), because menus rarely say how many people a dish feeds. This form lets people who ordered tell you. Answers land in your Google account; nothing changes on the site until you review them and update the data. Each result's **Order** tab links to the form with the restaurant and dishes already filled in.

## 1. Make the form (about 5 minutes, once)

1. Go to https://forms.google.com and start a blank form. Title: **How many people did it feed?**
2. Description: *Thanks! Nick reads every answer. It helps TrueTab say how far a dish really goes. Please don't include your name or address.*
3. Add these questions, in this order:

| Question | Type | Required |
|---|---|---|
| Restaurant | Short answer | Yes |
| Dish | Short answer | Yes |
| How many adults did it fill up? | Multiple choice: **Less than 1** · **1** · **1 and a half** · **2** · **3** · **4** · **5 or more** | Yes |
| Was it a normal portion for this place? | Multiple choice: **Yes** · **Smaller than usual** · **Bigger than usual** · **First time here** | No |
| Anything else? (e.g. "fed 2 kids", "the large size") | Paragraph | No |

4. Settings (gear icon) → Responses: **Collect email addresses: Do not collect**. Turn off **Limit to 1 response** and turn off **Require sign in**, so people don't need a Google account.
5. Click **Publish**.

## 2. Connect it to TrueTab

1. In the form editor, click the **⋮** menu (top right) → **Get pre-filled link**.
2. Type `RESTAURANT` in the Restaurant box and `DISH` in the Dish box, then **Get link** → **Copy link**.
3. In `data/austin-78745.js`, fill in `portionForm` the same way as the photo form (docs/PHOTO-FORM.md, step 2):

```js
portionForm: { url: "https://docs.google.com/forms/d/e/1FAIpQL.../viewform",
  restaurantField: "entry.123456", dishField: "entry.789012" },
```

   Or send the link to Claude and ask it to connect the form.

## 3. Use the answers (on your weekly check)

The form's **Responses** tab shows a summary for each question.

- **Wait for at least 3 answers** about the same dish before changing anything; one person's appetite isn't a portion size.
- Use the **middle answer** (the median): with answers 1, 2, 2 and 3, it's 2. Count "1 and a half" as 1.5 and "5 or more" as 5.
- A portion the restaurant states on its menu (`source: "restaurant"`) stays as it is. If answers clearly disagree with it, note it and check on your next visit.
- Otherwise update the item in `data/austin-78745.js`:

```js
portion: { serves: 2, source: "reports", reports: 4 },
```

  `reports` is how many answers it's based on. The order line then says "Serves about 2 (from 4 customer reports)" instead of "~ Estimated", and loses its ~.
- If the item already had a portion and the new one is different, first add the old one to its `history` as `serves` with the date (docs/DATA.md), so `check.html` shows the change.
- "Smaller than usual" answers are worth a look: a portion may have shrunk.

Delete answers that contain names, phone numbers or anything personal. Never copy answers word for word onto the site.
