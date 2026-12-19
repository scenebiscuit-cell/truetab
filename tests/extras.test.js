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
