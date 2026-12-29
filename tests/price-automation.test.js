// Checks on the automatic price tools: the weekly menu watch and the guard for automatic updates. Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const W = require("../scripts/menu-watch.js");
const G = require("../scripts/price-guard.js");
const M = require("../src/engine.js");
const real = require("../data/austin-78745.js");
const watch = require("../data/menu-watch.js");

const clone = (x) => JSON.parse(JSON.stringify(x));
const spot = { id: "x", name: "X (sample)", lastChecked: "2026-12-01", sources: { website: "https://x.example/menu" },
  items: [{ id: "a", name: "Taco", prices: { direct: 3.5 } }, { id: "b", name: "Plate", prices: { direct: 12 } }] };
const base = { taxRate: 0.0825, deals: [], restaurants: [spot] };

test("menu watch: finds prices in page text, ignoring scripts, styles and longer numbers", () => {
  const html = `<style>.a{width:12.50px}</style><script>var x = 99.99;</script>
    <h2>Taco</h2><span>$3.50</span> <p>Plate &#36;12</p> <p>Combo 9.49</p> <p>Call 512.555.0100 or 1234.56</p>
    <script type="application/ld+json">{"price":"7.25"}</script>`;
  assert.deepEqual(W.pagePrices(html), ["3.50", "7.25", "9.49", "12.00"]);
  // A menu that prints "14" with no $ sign (wholeDollars): plain numbers count, dates and decimals don't.
  const bare = "<p>Super Bol</p><p>15</p><p>5.65</p><p>12/29</p><p>3-6</p>";
  assert.deepEqual(W.pagePrices(bare), ["5.65"]);
  assert.deepEqual(W.pagePrices(bare, true), ["5.65", "15.00"]);
});

test("menu watch: match when every listed price is on the page, changed when one is gone, unreadable when too few", () => {
  const page = ["2.00", "3.50", "5.00", "9.00", "12.00"];
  assert.equal(W.compare(spot, page).status, "match");
  const moved = W.compare(spot, ["2.00", "3.75", "5.00", "9.00", "12.00"]);
  assert.equal(moved.status, "changed");
  assert.deepEqual(moved.missing.map((m) => m.itemId), ["a"]);
  assert.equal(W.compare(spot, ["3.50", "12.00"]).status, "unreadable");
});

test("menu watch: only a restaurant's own https website is ever visited", () => {
  assert.equal(W.watchable(spot), "https://x.example/menu");
  for (const url of ["https://www.toasttab.com/local/order/x", "https://www.doordash.com/store/x", "https://www.ubereats.com/x",
    "https://www.yelp.com/biz/x", "https://www.instagram.com/x", "https://www.facebook.com/x", "http://x.example/menu", null]) {
    assert.equal(W.watchable({ sources: { website: url } }), null, String(url));
  }
  assert.equal(W.watchable({ sources: { website: null, toast: "https://www.toasttab.com/x" } }), null);
});

test("menu watch file: only real restaurants with their own website, and a known status", () => {
  assert.match(watch.checked, /^\d{4}-\d{2}-\d{2}$/);
  for (const [id, r] of Object.entries(watch.restaurants)) {
    const rest = real.restaurants.find((x) => x.id === id);
    assert.ok(rest && W.watchable(rest), `${id} isn't a restaurant with its own website`);
    assert.ok(["match", "changed", "unreadable", "error"].includes(r.status), `${id}: ${r.status}`);
  }
});

test("price freshness: the newer of the hand check and a matching automatic check; stale after 30 days", () => {
  const f = M.priceFreshness("2026-11-22", { status: "match", checked: "2026-12-15" }, "2026-12-17");
  assert.deepEqual(f, { checked: "2026-11-22", auto: "2026-12-15", days: 2, stale: false, changed: false });
  const old = M.priceFreshness("2026-11-01", null, "2026-12-17");
  assert.equal(old.stale, true);
  assert.equal(old.auto, null);
  const moved = M.priceFreshness("2026-11-22", { status: "changed", checked: "2026-12-15" }, "2026-12-17");
  assert.equal(moved.changed, true);
  assert.equal(moved.auto, null, "a changed page doesn't count as a check");
  assert.equal(M.priceFreshness("2026-12-10", { status: "match", checked: "2026-12-01" }, "2026-12-17").auto, null, "older than the hand check");
});

test("price guard: a small price change with its history and a newer checked date is safe", () => {
  const next = clone(base);
  next.restaurants[0].items[0].prices.direct = 3.75;
  next.restaurants[0].items[0].history = [{ date: "2026-12-01", direct: 3.5 }];
  next.restaurants[0].lastChecked = "2026-12-15";
  const res = G.guardPriceUpdate(base, next, "2026-12-15");
  assert.equal(res.ok, true, res.problems.join(" "));
  assert.deepEqual(res.changes.map((c) => [c.itemId, c.from, c.to, c.pct]), [["a", 3.5, 3.75, 7.1]]);
  const onlyDate = clone(base);
  onlyDate.restaurants[0].lastChecked = "2026-12-15";
  assert.equal(G.guardPriceUpdate(base, onlyDate, "2026-12-15").ok, true, "checked, nothing changed");
});

test("price guard: holds anything that isn't a clean, small price change", () => {
  const bad = (edit, why) => {
    const next = clone(base);
    next.restaurants[0].items[0].prices.direct = 3.75;
    next.restaurants[0].items[0].history = [{ date: "2026-12-01", direct: 3.5 }];
    next.restaurants[0].lastChecked = "2026-12-15";
    edit(next);
    assert.equal(G.guardPriceUpdate(base, next, "2026-12-15").ok, false, why);
  };
  bad((d) => { d.restaurants[0].items[0].prices.direct = 5; }, "more than 30%");
  bad((d) => { d.restaurants[0].items[0].history = []; }, "old price not kept in history");
  bad((d) => { d.restaurants[0].items[0].history[0].direct = 3; }, "history rewritten");
  bad((d) => { d.restaurants[0].lastChecked = "2026-12-01"; }, "price changed but not the checked date");
  bad((d) => { d.restaurants[0].lastChecked = "2026-12-20"; }, "checked date in the future");
  bad((d) => { d.restaurants[0].items.push({ id: "c", name: "New", prices: { direct: 1 } }); }, "new item");
  bad((d) => { d.restaurants[0].items[1].name = "Big plate"; }, "renamed item");
  bad((d) => { d.restaurants[0].items[1].portion = { serves: 9, source: "restaurant" }; }, "portion changed");
  bad((d) => { d.deals.push({ id: "z" }); }, "deal added");
  bad((d) => { d.taxRate = 0; }, "settings changed");
  bad((d) => { d.restaurants.push(clone(spot)); }, "restaurant added");
  bad((d) => { d.restaurants[0].items[1].history = [{ date: "2026-01-01", direct: 1 }]; }, "history without a price change");
  bad((d) => { d.restaurants[0].items[0].prices.direct = 0; }, "free");
});

test("price guard: the real data passes against itself", () => {
  const res = G.guardPriceUpdate(real, clone(real), "2026-12-17");
  assert.equal(res.ok, true);
  assert.deepEqual(res.changes, []);
});
