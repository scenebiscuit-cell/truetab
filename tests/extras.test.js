// Membership check, drinks and sides, lunch vs. dinner, catering for 10+. Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/engine.js");
const real = require("../data/austin-78745.js");
const copy = () => structuredClone(real);
const spot = (out, id) => out.results.find((x) => x.restaurant.id === id);

test("membership: counts the delivery fee only, and says how many orders cover the price", () => {
  const channel = { deliveryFee: 3, serviceFeePct: 0.15, serviceFeeMin: 3 };
  const v = M.membershipValue({ monthly: 9.99, orders: 4, food: 30, channel, markupPct: 0.2, taxRate: 0.08 });
  assert.equal(v.saved, 12);
  assert.equal(v.net, 2.01);
  assert.equal(v.breakEven, 4);
  // App: 36 food + 5.40 service + 2.88 tax (delivery removed) = 44.28; pickup: 30 + 2.40 = 32.40.
  assert.equal(v.overPickup, 11.88);
  assert.equal(M.membershipValue({ monthly: 9.99, orders: 2, food: 30, channel, markupPct: 0.2, taxRate: 0.08 }).net, -3.99);
});

test("membership: unusable numbers give no answer, and every plan on file names a real channel and source", () => {
  const channel = { deliveryFee: 3 };
  assert.equal(M.membershipValue({ monthly: NaN, orders: 4, food: 30, channel, markupPct: 0.2 }), null);
  assert.equal(M.membershipValue({ monthly: 9.99, orders: 4, food: 0, channel, markupPct: 0.2 }), null);
  for (const m of real.memberships) {
    assert.ok(real.channels.some((c) => c.id === m.channelId && c.requiresApp), m.id);
    assert.match(m.source, /^https:/);
    assert.match(m.checked, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("drinks: one each at the cheapest price, skipping kids whose meal comes with one", () => {
  const q = { adults: 2, kids: 2, mode: "pickup" };
  const plain = spot(M.search(real, q), "evangeline-cafe").best;
  const b = spot(M.search(real, Object.assign({ drinks: true }, q)), "evangeline-cafe").best;
  const line = b.order.lines.find((l) => l.itemId === "ev-drink");
  assert.equal(line.qty, 2); // both kids' meals include a drink
  assert.equal(b.order.subtotal, M.cents(plain.order.subtotal + 2 * 2.99));
  assert.equal(b.order.portions, plain.order.portions);
  assert.equal(b.price.toGoFee, plain.price.toGoFee); // no food container for a drink
  assert.equal(b.confidence, plain.confidence);
});

test("drinks and sides: off by default, and a menu without them says so instead of looking cheaper", () => {
  const q = { adults: 1, kids: 0, mode: "pickup" };
  for (const r of M.search(real, q).results) assert.ok(r.best.order.lines.every((l) => l.dishType !== "drink"), r.restaurant.id);
  const out = M.search(real, Object.assign({ drinks: true, side: true }, q));
  assert.deepEqual(spot(out, "moreno-burger").best.order.missing, ["drink"]);
  assert.ok(spot(out, "moreno-burger").best.order.lines.some((l) => l.itemId === "mb-fries" && l.qty === 1));
  assert.deepEqual(spot(out, "evangeline-cafe").best.order.missing, ["side"]);
  assert.deepEqual(spot(out, "el-chilito").best.order.missing, []);
});

test("drinks: app prices are marked up and marked estimated; a diet filter keeps the drink", () => {
  const app = spot(M.search(real, { adults: 1, kids: 0, mode: "delivery", drinks: true }), "bee-dumpling").best;
  const line = app.order.lines.find((l) => l.itemId === "bd-drink");
  assert.equal(line.unitPrice, 2.4);
  assert.equal(line.estimated, true);
  const veg = spot(M.search(real, { adults: 1, kids: 0, mode: "pickup", drinks: true, diet: ["vegetarian"] }), "bee-dumpling").best;
  assert.ok(veg.order.lines.some((l) => l.itemId === "bd-drink"));
});

test("leftovers: one more portion for later doesn't add another drink", () => {
  const q = { adults: 1, kids: 0, mode: "pickup" };
  const withDrink = Object.assign({ drinks: true }, q);
  const cost = (query) => M.extraPortionCost(real, query)(spot(M.search(real, query), "bee-dumpling"));
  assert.ok(Math.abs(cost(withDrink).add - cost(q).add) < 0.015); // tax on the two totals can round a cent apart
});

test("lunch vs. dinner: flags a spot whose lunch special makes the same meal cheaper, with its hours", () => {
  const when = { day: 3, minutes: 19 * 60, date: "2026-12-16" }; // a Wednesday evening
  const q = { adults: 2, kids: 0, mode: "dine-in", when };
  const flag = M.lunchVsDinner(real, q);
  const f = flag("me-con-bistro");
  assert.equal(f.cheaper, "lunch");
  assert.equal(f.end, "14:30");
  const total = (minutes) => spot(M.search(real, Object.assign({}, q, { meal: "lunch-dinner", when: Object.assign({}, when, { minutes }) })), "me-con-bistro").best.price.total;
  assert.equal(f.saving, M.cents(total(18 * 60) - total(12 * 60)));
  assert.equal(flag("bee-dumpling"), null); // same prices all day
});

test("lunch vs. dinner: no flag without a time, under $1, or when the spot is closed at one of them", () => {
  const q = { adults: 1, kids: 0, mode: "pickup", when: { day: 3, minutes: 720, date: "2026-12-16" } };
  assert.equal(M.lunchVsDinner(real, { adults: 1, kids: 0 })("me-con-bistro"), null);
  const d = copy();
  d.deals.find((x) => x.id === "mc-lunch").value = 12.2;
  assert.equal(M.lunchVsDinner(d, q)("me-con-bistro"), null);
  const c = copy();
  c.restaurants.find((x) => x.id === "me-con-bistro").hours[3] = [["17:00", "22:00"]];
  assert.equal(M.lunchVsDinner(c, q)("me-con-bistro"), null);
});

test("catering: offered as its own option to 10 or more people, never mixed into the search", () => {
  const ec = real.restaurants.find((x) => x.id === "el-chilito");
  const q = { adults: 15, kids: 0, mode: "any", meal: "lunch-dinner" };
  const c = M.cateringOption(real, ec, q);
  assert.deepEqual(c.lines.map((l) => [l.itemId, l.qty]), [["ec-party-pastor", 1]]);
  assert.equal(c.total, M.cents(145 + M.cents(145 * real.taxRate)));
  const withDrinks = M.cateringOption(real, ec, Object.assign({}, q, { drinks: true })); // same drinks as the main order
  assert.equal(withDrinks.total, M.cents(182.5 + M.cents(182.5 * real.taxRate)));
  assert.equal(M.cateringOption(real, ec, Object.assign({}, q, { adults: 16 })).lines[0].qty, 2); // counted as 15 each
  assert.equal(M.cateringOption(real, ec, Object.assign({}, q, { meal: "breakfast" })).lines[0].itemId, "ec-tray-bt");
  for (const no of [{ adults: 9 }, { mode: "delivery" }, { mode: "dine-in" }, { diet: ["vegan"] }]) {
    assert.equal(M.cateringOption(real, ec, Object.assign({}, q, no)), null, JSON.stringify(no));
  }
  assert.equal(M.cateringOption(real, real.restaurants.find((x) => x.id === "somos"), q), null);
  const packs = new Set(ec.items.filter((i) => i.catering).map((i) => i.id));
  for (const o of spot(M.search(real, q), "el-chilito").options) assert.ok(o.order.lines.every((l) => !packs.has(l.itemId)), o.channelId);
});

test("catering: every pack says where its price came from and how old that menu is, and the menu watch skips it", () => {
  const { compare } = require("../scripts/menu-watch.js");
  const ec = real.restaurants.find((x) => x.id === "el-chilito");
  const packs = ec.items.filter((i) => i.catering);
  assert.equal(packs.length, 3);
  for (const i of packs) {
    assert.match(i.catering.source, /^https:\/\/www\.elchilito\.com\//);
    assert.match(i.catering.dated, /^\d{4}-\d{2}-\d{2}$/);
  }
  const onPage = ec.items.filter((i) => !i.catering).map((i) => i.prices.direct.toFixed(2));
  assert.equal(compare(ec, onPage).status, "match");
});

test("a per-item to-go fee counts when picking the cheapest order", () => {
  const out = M.search(real, { adults: 1, kids: 3, mode: "pickup", today: "2026-12-29", when: { day: 3, minutes: 750 } });
  const ev = out.results.find((r) => r.restaurant.id === "evangeline-cafe").best;
  // Two large po-boys: 31.98 food + 2 x 0.40 to-go + 2.64 tax. Not a po-boy and three kids' meals (4 fees, 36.20).
  assert.strictEqual(ev.price.total, 35.42);
  // With a drink each, the kids' meals (drink included) win: 10.99 + 3 x 6.99 + one 2.99 drink, 4 to-go fees, tax.
  const drinks = M.search(real, { adults: 1, kids: 3, drinks: true, mode: "pickup", today: "2026-12-29", when: { day: 3, minutes: 750 } });
  assert.strictEqual(drinks.results.find((r) => r.restaurant.id === "evangeline-cafe").best.price.total, 39.43);
});
