/*
 * Applies a price check that a person did by hand on check.html ("Weekly check: Toast menus") to the data file.
 * It reads the pasted text only. It never opens a restaurant's page (CLAUDE.md rule 5).
 *
 * The text looks like this. A restaurant on its own means "I looked, nothing changed":
 *   TrueTab price check 2027-01-04
 *   somos
 *   moreno-burger
 *   mb-classic = 9.49
 *
 * Usage (PowerShell):  Get-Clipboard | node scripts/apply-prices.js
 * It saves each old price to the item's history, sets lastChecked, and runs the price guard on the result.
 */
const { guardPriceUpdate } = require("./price-guard.js");

function readCheck(text) {
  const lines = String(text).replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const head = /^TrueTab price check (\d{4}-\d{2}-\d{2})$/.exec(lines[0] || "");
  if (!head) throw new Error("The first line should be \"TrueTab price check\" and a date. Copy it again from check.html.");
  const restaurants = [];
  for (const line of lines.slice(1)) {
    const price = /^([a-z0-9-]+) = (\d+(?:\.\d{1,2})?)$/.exec(line);
    if (price && restaurants.length) restaurants[restaurants.length - 1].prices[price[1]] = Number(price[2]);
    else if (/^[a-z0-9-]+$/.test(line)) restaurants.push({ id: line, prices: {} });
    else throw new Error(`Can't read this line: ${line}`);
  }
  if (!restaurants.length) throw new Error("No restaurants in this price check.");
  return { date: head[1], restaurants };
}

// Runs the data file's text and returns its data, so the result can be checked before it's saved.
function load(source) {
  const m = { exports: {} };
  new Function("module", "exports", source)(m, m.exports);
  return m.exports;
}

// Returns { source, changes, problems }: the new file text, and what the guard says about it.
function applyCheck(source, text, today) {
  const check = readCheck(text);
  const before = load(source);
  if (check.date > today) throw new Error(`The check is dated ${check.date}, which is in the future.`);
  let out = source;
  for (const c of check.restaurants) {
    const r = before.restaurants.find((x) => x.id === c.id);
    if (!r) throw new Error(`No restaurant called ${c.id}.`);
    if (check.date < r.lastChecked) throw new Error(`${r.name} was already checked later, on ${r.lastChecked}.`);
    const swap = (from, find, to) => {
      const at = out.indexOf(from);
      const hit = at < 0 ? null : find.exec(out.slice(at));
      if (!hit) throw new Error(`Couldn't find ${from} in the data file.`);
      const start = at + hit.index;
      out = out.slice(0, start) + to(hit) + out.slice(start + hit[0].length);
    };
    for (const [id, price] of Object.entries(c.prices)) {
      const item = r.items.find((i) => i.id === id);
      if (!item) throw new Error(`${r.name} has no item called ${id}.`);
      if (!(price > 0)) throw new Error(`${id}: the price has to be above zero.`);
      if (price === item.prices.direct) continue;
      if (check.date === r.lastChecked) throw new Error(`${r.name} was already checked today. Try again tomorrow, or fix ${id} by hand.`);
      const past = `{ date: "${r.lastChecked}", direct: ${item.prices.direct} }`;
      if (item.history && item.history.length) swap(`id: "${id}"`, /history: \[([^\]]*)\]/, (h) => `history: [${h[1].trim()}, ${past}]`);
      swap(`id: "${id}"`, /prices: \{ direct: [\d.]+ \}/, () => `prices: { direct: ${price} }${item.history && item.history.length ? "" : `, history: [${past}]`}`);
    }
    swap(`id: "${r.id}"`, /lastChecked: (COLLECTED|"[\d-]+")/, () => `lastChecked: "${check.date}"`);
  }
  const guard = guardPriceUpdate(before, load(out), today);
  return { source: out, changes: guard.changes, problems: guard.problems, check };
}

module.exports = { readCheck, applyCheck };

if (require.main === module) {
  const fs = require("fs");
  const file = require("path").join(__dirname, "..", "data", "austin-78745.js");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
  try {
    const res = applyCheck(fs.readFileSync(file, "utf8"), fs.readFileSync(0, "utf8"), today);
    fs.writeFileSync(file, res.source);
    for (const c of res.changes) console.log(`${c.restaurantName}: ${c.name} $${c.from.toFixed(2)} -> $${c.to.toFixed(2)}`);
    console.log(`Checked ${res.check.restaurants.length} restaurant(s), ${res.changes.length} price(s) changed. Now run: npm test`);
    if (res.problems.length) console.log("This one waits for Nick's review:\n- " + res.problems.join("\n- "));
  } catch (e) { console.error("Nothing was changed. " + e.message); process.exit(1); }
}
