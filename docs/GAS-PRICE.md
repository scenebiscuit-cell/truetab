# Gas price: one-time setup

TrueTab shows a rough gas cost for pickup and dine-in (F8) using the U.S. Energy Information Administration's weekly Texas average for regular gas. Until this is set up, results say "Gas price unavailable this week" and everything else works.

## 1. Get a free EIA key (2 minutes)

1. Go to https://www.eia.gov/opendata/ and click **Register**.
2. Enter your email. EIA emails you a key (a long code). Treat it like a password: don't paste it into chat, a file or the site.

## 2. Save it as a GitHub secret

1. On GitHub, open the truetab repository → **Settings** → **Secrets and variables** → **Actions**.
2. **New repository secret**. Name: `EIA_API_KEY`. Secret: paste the key. **Add secret**.

## 3. Let the Action open pull requests

**Settings** → **Actions** → **General** → under *Workflow permissions*, tick **Allow GitHub Actions to create and approve pull requests** → **Save**.

## 4. Run it once

**Actions** tab → **Weekly gas price** → **Run workflow**. In a minute it opens a pull request named "Gas price for the week of …" that changes only `data/gas.js`. Merge it and the site shows gas costs.

After that it runs every Tuesday on its own and opens a new pull request when the price changes. Merge each one (or tell Claude "merge").

## What it does and doesn't do

- `scripts/fetch-gas.js` talks only to `api.eia.gov`. The key is read from the secret and never written to the data file or the page.
- Prices are the Texas average; ZIP codes outside Texas see "Gas prices are Texas only for now".
- A price more than 3 weeks old counts as unavailable, so a stuck Action can't show stale numbers for long.
- Gas is shown next to the total, never added to it. AAA's city averages aren't used: they have no official feed (rule 5).
