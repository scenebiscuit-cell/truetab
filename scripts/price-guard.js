/*
 * The guard for automatic price updates. It compares the live data file with a proposed one and says whether
 * the change may go live without Nick looking first (CLAUDE.md, "Automatic price updates").
 *
 * Allowed, and nothing else:
 *   - an item's restaurant price (prices.direct) changes by at most 30%, and stays above zero
 *   - the old price and the date it was last checked are added to that item's history (so check.html lists it)
 *   - the restaurant's lastChecked moves forward, to today at the latest
 * Anything else (a new or removed item or restaurant, a deal, a portion, a name, a bigger jump) fails the guard,
 * and the pull request waits for Nick.
 *
 * Usage:  node scripts/price-guard.js <live data file> <proposed data file>     (exit 0 = safe, 1 = hold)
 */
const path = require("path");

const MAX_CHANGE = 0.3;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function guardPriceUpdate(oldData, newData, today) {
  const problems = [], changes = [];
  const strip = (data) => {
    const copy = JSON.parse(JSON.stringify(data));
    for (const r of copy.restaurants || []) {
      delete r.lastChecked;
      for (const i of r.items || []) { if (i.prices) delete i.prices.direct; delete i.history; }
    }
    return copy;
  };
  const a = strip(oldData), b = strip(newData);
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    const ids = (d) => (d.restaurants || []).map((r) => r.id).join(",");
    if (ids(a) !== ids(b)) problems.push("A restaurant was added, removed or reordered.");
    else {
      const where = a.restaurants.filter((r, n) => JSON.stringify(r) !== JSON.stringify(b.restaurants[n])).map((r) => r.id);
      problems.push(where.length ? `Something other than prices changed at: ${where.join(", ")}.` : "Something outside the restaurants changed (deals, fees or settings).");
    }
    return { ok: false, changes, problems };
  }

  oldData.restaurants.forEach((r, n) => {
    const nr = newData.restaurants[n];
    if (nr.lastChecked !== r.lastChecked) {
      if (!DATE.test(nr.lastChecked || "")) problems.push(`${r.id}: lastChecked isn't a date.`);
      else if (nr.lastChecked < r.lastChecked) problems.push(`${r.id}: lastChecked moved backwards.`);
      else if (nr.lastChecked > today) problems.push(`${r.id}: lastChecked is in the future.`);
    }
    r.items.forEach((item, k) => {
      const ni = nr.items[k];
      const was = item.prices && item.prices.direct, now = ni.prices && ni.prices.direct;
      const oldHist = item.history || [], newHist = ni.history || [];
      if (was === now) {
        if (JSON.stringify(oldHist) !== JSON.stringify(newHist)) problems.push(`${item.id}: history changed but the price didn't.`);
        return;
      }
      if (typeof was !== "number" || typeof now !== "number" || !(now > 0)) { problems.push(`${item.id}: a price was added, removed or isn't a number.`); return; }
      const pct = (now - was) / was;
      if (Math.abs(pct) > MAX_CHANGE) problems.push(`${item.id} (${item.name}): $${was.toFixed(2)} to $${now.toFixed(2)} is more than ${MAX_CHANGE * 100}%.`);
      if (Math.round(now * 100) !== now * 100 && Math.abs(Math.round(now * 100) - now * 100) > 1e-6) problems.push(`${item.id}: the new price has fractions of a cent.`);
      const expected = oldHist.concat([{ date: r.lastChecked, direct: was }]);
      if (JSON.stringify(newHist) !== JSON.stringify(expected)) problems.push(`${item.id}: the old price ($${was.toFixed(2)}, ${r.lastChecked}) wasn't added to its history exactly.`);
      if (nr.lastChecked === r.lastChecked) problems.push(`${item.id}: the price changed but ${r.id}'s lastChecked didn't.`);
      changes.push({ restaurantId: r.id, restaurantName: r.name, itemId: item.id, name: item.name, from: was, to: now, pct: Math.round(pct * 1000) / 10 });
    });
  });
  return { ok: problems.length === 0, changes, problems };
}

module.exports = { guardPriceUpdate, MAX_CHANGE };

if (require.main === module) {
  const [oldFile, newFile] = process.argv.slice(2);
  if (!oldFile || !newFile) { console.error("Usage: node scripts/price-guard.js <live data file> <proposed data file>"); process.exit(2); }
  const res = guardPriceUpdate(require(path.resolve(oldFile)), require(path.resolve(newFile)), new Date().toISOString().slice(0, 10));
  for (const c of res.changes) console.log(`${c.restaurantName}: ${c.name} $${c.from.toFixed(2)} -> $${c.to.toFixed(2)} (${c.pct > 0 ? "+" : ""}${c.pct}%)`);
  if (!res.changes.length && res.ok) console.log("No prices changed (checked dates only).");
  if (!res.ok) { console.error("HOLD for Nick:\n- " + res.problems.join("\n- ")); process.exit(1); }
  console.log("SAFE: only prices, their history and checked dates changed.");
}
