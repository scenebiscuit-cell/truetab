/*
 * Weekly menu watch. For each restaurant that posts prices on its OWN website (sources.website), this opens
 * that one page and checks whether every price in our data still appears on it. It writes what it found to
 * data/menu-watch.js, which the site and check.html read.
 *
 * It never changes a price. It only reports:
 *   "match"      every price we list is still on the page (shown on the site as an automatic check)
 *   "changed"    some of our prices are no longer on the page: that menu needs a recheck
 *   "unreadable" the page shows too few prices to compare (prices load by script, or it's a PDF or image)
 *   "error"      the page didn't load this week (the last result is kept)
 *
 * It visits only the restaurant's own site, one request each, once a week. Never Toast, DoorDash, Uber Eats,
 * Grubhub, Yelp, Instagram or Facebook (CLAUDE.md rule 5).
 *
 * Usage:  node scripts/menu-watch.js data/austin-78745.js data/menu-watch.js
 */
const fs = require("fs");
const path = require("path");

const NEVER = /(toasttab|doordash|ubereats|uber\.com|grubhub|yelp|instagram|facebook|fb\.com)\./i;
const MIN_PRICES = 5; // fewer than this on a page and it can't be compared

// Every price-looking number in a page's text ("$9.49", "9.49", "12"), as cents-exact strings like "9.49".
// wholeDollars: this menu prints prices like "14" with no $ sign, so plain whole numbers count too.
function pagePrices(html, wholeDollars) {
  const text = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, (s) => (/application\/(ld\+)?json/i.test(s.slice(0, 200)) ? s : " "))
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#36;|&dollar;/g, "$").replace(/&nbsp;|&#160;/g, " ");
  const found = new Set();
  for (const m of text.matchAll(/(?<![\d.])(\d{1,3})\.(\d{2})(?![\d])/g)) found.add(`${Number(m[1])}.${m[2]}`);
  for (const m of text.matchAll(/\$\s?(\d{1,3})(?![\d.])/g)) found.add(`${Number(m[1])}.00`);
  if (wholeDollars) for (const m of text.matchAll(/(?<![\d.,/&#-])(\d{1,3})(?![\d.,/-])/g)) found.add(`${Number(m[1])}.00`);
  return [...found].sort((a, b) => Number(a) - Number(b));
}

// Compare one restaurant's listed prices with the prices seen on its page.
function compare(restaurant, prices) {
  if (prices.length < MIN_PRICES) return { status: "unreadable", seen: prices.length, missing: [] };
  const seen = new Set(prices);
  const missing = restaurant.items
    .filter((i) => !i.catering) // catering menus are separate documents, not on this page
    .filter((i) => i.prices && typeof i.prices.direct === "number" && !seen.has(i.prices.direct.toFixed(2)))
    .map((i) => ({ itemId: i.id, name: i.name, price: i.prices.direct }));
  return { status: missing.length ? "changed" : "match", seen: prices.length, missing };
}

function watchable(restaurant) {
  const url = restaurant.sources && restaurant.sources.website;
  return typeof url === "string" && /^https:\/\//.test(url) && !NEVER.test(url) ? url : null;
}

async function run(data, previous, today) {
  const out = { checked: today, restaurants: {} };
  for (const r of data.restaurants) {
    const url = watchable(r);
    if (!url) continue;
    let result;
    try {
      const res = await fetch(url, { headers: { "User-Agent": "TrueTab weekly menu check (one request a week)" }, redirect: "follow" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      result = Object.assign(compare(r, pagePrices(await res.text(), r.wholeDollars)), { checked: today });
    } catch (e) {
      const last = previous && previous.restaurants && previous.restaurants[r.id];
      result = Object.assign({}, last || { seen: 0, missing: [] }, { status: "error", error: String(e.message || e).slice(0, 80), tried: today });
    }
    out.restaurants[r.id] = result;
  }
  return out;
}

function fileText(state) {
  return `/*
 * Weekly menu watch, written by scripts/menu-watch.js (a GitHub Action). Don't edit by hand.
 * For each restaurant with prices on its own website: do the prices we list still appear on that page?
 * It never changes a price; "changed" means that menu needs a recheck.
 */
(function (root, data) {
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.MENU_WATCH = data;
})(typeof self !== "undefined" ? self : this, ${JSON.stringify(state, null, 2)});
`;
}

module.exports = { pagePrices, compare, watchable, run, fileText };

if (require.main === module) {
  const [dataFile, outFile] = process.argv.slice(2);
  if (!dataFile || !outFile) { console.error("Usage: node scripts/menu-watch.js <data file> <output file>"); process.exit(2); }
  const data = require(path.resolve(dataFile));
  let previous = null;
  try { previous = require(path.resolve(outFile)); } catch (e) { /* first run */ }
  run(data, previous, new Date().toISOString().slice(0, 10)).then((state) => {
    fs.writeFileSync(outFile, fileText(state));
    for (const [id, r] of Object.entries(state.restaurants)) {
      console.log(`${id}: ${r.status}` + (r.missing && r.missing.length ? ` (${r.missing.map((m) => `${m.name} $${m.price.toFixed(2)}`).join("; ")})` : "") + (r.error ? ` (${r.error})` : ""));
    }
  }).catch((e) => { console.error(e); process.exit(1); });
}
