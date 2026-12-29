# Visitor photos: the Google Form

Visitors send food photos through a free Google Form you own. Photos land in your Google Drive; nothing goes on the site until you approve it and add it to the data. Each result card links to the form with the restaurant and dishes already filled in.

## 1. Make the form (about 10 minutes, once)

1. Go to https://forms.google.com and start a blank form. Title: **Send TrueTab a food photo**.
2. Description: *Thanks for helping! Nick checks every photo before it goes on TrueTab. Please send only photos you took yourself, of the food (no people's faces).*
3. Add these questions, in this order:

| Question | Type | Required |
|---|---|---|
| Restaurant | Short answer | Yes |
| Dish | Short answer | Yes |
| Photo | File upload: allow only **Image**, max **1** file, max size **10 MB** | Yes |
| Name to show with your photo (leave blank to show "a TrueTab visitor") | Short answer | No |
| I took this photo myself, and I let TrueTab show it on its website and social posts with the name above. | Checkboxes, one box: **Yes** | Yes |

4. Settings (gear icon) → Responses: **Collect email addresses: Do not collect**. Turn off **Limit to 1 response**.
5. Click **Publish**. Visitors need a Google sign-in to upload a file; that's how Google Forms works and keeps spam down.

## 2. Connect it to TrueTab

1. In the form editor, click the **⋮** menu (top right) → **Get pre-filled link**.
2. Type `RESTAURANT` in the Restaurant box and `DISH` in the Dish box, then **Get link** → **Copy link**.
3. Paste the link somewhere to read it. It looks like
   `https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.123456=RESTAURANT&entry.789012=DISH`
4. In `data/austin-78745.js`, fill in `photoForm`:

```js
photoForm: { url: "https://docs.google.com/forms/d/e/1FAIpQL.../viewform",
  restaurantField: "entry.123456", dishField: "entry.789012" },
```

   `url` is everything before the `?`. The two fields are the `entry.` numbers in front of `RESTAURANT` and `DISH`. Or just send the link to Claude and ask it to connect the form.

## 3. Review new photos (on your weekly check)

The form's **Responses** tab shows each photo; the files are in a Drive folder named after the form.

Approve a photo only when:

- It's food from that restaurant and matches the dish (or at least the restaurant).
- No faces, receipts, card numbers, license plates or anything private.
- The consent box is ticked.
- It isn't a screenshot from an app, website or Google/Yelp (those belong to someone else).

Then:

1. Download it. Right-click the file → **Properties** → **Details** → **Remove Properties and Personal Information** → **Create a copy with all possible properties removed**. That strips the phone's location.
2. Resize the copy to about 1200 px wide (Windows Photos: **...** → **Resize image**) and save it as `img/<restaurant id>/<dish id>.jpg`.
3. Add it to the data (see `photo` in docs/DATA.md) with `by` set to the name they typed, or `"a TrueTab visitor"` if blank. Never use their Google account name or email.

Photos you don't use: delete them from Drive.

## Asking a restaurant for its menu photos

A restaurant's photos belong to it (or its photographer), so they need a written yes first. A message to send:

> Hi! I run TrueTab, a free site that shows South Austin families what a meal costs at local restaurants: https://scenebiscuit.com/truetab/. [Restaurant] is on it. Could I show the food photos from your online menu next to your dishes, credited to you with a link to your menu? A quick "yes, that's fine" by reply is all I need, and I'll take them down any time you ask. Thanks! Nick

Keep the reply. Then add each photo as `photo` with `by` set to the restaurant's name (docs/DATA.md).
