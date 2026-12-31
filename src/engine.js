/*
 * TrueTab engine: pure functions, no DOM. Runs in the browser (window.TrueTab)
 * and in Node (require). Every money value is rounded to cents.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TrueTab = api;
})(typeof self !== "undefined" ? self : this, function () {
  const cents = (n) => Math.round(n * 100 + 1e-7) / 100; // the nudge keeps exact half cents (8.125) from rounding down
  const RES = 12; // portion resolution: 1/12 of an adult portion

  // The channel settings for one restaurant, with that restaurant's overrides applied.
  function channelFor(restaurant, channel) {
    const override = (restaurant.channelFees && restaurant.channelFees[channel.id]) || {};
    if (override.available === false) return null;
    if (channel.requiresOptIn && override.available !== true) return null;
    if (channel.requiresApp) {
      const listed = (restaurant.onApps || []).includes(channel.id) ||
        restaurant.items.some((i) => typeof (i.prices || {})[channel.priceKey] === "number");
      if (!listed) return null;
    }
    return Object.assign({}, channel, override);
  }

  // Price of one item on one channel, or null if it isn't sold there.
  function itemPrice(item, channel) {
    const p = item.prices && item.prices[channel.priceKey];
    return typeof p === "number" ? p : null;
  }

  // What you actually pay: menu subtotal + delivery fee + service fee + small-order fee + tax + tip.
  // Assumptions (see docs/DATA.md): tax is on the food subtotal only; tip is a share of the subtotal.
  // extras (optional): { surchargePct, toGoFee, itemCount } for restaurant-level charges.
  function allInPrice(subtotal, channel, taxRate, tipPct, extras) {
    const x = extras || {};
    const tipShare = typeof tipPct === "number" ? tipPct : channel.defaultTipPct || 0;
    const deliveryFee = channel.deliveryFee || 0;
    const serviceFee = channel.serviceFeePct
      ? Math.max(subtotal * channel.serviceFeePct, channel.serviceFeeMin || 0)
      : 0;
    const smallOrderFee =
      channel.smallOrderThreshold && subtotal < channel.smallOrderThreshold ? channel.smallOrderFee || 0 : 0;
    const otherFee = channel.otherFee || 0; // only set from real checkouts (e.g. a regulatory fee)
    const tax = subtotal * (taxRate || 0);
    const tip = subtotal * tipShare;
    const parts = {
      subtotal: cents(subtotal),
      deliveryFee: cents(deliveryFee),
      serviceFee: cents(serviceFee),
      smallOrderFee: cents(smallOrderFee),
      otherFee: cents(otherFee),
      tax: cents(tax),
      tip: cents(tip)
    };
    parts.cardSurcharge = cents(x.surchargePct ? subtotal * x.surchargePct : 0);
    parts.toGoFee = cents(x.toGoFee ? x.toGoFee * (x.itemCount || 0) : 0);
    parts.fees = cents(parts.deliveryFee + parts.serviceFee + parts.smallOrderFee + parts.otherFee + parts.cardSurcharge + parts.toGoFee);
    parts.total = cents(parts.subtotal + parts.fees + parts.tax + parts.tip);
    // When no tip is added, what the usual tip for this way of ordering would be (shown, never counted).
    parts.tipSuggestedPct = !parts.tip && channel.defaultTipPct ? channel.defaultTipPct : 0;
    parts.tipIfAdded = cents(subtotal * parts.tipSuggestedPct);
    return parts;
  }

  // How many adult portions an item covers, and how sure we are.
  // Order of trust: restaurant says > customer reports > Nick's default for the dish type.
  function servesFor(item, dishTypes) {
    const base = baseServes(item, dishTypes);
    const m = item.servesMultiplier || 1;
    if (m === 1 || !base.serves) return base;
    return Object.assign({}, base, { serves: base.serves * m, label: `${m} orders: ${base.label.charAt(0).toLowerCase()}${base.label.slice(1)}` });
  }

  function baseServes(item, dishTypes) {
    const p = item.portion || {};
    if (typeof p.serves === "number" && p.source === "restaurant") {
      return { serves: p.serves, source: "restaurant", label: `Serves ${fmtServes(p.serves)} (restaurant says)` };
    }
    if (typeof p.serves === "number" && p.source === "reports") {
      const n = p.reports || 0;
      return {
        serves: p.serves,
        source: "reports",
        label: `Serves about ${fmtServes(p.serves)} (from ${n} customer report${n === 1 ? "" : "s"})`
      };
    }
    const type = dishTypes && dishTypes[item.dishType];
    const d = type ? type.defaultServes : 0;
    if (!d) return { serves: 0, source: "none", label: "A side, not counted as a meal" };
    return { serves: d, source: "estimate", label: `Estimated ${fmtServes(d)} portion${d >= 2 ? "s" : ""} (typical for this dish)` };
  }

  // 0.34 -> "1/3", 1.25 -> "1.25", 4 -> "4"
  function fmtServes(n) {
    const thirds = { 1: "1/3", 2: "2/3" };
    const whole = Math.floor(n + 1e-9);
    const t = Math.round((n - whole) * 3);
    if (Math.abs(n - whole - t / 3) < 0.02 && thirds[t]) return (whole ? whole + " " : "") + thirds[t];
    const r = Math.round(n * 100) / 100;
    return Number.isInteger(r) ? String(r) : String(r).replace(/0+$/, "");
  }

  // Portions needed for the group.
  function partyPortions(adults, kids, appetite) {
    const a = appetite || { adult: 1, kid: 0.6 };
    return Math.max(0, adults) * a.adult + Math.max(0, kids) * a.kid;
  }

  /*
   * Cheapest set of menu items that feeds the group, on one channel.
   * Works in twelfths of a portion (RES = 12) so thirds (3 tacos per adult) and quarters
   * both count exactly, and it can mix items (e.g. a family pack + one taco plate).
   * Uses "minimum cost to reach at least N" dynamic programming: for every portion amount,
   * remember the cheapest way to get there, building up one item at a time.
   * Returns null when the restaurant can't feed the group on this channel.
   */
  function cheapestOrder(restaurant, channel, portionsNeeded, dishTypes) {
    const need = Math.ceil(portionsNeeded * RES - 1e-9);
    if (need <= 0) return null;
    const perItem = channel.perItemCost || 0; // a to-go fee can make fewer, bigger items the cheaper order
    const options = [];
    for (const item of restaurant.items) {
      const price = itemPrice(item, channel);
      if (price === null) continue;
      const s = servesFor(item, dishTypes);
      const q = Math.round(s.serves * RES);
      if (q <= 0) continue;
      options.push({ item, price, q, serves: s });
    }
    if (!options.length) return null;
    const maxQ = Math.max(...options.map((o) => o.q));
    const limit = need + maxQ;
    const best = new Array(limit + 1).fill(Infinity);
    const pick = new Array(limit + 1).fill(-1);
    best[0] = 0;
    for (let s = 1; s <= limit; s++) {
      for (let i = 0; i < options.length; i++) {
        const o = options[i];
        if (o.q > s || best[s - o.q] === Infinity) continue;
        const c = best[s - o.q] + o.price + perItem;
        if (c < best[s] - 1e-9) {
          best[s] = c;
          pick[s] = i;
        }
      }
    }
    let bestS = -1;
    for (let s = need; s <= limit; s++) {
      if (best[s] === Infinity) continue;
      if (bestS === -1 || best[s] < best[bestS] - 1e-9) bestS = s;
    }
    if (bestS === -1) return null;
    const counts = new Map();
    for (let s = bestS; s > 0; s -= options[pick[s]].q) {
      const i = pick[s];
      counts.set(i, (counts.get(i) || 0) + 1);
    }
    const lines = [...counts.entries()]
      .map(([i, qty]) => ({
        itemId: options[i].item.id,
        name: options[i].item.name,
        qty,
        unitPrice: options[i].price,
        lineTotal: cents(options[i].price * qty),
        servesEach: options[i].serves,
        deal: options[i].item.deal || null,
        estimated: !!options[i].item.estimatedPrice,
        promo: options[i].item.promo || (options[i].item.deal && options[i].item.deal.type === "bogo" ? "bogo" : null),
        promoWas: pairRegular(restaurant, options[i].item, channel),
        dishType: pairDishType(restaurant, options[i].item),
        baseItemId: options[i].item.baseItemId || options[i].item.id
      }))
      .sort((a, b) => b.lineTotal - a.lineTotal);
    return { lines, subtotal: cents(lines.reduce((n, l) => n + l.lineTotal, 0)), portions: Math.round((bestS / RES) * 100) / 100 };
  }

  // For a restaurant's own two-for-one item (pairOf: the single item), the price of buying two singly.
  function pairRegular(restaurant, item, channel) {
    if (!item.pairOf) return null;
    const single = restaurant.items.find((i) => i.id === item.pairOf);
    const p = single ? itemPrice(single, channel) : null;
    return p === null ? null : cents(p * 2);
  }

  // Two-for-one items are compared with the single item's dish type (e.g. a regular entrée).
  function pairDishType(restaurant, item) {
    if (!item.pairOf) return item.dishType;
    const single = restaurant.items.find((i) => i.id === item.pairOf);
    return single ? single.dishType : item.dishType;
  }

  // How sure we are about an order overall: the weakest source among its lines.
  function orderConfidence(lines) {
    const rank = { restaurant: 3, kids: 3, reports: 2, estimate: 1, none: 0 };
    let low = "restaurant";
    for (const l of lines) if (rank[l.servesEach.source] < rank[low]) low = l.servesEach.source;
    return low;
  }

  function budgetStatus(total, budget, stretch) {
    if (!budget || budget <= 0) return "fits";
    if (total <= budget + 1e-9) return "fits";
    if (total <= budget + (stretch == null ? 2 : stretch) + 1e-9) return "just-over";
    return "over";
  }

  /* ---------- Time and deals ---------- */

  // "15:30" -> 930 minutes after midnight.
  function toMinutes(hhmm) {
    const [h, m] = String(hhmm).split(":").map(Number);
    return h * 60 + (m || 0);
  }

  // Deals running at this restaurant, on this channel, at this day and time.
  // when: { day: 0-6 (Sunday = 0), minutes: minutes after midnight }
  function activeDeals(data, restaurantId, channelId, when) {
    if (!data.deals || !when) return [];
    return data.deals.filter((d) => {
      if (d.restaurantId !== restaurantId) return false;
      // A special a restaurant sent in (M6) counts only after Nick has verified it.
      if (d.submitted && !d.verified) return false;
      if (d.expires && when.date && when.date > d.expires) return false;
      if (d.channels && !d.channels.includes(channelId)) return false;
      if (d.days && !d.days.includes(when.day)) return false;
      const start = d.start ? toMinutes(d.start) : 0;
      const end = d.end ? toMinutes(d.end) : 24 * 60;
      return when.minutes >= start && when.minutes < end;
    });
  }

  function dealMatchesItem(deal, item) {
    const a = deal.appliesTo || {};
    if (a.itemIds) return a.itemIds.includes(item.id);
    if (a.dishTypes) return a.dishTypes.includes(item.dishType);
    return false;
  }

  function dealPrice(deal, price) {
    if (deal.type === "price") return Math.min(price, deal.value);
    if (deal.type === "percent") return price * (1 - deal.value);
    if (deal.type === "amountOff") return Math.max(0, price - deal.value);
    return price;
  }

  // Copies of the items with item deals applied to this channel's price.
  // Each discounted copy remembers which deal it used.
  function itemsWithDeals(items, deals, priceKey) {
    const bogos = deals.filter((d) => d.type === "bogo");
    const itemDeals = deals.filter((d) => d.type !== "kids-free" && d.type !== "bogo");
    const priced = itemDeals.length ? priceItemDeals(items, itemDeals, priceKey) : items;
    if (!bogos.length) return priced;
    // Buy one, get one: add a "2 for the price of 1" version of each matching item.
    const extra = [];
    for (const item of priced) {
      const base = item.prices && item.prices[priceKey];
      if (typeof base !== "number" || item.kidsOnly) continue;
      const d = bogos.find((b) => dealMatchesItem(b, item));
      if (!d) continue;
      extra.push(Object.assign({}, item, {
        id: item.id + "--bogo",
        baseItemId: item.id,
        name: item.name + ", buy one get one",
        servesMultiplier: 2,
        prices: Object.assign({}, item.prices, { [priceKey]: base }),
        deal: { id: d.id, title: d.title, was: cents(base * 2), type: "bogo" }
      }));
    }
    return priced.concat(extra);
  }

  function priceItemDeals(items, itemDeals, priceKey) {
    return items.map((item) => {
      const base = item.prices && item.prices[priceKey];
      if (typeof base !== "number") return item;
      let best = base;
      let used = null;
      for (const d of itemDeals) {
        if (!dealMatchesItem(d, item)) continue;
        const p = dealPrice(d, base);
        if (p < best - 1e-9) { best = p; used = d; }
      }
      if (!used) return item;
      return Object.assign({}, item, {
        prices: Object.assign({}, item.prices, { [priceKey]: cents(best) }),
        deal: { id: used.id, title: used.title, was: base, type: used.type }
      });
    });
  }

  /* ---------- Hours, app prices, kids' meals ---------- */

  // Open at this day and time? Restaurants without hours on file count as open.
  function isOpen(restaurant, when) {
    if (!when || !restaurant.hours) return true;
    const spans = restaurant.hours[when.day];
    if (!spans) return true;
    return spans.some(([s, e]) => when.minutes >= toMinutes(s) && when.minutes < toMinutes(e));
  }

  // For apps with no collected prices: estimate each item as restaurant price x (1 + markup).
  function itemsForChannel(items, channel, markupPct) {
    if (!channel.estimateFromDirect) return items;
    return items.map((item) => {
      const p = item.prices || {};
      if (typeof p[channel.priceKey] === "number" || typeof p.direct !== "number") return item;
      return Object.assign({}, item, {
        prices: Object.assign({}, p, { [channel.priceKey]: cents(p.direct * (1 + markupPct)) }),
        estimatedPrice: true
      });
    });
  }

  /*
   * Real app checkouts (F1). A restaurant's checkouts list what an app actually charged:
   * { app, date, source, items: [{ itemId, appPrice }], fees: { delivery, service, smallOrder, other } }
   * Checkouts up to 90 days old replace the default markup and typical fees for that restaurant and app:
   * markup = median of appPrice / restaurant price; service fee = median share of the app subtotal;
   * delivery, small-order and other fees = medians. Returns null when there's no recent checkout.
   */
  const CHECKOUT_MAX_DAYS = 90;
  function checkoutBasis(restaurant, appId, today) {
    const recent = (restaurant.checkouts || []).filter((c) => c.app === appId && c.date <= today && daysBetween(c.date, today) <= CHECKOUT_MAX_DAYS);
    if (!recent.length) return null;
    const mid = (xs) => (xs.length ? median(xs.slice().sort((a, b) => a - b)) : null);
    const byId = new Map(restaurant.items.map((i) => [i.id, i]));
    const ratios = [];
    const servicePcts = [];
    for (const c of recent) {
      let appSubtotal = 0;
      for (const line of c.items || []) {
        // shortcut: compares with today's restaurant price, not the price on the checkout date; fine while checkouts are under 90 days old.
        const direct = (byId.get(line.itemId) || {}).prices?.direct;
        if (typeof direct === "number" && direct > 0) ratios.push(line.appPrice / direct);
        appSubtotal += line.appPrice * (line.qty || 1);
      }
      if (appSubtotal > 0 && c.fees && typeof c.fees.service === "number") servicePcts.push(c.fees.service / appSubtotal);
    }
    const feeMedian = (k) => mid(recent.map((c) => (c.fees || {})[k]).filter((v) => typeof v === "number"));
    const fees = {};
    const delivery = feeMedian("delivery");
    if (delivery !== null) fees.deliveryFee = cents(delivery);
    if (servicePcts.length) { fees.serviceFeePct = Math.round(mid(servicePcts) * 1000) / 1000; fees.serviceFeeMin = 0; }
    const small = mid(recent.map((c) => (c.fees || {}).smallOrder).filter((v) => v > 0));
    if (small !== null) fees.smallOrderFee = cents(small);
    const other = feeMedian("other");
    if (other) fees.otherFee = cents(other);
    const latest = recent.map((c) => c.date).sort().pop();
    return {
      count: recent.length,
      latest,
      markupPct: ratios.length ? Math.round((mid(ratios) - 1) * 1000) / 1000 : null,
      fees
    };
  }

  // A way to order at this restaurant with its prices settled: real checkouts (F1) override the
  // app's typical fees and the default markup. null when the restaurant doesn't offer it.
  function pricedChannel(restaurant, base, today, defaultMarkup) {
    let ch = channelFor(restaurant, base);
    if (!ch) return null;
    const basis = ch.estimateFromDirect ? checkoutBasis(restaurant, ch.id, today) : null;
    if (basis) ch = Object.assign({}, ch, basis.fees);
    return { ch, basis, markup: basis && basis.markupPct !== null ? basis.markupPct : defaultMarkup };
  }

  // The restaurant's own charges for this way to order: its card surcharge and per-item to-go fee.
  function restaurantExtras(restaurant, ch, itemCount) {
    return {
      surchargePct: ch.priceKey === "direct" ? restaurant.cardSurchargePct || 0 : 0,
      toGoFee: ch.kind === "pickup" || ch.id === "direct" ? restaurant.toGoItemFee || 0 : 0,
      itemCount
    };
  }

  /*
   * Group order split (F6). people: [{ name, lines: [{ itemId, qty }] }] at one restaurant, one way to order.
   * Tax and tip are split by each person's share of the food. Delivery, service, small-order, other app
   * fees and the restaurant's own charges are split evenly (feeMode "even", the default) or by share of food
   * ("food"). Everything is counted in whole cents; pennies left over from rounding go to the person who
   * ordered (index `orderer`), so the shares always add up to the all-in total exactly.
   * Deals aren't applied. Returns null if the restaurant doesn't offer that way to order.
   */
  function splitBill(data, restaurant, channelId, people, opts) {
    const o = opts || {};
    const base = data.channels.find((c) => c.id === channelId);
    const pc = base && pricedChannel(restaurant, base, o.today || localDate(new Date()),
      typeof data.defaultMarkupPct === "number" ? data.defaultMarkupPct : 0.2);
    if (!pc) return null;
    const ch = pc.ch;
    const items = new Map(itemsForChannel(restaurant.items, ch, pc.markup).map((i) => [i.id, i]));
    const toCents = (n) => Math.round(n * 100);
    const foodCents = people.map((p) => (p.lines || []).reduce((sum, l) => {
      const item = items.get(l.itemId);
      const price = item ? itemPrice(item, ch) : null;
      return price === null ? sum : sum + toCents(price) * Math.max(0, Math.floor(l.qty || 0));
    }, 0));
    const itemCount = people.reduce((n, p) => n + (p.lines || []).reduce((m, l) => m + Math.max(0, Math.floor(l.qty || 0)), 0), 0);
    const subtotalCents = foodCents.reduce((a, b) => a + b, 0);
    const tip = ch.kind === "pickup" ? 0 : o.tipPct || 0;
    const price = allInPrice(subtotalCents / 100, ch, data.taxRate, tip, restaurantExtras(restaurant, ch, itemCount));
    const orderer = Math.min(Math.max(0, o.orderer || 0), Math.max(0, people.length - 1));
    const even = people.map(() => 1);
    const byFood = subtotalCents > 0 ? foodCents : even;
    // Whole cents for each person, by weight, rounded down; what's left goes to the orderer.
    const share = (amount, weights) => {
      const total = toCents(amount);
      const sum = weights.reduce((a, b) => a + b, 0);
      const out = weights.map((w) => (sum ? Math.floor((total * w) / sum) : 0));
      const left = total - out.reduce((a, b) => a + b, 0);
      if (people.length) out[orderer] += left;
      return { out, left };
    };
    const feeWeights = o.feeMode === "food" ? byFood : even;
    const fees = share(price.fees, feeWeights);
    const tax = share(price.tax, byFood);
    const tipS = share(price.tip, byFood);
    const pennies = fees.left + tax.left + tipS.left;
    return {
      channelLabel: ch.label,
      estimated: !!ch.estimateFromDirect,
      price,
      orderer,
      pennies,
      people: people.map((p, i) => {
        const c = foodCents[i] + fees.out[i] + tax.out[i] + tipS.out[i];
        return { name: p.name, food: foodCents[i] / 100, fees: fees.out[i] / 100, tax: tax.out[i] / 100, tip: tipS.out[i] / 100, total: c / 100 };
      })
    };
  }

  /*
   * My usual orders (F7). saved: { restaurantId, channelId, savedOn, lines: [{ itemId, qty, unitPrice }] }, where
   * unitPrice is what the item cost that way when it was saved. Returns today's all-in total (before tip, no deals),
   * the change since it was saved (same items, same way, so like for like), items no longer sold, and any deal
   * running at `when` that covers an item in it. null if the restaurant or that way to order is gone.
   */
  function usualOrder(data, saved, when, today) {
    const r = data.restaurants.find((x) => x.id === saved.restaurantId);
    const base = r && data.channels.find((c) => c.id === saved.channelId);
    const pc = base && pricedChannel(r, base, today || localDate(new Date()),
      typeof data.defaultMarkupPct === "number" ? data.defaultMarkupPct : 0.2);
    if (!pc) return null;
    const ch = pc.ch;
    const priced = new Map(itemsForChannel(r.items, ch, pc.markup).map((i) => [i.id, i]));
    let now = 0, then = 0, count = 0, gone = 0;
    const items = [];
    for (const l of saved.lines || []) {
      const item = priced.get(l.itemId);
      const p = item ? itemPrice(item, ch) : null;
      if (p === null) { gone += 1; continue; }
      now += Math.round(p * 100) * l.qty;
      then += Math.round((typeof l.unitPrice === "number" ? l.unitPrice : p) * 100) * l.qty;
      count += l.qty;
      items.push({ item, qty: l.qty, estimated: !!item.estimatedPrice });
    }
    const extras = restaurantExtras(r, ch, count);
    const priceNow = allInPrice(now / 100, ch, data.taxRate, 0, extras);
    const priceThen = allInPrice(then / 100, ch, data.taxRate, 0, extras);
    const deals = activeDeals(data, r.id, ch.id, when)
      .filter((d) => d.type !== "kids-free" && items.some((x) => dealMatchesItem(d, x.item)))
      .map((d) => ({ id: d.id, title: d.title }));
    return {
      restaurantName: r.name,
      channelLabel: ch.label,
      lines: items.map((x) => ({ name: x.item.name, qty: x.qty })),
      total: priceNow.total,
      change: cents(priceNow.total - priceThen.total),
      savedOn: saved.savedOn,
      gone,
      deals,
      estimated: items.some((x) => x.estimated)
    };
  }

  // The menu on one way to order, priced (app prices estimated), for the split's item picker.
  function menuOn(data, restaurant, channelId, today) {
    const base = data.channels.find((c) => c.id === channelId);
    const pc = base && pricedChannel(restaurant, base, today || localDate(new Date()),
      typeof data.defaultMarkupPct === "number" ? data.defaultMarkupPct : 0.2);
    if (!pc) return [];
    return itemsForChannel(restaurant.items, pc.ch, pc.markup)
      .filter((i) => itemPrice(i, pc.ch) !== null && !i.catering)
      .map((i) => ({ id: i.id, name: i.name, price: itemPrice(i, pc.ch), estimated: !!i.estimatedPrice }));
  }

  /*
   * Is a delivery membership (DashPass, Uber One) worth its monthly price?
   * Counts only the delivery fee it removes: the apps don't publish how much they cut the service fee.
   * food: a typical order at the restaurant's own prices. Also says what each order still costs over pickup
   * with the membership (app markup + service fee), so "worth it" is never confused with "cheapest".
   */
  function membershipValue({ monthly, orders, food, channel, markupPct, taxRate }) {
    const perOrder = channel.deliveryFee || 0;
    if (!(monthly >= 0) || !(orders >= 0) || !(food > 0) || !(perOrder > 0)) return null;
    const app = allInPrice(food * (1 + markupPct), channel, taxRate, 0);
    const pickup = cents(food + cents(food * (taxRate || 0)));
    const saved = cents(perOrder * orders);
    return {
      perOrder,
      saved,
      net: cents(saved - monthly),
      breakEven: Math.max(1, Math.ceil(monthly / perOrder - 1e-9)),
      overPickup: cents(app.total - perOrder - pickup)
    };
  }

  /*
   * Cheapest way to feed the group, trying two plans and keeping the cheaper:
   * A) everyone eats from the regular menu; B) each kid gets the cheapest kids' meal
   * and the adults eat from the regular menu. Kids-only items never feed adults.
   */
  // drinksWanted: everyone gets a soft drink too, so a kids' meal that includes one is worth that much more.
  function bestOrder(restaurant, items, channel, adults, kids, appetite, dishTypes, drinksWanted) {
    const adultItems = items.filter((i) => !i.kidsOnly);
    const kidItems = items.filter((i) => i.kidsOnly && itemPrice(i, channel) !== null);
    const forAdults = Object.assign({}, restaurant, { items: adultItems });
    const total = partyPortions(adults, kids, appetite);
    const a = total > 0 ? cheapestOrder(forAdults, channel, total, dishTypes) : null;
    let b = null;
    if (kids > 0 && kidItems.length) {
      const k = kidItems.slice().sort((x, y) => itemPrice(x, channel) - itemPrice(y, channel))[0];
      const adultPart = adults > 0
        ? cheapestOrder(forAdults, channel, adults * appetite.adult, dishTypes)
        : { lines: [], subtotal: 0, portions: 0 };
      if (adultPart) {
        const kp = itemPrice(k, channel);
        const line = {
          itemId: k.id, name: k.name, qty: kids, unitPrice: kp, lineTotal: cents(kp * kids),
          servesEach: { serves: appetite.kid, source: "kids", label: "Kids' meal, one per kid" },
          deal: k.deal || null, estimated: !!k.estimatedPrice
        };
        b = {
          lines: adultPart.lines.concat([line]),
          subtotal: cents(adultPart.subtotal + kp * kids),
          portions: Math.round((adultPart.portions + kids * appetite.kid) * 100) / 100
        };
      }
    }
    const drinkPrices = drinksWanted ? items.filter((i) => i.dishType === "drink").map((i) => itemPrice(i, channel)).filter((p) => p !== null) : [];
    const drink = drinkPrices.length ? Math.min(...drinkPrices) : 0;
    const cost = (o) => o.subtotal + o.lines.reduce((n, l) => n +
      l.qty * ((channel.perItemCost || 0) - ((items.find((i) => i.id === l.itemId) || {}).includesDrink ? drink : 0)), 0);
    if (a && b) return cost(b) < cost(a) - 1e-9 ? b : a;
    return a || b;
  }

  // Extras on top of a meal: the cheapest soft drink for each person, and one cheapest side (queso, fries,
  // rolls) to share. Kids' meals that come with a drink don't get another. extras: { drinks: <people>, side }.
  // Returns the order with those lines added, plus what the menu on file doesn't have.
  function withExtras(order, items, channel, extras, dishTypes) {
    const x = extras || {};
    const missing = [];
    const added = [];
    const cheapest = (test) => items.filter((i) => !i.kidsOnly && itemPrice(i, channel) !== null && test(i))
      .sort((a, b) => itemPrice(a, channel) - itemPrice(b, channel))[0];
    const line = (item, qty, label) => ({
      itemId: item.id, name: item.name, qty, unitPrice: itemPrice(item, channel), lineTotal: cents(itemPrice(item, channel) * qty),
      servesEach: { serves: 0, source: "none", label }, deal: item.deal || null, estimated: !!item.estimatedPrice,
      dishType: item.dishType, baseItemId: item.baseItemId || item.id
    });
    if (x.side) {
      const side = cheapest((i) => i.dishType !== "drink" && !servesFor(i, dishTypes).serves);
      if (side) added.push(line(side, 1, "A side to share (not counted as a meal)"));
      else missing.push("side");
    }
    if (x.drinks > 0) {
      const included = order.lines.reduce((n, l) => n + ((items.find((i) => i.id === l.itemId) || {}).includesDrink ? l.qty : 0), 0);
      const need = x.drinks - included;
      const drink = cheapest((i) => i.dishType === "drink");
      if (need > 0 && drink) added.push(line(drink, need, "One drink each" + (included ? "; the kids' meals include theirs" : "")));
      else if (need > 0) missing.push("drink");
    }
    if (!added.length) return Object.assign({}, order, { missing });
    return Object.assign({}, order, {
      lines: order.lines.concat(added),
      subtotal: cents(order.subtotal + added.reduce((n, l) => n + l.lineTotal, 0)),
      missing
    });
  }

  /*
   * Catering for 10 or more: the cheapest way to feed the group from a restaurant's catering packs alone, picked up.
   * Kept apart from the main search because packs need ordering ahead. null for smaller groups, searches without
   * pickup, and restaurants with no catering prices on file that fit the diet and meal.
   */
  const CATERING_FROM = 10; // people
  function cateringOption(data, restaurant, query) {
    const adults = query.adults || 0, kids = query.kids || 0;
    if (adults + kids < CATERING_FROM || !modeAllows(query.mode, "pickup")) return null;
    const pickup = data.channels.find((c) => c.kind === "pickup");
    const ch = pickup && channelFor(restaurant, pickup);
    if (!ch) return null;
    const packs = mealItems(restaurant, dietItems(restaurant.items.filter((i) => i.catering), query.diet), mealFor(query), query.when);
    const meal = cheapestOrder(Object.assign({}, restaurant, { items: packs }), ch, partyPortions(adults, kids, data.appetite), data.dishTypes);
    if (!meal) return null;
    // Same drinks as the main order, so the two totals compare fairly. No extra side: packs come with chips.
    const order = withExtras(meal, restaurant.items, ch, { drinks: query.drinks ? adults + kids : 0 }, data.dishTypes);
    const price = allInPrice(order.subtotal, ch, data.taxRate, 0, restaurantExtras(restaurant, ch, meal.lines.reduce((n, l) => n + l.qty, 0)));
    return { lines: order.lines, portions: order.portions, total: price.total, catering: packs.find((i) => i.id === order.lines[0].itemId).catering };
  }

  /* ---------- Filters ---------- */

  // Items allowed by the diet filter: an item must carry every tag asked for.
  function dietItems(items, diet) {
    if (!diet || !diet.length) return items;
    return items.filter((i) => diet.every((t) => (i.tags || []).includes(t)));
  }

  // Which meal a search is for. "auto" follows the time: before 11 am anything goes (breakfast or not),
  // from 11 am on breakfast dishes are left out. No time set means anything.
  const BREAKFAST_ENDS = 11 * 60;
  function mealFor(query) {
    const meal = query.meal || "any";
    if (meal !== "auto") return meal;
    if (!query.when) return "any";
    return query.when.minutes < BREAKFAST_ENDS ? "any" : "lunch-dinner";
  }

  // Items allowed for the meal. Breakfast items carry meal: "breakfast"; a restaurant's
  // breakfastUntil ("10:30"), when its menu states one, stops them after that time.
  function mealItems(restaurant, items, meal, when) {
    const servedNow = !restaurant.breakfastUntil || !when || when.minutes < toMinutes(restaurant.breakfastUntil);
    const isBreakfast = (i) => i.meal === "breakfast";
    if (meal === "breakfast") return items.filter((i) => isBreakfast(i) && servedNow);
    if (meal === "lunch-dinner") return items.filter((i) => !isBreakfast(i));
    return items.filter((i) => !isBreakfast(i) || servedNow);
  }

  /*
   * Savings (F3): what ordering this way saves compared with the cheapest delivery app the restaurant is on,
   * for the same group. null when it isn't on an app, or this way is the app itself.
   */
  function savingVsApp(result) {
    const alt = result.appAlt;
    if (!alt || alt.channelId === result.best.channelId) return null;
    return { app: alt.channelLabel, saving: cents(Math.max(0, alt.total - result.best.price.total)) };
  }

  // Savings logged on the visitor's device: this month's entries (month = "YYYY-MM"), their total, newest first.
  function savingsSummary(entries, month) {
    const list = (entries || []).filter((e) => typeof e.date === "string" && e.date.startsWith(month))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return { entries: list, count: list.length, total: cents(list.reduce((n, e) => n + (e.saving || 0), 0)) };
  }

  /*
   * Share card text (F5): everything a shared image says about one result, as plain strings, so the
   * numbers always match the card. Every money amount is marked as an estimate.
   * group: { adults, kids }; date: "YYYY-MM-DD" (the day it was made).
   */
  const SHARE_LINES = 4;
  function shareText(result, group, date) {
    const b = result.best;
    const usd = (n) => "$" + n.toFixed(2);
    const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    const who = [group.adults ? plural(group.adults, "adult") : null, group.kids ? plural(group.kids, "kid") : null].filter(Boolean).join(" and ");
    const people = (group.adults || 0) + (group.kids || 0);
    const verdicts = { real: "Real deal", small: "Small saving", "not-worth-it": "Not worth it" };
    const lines = b.order.lines.map((l) => `${l.qty} × ${l.name}   ${l.estimated ? "est. " : ""}${usd(l.lineTotal)}`);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${months[m - 1]} ${d}, ${y}`; };
    const checked = result.restaurant.lastChecked;
    return {
      restaurant: result.restaurant.name,
      who: `Feeding ${who}`,
      totalLabel: "Estimated total",
      total: usd(b.price.total),
      perPerson: people > 1 ? `est. ${usd(b.perPerson)} per person` : null,
      via: `Cheapest way: ${b.channelLabel}` + (b.estimated ? " (app prices estimated)" : "") + (b.price.tip ? ", tip included" : ", before tip"),
      deal: b.check ? `Deal check: ${verdicts[b.check.verdict]}` + (b.deals.length ? ` (${b.deals.map((x) => x.title).join("; ")})` : "") : null,
      lines: lines.slice(0, SHARE_LINES),
      more: Math.max(0, lines.length - SHARE_LINES),
      date: `Made ${day(date)}` + (checked ? `, menu checked ${day(checked)}` : "") + ". Prices change; every total is an estimate.",
      site: "scenebiscuit.com/truetab"
    };
  }

  /* ---------- Map and "worth the drive?" (F8) ---------- */

  // Straight-line distance in miles between two { lat, lng } points.
  function distanceMiles(a, b) {
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  }

  // Roads run about 1.3x the straight line. Used for drive times and gas, both always labeled rough.
  const ROAD_FACTOR = 1.3;
  // A rough drive time at about 25 mph in town.
  function roughDriveMinutes(miles) {
    return Math.max(1, Math.round(((miles * ROAD_FACTOR) / 25) * 60));
  }

  // The state a ZIP code is in, for gas prices. Texas only for now: 75000-79999 and El Paso's 885xx.
  function stateForZip(zip) {
    const z = String(zip || "").trim();
    if (!/^\d{5}$/.test(z)) return null;
    const n = Number(z);
    return (n >= 75000 && n <= 79999) || (n >= 88500 && n <= 88599) ? "TX" : null;
  }

  /*
   * Gas for a round trip to a restaurant (F8): straight-line miles each way x 2 x 1.3, rounded to a tenth,
   * at the car's miles per gallon and the stored weekly state average. gas: data/gas.js. Never added to totals.
   * status: "ok" (with cost), "outside" (ZIP not in a state with prices), or "unavailable" (no price, or
   * the price is more than 3 weeks old, or the MPG makes no sense).
   */
  const GAS_MAX_AGE_DAYS = 21;
  function gasCost(oneWayMiles, mpg, gas, state, today) {
    const roundTrip = Math.round(oneWayMiles * 2 * ROAD_FACTOR * 10) / 10;
    if (!state) return { roundTrip, status: "outside" };
    const fresh = gas && gas.state === state && gas.price > 0 && /^\d{4}-\d{2}-\d{2}$/.test(gas.week || "") &&
      (!today || daysBetween(gas.week, today) <= GAS_MAX_AGE_DAYS);
    if (!fresh || !(mpg > 0) || !(mpg < 200)) return { roundTrip, status: "unavailable" };
    return { roundTrip, status: "ok", cost: cents((roundTrip / mpg) * gas.price), price: gas.price, week: gas.week };
  }

  // For a pickup result: what pickup saves against the cheapest delivery, how far it is (when known), and
  // that saving after gas (when the gas cost is known). null unless the result is pickup, there's a delivery
  // to compare, and the saving (after gas, when known) reaches minSaving. car: { mpg, state, gas, today }.
  function pickupCallout(result, minSaving, from, car) {
    const alt = result.deliveryAlt;
    if (result.best.kind !== "pickup" || !alt) return null;
    const saving = cents(alt.total - result.best.price.total);
    const loc = result.restaurant.location;
    const miles = from && loc ? Math.round(distanceMiles(from, loc) * 10) / 10 : null;
    const gas = miles !== null && car ? gasCost(miles, car.mpg, car.gas, car.state, car.today) : null;
    const afterGas = gas && gas.status === "ok" ? cents(saving - gas.cost) : null;
    const counted = afterGas === null ? saving : afterGas;
    if (counted <= 0 || counted < (minSaving || 0)) return null;
    return { saving, afterGas, gas, vs: alt.channelLabel, miles, minutes: miles === null ? null : roughDriveMinutes(miles) };
  }

  // Web map math: a place's pixel on the whole-world map at a zoom level, and back again.
  function toWorld(p, z) {
    const s = 256 * 2 ** z;
    const sin = Math.sin((p.lat * Math.PI) / 180);
    return { x: ((p.lng + 180) / 360) * s, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s };
  }
  function fromWorld(q, z) {
    const s = 256 * 2 ** z;
    return { lng: (q.x / s) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * q.y) / s))) * 180) / Math.PI };
  }

  /*
   * A map from OpenStreetMap tiles (no map library). Without `at`: the largest zoom (up to 16) that fits every
   * point in a width x height box with `pad` pixels to spare. With `at` ({ zoom, center }): that exact view.
   * Returns the 256px tiles to draw, each point's pixel position, and the view's zoom and center.
   */
  function mapView(points, width, height, pad, at) {
    const span = (xy, k) => Math.max(...xy.map((q) => q[k])) - Math.min(...xy.map((q) => q[k]));
    const mid = (xy, k) => (Math.max(...xy.map((q) => q[k])) + Math.min(...xy.map((q) => q[k]))) / 2;
    const room = { w: Math.max(1, width - 2 * (pad || 0)), h: Math.max(1, height - 2 * (pad || 0)) };
    let zoom = at ? at.zoom : 16;
    for (; !at && zoom > 1; zoom--) {
      const xy = points.map((p) => toWorld(p, zoom));
      if (span(xy, "x") <= room.w && span(xy, "y") <= room.h) break;
    }
    const xy = points.map((p) => toWorld(p, zoom));
    const c = at ? toWorld(at.center, zoom) : { x: mid(xy, "x"), y: mid(xy, "y") };
    const left = c.x - width / 2, top = c.y - height / 2;
    const tiles = [];
    for (let tx = Math.floor(left / 256); tx * 256 < left + width; tx++) {
      for (let ty = Math.floor(top / 256); ty * 256 < top + height; ty++) {
        tiles.push({ z: zoom, x: tx, y: ty, left: Math.round(tx * 256 - left), top: Math.round(ty * 256 - top) });
      }
    }
    return { zoom, center: fromWorld(c, zoom), tiles, points: xy.map((q) => ({ left: Math.round(q.x - left), top: Math.round(q.y - top) })) };
  }

  // The view after dragging the map by dx, dy pixels.
  function mapMoved(view, dx, dy) {
    const c = toWorld(view.center, view.zoom);
    return { zoom: view.zoom, center: fromWorld({ x: c.x - dx, y: c.y - dy }, view.zoom) };
  }

  // Pins closer together than `size` pixels become one group, so none hide under another. Returns lists of indexes.
  function groupPins(points, size) {
    const groups = [];
    points.forEach((p, i) => {
      const near = groups.find((g) => Math.hypot(points[g[0]].left - p.left, points[g[0]].top - p.top) < size);
      if (near) near.push(i); else groups.push([i]);
    });
    return groups;
  }

  // Google Maps directions to a restaurant (a plain link: no key, no script). Opens the Google Maps app on phones.
  function directionsUrl(restaurant) {
    if (!restaurant.address) return null;
    const name = restaurant.name.replace(/\s*\(.*?\)\s*/g, " ").trim();
    return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(`${name}, ${restaurant.address}`);
  }

  // Tonight (F2): spots with a deal or BOGO running first, otherwise in their usual order; top n.
  function tonightOrder(results, n) {
    const hasDeal = (r) => r.best.deals.length > 0 || r.best.bogo;
    return results.filter(hasDeal).concat(results.filter((r) => !hasDeal(r))).slice(0, n);
  }

  function cuisineAllowed(restaurant, cuisines) {
    if (!cuisines) return true; // no filter set: show everything
    return (restaurant.cuisines || []).some((c) => cuisines.includes(c));
  }

  // "Jalapeño" and "jalapeno" are the same search; punctuation and capitals don't matter.
  function plainWords(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  }

  /**
   * Narrow search results by what someone types: a spot's name, cuisine or area, or a dish on its menu.
   * Every typed word has to start a word there ("chick taco" finds "Chicken tacos").
   * Returns [{ result, dish }]; dish is the cheapest matching menu item, or null when the spot itself matched.
   */
  function findSpots(results, text, dishTypes) {
    const typed = plainWords(text);
    if (!typed.length) return results.map((result) => ({ result, dish: null }));
    const matches = (str) => {
      const words = plainWords(str);
      return typed.every((t) => words.some((w) => w.startsWith(t)));
    };
    const out = [];
    for (const result of results) {
      const r = result.restaurant;
      if (matches([r.name, r.neighborhood, ...(r.cuisines || [])].join(" "))) { out.push({ result, dish: null }); continue; }
      const dishes = r.items
        .filter((i) => matches(`${i.name} ${((dishTypes || {})[i.dishType] || {}).label || ""}`))
        .map((i) => ({ name: i.name, price: (i.prices || {}).direct }))
        .filter((d) => typeof d.price === "number")
        .sort((a, b) => a.price - b.price);
      if (dishes.length) out.push({ result, dish: dishes[0] });
    }
    return out;
  }

  /** Closest first; spots without a location go last, in the order they were. */
  function nearestFirst(results, from) {
    const far = (r) => (r.restaurant.location ? distanceMiles(from, r.restaurant.location) : Infinity);
    return results.map((r, i) => ({ r, i, d: far(r) })).sort((a, b) => (a.d === b.d ? a.i - b.i : a.d - b.d)).map((x) => x.r);
  }

  /*
   * The main search. For each restaurant, find the cheapest order that feeds the group
   * on every allowed channel, apply any deal running at that time, price it all-in, and rank.
   * query: { adults, kids, budget, budgetMin, stretch, mode, cuisines, diet, meal, sort, tipPct, when, drinks, side }
   * drinks: add a soft drink per person; side: add one side to share (both off by default, see withExtras)
   * meal: "any" (default) | "auto" (follows the time) | "breakfast" | "lunch-dinner"
   * mode: "any" | "takeout" (pickup or delivery) | "pickup" | "delivery" | "dine-in"
   */
  function search(data, query) {
    const adults = query.adults || 0;
    const kids = query.kids || 0;
    const appetite = data.appetite || { adult: 1, kid: 0.6 };
    const portions = partyPortions(adults, kids, appetite);
    const people = adults + kids;
    const results = [];
    let hiddenBelow = 0;
    const markupPct = typeof query.markupPct === "number" ? query.markupPct
      : typeof data.defaultMarkupPct === "number" ? data.defaultMarkupPct : 0.2;
    let closedNow = 0;
    // query.medians: typical prices from the full data, so a trimmed copy (one deal's items) is still compared with the whole area.
    const medians = query.medians || perPortionMedians(data);
    const meal = mealFor(query);
    const today = query.today || localDate(new Date());
    const extras = { drinks: query.drinks ? (typeof query.drinkers === "number" ? query.drinkers : people) : 0, side: !!query.side };
    for (const r of data.restaurants) {
      if (!cuisineAllowed(r, query.cuisines)) continue;
      if (!isOpen(r, query.when)) { closedNow++; continue; }
      // Menus don't put diet tags on soft drinks, so the diet filter skips them.
      const allowedItems = mealItems(r, r.items.filter((i) => !i.catering && (i.dishType === "drink" || dietItems([i], query.diet).length)), meal, query.when);
      const options = [];
      for (const base of data.channels) {
        const inMode = modeAllows(query.mode, base.kind);
        const pc = pricedChannel(r, base, today, markupPct);
        if (!pc) continue;
        const { basis, markup: chMarkup } = pc;
        // The to-go fee isn't taxed here, so in menu-price terms it weighs a little less than its face value.
        const ch = Object.assign({}, pc.ch, { perItemCost: restaurantExtras(r, pc.ch, 1).toGoFee / (1 + (data.taxRate || 0)) });
        const chItems = itemsForChannel(allowedItems, ch, chMarkup);
        const baseMeal = bestOrder(r, chItems, ch, adults, kids, appetite, data.dishTypes, extras.drinks > 0);
        if (!baseMeal) continue;
        const baseOrder = withExtras(baseMeal, chItems, ch, extras, data.dishTypes);
        const tip = ch.kind === "pickup" ? 0 : query.tipPct;
        const extrasFor = (order) => restaurantExtras(r, ch, order.lines.reduce((n, l) => n + (l.dishType === "drink" ? 0 : l.qty), 0));
        const basePrice = allInPrice(baseOrder.subtotal, ch, data.taxRate, tip, extrasFor(baseOrder));

        // Try again with any deals running right now.
        let order = baseOrder;
        let price = basePrice;
        let usedDeals = [];
        let freeKids = 0;
        const deals = activeDeals(data, r.id, ch.id, query.when);
        if (deals.length) {
          const kidsDeal = deals.find((d) => d.type === "kids-free");
          freeKids = kidsDeal && adults > 0 ? Math.min(kids, adults * (kidsDeal.perAdult || 1)) : 0;
          const dealItems = itemsWithDeals(chItems, deals, ch.priceKey);
          const dealMeal = bestOrder(r, dealItems, ch, adults, kids - freeKids, appetite, data.dishTypes, extras.drinks > 0);
          if (dealMeal) {
            const dealOrder = withExtras(dealMeal, dealItems, ch, extras, data.dishTypes);
            const dealPrice = allInPrice(dealOrder.subtotal, ch, data.taxRate, tip, extrasFor(dealOrder));
            if (dealPrice.total < basePrice.total - 0.005) {
              order = dealOrder;
              price = dealPrice;
              const lineDeals = dealOrder.lines.filter((l) => l.deal).map((l) => l.deal.id);
              usedDeals = deals.filter((d) => lineDeals.includes(d.id) || (d === kidsDeal && freeKids > 0));
            } else {
              freeKids = 0;
            }
          } else {
            freeKids = 0;
          }
        }
        options.push({
          inMode,
          normalTotal: basePrice.total,
          channelId: ch.id,
          channelLabel: ch.label,
          kind: ch.kind,
          order,
          price,
          perPerson: people ? cents(price.total / people) : price.total,
          confidence: orderConfidence(order.lines.filter((l) => l.servesEach.source !== "none")), // add-ons don't feed anyone
          deals: usedDeals.map((d) => ({ id: d.id, title: d.title, note: d.note || null, type: d.type, channels: d.channels || null, submitted: d.submitted || null, verified: d.verified || null })),
          bogo: order.lines.some((l) => l.promo === "bogo"),
          freeKids,
          savings: cents(basePrice.total - price.total),
          estimated: order.lines.some((l) => l.estimated),
          markupPct: ch.estimateFromDirect ? chMarkup : null,
          basis: basis ? { count: basis.count, latest: basis.latest } : null
        });
      }
      const allOptions = options.slice();
      const shown = options.filter((o) => o.inMode).sort((a, b) => a.price.total - b.price.total);
      if (!shown.length) continue;
      for (const o of allOptions) o.check = dealCheck(o, allOptions, r, medians, data);
      const best = shown[0];
      if (query.dealsOnly && !best.deals.length && !best.bogo) continue;
      if (query.budgetMin && best.price.total < query.budgetMin - 1e-9) {
        hiddenBelow++;
        continue;
      }
      // The cheapest delivery-app way to get this group fed, even when the search hides apps (F3 savings).
      const delOpts = allOptions.filter((o) => o.kind === "delivery").sort((a, b) => a.price.total - b.price.total);
      const appOpts = allOptions.filter((o) => (data.channels.find((c) => c.id === o.channelId) || {}).requiresApp)
        .sort((a, b) => a.price.total - b.price.total);
      results.push({
        restaurant: r,
        best,
        options: shown,
        deliveryAlt: delOpts.length ? { channelId: delOpts[0].channelId, channelLabel: delOpts[0].channelLabel, total: delOpts[0].price.total } : null,
        appAlt: appOpts.length ? { channelId: appOpts[0].channelId, channelLabel: appOpts[0].channelLabel, total: appOpts[0].price.total } : null,
        status: budgetStatus(best.price.total, query.budget, query.stretch),
        value: valueScore(r.rating, best.perPerson)
      });
    }
    const order = { fits: 0, "just-over": 1, over: 2 };
    results.sort((a, b) => {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      if (query.sort === "cheapest" || a.value == null || b.value == null) return a.best.price.total - b.best.price.total;
      return b.value - a.value;
    });
    return { portions, people, results, hiddenBelow, closedNow };
  }

  /* ---------- Is the deal actually a value? ---------- */

  // Typical restaurant price per adult portion for each dish type (median across the data).
  function perPortionMedians(data) {
    const byType = {};
    for (const r of data.restaurants) {
      for (const item of r.items) {
        if (item.kidsOnly || typeof (item.prices || {}).direct !== "number") continue;
        const s = servesFor(item, data.dishTypes);
        if (!s.serves) continue;
        (byType[item.dishType] = byType[item.dishType] || []).push(item.prices.direct / s.serves);
      }
    }
    const out = {};
    for (const [t, list] of Object.entries(byType)) {
      if (list.length < 2) continue; // need at least two to call anything "typical"
      list.sort((a, b) => a - b);
      out[t] = { median: cents(median(list)), count: list.length };
    }
    return out;
  }

  // "YYYY-MM-DD" for a Date, in local time.
  function localDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function daysBetween(a, b) {
    return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
  }

  /*
   * For an option that uses a deal (or a restaurant's own two-for-one item), answer:
   * 1) How much does it save versus the same order without the deal?
   * 2) Is any way of ordering WITHOUT a deal cheaper (e.g. plain pickup beats an app BOGO)?
   * 3) Even at the deal price, is the dish cheaper or pricier than similar dishes nearby?
   * 4) Did the regular price go up in the 60 days before the deal started?
   * Verdict: "real" (saves 10%+ with no warning signs), "small", or "not-worth-it".
   */
  function dealCheck(opt, allOptions, restaurant, medians, data) {
    const promoSaving = opt.order.lines.reduce(
      (n, l) => n + (l.promoWas ? Math.max(0, l.promoWas * l.qty - l.lineTotal) : 0), 0);
    if (!opt.deals.length && promoSaving <= 0.005) return null;
    const saving = cents(opt.savings + promoSaving);
    const before = opt.price.total + saving;
    const pct = before > 0 ? saving / before : 0;

    const noDeal = allOptions.slice().sort((a, b) => a.normalTotal - b.normalTotal)[0];
    const vsNoDeal = cents(noDeal.normalTotal - opt.price.total); // negative: plain ordering is cheaper

    const nearby = [];
    for (const l of opt.order.lines) {
      if (!l.deal && !l.promoWas) continue;
      const m = medians[l.dishType];
      if (!m || !l.servesEach.serves) continue;
      const per = cents(l.unitPrice / l.servesEach.serves);
      const status = per < m.median * 0.95 ? "cheaper" : per > m.median * 1.05 ? "pricier" : "same";
      nearby.push({ name: l.name, perPortion: per, median: m.median, count: m.count, status });
    }

    const raised = [];
    for (const l of opt.order.lines) {
      if (!l.deal) continue;
      const deal = (data.deals || []).find((d) => d.id === l.deal.id);
      const start = deal && (deal.starts || deal.verified);
      const item = restaurant.items.find((i) => i.id === l.baseItemId);
      if (!start || !item || !item.history || typeof (item.prices || {}).direct !== "number") continue;
      const now = item.prices.direct;
      const earlier = item.history
        .filter((h) => typeof h.direct === "number" && h.direct < now - 0.005)
        .filter((h) => { const d = daysBetween(h.date, start); return d >= 0 && d <= 60; })
        .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
      if (earlier) raised.push({ name: item.name, from: earlier.direct, to: now, date: earlier.date });
    }

    let verdict;
    if (vsNoDeal < -0.005 || saving <= 0.005) verdict = "not-worth-it";
    else {
      verdict = pct >= 0.1 ? "real" : "small";
      if (verdict === "real" && (nearby.some((n) => n.status === "pricier") || raised.length)) verdict = "small";
    }
    return {
      verdict,
      saving,
      pct: Math.round(pct * 1000) / 10,
      vsNoDeal,
      noDealLabel: noDeal.channelLabel,
      noDealSameChannel: noDeal.channelId === opt.channelId,
      nearby,
      raised
    };
  }

  function modeAllows(mode, kind) {
    if (!mode || mode === "any") return true;
    if (mode === "takeout") return kind === "pickup" || kind === "delivery";
    return mode === kind;
  }

  /*
   * "Best value": rating compared to price. Stars above 3 count (a 3-star place adds no value),
   * divided by the cost per person, times 10 to make a readable number. A higher score is better.
   */
  function valueScore(rating, perPerson) {
    if (!rating || typeof rating.stars !== "number") return null;
    if (!perPerson) return 0;
    return Math.round((Math.max(0, rating.stars - 3) / perPerson) * 1000) / 100;
  }

  /*
   * Compare one dish type across restaurants on one price channel.
   * Badge each item against the group's median price per portion: within 5% is "same".
   */
  function compareDish(data, dishType, priceKey) {
    const rows = [];
    for (const r of data.restaurants) {
      for (const item of r.items) {
        if (item.dishType !== dishType) continue;
        const price = item.prices && item.prices[priceKey];
        if (typeof price !== "number") continue;
        const s = servesFor(item, data.dishTypes);
        rows.push({
          restaurant: r,
          item,
          price,
          serves: s,
          perPortion: s.serves ? cents(price / s.serves) : null
        });
      }
    }
    const basis = rows.map((x) => (x.perPortion == null ? x.price : x.perPortion)).sort((a, b) => a - b);
    const mid = basis.length ? median(basis) : 0;
    for (const x of rows) {
      const v = x.perPortion == null ? x.price : x.perPortion;
      x.badge = !mid || Math.abs(v - mid) <= mid * 0.05 ? "same" : v < mid ? "cheaper" : "pricier";
    }
    rows.sort((a, b) => (a.perPortion ?? a.price) - (b.perPortion ?? b.price));
    return { median: cents(mid), rows };
  }

  function median(sorted) {
    const m = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
  }

  /*
   * Restaurant prices that changed between weekly checks, for restaurants checked within `days` of `today`
   * (both "YYYY-MM-DD"). The old price is the newest entry in the item's history; the new one is today's
   * price, seen on the restaurant's lastChecked date. Biggest rise first; drops last.
   */
  function priceChanges(data, today, days) {
    const window = typeof days === "number" ? days : 30;
    const out = [];
    for (const r of data.restaurants) {
      if (!r.lastChecked) continue;
      const age = daysBetween(r.lastChecked, today);
      if (age < 0 || age > window) continue;
      for (const item of r.items) {
        const now = (item.prices || {}).direct;
        const past = (item.history || []).filter((h) => typeof h.direct === "number" && h.date)
          .sort((a, b) => (a.date < b.date ? -1 : 1));
        const last = past[past.length - 1];
        if (typeof now !== "number" || !last || Math.abs(last.direct - now) < 0.005) continue;
        out.push({
          restaurantId: r.id,
          restaurantName: r.name,
          itemId: item.id,
          itemName: item.name,
          from: last.direct,
          to: now,
          change: cents(now - last.direct),
          pct: Math.round(((now - last.direct) / last.direct) * 1000) / 10,
          since: last.date,
          seen: r.lastChecked
        });
      }
    }
    return out.sort((a, b) => b.pct - a.pct);
  }

  // Portions that changed between checks: a history entry can note the old portion as `serves`.
  // Same window as priceChanges. Shrinks first (they're the ones worth a closer look).
  function portionChanges(data, today, days) {
    const window = typeof days === "number" ? days : 30;
    const out = [];
    for (const r of data.restaurants) {
      if (!r.lastChecked) continue;
      const age = daysBetween(r.lastChecked, today);
      if (age < 0 || age > window) continue;
      for (const item of r.items) {
        const now = item.portion && item.portion.serves;
        const past = (item.history || []).filter((h) => typeof h.serves === "number" && h.date)
          .sort((a, b) => (a.date < b.date ? -1 : 1));
        const last = past[past.length - 1];
        if (typeof now !== "number" || !last || last.serves === now) continue;
        out.push({
          restaurantId: r.id, restaurantName: r.name, itemId: item.id, itemName: item.name,
          from: last.serves, to: now, smaller: now < last.serves, since: last.date, seen: r.lastChecked
        });
      }
    }
    return out.sort((a, b) => (a.to - a.from) - (b.to - b.from));
  }

  // Leftovers counted as value: when the cheapest order feeds at least one more portion than the group needs,
  // how many are left and what share of the total paid they are (so it includes deals, fees and tax).
  // Portions are the same counts the card shows, so leftovers are only as exact as those (often estimates).
  function leftovers(orderPortions, portionsNeeded, total) {
    if (!(orderPortions > 0) || !(total > 0)) return null;
    const extra = Math.round((orderPortions - portionsNeeded) * 100) / 100;
    if (extra < 1) return null;
    return { portions: extra, worth: cents((total * extra) / orderPortions) };
  }

  // How fresh a restaurant's prices are. `checked` is the last full check of its menu (lastChecked).
  // `auto` is a later weekly menu watch that found every listed price still on the restaurant's own page
  // (scripts/menu-watch.js), or null. Stale = neither is within `staleDays`. `changed` = the watch saw that
  // some listed prices are gone from the page since the last check, so they may be out of date.
  function priceFreshness(lastChecked, watch, today, staleDays) {
    if (!lastChecked) return null;
    const limit = typeof staleDays === "number" ? staleDays : 30;
    const seen = watch && watch.checked && watch.checked > lastChecked ? watch : null;
    const auto = seen && seen.status === "match" ? seen.checked : null;
    const days = daysBetween(auto || lastChecked, today);
    return { checked: lastChecked, auto, days, stale: days > limit, changed: !!(seen && seen.status === "changed") };
  }

  // "Leftovers for tomorrow": what one more adult portion would add to each result, the same way of ordering.
  // Runs the search once more with one extra adult (budgets off, so nothing drops out) and keeps each
  // restaurant's total per way of ordering. Returns a function: (result) => { add } or null.
  function extraPortionCost(data, query) {
    const more = search(data, Object.assign({}, query, {
      adults: (query.adults || 0) + 1, budget: 0, budgetMin: 0, drinkers: (query.adults || 0) + (query.kids || 0) // food for later, no extra drink
    }));
    const totals = new Map();
    for (const r of more.results) for (const o of r.options) totals.set(r.restaurant.id + "|" + o.channelId, o.price.total);
    return (result) => {
      const b = result && result.best;
      if (!b || b.freeKids) return null;
      const t = totals.get(result.restaurant.id + "|" + b.channelId);
      if (typeof t !== "number") return null;
      const add = cents(t - b.price.total);
      return add > 0 ? { add } : null;
    };
  }

  /*
   * Lunch vs. dinner: the same group at the same spot on the same day, at noon and at 6 pm. Says which is cheaper
   * when the gap is at least $1, with the hours of the special behind it. Breakfast dishes are left out of both.
   * Returns a function: (restaurantId) => { cheaper: "lunch" | "dinner", saving, start, end } or null (the same
   * price, closed at one of them, or no time chosen). start and end are null when no special is behind it.
   */
  function lunchVsDinner(data, query) {
    if (!query.when) return () => null;
    const at = (minutes) => new Map(search(data, Object.assign({}, query, {
      when: Object.assign({}, query.when, { minutes }), meal: "lunch-dinner", budget: 0, budgetMin: 0, dealsOnly: false
    })).results.map((r) => [r.restaurant.id, r.best]));
    const lunch = at(12 * 60), dinner = at(18 * 60);
    return (id) => {
      const l = lunch.get(id), d = dinner.get(id);
      if (!l || !d) return null;
      const gap = cents(d.price.total - l.price.total);
      if (Math.abs(gap) < 1) return null;
      const best = gap > 0 ? l : d;
      const deal = best.deals.length ? (data.deals || []).find((x) => x.id === best.deals[0].id) : null;
      return { cheaper: gap > 0 ? "lunch" : "dinner", saving: Math.abs(gap), start: (deal && deal.start) || null, end: (deal && deal.end) || null };
    };
  }

  // Specials that started (`starts`) or ended (`expires`) in the last `days` days, up to today.
  // A special that vanished from a menu gets `expires` set to the last day it was seen (docs/DATA.md).
  function dealChanges(data, today, days) {
    const window = typeof days === "number" ? days : 30;
    const names = new Map(data.restaurants.map((r) => [r.id, r.name]));
    const inWindow = (date) => {
      if (!date) return false;
      const age = daysBetween(date, today);
      return age >= 0 && age <= window;
    };
    const row = (d, date) => ({ id: d.id, restaurantName: names.get(d.restaurantId) || d.restaurantId, title: d.title, date });
    const deals = data.deals || [];
    return {
      started: deals.filter((d) => inWindow(d.starts)).map((d) => row(d, d.starts)).sort((a, b) => (a.date < b.date ? 1 : -1)),
      ended: deals.filter((d) => inWindow(d.expires) && d.expires < today).map((d) => row(d, d.expires)).sort((a, b) => (a.date < b.date ? 1 : -1))
    };
  }

  // Link to Nick's Google Form (photos, or delivery checkouts with no dish field), with the restaurant and dishes filled in.
  // form: { url, restaurantField, dishField } from the data file; null until the form exists.
  function photoFormLink(form, restaurantName, dishNames) {
    if (!form || !form.url || !form.url.startsWith("https://docs.google.com/forms/")) return null;
    const u = new URL(form.url);
    u.searchParams.set("usp", "pp_url");
    if (form.restaurantField) u.searchParams.set(form.restaurantField, restaurantName);
    if (form.dishField && dishNames && dishNames.length) u.searchParams.set(form.dishField, dishNames.join(", "));
    return u.toString();
  }

  // Facebook's official Page Plugin (M8): the iframe address that shows a restaurant page's latest posts.
  // Only for facebook.com page links; anything else gives null. Nothing is copied or stored.
  function facebookPageEmbed(pageUrl, width) {
    let u;
    try { u = new URL(pageUrl); } catch (e) { return null; }
    if (u.protocol !== "https:" || !/^(www\.|m\.)?facebook\.com$/.test(u.hostname)) return null;
    const path = u.pathname.replace(/\/+$/, "");
    if (!path || path === "/plugins" || path.startsWith("/plugins/")) return null;
    const q = new URLSearchParams({
      href: "https://www.facebook.com" + path, tabs: "timeline", width: String(width || 340), height: "500",
      small_header: "true", hide_cover: "true", show_facepile: "false"
    });
    return "https://www.facebook.com/plugins/page.php?" + q.toString();
  }

  return {
    facebookPageEmbed,
    photoFormLink,
    cents,
    fmtServes,
    channelFor,
    itemPrice,
    allInPrice,
    servesFor,
    partyPortions,
    cheapestOrder,
    orderConfidence,
    budgetStatus,
    valueScore,
    toMinutes,
    isOpen,
    itemsForChannel,
    bestOrder,
    withExtras,
    CATERING_FROM,
    cateringOption,
    membershipValue,
    activeDeals,
    itemsWithDeals,
    dietItems,
    mealFor,
    tonightOrder,
    savingVsApp,
    savingsSummary,
    shareText,
    splitBill,
    menuOn,
    usualOrder,
    distanceMiles,
    roughDriveMinutes,
    stateForZip,
    gasCost,
    pickupCallout,
    mapView,
    mapMoved,
    groupPins,
    directionsUrl,
    checkoutBasis,
    mealItems,
    cuisineAllowed,
    findSpots,
    nearestFirst,
    search,
    dealCheck,
    perPortionMedians,
    compareDish,
    priceChanges,
    portionChanges,
    dealChanges,
    leftovers,
    extraPortionCost,
    lunchVsDinner,
    priceFreshness
  };
});
