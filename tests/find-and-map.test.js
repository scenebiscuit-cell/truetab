// Finding a spot or dish in the list, nearest first, and the map's zoom, drag and groups. Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/engine.js");

const spot = (id, name, extra) => ({ restaurant: Object.assign({ id, name, neighborhood: "Menchaca Rd", cuisines: ["Mexican"], items: [] }, extra) });
const results = [
  spot("a", "Güero's Taco Bar", { items: [{ name: "Jalapeño poppers", dishType: "side", prices: { direct: 9 } }] }),
  spot("b", "Phil's Icehouse", { cuisines: ["Burgers"], items: [{ name: "Chicken tacos (3)", dishType: "taco", prices: { direct: 11 } }, { name: "Taco", dishType: "taco", prices: { direct: 4 } }] }),
  spot("c", "Pho with Us", { cuisines: ["Vietnamese"], items: [{ name: "Brisket noodle soup", dishType: "pho", prices: { direct: 13 } }] })
];
const types = { taco: { label: "Tacos" }, side: { label: "Side" }, pho: { label: "Pho" } };
const ids = (text) => M.findSpots(results, text, types).map((f) => f.result.restaurant.id);

test("an empty search keeps every spot, in order", () => {
  assert.deepEqual(ids(""), ["a", "b", "c"]);
  assert.deepEqual(ids("  !! "), ["a", "b", "c"]);
});
test("names match without accents, capitals or apostrophes", () => {
  assert.deepEqual(ids("guero"), ["a"]);
  assert.deepEqual(ids("PHILS"), ["b"]);
  assert.deepEqual(ids("phil's"), ["b"]);
});
test("cuisines and areas match too", () => {
  assert.deepEqual(ids("burger"), ["b"]);
  assert.deepEqual(ids("menchaca"), ["a", "b", "c"]);
});
test("a dish match says which dish, cheapest first; a spot's own name says nothing extra", () => {
  const taco = M.findSpots(results, "taco", types);
  assert.equal(taco[0].dish, null); // Güero's Taco Bar by name
  assert.deepEqual(taco[1].dish, { name: "Taco", price: 4 });
  assert.deepEqual(M.findSpots(results, "jalapeno", types)[0].dish, { name: "Jalapeño poppers", price: 9 });
});
test("every typed word has to match, from the start of a word", () => {
  assert.deepEqual(ids("chick taco"), ["b"]);
  assert.deepEqual(ids("chicken pho"), []);
  assert.deepEqual(ids("house"), []); // not the middle of Icehouse
});
test("nearest first; spots with no location keep their order at the end", () => {
  const at = (id, lat) => ({ restaurant: { id, location: lat && { lat, lng: -97.8 } } });
  const out = M.nearestFirst([at("far", 30.3), at("none1"), at("near", 30.21), at("none2")], { lat: 30.2, lng: -97.8 });
  assert.deepEqual(out.map((r) => r.restaurant.id), ["near", "far", "none1", "none2"]);
});

const pts = [{ lat: 30.21, lng: -97.79 }, { lat: 30.25, lng: -97.75 }];
test("the map can be held at a chosen zoom and center", () => {
  const fit = M.mapView(pts, 400, 300, 30);
  const same = M.mapView(pts, 400, 300, 30, { zoom: fit.zoom, center: fit.center });
  assert.deepEqual(same.points, fit.points);
  const closer = M.mapView(pts, 400, 300, 30, { zoom: fit.zoom + 1, center: fit.center });
  const gap = (v) => v.points[1].left - v.points[0].left;
  assert.ok(Math.abs(gap(closer) - 2 * gap(fit)) <= 2); // one zoom step doubles every distance
});
test("dragging moves every point by the same pixels", () => {
  const v = M.mapView(pts, 400, 300, 30);
  const w = M.mapView(pts, 400, 300, 30, M.mapMoved(v, 50, -20));
  v.points.forEach((p, i) => {
    assert.ok(Math.abs(w.points[i].left - p.left - 50) <= 1);
    assert.ok(Math.abs(w.points[i].top - p.top + 20) <= 1);
  });
});
test("pins that would overlap become one group, and none are lost", () => {
  const g = M.groupPins([{ left: 0, top: 0 }, { left: 10, top: 10 }, { left: 100, top: 0 }], 38);
  assert.deepEqual(g, [[0, 1], [2]]);
});
