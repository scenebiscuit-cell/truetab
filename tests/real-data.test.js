// Checks on the real 78745 data and the features it needs. Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/engine.js");
const real = require("../data/austin-78745.js");

const r = (id) => real.restaurants.find((x) => x.id === id);
const ch = (id) => real.channels.find((c) => c.id === id);

test("every restaurant is in South Austin and has a source link and a checked date", () => {
  for (const x of real.restaurants) {
    assert.match(x.address, /Austin, TX (78745|78748|78749|78704)$/, x.id);
    const links = Object.values(x.sources).filter(Boolean);
    assert.ok(links.length >= 1, `${x.id} has no source link`);
    assert.match(x.lastChecked, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(x.rating, null, "ratings are not stored");
  }
});

test("no app prices are stored; every item has a restaurant price", () => {
  for (const x of real.restaurants) {
    for (const i of x.items) {
      assert.equal(typeof i.prices.direct, "number", `${i.id} missing direct price`);
      assert.deepEqual(Object.keys(i.prices), ["direct"], `${i.id} has app prices`);
    }
  }
});

test("app prices are estimated from the restaurant price with the markup", () => {
  const items = M.itemsForChannel(r("el-chilito").items, ch("ubereats"), 0.2);
  const taco = items.find((i) => i.id === "ec-t-pastor");
  assert.equal(taco.prices.ubereats, M.cents(3.8 * 1.2));
  assert.equal(taco.estimatedPrice, true);
});

test("apps only show for restaurants known to be on them", () => {
  assert.ok(M.channelFor(r("el-chilito"), ch("ubereats")));
  assert.equal(M.channelFor(r("el-chilito"), ch("doordash")), null);
  assert.equal(M.channelFor(r("moreno-burger"), ch("ubereats")), null);
});

test("delivery results are flagged as estimated and change with the markup", () => {
  const q = { adults: 1, kids: 0, mode: "delivery", tipPct: 0.18 };
  const lo = M.search(real, Object.assign({ markupPct: 0 }, q)).results.find((x) => x.restaurant.id === "me-con-bistro");
  const hi = M.search(real, Object.assign({ markupPct: 0.3 }, q)).results.find((x) => x.restaurant.id === "me-con-bistro");
  assert.equal(hi.best.estimated, true);
  assert.ok(hi.best.price.total > lo.best.price.total);
});

test("kids' meals: kids get a kids' meal when that's cheaper, and kids' items never feed adults", () => {
  const out = M.search(real, { adults: 2, kids: 2, mode: "pickup" });
  const ev = out.results.find((x) => x.restaurant.id === "evangeline-cafe");
  const kidLine = ev.best.order.lines.find((l) => l.itemId === "ev-kids");
  assert.ok(kidLine, "Evangeline should use $6.99 kids' meals");
  assert.equal(kidLine.qty, 2);
  const adultsOnly = M.search(real, { adults: 3, kids: 0, mode: "pickup" });
  for (const x of adultsOnly.results) {
    for (const l of x.best.order.lines) {
      const item = x.restaurant.items.find((i) => i.id === l.itemId);
      assert.ok(!item.kidsOnly, `${l.itemId} is kids-only`);
    }
  }
});

test("Moreno adds its 3% card surcharge; Evangeline adds 40 cents per to-go item", () => {
  const out = M.search(real, { adults: 1, kids: 0, mode: "pickup" });
  const mb = out.results.find((x) => x.restaurant.id === "moreno-burger");
  assert.equal(mb.best.price.cardSurcharge, M.cents(mb.best.price.subtotal * 0.03));
  const ev = out.results.find((x) => x.restaurant.id === "evangeline-cafe");
  const items = ev.best.order.lines.reduce((n, l) => n + l.qty, 0);
  assert.equal(ev.best.price.toGoFee, M.cents(0.4 * items));
  const dine = M.search(real, { adults: 1, kids: 0, mode: "dine-in" }).results.find((x) => x.restaurant.id === "evangeline-cafe");
  assert.equal(dine.best.price.toGoFee, 0);
});

test("closed restaurants are hidden and counted", () => {
  const monday = { day: 1, minutes: 12 * 60 };
  const out = M.search(real, { adults: 1, kids: 0, when: monday });
  assert.ok(!out.results.some((x) => x.restaurant.id === "moreno-burger")); // closed Mondays
  assert.ok(!out.results.some((x) => x.restaurant.id === "somos")); // closed Mon/Tue
  assert.ok(!out.results.some((x) => x.restaurant.id === "milano-pizza")); // opens at 4 on Mondays
  const closed = real.restaurants.filter((x) => !M.isOpen(x, monday)).map((x) => x.id).sort();
  assert.deepEqual(closed, ["greek-bar", "its-italian", "lucky-robot", "milano-pizza", "moreno-burger", "morenos-bbq", "somos"], "closed Mondays, or open later in the day");
  assert.equal(out.closedNow, closed.length);
});

test("a place that closes after midnight is still open then, and only on the right nights", () => {
  const mezze = r("mezze-cafe"); // Monday, Friday and Saturday until 2 am; other nights until midnight
  assert.ok(M.isOpen(mezze, { day: 1, minutes: 23 * 60 + 59 }), "Monday 11:59 pm");
  assert.ok(M.isOpen(mezze, { day: 2, minutes: 90 }), "1:30 am after Monday night");
  assert.ok(!M.isOpen(mezze, { day: 2, minutes: 120 }), "2 am: closed");
  assert.ok(!M.isOpen(mezze, { day: 3, minutes: 90 }), "1:30 am after Tuesday night");
  assert.ok(M.isOpen(mezze, { day: 0, minutes: 90 }), "1:30 am after Saturday night");
  for (const day of [0, 1, 2, 3, 4, 5, 6]) assert.ok(M.isOpen(r("p-terrys-slaughter"), { day, minutes: 240 }), "open 24 hours");
});

test("Evangeline lunch special lowers jambalaya to $10.99 weekdays 11-3, not Sundays", () => {
  const sat = { day: 6, minutes: 12 * 60 };
  const items = M.itemsWithDeals(r("evangeline-cafe").items, M.activeDeals(real, "evangeline-cafe", "pickup", sat), "direct");
  assert.equal(items.find((i) => i.id === "ev-jamb").prices.direct, 10.99);
  assert.equal(M.activeDeals(real, "evangeline-cafe", "pickup", { day: 0, minutes: 12 * 60 }).length, 0);
});

test("El Chilito family meal counts as feeding 4 (menu says 4-6)", () => {
  const s = M.servesFor(r("el-chilito").items.find((i) => i.id === "ec-fam-brentwood"), real.dishTypes);
  assert.equal(s.serves, 4);
  assert.equal(s.source, "restaurant");
});

test("with no ratings, results sort by price", () => {
  const out = M.search(real, { adults: 2, kids: 0, sort: "value" });
  for (let i = 1; i < out.results.length; i++) {
    if (out.results[i - 1].status === out.results[i].status) {
      assert.ok(out.results[i - 1].best.price.total <= out.results[i].best.price.total);
    }
  }
});

// No real 78745 spot has its own two-for-one item right now, so these tests add a made-up "(sample)" spot to a copy of the data.
function withTwinPlate() {
  const data = JSON.parse(JSON.stringify(real));
  data.restaurants.push({
    id: "twin-plate", name: "Twin Plate (sample)", neighborhood: "Sample", address: "Sample address, Austin, TX 78745",
    group: "plates", cuisines: ["Chinese"], onApps: [], hours: null, sources: {}, lastChecked: "2026-11-23", rating: null, channelFees: {},
    items: [
      { id: "tp-plate", name: "Chicken plate (sample)", dishType: "entree", prices: { direct: 9.49 } },
      { id: "tp-bogo", promo: "bogo", pairOf: "tp-plate", name: "Chicken plate, 2 orders, buy one get one (sample)", dishType: "meal-for-2",
        portion: { serves: 2, source: "restaurant" }, prices: { direct: 12.95 } }
    ]
  });
  return data;
}

test("a restaurant's own two-for-one item is flagged as BOGO", () => {
  const out = M.search(withTwinPlate(), { adults: 2, kids: 2, mode: "pickup" });
  const tp = out.results.find((x) => x.restaurant.id === "twin-plate");
  assert.ok(tp.best.bogo);
});

test("a restaurant's own two-for-one is checked against buying two singles", () => {
  const out = M.search(withTwinPlate(), { adults: 2, kids: 2, mode: "pickup" });
  const tp = out.results.find((x) => x.restaurant.id === "twin-plate");
  const line = tp.best.order.lines.find((l) => l.itemId === "tp-bogo");
  assert.equal(line.promoWas, M.cents(9.49 * 2));
  assert.ok(tp.best.check.saving > 0);
  assert.equal(tp.best.check.verdict, "real");
});

test("Bee Dumpling: open daily, on DoorDash, every portion marked as an estimate", () => {
  const bd = r("bee-dumpling");
  assert.ok(M.isOpen(bd, { day: 1, minutes: M.toMinutes("12:00") }));
  assert.ok(!M.isOpen(bd, { day: 1, minutes: M.toMinutes("23:00") }));
  assert.ok(M.channelFor(bd, ch("doordash")));
  assert.equal(M.channelFor(bd, ch("ubereats")), null);
  for (const i of bd.items) assert.notEqual(M.servesFor(i, real.dishTypes).source, "restaurant", i.id);
});

test("no price history on the real data yet, so no price changes are listed", () => {
  assert.deepEqual(M.priceChanges(real, "2026-11-24", 30), []);
});

// A photo entry must point at a real file in img/ and say what it shows, who took it and when.
function photoProblems(p) {
  const fs = require("node:fs");
  const path = require("node:path");
  const out = [];
  if (!/^img\/[a-z0-9-]+\/[a-z0-9-]+\.(jpe?g|webp|png)$/.test(p.src || "")) out.push("src");
  else if (!fs.existsSync(path.join(__dirname, "..", p.src))) out.push("missing file");
  if (!(p.alt && p.alt.trim().length > 3)) out.push("alt");
  if (!p.by) out.push("by");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.taken || "")) out.push("taken");
  return out;
}

test("every photo is a file in img/ with alt text, who took it and when", () => {
  const photos = real.restaurants.flatMap((x) => [x.photo, ...x.items.map((i) => i.photo)]).filter(Boolean);
  for (const p of photos) assert.deepEqual(photoProblems(p), [], p.src);
  assert.deepEqual(photoProblems({ src: "https://example.com/x.jpg", alt: "", by: "", taken: "soon" }), ["src", "alt", "by", "taken"]);
  assert.deepEqual(photoProblems({ src: "img/nowhere/none.jpg", alt: "A plate of food", by: "Nick Lax", taken: "2026-12-01" }), ["missing file"]);
});

// Breakfast dishes (meal: "breakfast") only show when they make sense for the meal asked for.
const usesBreakfast = (res) => res.best.order.lines.some((l) => r("el-chilito").items.find((i) => i.id === (l.baseItemId || l.itemId))?.meal === "breakfast");
const elChilito = (q) => M.search(real, Object.assign({ adults: 1, kids: 0, mode: "pickup" }, q)).results.find((x) => x.restaurant.id === "el-chilito");
const wed = (h) => ({ day: 3, minutes: h * 60 });

test("at 6 pm the migas burrito is no longer suggested; with Anything it still can be", () => {
  assert.ok(usesBreakfast(elChilito({ meal: "any", when: wed(18) })), "migas burrito is the cheapest single meal");
  assert.ok(!usesBreakfast(elChilito({ meal: "auto", when: wed(18) })));
  assert.ok(!usesBreakfast(elChilito({ meal: "lunch-dinner", when: wed(8) })));
});

test("before 11 am, Match the time allows breakfast; Breakfast uses only breakfast dishes", () => {
  assert.ok(usesBreakfast(elChilito({ meal: "auto", when: wed(8) })));
  const b = elChilito({ meal: "breakfast", when: wed(14) });
  assert.ok(b.best.order.lines.every((l) => r("el-chilito").items.find((i) => i.id === (l.baseItemId || l.itemId)).meal === "breakfast"));
  const out = M.search(real, { adults: 1, kids: 0, meal: "breakfast", when: wed(12) });
  assert.deepEqual(out.results.map((x) => x.restaurant.id).sort(), ["austin-java", "bird-bird-biscuit", "curras-grill", "el-chilito", "el-tacorrido-sur", "kerbey-lane-south", "la-posada", "polvos-south", "sazon"], "only spots serving breakfast dishes at noon");
});

test("a restaurant's stated breakfast end time is respected", () => {
  const data = JSON.parse(JSON.stringify(real));
  data.restaurants.find((x) => x.id === "el-chilito").breakfastUntil = "10:30";
  const find = (q) => M.search(data, Object.assign({ adults: 1, kids: 0, mode: "pickup" }, q)).results.find((x) => x.restaurant.id === "el-chilito");
  assert.ok(find({ meal: "breakfast", when: wed(9) }));
  assert.equal(find({ meal: "breakfast", when: wed(11) }), undefined);
  assert.equal(M.mealFor({ meal: "auto" }), "any", "no time set: anything");
});

// F1: real app checkouts replace the default markup and typical fees for that restaurant and app.
function withCheckouts(checkouts) {
  const data = JSON.parse(JSON.stringify(real));
  data.restaurants.find((x) => x.id === "el-chilito").checkouts = checkouts;
  return data;
}
const ueFor = (data, today) => M.search(data, { adults: 1, kids: 0, mode: "delivery", meal: "lunch-dinner", today })
  .results.find((x) => x.restaurant.id === "el-chilito").options.find((o) => o.channelId === "ubereats");

test("two recent checkouts set the markup and fees and are named on the result", () => {
  const data = withCheckouts([
    { app: "ubereats", date: "2026-11-20", source: "Nick's checkout", items: [{ itemId: "ec-t-pastor", appPrice: 4.75 }],
      fees: { delivery: 0.99, service: 0.71, smallOrder: 2, other: 0.5 } },
    { app: "ubereats", date: "2026-11-28", source: "visitor checkout", items: [{ itemId: "ec-t-asada", appPrice: 5.4, qty: 2 }],
      fees: { delivery: 1.99, service: 1.62, smallOrder: 0 } }
  ]);
  const b = M.checkoutBasis(data.restaurants.find((x) => x.id === "el-chilito"), "ubereats", "2026-11-30");
  assert.equal(b.count, 2);
  assert.equal(b.latest, "2026-11-28");
  assert.equal(b.markupPct, 0.225); // median of 4.75/3.80 = 1.25 and 5.40/4.50 = 1.20
  assert.equal(b.fees.deliveryFee, M.cents((0.99 + 1.99) / 2));
  assert.equal(b.fees.serviceFeePct, 0.15); // 0.71/4.75 and 1.62/10.80 are both about 15%
  assert.equal(b.fees.smallOrderFee, 2); // only checkouts that had one
  const o = ueFor(data, "2026-11-30");
  assert.deepEqual(o.basis, { count: 2, latest: "2026-11-28" });
  assert.equal(o.markupPct, 0.225);
  assert.equal(o.price.deliveryFee, M.cents((0.99 + 1.99) / 2));
  assert.equal(o.price.otherFee, 0.5);
});

test("checkouts older than 90 days, or for another app, are ignored", () => {
  const old = withCheckouts([{ app: "ubereats", date: "2026-08-31", items: [{ itemId: "ec-t-pastor", appPrice: 6 }], fees: { delivery: 9 } }]);
  assert.equal(ueFor(old, "2026-11-30").basis, null, "91 days old");
  assert.equal(ueFor(old, "2026-11-30").markupPct, 0.2);
  assert.ok(ueFor(old, "2026-11-29").basis, "90 days old still counts");
  const other = withCheckouts([{ app: "doordash", date: "2026-11-28", items: [{ itemId: "ec-t-pastor", appPrice: 6 }], fees: { delivery: 9 } }]);
  assert.equal(ueFor(other, "2026-11-30").basis, null);
});

test("the real data has no checkouts yet, so app estimates use the typical markup", () => {
  for (const x of real.restaurants) assert.equal(M.checkoutBasis(x, "ubereats", "2026-11-30"), null, x.id);
});
// F3: savings compared with the cheapest app the restaurant is on, for the same group.
test("pickup at a spot on an app saves the gap to that app; spots on no app claim no saving", () => {
  const q = { adults: 2, kids: 0, mode: "pickup", meal: "lunch-dinner", today: "2026-11-30" };
  const out = M.search(real, q).results;
  const ec = out.find((x) => x.restaurant.id === "el-chilito");
  const s = M.savingVsApp(ec);
  assert.equal(s.app, "Uber Eats");
  assert.equal(s.saving, M.cents(ec.appAlt.total - ec.best.price.total));
  assert.ok(s.saving > 0);
  const mb = out.find((x) => x.restaurant.id === "moreno-burger");
  if (mb) assert.equal(M.savingVsApp(mb), null, "Moreno isn't on an app");
  const viaApp = M.search(real, Object.assign({}, q, { mode: "delivery" })).results.find((x) => x.restaurant.id === "el-chilito");
  assert.equal(M.savingVsApp(viaApp), null, "ordering on the app saves nothing against itself");
});

test("this month's savings add up and skip other months", () => {
  const log = [{ date: "2026-11-02", saving: 4.1 }, { date: "2026-11-20", saving: 6.25 }, { date: "2026-10-31", saving: 9 }, { date: "2026-11-21", saving: 0 }];
  const s = M.savingsSummary(log, "2026-11");
  assert.equal(s.count, 3);
  assert.equal(s.total, 10.35);
  assert.equal(s.entries[0].date, "2026-11-21");
  assert.equal(M.savingsSummary(null, "2026-11").total, 0);
});
// F5: share card text matches the result and marks every estimate.
test("share card text uses the card's numbers and says est. on every money amount", () => {
  const q = { adults: 2, kids: 2, mode: "delivery", meal: "lunch-dinner", today: "2026-11-30" };
  const r = M.search(real, q).results.find((x) => x.restaurant.id === "el-chilito");
  const t = M.shareText(r, { adults: 2, kids: 2 }, "2026-11-30");
  assert.equal(t.restaurant, "El Chilito");
  assert.equal(t.who, "Feeding 2 adults and 2 kids");
  assert.equal(t.totalLabel, "Estimated total");
  assert.equal(t.total, "$" + r.best.price.total.toFixed(2));
  assert.equal(t.perPerson, "est. $" + r.best.perPerson.toFixed(2) + " per person");
  assert.match(t.via, /app prices estimated/);
  for (const line of t.lines) assert.match(line, /est\. \$\d+\.\d{2}$/, line);
  assert.equal(t.date, "Made Nov 30, 2026, menu checked Nov 22, 2026. Prices change; every total is an estimate.");
  assert.equal(t.site, "scenebiscuit.com/truetab");
  const one = M.shareText(M.search(real, { adults: 1, kids: 0, mode: "pickup" }).results[0], { adults: 1, kids: 0 }, "2026-12-01");
  assert.equal(one.perPerson, null);
  assert.equal(one.who, "Feeding 1 adult");
});

// F6: group order split. Shares must add up to the all-in total to the cent.
const cents100 = (n) => Math.round(n * 100);
const addsUp = (s) => s.people.reduce((n, p) => n + cents100(p.total), 0) === cents100(s.price.total);

test("a 3-person split adds up to the all-in total exactly, fees split evenly or by food", () => {
  const ec = r("el-chilito");
  const people = [
    { name: "Ana", lines: [{ itemId: "ec-t-pastor", qty: 3 }] },
    { name: "Ben", lines: [{ itemId: "ec-bur-pastor", qty: 1 }, { itemId: "ec-queso", qty: 1 }] },
    { name: "Cy", lines: [{ itemId: "ec-t-veggie", qty: 1 }] }
  ];
  for (const feeMode of ["even", "food"]) {
    const s = M.splitBill(real, ec, "ubereats", people, { feeMode, tipPct: 0.18, orderer: 1, today: "2026-11-30" });
    assert.ok(addsUp(s), feeMode);
    assert.equal(s.channelLabel, "Uber Eats");
    assert.ok(s.estimated);
    assert.ok(s.price.tip > 0 && s.price.fees > 0);
    // Tax follows the food: whoever ate more pays more tax.
    assert.ok(s.people[1].tax > s.people[2].tax);
  }
  const even = M.splitBill(real, ec, "ubereats", people, { feeMode: "even", today: "2026-11-30" });
  assert.ok(Math.abs(even.people[0].fees - even.people[2].fees) <= 0.02, "even fees are within the rounding pennies");
  const pickup = M.splitBill(real, ec, "pickup", people, { tipPct: 0.18 });
  assert.equal(pickup.price.tip, 0, "pickup has no tip");
  assert.ok(addsUp(pickup));
});

test("pennies left over from rounding go to the person who ordered, and say how many", () => {
  // Three people, a $1.00 fee split evenly: 33 + 33 + 33 cents, and the orderer pays the 34th.
  const data = JSON.parse(JSON.stringify(real));
  data.taxRate = 0;
  data.channels.find((c) => c.id === "pickup").deliveryFee = 1;
  const people = ["A", "B", "C"].map((name) => ({ name, lines: [{ itemId: "ec-t-pastor", qty: 1 }] }));
  const s = M.splitBill(data, data.restaurants.find((x) => x.id === "el-chilito"), "pickup", people, { orderer: 2 });
  assert.deepEqual(s.people.map((p) => p.fees), [0.33, 0.33, 0.34]);
  assert.equal(s.pennies, 1);
  assert.ok(addsUp(s));
  assert.equal(M.splitBill(real, r("moreno-burger"), "ubereats", people, {}), null, "not on that app");
});
// F7: my usual orders.
test("a saved order shows a price rise since it was saved, items no longer sold, and a deal running now", () => {
  const saved = { restaurantId: "evangeline-cafe", channelId: "pickup", savedOn: "2026-11-30",
    lines: [{ itemId: "ev-jamb", qty: 1, unitPrice: 12.99 }, { itemId: "ev-gumbo", qty: 1, unitPrice: r("evangeline-cafe").items.find((i) => i.id === "ev-gumbo").prices.direct }] };
  const jamb = r("evangeline-cafe").items.find((i) => i.id === "ev-jamb").prices.direct;
  const sunday = { day: 0, minutes: 18 * 60, date: "2026-12-06" };
  const same = M.usualOrder(real, Object.assign({}, saved, { lines: [{ itemId: "ev-jamb", qty: 1, unitPrice: jamb }] }), sunday, "2026-12-06");
  assert.equal(same.change, 0);
  assert.deepEqual(same.deals, []);
  // Raise the jambalaya by $1.20 in a copy of the data.
  const data = JSON.parse(JSON.stringify(real));
  data.restaurants.find((x) => x.id === "evangeline-cafe").items.find((i) => i.id === "ev-jamb").prices.direct = cents2(jamb + 1.2);
  const up = M.usualOrder(data, Object.assign({}, saved, { lines: [{ itemId: "ev-jamb", qty: 1, unitPrice: jamb }] }), sunday, "2026-12-06");
  assert.ok(up.change > 1.2 && up.change < 1.4, "up $1.20 plus tax: " + up.change);
  assert.equal(up.savedOn, "2026-11-30");
  // Monday lunch: Evangeline's lunch special covers the jambalaya.
  const lunch = M.usualOrder(real, saved, { day: 1, minutes: 12 * 60, date: "2026-12-07" }, "2026-12-07");
  assert.deepEqual(lunch.deals.map((d) => d.id), ["ev-lunch-3"]);
  // An item that's gone from the menu is counted, not priced.
  const gone = M.usualOrder(real, Object.assign({}, saved, { lines: [...saved.lines, { itemId: "ev-nope", qty: 1, unitPrice: 5 }] }), sunday, "2026-12-06");
  assert.equal(gone.gone, 1);
  assert.equal(M.usualOrder(real, { restaurantId: "nowhere", channelId: "pickup", lines: [] }, sunday), null);
});
const cents2 = (n) => Math.round(n * 100) / 100;
// F8: map and "worth the drive?"
test("distances, rough drive times and the pickup callout", () => {
  const ev = r("evangeline-cafe").location, so = r("somos").location;
  const d = M.distanceMiles(ev, so);
  assert.ok(d > 4 && d < 5.2, "Evangeline to Somos is about 4.6 miles: " + d);
  assert.equal(M.distanceMiles(ev, ev), 0);
  assert.equal(M.roughDriveMinutes(5), 16);
  assert.equal(M.roughDriveMinutes(0), 1);
  const out = M.search(real, { adults: 2, kids: 0, mode: "pickup", meal: "lunch-dinner", today: "2026-11-30" }).results;
  const mc = out.find((x) => x.restaurant.id === "me-con-bistro");
  const c = M.pickupCallout(mc, 0, ev);
  assert.equal(c.saving, M.cents(mc.deliveryAlt.total - mc.best.price.total));
  assert.equal(c.vs, mc.deliveryAlt.channelLabel);
  assert.ok(c.miles > 0.3 && c.minutes >= 1);
  assert.equal(M.pickupCallout(mc, c.saving + 0.01, ev), null, "hidden below the visitor's threshold");
  assert.equal(M.pickupCallout(mc, 0, null).miles, null, "no location: no distance");
  const ec = out.find((x) => x.restaurant.id === "el-chilito");
  assert.ok(M.pickupCallout(ec, 0, ev).miles > 0, "every restaurant now has coordinates");
  for (const x of real.restaurants) assert.ok(x.location && typeof x.location.lat === "number", x.id + " has no location");
});

test("the map fits every restaurant with coordinates and places each one inside the box", () => {
  const pts = real.restaurants.map((x) => x.location).filter(Boolean);
  const v = M.mapView(pts, 600, 360, 30);
  assert.ok(v.zoom >= 11 && v.zoom <= 16);
  for (const p of v.points) assert.ok(p.left >= 30 && p.left <= 570 && p.top >= 30 && p.top <= 330, JSON.stringify(p));
  assert.ok(v.tiles.every((t) => t.z === v.zoom && t.left > -256 && t.left < 600 && t.top > -256 && t.top < 360));
  const one = M.mapView([pts[0]], 300, 200, 20);
  assert.equal(one.zoom, 16);
  assert.deepEqual(one.points[0], { left: 150, top: 100 });
});
test("directions links go to Google Maps with the restaurant's name and address", () => {
  const u = M.directionsUrl(r("somos"));
  assert.ok(u.startsWith("https://www.google.com/maps/dir/?api=1&destination="));
  assert.equal(decodeURIComponent(u.split("destination=")[1]), "Somos, 440 E St Elmo Rd, Austin, TX 78745");
  for (const x of real.restaurants) assert.ok(M.directionsUrl(x), x.id);
  assert.equal(M.directionsUrl({ name: "No address" }), null);
});
// F8 gas cost.
const GAS = { state: "TX", price: 3.79, week: "2026-11-24" };
test("gas for a round trip: miles x 2 x 1.3, at the car's MPG and the stored Texas price, to the cent", () => {
  const g = M.gasCost(6.2 / 2.6, 25, GAS, "TX", "2026-12-01"); // 2.385 mi each way = 6.2 mi round trip
  assert.equal(g.roundTrip, 6.2);
  assert.equal(g.status, "ok");
  assert.equal(g.cost, M.cents((6.2 / 25) * 3.79)); // 0.94
  assert.equal(g.cost, 0.94);
  assert.equal(g.week, "2026-11-24");
  assert.equal(M.gasCost(6.2 / 2.6, 50, GAS, "TX", "2026-12-01").cost, 0.47, "double the MPG, half the gas");
});

test("gas price missing, stale, or outside Texas: no cost, and why", () => {
  assert.equal(M.gasCost(3, 25, { state: "TX", price: null, week: null }, "TX", "2026-12-01").status, "unavailable");
  assert.equal(M.gasCost(3, 25, null, "TX").status, "unavailable");
  assert.equal(M.gasCost(3, 25, GAS, "TX", "2026-12-16").status, "unavailable", "more than 3 weeks old");
  assert.equal(M.gasCost(3, 25, GAS, "TX", "2026-12-15").status, "ok", "3 weeks old still counts");
  assert.equal(M.gasCost(3, 0, GAS, "TX").status, "unavailable", "MPG must make sense");
  assert.equal(M.gasCost(3, 25, GAS, null).status, "outside");
  assert.equal(M.stateForZip("78745"), "TX");
  assert.equal(M.stateForZip("88510"), "TX");
  assert.equal(M.stateForZip("10001"), null);
  assert.equal(M.stateForZip("7874"), null);
  // The real data file starts empty until the weekly Action runs.
  const gas = require("../data/gas.js");
  assert.equal(gas.state, "TX");
  assert.ok(gas.price === null || gas.price > 0);
});

test("worth the drive counts the saving after gas when the gas cost is known", () => {
  const out = M.search(real, { adults: 2, kids: 0, mode: "pickup", meal: "lunch-dinner", today: "2026-12-01" }).results;
  const mc = out.find((x) => x.restaurant.id === "me-con-bistro");
  const far = { lat: mc.restaurant.location.lat + 0.1, lng: mc.restaurant.location.lng }; // about 6.9 miles away
  const car = { mpg: 25, state: "TX", gas: GAS, today: "2026-12-01" };
  const c = M.pickupCallout(mc, 0, far, car);
  assert.equal(c.gas.status, "ok");
  assert.equal(c.afterGas, M.cents(c.saving - c.gas.cost));
  assert.equal(M.pickupCallout(mc, c.afterGas + 0.01, far, car), null, "threshold uses the saving after gas");
  assert.ok(M.pickupCallout(mc, c.afterGas + 0.01, far, null), "without gas, the plain saving counts");
  const noPrice = M.pickupCallout(mc, 0, far, Object.assign({}, car, { gas: { state: "TX", price: null } }));
  assert.equal(noPrice.afterGas, null);
  assert.equal(noPrice.gas.status, "unavailable");
});

test("Facebook links in sources are facebook.com pages the checklist can embed (M8)", () => {
  for (const x of real.restaurants) {
    if (!x.sources.facebook) continue;
    assert.ok(M.facebookPageEmbed(x.sources.facebook), `${x.id}: ${x.sources.facebook} isn't a facebook.com page link`);
  }
});

test("specials sent in by a restaurant have a verified date on or after they were sent (M6)", () => {
  for (const d of real.deals) {
    if (!d.submitted) continue;
    assert.match(d.submitted, /^\d{4}-\d{2}-\d{2}$/, d.id);
    assert.match(d.verified || "", /^\d{4}-\d{2}-\d{2}$/, `${d.id} was sent in but never verified`);
    assert.ok(d.verified >= d.submitted, `${d.id} verified before it was sent`);
  }
});
