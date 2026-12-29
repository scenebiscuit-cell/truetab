// Tests for applying a hand price check (scripts/apply-prices.js). Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { applyCheck } = require("../scripts/apply-prices.js");
const W = require("../scripts/weekly-check.js");
const real = require("../data/austin-78745.js");

const SOURCE = fs.readFileSync(path.join(__dirname, "..", "data", "austin-78745.js"), "utf8");
const run = (s) => { const m = { exports: {} }; new Function("module", "exports", s)(m, m.exports); return m.exports; };
const plus = (iso, days) => new Date(Date.parse(iso + "T12:00:00Z") + days * 86400000).toISOString().slice(0, 10);
const somos = real.restaurants.find((r) => r.id === "somos");
const item = somos.items[0];
const D1 = plus(somos.lastChecked, 40), D2 = plus(somos.lastChecked, 47);
const up = (n) => Math.round((item.prices.direct + n) * 100) / 100;

test("a changed price keeps the old one in history and passes the guard, twice in a row", () => {
  const one = applyCheck(SOURCE, `TrueTab price check ${D1}\r\nsomos\r\n${item.id} = ${up(0.5).toFixed(2)}\r\n`, D1);
  assert.deepEqual(one.problems, []);
  assert.equal(one.changes.length, 1);
  const two = applyCheck(one.source, `TrueTab price check ${D2}\nsomos\n${item.id} = ${up(1).toFixed(2)}`, D2);
  assert.deepEqual(two.problems, []);
  const now = run(two.source).restaurants.find((r) => r.id === "somos");
  assert.equal(now.lastChecked, D2);
  assert.equal(now.items[0].prices.direct, up(1));
  assert.deepEqual(now.items[0].history, (item.history || []).concat([{ date: somos.lastChecked, direct: item.prices.direct }, { date: D1, direct: up(0.5) }]));
});

test("a restaurant with no price lines only moves its checked date", () => {
  const res = applyCheck(SOURCE, `TrueTab price check ${D1}\nsomos`, D1);
  assert.deepEqual([res.changes.length, res.problems.length], [0, 0]);
  const now = run(res.source).restaurants;
  assert.equal(now.find((r) => r.id === "somos").lastChecked, D1);
  assert.deepEqual(now.filter((r) => r.id !== "somos"), real.restaurants.filter((r) => r.id !== "somos"));
});

test("a big jump is flagged for Nick; bad text changes nothing", () => {
  assert.match(applyCheck(SOURCE, `TrueTab price check ${D1}\nsomos\n${item.id} = ${(item.prices.direct * 2).toFixed(2)}`, D1).problems.join(), /more than 30%/);
  for (const bad of ["", "somos", `TrueTab price check ${D1}`, `TrueTab price check ${D1}\nnope`, `TrueTab price check ${D1}\nsomos\nnope = 5`,
    `TrueTab price check ${D1}\nsomos\n${item.id} = free`, `TrueTab price check ${D1}\nsomos\n${item.id} = 0`, `TrueTab price check ${D2}\nsomos`]) {
    assert.throws(() => applyCheck(SOURCE, bad, D1), undefined, bad);
  }
});

test("Toast-only menus come up for a hand check every week, the rest don't", () => {
  const data = JSON.parse(JSON.stringify(real));
  for (const r of data.restaurants) r.lastChecked = "2027-01-04";
  const early = W.weeklyChecklist(data, "2027-01-10", { market: null });
  assert.equal(early.byHand.length, 0, "6 days");
  const out = W.weeklyChecklist(data, "2027-01-11", { market: null, siteUrl: "https://example.test/" });
  assert.deepEqual(out.byHand.map((x) => x.r.id).sort(), ["me-con-bistro", "moreno-burger", "somos"]);
  assert.equal(out.batch.length, 0);
  assert.match(out.title, /3 Toast menus/);
  assert.match(out.body, /example\.test\/check\.html#toast/);
});
