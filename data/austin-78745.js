/*
 * REAL DATA: South Austin (78745 and next door: 78748, 78749, 78704). Menu prices copied by hand from each restaurant's own website
 * or its own Toast ordering page on 2026-11-22 (Bee Dumpling: its own site, 2026-11-23;
 * the 38 added 2026-12-29: their own sites). Each restaurant lists its source.
 * - No prices from DoorDash, Uber Eats or other apps. App prices are ESTIMATED by the page
 *   from the restaurant's price plus a typical markup, and labeled as estimates.
 * - No ratings are stored (Google, Yelp and Tripadvisor terms restrict that). Cards link out instead.
 * - Portions are filled in only where the menu states them; otherwise the dish-type default applies.
 * - Diet tags only where the menu or the item's name says so.
 * Nick: verify each restaurant before publishing, then set verifiedBy: "nick".
 */
(function (root, factory) {
  const data = factory();
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.MENU_DATA = data;
})(typeof self !== "undefined" ? self : this, function () {
  const COLLECTED = "2026-11-22";
  return {
    meta: {
      city: "Austin, TX",
      area: "South Austin",
      isSample: false,
      collected: COLLECTED,
      note: "Real menu prices from restaurants' own websites and Toast ordering pages. App prices and fees are estimates."
    },

    // Austin combined sales tax. Verify.
    taxRate: 0.0825,
    appetite: { adult: 1, kid: 0.6 },

    /*
     * Ways to order. DoorDash and Uber Eats prices are estimated: restaurant price x (1 + markup).
     * Markup default 20%: a 2023 industry study put the average app premium near 20%
     * (quick-service 26%, casual dining 11%). Fees are typical values, not quotes; DoorDash's
     * US service fee now varies with distance and order size.
     */
    channels: [
      { id: "pickup", label: "Pickup", kind: "pickup", priceKey: "direct",
        deliveryFee: 0, serviceFeePct: 0, serviceFeeMin: 0, smallOrderThreshold: 0, smallOrderFee: 0, defaultTipPct: 0 },
      { id: "dine-in", label: "Dine in", kind: "dine-in", priceKey: "direct",
        deliveryFee: 0, serviceFeePct: 0, serviceFeeMin: 0, smallOrderThreshold: 0, smallOrderFee: 0, defaultTipPct: 0.18 },
      { id: "direct", label: "Restaurant's own delivery", kind: "delivery", priceKey: "direct",
        deliveryFee: 3.99, serviceFeePct: 0, serviceFeeMin: 0, smallOrderThreshold: 0, smallOrderFee: 0, defaultTipPct: 0.18,
        requiresOptIn: true },
      { id: "doordash", label: "DoorDash", kind: "delivery", priceKey: "doordash", estimateFromDirect: true, requiresApp: true,
        deliveryFee: 2.99, serviceFeePct: 0.15, serviceFeeMin: 3.0, smallOrderThreshold: 12, smallOrderFee: 2.5, defaultTipPct: 0.18 },
      { id: "ubereats", label: "Uber Eats", kind: "delivery", priceKey: "ubereats", estimateFromDirect: true, requiresApp: true,
        deliveryFee: 2.49, serviceFeePct: 0.15, serviceFeeMin: 3.0, smallOrderThreshold: 12, smallOrderFee: 2.0, defaultTipPct: 0.18 }
    ],
    defaultMarkupPct: 0.2,

    // Delivery memberships (My orders > "Is a delivery membership worth it?"). Prices can be changed on the page.
    memberships: [
      { id: "dashpass", label: "DashPass", channelId: "doordash", monthly: 9.99, checked: "2026-12-18",
        source: "https://help.doordash.com/en-us/consumers/article/dashpass-12month-limited-time-offer" },
      { id: "uber-one", label: "Uber One", channelId: "ubereats", monthly: 9.99, checked: "2026-12-18",
        source: "https://www.uber.com/us/en/u/uber-one/" }
    ],

    // Visitor photo form (docs/PHOTO-FORM.md): paste the form's link and its two prefill field ids.
    // Until url is set, no "Add a photo" link shows.
    photoForm: { url: null, restaurantField: null, dishField: null },

    // Delivery checkout form (docs/CHECKOUT-FORM.md): paste the form's link and its Restaurant prefill field id.
    // Until url is set, no "Send your checkout" link shows. Approved checkouts go in each restaurant's checkouts list.
    checkoutForm: { url: null, restaurantField: null },

    // "How many people did this feed?" form (docs/PORTION-FORM.md): the form's link and its two prefill field ids.
    // Until url is set, no link shows. Approved answers become portion.source "reports" on the item.
    portionForm: { url: null, restaurantField: null, dishField: null },

    // "Report a problem" form for bugs and wrong prices (one question, nothing prefilled).
    supportForm: { url: "https://docs.google.com/forms/d/e/1FAIpQLSdyR3KfcxHqX8swbJWQNom9IyOhlegM_WJP-KbtqtnMJii7xQ/viewform" },

    // "Send your special" form for restaurant owners (docs/SPECIAL-FORM.md). Until url is set, no link shows.
    // Specials sent this way get submitted: "<date>" and only count once Nick verifies them (verified: "<date>").
    specialForm: { url: null },

    dishTypes: {
      "breakfast-taco":   { label: "Breakfast taco",            group: "tacos",   defaultServes: 0.34 },
      "taco":             { label: "Taco",                      group: "tacos",   defaultServes: 0.34 },
      "taco-large":       { label: "Large taco",                group: "tacos",   defaultServes: 0.5 },
      "burrito":          { label: "Burrito",                   group: "tacos",   defaultServes: 1 },
      "taco-family-pack": { label: "Taco family meal",          group: "tacos",   defaultServes: 4 },
      "taco-party-pack":  { label: "Taco party pack",           group: "tacos",   defaultServes: 15 },
      "breakfast-taco-tray": { label: "50 breakfast tacos",     group: "tacos",   defaultServes: 17 },
      "queso":            { label: "Queso",                     group: "tacos",   defaultServes: 0 },
      "burger":           { label: "Burger",                    group: "burgers", defaultServes: 1 },
      "burger-small":     { label: "Small burger",              group: "burgers", defaultServes: 0.75 },
      "fries":            { label: "Fries",                     group: "burgers", defaultServes: 0 },
      "po-boy":           { label: "Po-boy",                    group: "cajun",   defaultServes: 1 },
      "po-boy-large":     { label: "Large po-boy",              group: "cajun",   defaultServes: 1.5 },
      "entree":           { label: "Entrée or plate",           group: "plates",  defaultServes: 1 },
      "small-plate":      { label: "Small plate",               group: "plates",  defaultServes: 0.75 },
      "meal-for-2":       { label: "Meal for two",              group: "plates",  defaultServes: 2 },
      "noodle-bowl":      { label: "Noodle bowl or pho",        group: "asian",   defaultServes: 1 },
      "dumplings":        { label: "Dumplings or pot stickers (8)", group: "asian", defaultServes: 1 },
      "soup-dumplings":   { label: "Soup dumplings",            group: "asian",   defaultServes: 0.75 },
      "spring-rolls":     { label: "Spring or egg rolls",       group: "asian",   defaultServes: 0 },
      "kids-meal":        { label: "Kids' meal",                group: "kids",    defaultServes: 0.6 },
      "pizza-medium":     { label: "Medium pizza (12\")",       group: "pizza",   defaultServes: 2 },
      "pizza-xl":         { label: "Extra large pizza (16\")",  group: "pizza",   defaultServes: 3 },
      "pizza-combo":      { label: "Two-pizza special (16\" and 12\")", group: "pizza", defaultServes: 5 },
      "bread-side":       { label: "Bread or naan",             group: "plates",   defaultServes: 0 },
      "sandwich":         { label: "Sandwich, sub or wrap",           group: "plates",  defaultServes: 1 },
      "bbq-side":         { label: "Barbecue side",             group: "bbq",     defaultServes: 0 },
      "pizza-small":      { label: "Small pizza",               group: "pizza",   defaultServes: 1 },
      "pizza-large":      { label: "Large pizza",               group: "pizza",   defaultServes: 3 },
      "pizza-house":      { label: "Pizza (one size)",          group: "pizza",   defaultServes: 1.5 },
      "bbq-family-pack":  { label: "Barbecue family pack",      group: "bbq",     defaultServes: 5 },
      "family-platter":   { label: "Enchilada family platter",  group: "tacos",   defaultServes: 4 },
      "sub-small":        { label: "Small sub",                 group: "plates",  defaultServes: 0.75 },
      "starter":          { label: "Starter or snack",          group: "plates",  defaultServes: 0 },
      "drink":            { label: "Soft drink",                group: "drinks",  defaultServes: 0 }
    },
    groups: { tacos: "Tacos and Tex-Mex", burgers: "Burgers", cajun: "Cajun", plates: "Plates", asian: "Asian", pizza: "Pizza", bbq: "Barbecue", kids: "Kids", drinks: "Drinks" },
    dietTags: { vegetarian: "Vegetarian", vegan: "Vegan", "gluten-free": "Gluten-free" },

    /*
     * Deals as each restaurant's menu states them. App promotions (type "bogo" with channels
     * ["doordash"] or ["ubereats"]) are entered by hand from what Nick sees in the app, with
     * source "Seen in the <app> app", the date seen, and an expires date.
     */
    deals: [
      { id: "ev-lunch-3", restaurantId: "evangeline-cafe",
        title: "Lunch special #3: gumbo, red beans & rice or jambalaya with a side salad, $10.99",
        days: [1, 2, 3, 4, 5, 6], start: "11:00", end: "15:00", type: "price", value: 10.99,
        appliesTo: { itemIds: ["ev-jamb", "ev-gumbo", "ev-rbr"] }, channels: ["pickup", "dine-in"],
        source: "https://www.evangelinecafe.com/menu", verified: COLLECTED },
      { id: "mc-lunch", restaurantId: "me-con-bistro",
        title: "Lunch special $11 (with egg drop soup and an egg roll)",
        days: [0, 1, 2, 3, 4, 5, 6], start: "11:00", end: "14:30", type: "price", value: 11.0,
        appliesTo: { itemIds: ["mc-fr", "mc-lomein", "mc-buddha"] }, channels: ["pickup", "dine-in"],
        note: "Days aren't listed on the menu. Confirm which days.",
        source: "https://order.toasttab.com/online/me-con-bistro-3421-w-william-cannon-dr-ste-101", verified: COLLECTED }
    ],

    restaurants: [
      {
        id: "el-chilito", name: "El Chilito", neighborhood: "Menchaca Rd", address: "4501 Menchaca Rd, Austin, TX 78745", location: { lat: 30.228111, lng: -97.789388, source: "OpenStreetMap (Nominatim), 2026-12-01; address confirmed by Nick" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: ["ubereats"],
        hours: { 0: [["07:15", "20:00"]], 1: [["07:15", "20:15"]], 2: [["07:15", "20:00"]], 3: [["07:15", "20:00"]],
                 4: [["07:15", "20:00"]], 5: [["07:15", "20:30"]], 6: [["07:15", "20:30"]] },
        sources: { website: "https://www.elchilito.com/menu", toast: "https://www.toasttab.com/local/order/elchilito-manchaca", instagram: null, facebook: null, do512: null },
        lastChecked: COLLECTED, verifiedBy: null, rating: null,
        channelFees: {},
        // Breakfast all day (its website, confirmed by Nick 2026-11-30), so no breakfastUntil.
        items: [
          { id: "ec-bt-bean", meal: "breakfast", name: "Bean & cheese breakfast taco", dishType: "breakfast-taco", prices: { direct: 2.5 } },
          { id: "ec-bt-migas", meal: "breakfast", name: "Migas breakfast taco", dishType: "breakfast-taco", prices: { direct: 3.3 } },
          { id: "ec-bt-vaquero", meal: "breakfast", name: "Vaquero breakfast taco", dishType: "breakfast-taco", prices: { direct: 4.0 } },
          { id: "ec-t-pastor", name: "Al pastor taco", dishType: "taco", prices: { direct: 3.8 } },
          { id: "ec-t-asada", name: "Carne asada taco", dishType: "taco", prices: { direct: 4.5 } },
          { id: "ec-t-veggie", name: "Veggie taco", dishType: "taco", tags: ["vegetarian"], prices: { direct: 4.0 } },
          { id: "ec-bur-migas", meal: "breakfast", name: "Migas burrito", dishType: "burrito", prices: { direct: 6.5 } },
          { id: "ec-bur-pastor", name: "Al pastor burrito", dishType: "burrito", prices: { direct: 7.5 } },
          { id: "ec-fam-brentwood", name: "Brentwood family meal (feeds 4–6)", dishType: "taco-family-pack",
            portion: { serves: 4, source: "restaurant", note: "Menu says feeds 4–6; counted as 4." }, prices: { direct: 53.0 } },
          { id: "ec-fam-pastor", name: "Al pastor family meal (feeds 4–6)", dishType: "taco-family-pack",
            portion: { serves: 4, source: "restaurant", note: "Menu says feeds 4–6; counted as 4." }, prices: { direct: 55.0 } },
          { id: "ec-fam-asada", name: "Carne asada family meal (feeds 4–6)", dishType: "taco-family-pack",
            portion: { serves: 4, source: "restaurant", note: "Menu says feeds 4–6; counted as 4." }, prices: { direct: 65.0 } },
          // Catering menu (its own PDF, linked from elchilito.com/catering, read 2026-12-18). The PDF is dated
          // 2024-09-03 and says "pick up and delivery for large format orders": used for pickup, groups of 10+.
          { id: "ec-party-pastor", name: "Al pastor taco party pack (serves 15–20, with chips and salsa)", dishType: "taco-party-pack",
            portion: { serves: 15, source: "restaurant", note: "Menu says serves 15–20; counted as 15." },
            catering: { source: "https://www.elchilito.com/catering", dated: "2024-09-03" }, prices: { direct: 145.0 } },
          { id: "ec-party-asada", name: "Carne asada taco party pack (serves 15–20, with chips and salsa)", dishType: "taco-party-pack",
            portion: { serves: 15, source: "restaurant", note: "Menu says serves 15–20; counted as 15." },
            catering: { source: "https://www.elchilito.com/catering", dated: "2024-09-03" }, prices: { direct: 150.0 } },
          { id: "ec-tray-bt", meal: "breakfast", name: "50 breakfast tacos", dishType: "breakfast-taco-tray",
            catering: { source: "https://www.elchilito.com/catering", dated: "2024-09-03" }, prices: { direct: 155.0 } },
          { id: "ec-queso", name: "Large chipotle queso", dishType: "queso", prices: { direct: 8.95 } },
          { id: "ec-drink", name: "Fountain drink (16 oz)", dishType: "drink", costDrivers: [], prices: { direct: 2.5 } }, // added 2026-12-18
          { id: "ec-kids", name: "Kids quesadilla", dishType: "kids-meal", kidsOnly: true, prices: { direct: 2.5 } }
        ]
      },
      {
        id: "evangeline-cafe", name: "Evangeline Cafe", neighborhood: "Brodie Ln", address: "8106 Brodie Ln, Austin, TX 78745", location: { lat: 30.2025607, lng: -97.8378721, source: "OpenStreetMap (Nominatim), 2026-12-01" },
        group: "cajun", cuisines: ["Cajun"],
        onApps: [],
        // Hours from its own site, 2026-12-29.
        hours: { 0: [], 1: [["11:00", "21:30"]], 2: [["11:00", "21:30"]], 3: [["11:00", "21:30"]],
                 4: [["11:00", "21:30"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        toGoItemFee: 0.4,
        sources: { website: "https://www.evangelinecafe.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: COLLECTED, verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "ev-pb-shrimp", name: "Shrimp po-boy", dishType: "po-boy", prices: { direct: 10.99 } },
          { id: "ev-pb-shrimp-lg", name: "Shrimp po-boy, large", dishType: "po-boy-large", prices: { direct: 15.99 } },
          { id: "ev-pb-veggie", name: "Grilled veggie po-boy", dishType: "po-boy", tags: ["vegetarian"], prices: { direct: 10.99 } },
          { id: "ev-jamb", name: "Jambalaya", dishType: "entree", prices: { direct: 12.99 } },
          { id: "ev-gumbo", name: "Maw Maw's chicken & sausage gumbo", dishType: "entree", prices: { direct: 13.99 } },
          { id: "ev-gumbo-veg", name: "Veggie gumbo", dishType: "entree", tags: ["vegetarian"], prices: { direct: 12.99 } },
          { id: "ev-rbr", name: "Red beans & rice", dishType: "entree", prices: { direct: 11.99 } },
          { id: "ev-etouffee", name: "Shrimp étouffée", dishType: "entree", prices: { direct: 16.99 } },
          { id: "ev-catfish", name: "Catfish basket", dishType: "entree", prices: { direct: 12.99 } },
          { id: "ev-drink", name: "Fountain drink", dishType: "drink", costDrivers: [], prices: { direct: 2.99 } }, // added 2026-12-18
          { id: "ev-kids", name: "Kids' meal (fries or rice, and a drink)", dishType: "kids-meal", kidsOnly: true, includesDrink: true, prices: { direct: 6.99 } }
        ]
      },
      {
        id: "moreno-burger", name: "Moreno Burger Co.", neighborhood: "Menchaca Rd", address: "5608 Menchaca Rd, Austin, TX 78745", location: { lat: 30.2152025, lng: -97.7985413, source: "OpenStreetMap (Nominatim), 2026-12-01" },
        group: "burgers", cuisines: ["Burgers"],
        onApps: [],
        hours: { 0: [["11:00", "19:30"]], 1: [], 2: [["11:00", "19:30"]], 3: [["11:00", "19:30"]],
                 4: [["11:00", "19:30"]], 5: [["11:00", "19:30"]], 6: [["11:00", "19:30"]] },
        cardSurchargePct: 0.03,
        sources: { website: null, toast: "https://www.toasttab.com/local/order/moreno-burgerc-o", instagram: null, facebook: null, do512: null },
        lastChecked: COLLECTED, verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "mb-smash", name: "Smash burger (two patties)", dishType: "burger", prices: { direct: 14.5 } },
          { id: "mb-smoked", name: "Smoked burger (1/2 lb)", dishType: "burger", prices: { direct: 13.0 } },
          { id: "mb-lil", name: "Lil' smash burger (one patty)", dishType: "burger-small", prices: { direct: 10.5 } },
          { id: "mb-fries", name: "Fries", dishType: "fries", prices: { direct: 3.0 } },
          { id: "mb-kids", name: "Kids burger combo", dishType: "kids-meal", kidsOnly: true, prices: { direct: 8.0 } }
        ]
      },
      {
        id: "somos", name: "Somos (food truck)", neighborhood: "St. Elmo", address: "440 E St Elmo Rd, Austin, TX 78745", location: { lat: 30.2174455, lng: -97.761209, source: "OpenStreetMap (Nominatim), 2026-12-01" },
        group: "tacos", cuisines: ["Mexican", "Middle Eastern"],
        onApps: [],
        hours: { 0: [["12:00", "20:00"]], 1: [], 2: [], 3: [["12:00", "21:00"]],
                 4: [["12:00", "21:00"]], 5: [["12:00", "21:00"]], 6: [["12:00", "21:00"]] },
        sources: { website: null, toast: "https://www.toasttab.com/local/order/somos-atx", instagram: null, facebook: null, do512: null },
        lastChecked: COLLECTED, verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "so-chicken", name: "Chicken taco árabe", dishType: "taco-large", prices: { direct: 6.0 } },
          { id: "so-pastor", name: "Lamb al pastor taco árabe", dishType: "taco-large", costDrivers: [], prices: { direct: 7.5 } }, // lamb: no government price series
          { id: "so-steak", name: "Steak taco árabe", dishType: "taco-large", prices: { direct: 7.5 } },
          { id: "so-fries", name: "Somos fries", dishType: "fries", prices: { direct: 6.0 } }
        ]
      },
      {
        id: "me-con-bistro", name: "Me Con Bistro", neighborhood: "W William Cannon", address: "3421 W William Cannon Dr #101, Austin, TX 78745", location: { lat: 30.2122641, lng: -97.8308154, source: "OpenStreetMap (Nominatim), 2026-12-01" },
        group: "asian", cuisines: ["Vietnamese", "Chinese"],
        onApps: ["ubereats"],
        hours: { 0: [["09:00", "22:00"]], 1: [["09:00", "22:00"]], 2: [["09:00", "22:00"]], 3: [["09:00", "22:00"]],
                 4: [["09:00", "22:00"]], 5: [["09:00", "22:00"]], 6: [["09:00", "22:00"]] },
        sources: { website: null, toast: "https://order.toasttab.com/online/me-con-bistro-3421-w-william-cannon-dr-ste-101", instagram: null, facebook: null, do512: null },
        lastChecked: COLLECTED, verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "mc-bun", name: "Vermicelli (bún) bowl", dishType: "noodle-bowl", prices: { direct: 12.5 } },
          { id: "mc-vegan512", name: "Vegan 512 vermicelli", dishType: "noodle-bowl", tags: ["vegan", "vegetarian"], prices: { direct: 14.5 } },
          { id: "mc-com", name: "Rice plate (cơm)", dishType: "entree", prices: { direct: 12.0 } },
          { id: "mc-fr", name: "Fried rice", dishType: "entree", tags: ["gluten-free"], prices: { direct: 12.5 } },
          { id: "mc-lomein", name: "Lo mein", dishType: "entree", prices: { direct: 13.0 } },
          { id: "mc-buddha", name: "Buddha's delight", dishType: "entree", prices: { direct: 12.5 } },
          { id: "mc-shaken", name: "Shaken beef", dishType: "entree", prices: { direct: 17.0 } },
          { id: "mc-springrolls", name: "Spring rolls (gỏi cuốn)", dishType: "spring-rolls", prices: { direct: 8.0 } },
          { id: "mc-kids-fr", name: "Kids fried rice", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6.5 } },
          { id: "mc-kids-lomein", name: "Kids lo mein", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6.5 } }
        ]
      },
      {
        // Prices copied by hand from the restaurant's own site on 2026-11-23. The page still shows an old
        // "opening May 6th" banner; reviews from late 2025 say it is open. Nick: confirm on a visit.
        // Left out: teas and other drinks (one basic soft drink is listed), white rice, dim sum, appetizers other than egg rolls, and same-priced flavor variants.
        // No item says how many people it feeds, so every portion is the dish-type estimate.
        id: "bee-dumpling", name: "Bee Dumpling", neighborhood: "W William Cannon", address: "1901 W William Cannon Dr #115, Austin, TX 78745", location: { lat: 30.2014943, lng: -97.8061581, source: "OpenStreetMap (Nominatim), 2026-12-01" },
        group: "asian", cuisines: ["Chinese"],
        onApps: ["doordash"],
        hours: { 0: [["11:00", "22:30"]], 1: [["11:00", "22:30"]], 2: [["11:00", "22:30"]], 3: [["11:00", "22:30"]],
                 4: [["11:00", "22:30"]], 5: [["11:00", "22:30"]], 6: [["11:00", "22:30"]] },
        sources: { website: "https://beedumplingtx.com/menu/99866285", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-11-23", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "bd-dump-pork", name: "Pork & bok choy dumplings (8)", dishType: "dumplings", prices: { direct: 11.99 } },
          { id: "bd-dump-chicken", name: "Chicken & corn dumplings (8)", dishType: "dumplings", prices: { direct: 11.99 } },
          { id: "bd-dump-veg", name: "Vegetable dumplings (8)", dishType: "dumplings", tags: ["vegetarian"], prices: { direct: 10.99 } },
          { id: "bd-pot-pork", name: "Pork & bok choy pot stickers (8)", dishType: "dumplings", prices: { direct: 11.99 } },
          { id: "bd-pot-veg", name: "Vegetable pot stickers (8)", dishType: "dumplings", tags: ["vegetarian"], prices: { direct: 10.99 } },
          { id: "bd-xlb-pork", name: "Pork soup dumplings", dishType: "soup-dumplings", prices: { direct: 11.99 } },
          { id: "bd-xlb-crab", name: "Crab meat soup dumplings", dishType: "soup-dumplings", prices: { direct: 13.99 } },
          { id: "bd-cm-chicken", name: "Chicken chow mein", dishType: "entree", prices: { direct: 12.99 } },
          { id: "bd-cm-veg", name: "Vegetable chow mein", dishType: "entree", tags: ["vegetarian"], prices: { direct: 12.99 } },
          { id: "bd-scallion-noodle", name: "Shanghai-style scallion oil noodles", dishType: "entree", prices: { direct: 12.99 } },
          { id: "bd-fr-chicken", name: "Chicken fried rice", dishType: "entree", prices: { direct: 12.99 } },
          { id: "bd-fr-yangzhou", name: "Yangzhou fried rice", dishType: "entree", prices: { direct: 13.99 } },
          { id: "bd-noodle-beef", name: "Braised beef noodle soup", dishType: "noodle-bowl", prices: { direct: 13.99 } },
          { id: "bd-wonton-soup", name: "Wonton soup (10)", dishType: "noodle-bowl", prices: { direct: 10.99 } },
          { id: "bd-kungpao", name: "Kung pao chicken", dishType: "entree", prices: { direct: 13.99 } },
          { id: "bd-orange", name: "Orange chicken", dishType: "entree", prices: { direct: 13.99 } },
          { id: "bd-mongolian", name: "Mongolian beef", dishType: "entree", prices: { direct: 13.99 } },
          { id: "bd-mapo", name: "Mapo tofu", dishType: "entree", prices: { direct: 12.99 } },
          { id: "bd-eggroll", name: "Egg rolls (4)", dishType: "spring-rolls", prices: { direct: 6.0 } },
          { id: "bd-drink", name: "Coke, Sprite or Fanta", dishType: "drink", costDrivers: [], prices: { direct: 2.0 } } // added 2026-12-18
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site. "Prices and availability are subject to change." Left out: the 6-piece-wings and cheesy-bread add-on specials, salads, wings, desserts.
        id: "milano-pizza", name: "Milano Pizza", neighborhood: "W Stassney", address: "1025 W Stassney Ln, Austin, TX 78745", location: { lat: 30.2101163, lng: -97.7869747, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "pizza", cuisines: ["Pizza"],
        onApps: [],
        hours: { 0: [["12:00", "21:30"]], 1: [["16:00", "21:30"]], 2: [["16:00", "21:30"]], 3: [["12:00", "21:30"]], 4: [["12:00", "21:30"]], 5: [["12:00", "21:30"]], 6: [["12:00", "21:30"]] },
        sources: { website: "https://www.milanopizzaaustin.com/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "mp-cheese-m", name: "Classic cheese pizza, medium 12\"", dishType: "pizza-medium", prices: { direct: 10.99 } },
          { id: "mp-cheese-xl", name: "Classic cheese pizza, extra large 16\"", dishType: "pizza-xl", prices: { direct: 14.99 } },
          { id: "mp-supreme-xl", name: "Supreme pizza, extra large 16\"", dishType: "pizza-xl", prices: { direct: 19.99 } },
          { id: "mp-meat-xl", name: "Meat Lovers pizza, extra large 16\"", dishType: "pizza-xl", prices: { direct: 20.99 } },
          { id: "mp-veggie-xl", name: "Veggie Sampler pizza, extra large 16\"", dishType: "pizza-xl", tags: ["vegetarian"], prices: { direct: 19.99 } },
          { id: "mp-special", name: "Special: XL specialty pizza + medium 1-topping", dishType: "pizza-combo", prices: { direct: 21.99 } },
          { id: "mp-pasta", name: "Pasta with side salad and garlic bread", dishType: "entree", prices: { direct: 13.99 } },
          { id: "mp-sub", name: "Sub", dishType: "sandwich", prices: { direct: 9.99 } },
          { id: "mp-calzone", name: "Calzone (12\")", dishType: "entree", prices: { direct: 14.99 } },
          { id: "mp-garlic", name: "Garlic bread", dishType: "bread-side", prices: { direct: 3.99 } },
          { id: "mp-can", name: "Soft drink (12 oz can)", dishType: "drink", costDrivers: [], prices: { direct: 1.69 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site. Credit cards add "up to 3%" (not debit): counted as 3%. Brisket, beef cheeks, flat iron and tri-tip add $3 a portion, not counted. Left out: the $120 platter (the weekly watch can't read its price), daily specials.
        id: "leroy-and-lewis", name: "LeRoy and Lewis Barbecue", neighborhood: "Emerald Forest", address: "5621 Emerald Forest Dr, Austin, TX 78745", location: { lat: 30.2103173, lng: -97.7872144, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "bbq", cuisines: ["Barbecue"],
        onApps: [],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [], 3: [["11:00", "21:00"]], 4: [["11:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        cardSurchargePct: 0.03,
        sources: { website: "https://leroyandlewisbbq.com/menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "ll-plate1", name: "Plate: 1 meat (1/3 lb) and 2 sides", dishType: "entree", prices: { direct: 19 } },
          { id: "ll-plate2", name: "Plate: 2 meats (1/4 lb each) and 2 sides", dishType: "entree", prices: { direct: 25 } },
          { id: "ll-brisket-sand", name: "Chopped brisket sandwich", dishType: "sandwich", prices: { direct: 14 } },
          { id: "ll-burger", name: "L&L burger (1/2 lb)", dishType: "burger", prices: { direct: 17 } },
          { id: "ll-smash", name: "Pork smash burger (4 oz)", dishType: "burger-small", prices: { direct: 11 } },
          { id: "ll-taco-barbacoa", name: "Barbacado taco", dishType: "taco-large", tags: ["gluten-free"], prices: { direct: 7.5 } },
          { id: "ll-taco-quesa", name: "Quesadilla taco", dishType: "taco-large", prices: { direct: 7.5 } },
          { id: "ll-side", name: "Side, medium", dishType: "bbq-side", prices: { direct: 7 } },
          { id: "ll-coke", name: "Coke or Diet Coke", dishType: "drink", costDrivers: [], prices: { direct: 4 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site, which links its DoorDash and Uber Eats pages. Entrées come with rice. Left out: weekday lunch plates (lunch-size, "from $9.25"), duck, soups.
        id: "china-dynasty", name: "China Dynasty", neighborhood: "W Slaughter", address: "2110 W Slaughter Ln, Suite 101, Austin, TX 78748", location: { lat: 30.1749004, lng: -97.8241498, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "asian", cuisines: ["Chinese"],
        onApps: ["doordash", "ubereats"],
        hours: { 0: [], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "21:00"]], 4: [["11:00", "21:00"]], 5: [["11:00", "21:00"]], 6: [["11:00", "21:00"]] },
        sources: { website: "https://www.chinadynastyatx.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "cd-tso", name: "General Tso's chicken", dishType: "entree", prices: { direct: 12.95 } },
          { id: "cd-sesame", name: "Sesame chicken", dishType: "entree", prices: { direct: 12.95 } },
          { id: "cd-sweetsour", name: "Sweet & sour chicken", dishType: "entree", prices: { direct: 11.95 } },
          { id: "cd-beef-broc", name: "Beef broccoli", dishType: "entree", prices: { direct: 12.95 } },
          { id: "cd-family", name: "Happy Family (chicken, beef, shrimp, vegetables)", dishType: "entree", prices: { direct: 13.95 } },
          { id: "cd-buddha", name: "Buddha's delight", dishType: "entree", prices: { direct: 11.45 } },
          { id: "cd-fried-rice", name: "Chicken or pork fried rice", dishType: "entree", prices: { direct: 12.45 } },
          { id: "cd-dumplings", name: "Pork dumplings (6)", dishType: "small-plate", prices: { direct: 7.25 } },
          { id: "cd-eggroll", name: "Beef or vegetable egg roll (1)", dishType: "spring-rolls", prices: { direct: 1.75 } },
          { id: "cd-coke", name: "Coca-Cola (16.9 oz bottle)", dishType: "drink", costDrivers: [], prices: { direct: 2 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site (one menu for all three locations, undated; the footer says 2017). Nick: confirm on a visit. Burgers come with fries.
        id: "phils-icehouse", name: "Phil's Icehouse", neighborhood: "S Lamar", address: "2901 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.2430666, lng: -97.782394, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "burgers", cuisines: ["Burgers"],
        onApps: [],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "21:00"]], 4: [["11:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://www.philsicehouse.com/our-menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "ph-byo", name: "Build your own burger with fries", dishType: "burger", prices: { direct: 11.75 } },
          { id: "ph-allandale", name: "Allandale cheeseburger with fries", dishType: "burger", prices: { direct: 12.49 } },
          { id: "ph-brentwood", name: "Brentwood bacon cheeseburger with fries", dishType: "burger", prices: { direct: 13.05 } },
          { id: "ph-buster", name: "Phil-A-Buster double cheeseburger with fries", dishType: "burger", prices: { direct: 14.15 } },
          { id: "ph-veggie", name: "Build your own veggie burger with fries", dishType: "burger", tags: ["vegetarian"], prices: { direct: 12.29 } },
          { id: "ph-tenders", name: "Chicken tender basket with fries", dishType: "entree", prices: { direct: 11.85 } },
          { id: "ph-mini3", name: "Three mini burger basket with fries", dishType: "burger", prices: { direct: 14.15 } },
          { id: "ph-fries", name: "Fries", dishType: "fries", prices: { direct: 3.5 } },
          { id: "ph-kids-tenders", name: "Kids' chicken tenders, fries and a drink", dishType: "kids-meal", kidsOnly: true, includesDrink: true, prices: { direct: 5.49 } },
          { id: "ph-kids-burger", name: "Kids' mini burger, fries and a drink", dishType: "kids-meal", kidsOnly: true, includesDrink: true, prices: { direct: 5.99 } },
          { id: "ph-drink", name: "Fountain drink or iced tea", dishType: "drink", costDrivers: [], prices: { direct: 2.99 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site. The soda price is only on its catering list, so it's left out.
        id: "curras-grill", name: "Curra's Grill", neighborhood: "E Oltorf", address: "614 E Oltorf St, Austin, TX 78704", location: { lat: 30.237132, lng: -97.749459, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["09:00", "20:00"]], 1: [["09:00", "21:00"]], 2: [["09:00", "21:00"]], 3: [["09:00", "21:00"]], 4: [["09:00", "21:00"]], 5: [["09:00", "22:00"]], 6: [["09:00", "22:00"]] },
        sources: { website: "https://www.currasgrill.com/austin-curra-s-grill-oltorf-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "cg-bt", meal: "breakfast", name: "Breakfast taco", dishType: "breakfast-taco", prices: { direct: 4 } },
          { id: "cg-ench", name: "Two enchiladas", dishType: "entree", prices: { direct: 15 } },
          { id: "cg-calle", name: "Tacos de la calle (5)", dishType: "entree", prices: { direct: 15 } },
          { id: "cg-pastor", name: "Tacos al pastor", dishType: "entree", prices: { direct: 16 } },
          { id: "cg-burrito", name: "Burrito with guacamole salad", dishType: "burrito", prices: { direct: 16 } },
          { id: "cg-guisada", name: "Carne guisada", dishType: "entree", prices: { direct: 18 } },
          { id: "cg-fajita", name: "Chicken fajita plate", dishType: "entree", prices: { direct: 25 } },
          { id: "cg-queso", name: "Chile con queso", dishType: "queso", prices: { direct: 10 } },
          { id: "cg-kids-dilla", name: "Kids' quesadilla with rice and beans", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6 } },
          { id: "cg-kids-taco", name: "Kids' taco plate with rice and beans", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site, South 1st location. Parties over 8 dining in get a 20% gratuity added, not counted. Fish, shrimp and fajita fillings cost more. No soft drink price on the food menu.
        id: "polvos-south", name: "Polvos", neighborhood: "S 1st St", address: "2004 S 1st St, Austin, TX 78704", location: { lat: 30.2453225, lng: -97.7574787, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["08:00", "22:00"]], 1: [["08:00", "22:00"]], 2: [["08:00", "22:00"]], 3: [["08:00", "22:00"]], 4: [["08:00", "22:00"]], 5: [["08:00", "23:00"]], 6: [["08:00", "23:00"]] },
        sources: { website: "https://polvosaustin.com/austin-polvos-south-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pv-bt", meal: "breakfast", name: "Breakfast taco (two fillings)", dishType: "breakfast-taco", prices: { direct: 3.25 } },
          { id: "pv-migas", meal: "breakfast", name: "Migas plate", dishType: "entree", prices: { direct: 12 } },
          { id: "pv-taco", name: "Taco à la carte", dishType: "taco", prices: { direct: 6 } },
          { id: "pv-street", name: "Street tacos (6)", dishType: "entree", prices: { direct: 18 } },
          { id: "pv-goliath", name: "Goliath burrito", dishType: "burrito", prices: { direct: 17 } },
          { id: "pv-ench", name: "Enchiladas de la casa (2)", dishType: "entree", prices: { direct: 18 } },
          { id: "pv-quesa", name: "Quesadillas", dishType: "entree", prices: { direct: 16 } },
          { id: "pv-fajita2", name: "Fajitas for two", dishType: "meal-for-2", portion: { serves: 2, source: "restaurant", note: "Menu says \"for Two\"." }, prices: { direct: 48 } },
          { id: "pv-queso", name: "Chile con queso with chips", dishType: "queso", prices: { direct: 11 } },
          { id: "pv-kids", name: "Kids' meal with rice and beans", dishType: "kids-meal", kidsOnly: true, prices: { direct: 10 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its own site. Tuesday isn't in its hours, so it's treated as closed. Kids' menu is for 9 and under. No soft drink price on the food menu.
        id: "dong-nai", name: "Dong Nai", neighborhood: "S Lamar", address: "4211 S Lamar Blvd E-1, Austin, TX 78704", location: { lat: 30.2341875, lng: -97.7927091, source: "OpenStreetMap (Nominatim), 2026-12-29" },
        group: "asian", cuisines: ["Vietnamese", "Chinese"],
        onApps: [],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [], 3: [["11:00", "21:00"]], 4: [["11:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://dongnaiaustin.com/austin-dong-nai-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "dn-pho-brisket", name: "Brisket pho", dishType: "noodle-bowl", prices: { direct: 15 } },
          { id: "dn-pho-chicken", name: "Chicken pho", dishType: "noodle-bowl", prices: { direct: 15 } },
          { id: "dn-pho-buddha", name: "Pho Buddha (tofu and vegetables)", dishType: "noodle-bowl", tags: ["vegan", "vegetarian"], prices: { direct: 14 } },
          { id: "dn-bun-chicken", name: "Grilled chicken vermicelli (bún)", dishType: "noodle-bowl", prices: { direct: 15 } },
          { id: "dn-rice-pork", name: "Rice with grilled pork", dishType: "entree", prices: { direct: 15 } },
          { id: "dn-fried-rice", name: "Vietnamese fried rice", dishType: "entree", prices: { direct: 17 } },
          { id: "dn-banhmi", name: "Chicken bánh mì", dishType: "sandwich", prices: { direct: 14 } },
          { id: "dn-rolls", name: "Spring rolls (2)", dishType: "spring-rolls", prices: { direct: 6 } },
          { id: "dn-eggrolls", name: "Veggie fried egg rolls (2)", dishType: "spring-rolls", prices: { direct: 3.5 } },
          { id: "dn-kids-pho", name: "Kids' chicken pho", dishType: "kids-meal", kidsOnly: true, prices: { direct: 10 } },
          { id: "dn-kids-rice", name: "Kids' chicken fried rice", dishType: "kids-meal", kidsOnly: true, prices: { direct: 10 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Dinner prices (weekday lunch is a little lower). Breakfast ends at 11 am, but runs to 2 pm on Sundays, which isn't counted.
        id: "hecho-en-mexico", name: "Hecho en México", neighborhood: "W William Cannon", address: "6001 W William Cannon Dr, Austin, TX 78749", location: { lat: 30.2284117, lng: -97.8633323, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["09:00", "22:00"]], 1: [["10:00", "22:00"]], 2: [["10:00", "22:00"]], 3: [["10:00", "22:00"]],
                 4: [["10:00", "22:00"]], 5: [["10:00", "22:00"]], 6: [["09:00", "22:00"]] },
        breakfastUntil: "11:00",
        sources: { website: "https://hechoenmexico-restaurant.com/food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "hm-bt", meal: "breakfast", name: "Breakfast taco", dishType: "breakfast-taco", prices: { direct: 3.5 } },
          { id: "hm-rancheros", meal: "breakfast", name: "Huevos rancheros", dishType: "entree", prices: { direct: 11 } },
          { id: "hm-burro", name: "Burro norteño", dishType: "burrito", prices: { direct: 12 } },
          { id: "hm-verdes", name: "Enchiladas verdes", dishType: "entree", prices: { direct: 13 } },
          { id: "hm-monterrey", name: "Tacos puritito Monterrey (2)", dishType: "entree", prices: { direct: 13 } },
          { id: "hm-flautas", name: "Flautas Maya (2)", dishType: "entree", prices: { direct: 15 } },
          { id: "hm-relleno", name: "Chile relleno", dishType: "entree", prices: { direct: 17 } },
          { id: "hm-fajita", name: "Chicken fajitas (3 tortillas)", dishType: "entree", prices: { direct: 19 } },
          { id: "hm-molcajete", name: "Molcajete for two", dishType: "meal-for-2", portion: { serves: 2, source: "restaurant", note: "Menu says \"for two\"." }, prices: { direct: 38 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. One menu for all its locations. Breakfast is served all day. Sandwiches and burgers come with fries.
        id: "kerbey-lane-south", name: "Kerbey Lane Cafe", neighborhood: "S Lamar", address: "3003 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.2422172, lng: -97.7835352, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["American", "Breakfast"],
        onApps: [],
        hours: { 0: [["07:00", "22:00"]], 1: [["07:00", "22:00"]], 2: [["07:00", "22:00"]], 3: [["07:00", "22:00"]],
                 4: [["07:00", "22:00"]], 5: [["07:00", "24:00"]], 6: [["07:00", "24:00"]] },
        sources: { website: "https://www.kerbeylanecafe.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "kl-platter", meal: "breakfast", name: "Breakfast platter", dishType: "entree", prices: { direct: 13.49 } },
          { id: "kl-chilaquiles", meal: "breakfast", name: "Chilaquiles", dishType: "entree", tags: ["vegetarian"], prices: { direct: 14.49 } },
          { id: "kl-francisco", meal: "breakfast", name: "Eggs Francisco", dishType: "entree", prices: { direct: 14.99 } },
          { id: "kl-chkpan", meal: "breakfast", name: "Chicken & pancakes", dishType: "entree", prices: { direct: 14.99 } },
          { id: "kl-smash", name: "Texas Wagyu smash burger with fries", dishType: "burger", prices: { direct: 16.49 } },
          { id: "kl-veggie", name: "Veggie burger with fries", dishType: "burger", tags: ["vegan", "vegetarian"], prices: { direct: 15.49 } },
          { id: "kl-club", name: "Turkey & avocado club with fries", dishType: "sandwich", prices: { direct: 15.49 } },
          { id: "kl-mac", name: "Green chile mac with fried chicken", dishType: "entree", prices: { direct: 17.49 } },
          { id: "kl-meatloaf", name: "Wagyu meatloaf", dishType: "entree", prices: { direct: 17.99 } },
          { id: "kl-queso", name: "Classic queso, large", dishType: "queso", tags: ["vegetarian"], prices: { direct: 9.99 } },
          { id: "kl-kids-burger", name: "Kids' cheeseburger", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6.49 } },
          { id: "kl-kids-mac", name: "Kids' mac & cheese", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6.49 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Meat by the pound is left out (the price depends on the cut).
        id: "terry-blacks", name: "Terry Black's Barbecue", neighborhood: "Barton Springs Rd", address: "1003 Barton Springs Rd, Austin, TX 78704", location: { lat: 30.2597641, lng: -97.7548768, source: "OpenStreetMap, 2026-12-29" },
        group: "bbq", cuisines: ["Barbecue"],
        onApps: [],
        hours: { 0: [["10:30", "21:30"]], 1: [["10:30", "21:30"]], 2: [["10:30", "21:30"]], 3: [["10:30", "21:30"]],
                 4: [["10:30", "21:30"]], 5: [["10:30", "22:00"]], 6: [["10:30", "22:00"]] },
        sources: { website: "https://terryblacksbbq.com/austin", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "tb-chopped", name: "Chopped beef sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "tb-brisket", name: "Sliced brisket sandwich", dishType: "sandwich", prices: { direct: 20 } },
          { id: "tb-turkey", name: "Turkey sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "tb-family", name: "Small family pack (3 lbs of meat, 5 pints of sides)", dishType: "bbq-family-pack", portion: { serves: 5, source: "restaurant", note: "Menu says serves 5-6 people." }, prices: { direct: 154.5 } },
          { id: "tb-family-l", name: "Large family pack (6 lbs of meat, 5 quarts of sides)", dishType: "bbq-family-pack", portion: { serves: 10, source: "restaurant", note: "Menu says serves 10-12 people." }, prices: { direct: 308 } },
          { id: "tb-side", name: "Side, single", dishType: "bbq-side", prices: { direct: 4.5 } },
          { id: "tb-drink", name: "Tea or fountain drink, regular", dishType: "drink", costDrivers: [], prices: { direct: 3.98 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. William Cannon location. Its pages give both 11 am and 11:30 am as opening time: the later one is used.
        id: "tandoori-lounge", name: "Tandoori Lounge", neighborhood: "W William Cannon", address: "3601 W William Cannon Dr, Suite 450, Austin, TX 78749", location: { lat: 30.2149498, lng: -97.8333973, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Indian"],
        onApps: [],
        hours: { 0: [["00:00", "03:00"], ["11:30", "24:00"]], 1: [["00:00", "03:00"], ["11:30", "24:00"]], 2: [["00:00", "03:00"], ["11:30", "24:00"]], 3: [["00:00", "03:00"], ["11:30", "24:00"]],
                 4: [["00:00", "03:00"], ["11:30", "24:00"]], 5: [["00:00", "03:00"], ["11:30", "24:00"]], 6: [["00:00", "03:00"], ["11:30", "24:00"]] },
        sources: { website: "https://tandooriloungetx.com/william-cannon/food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "tl-tikka", name: "Chicken tikka masala", dishType: "entree", prices: { direct: 18.99 } },
          { id: "tl-butter", name: "Butter chicken", dishType: "entree", prices: { direct: 18.99 } },
          { id: "tl-biryani", name: "Chicken biryani", dishType: "entree", prices: { direct: 15.99 } },
          { id: "tl-channa", name: "Channa masala with rice", dishType: "entree", tags: ["vegetarian"], prices: { direct: 14.99 } },
          { id: "tl-aloo", name: "Aloo gobi with rice", dishType: "entree", tags: ["vegetarian"], prices: { direct: 14.99 } },
          { id: "tl-dosa", name: "Masala dosa", dishType: "entree", tags: ["vegetarian"], prices: { direct: 13 } },
          { id: "tl-samosa", name: "Vegetable samosas (2)", dishType: "starter", tags: ["vegetarian"], prices: { direct: 5.99 } },
          { id: "tl-naan", name: "Plain naan", dishType: "bread-side", tags: ["vegetarian"], prices: { direct: 2.99 } },
          { id: "tl-gnaan", name: "Garlic naan", dishType: "bread-side", tags: ["vegetarian"], prices: { direct: 4.99 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Menchaca location. Its site links its DoorDash and Uber Eats pages. The kids' menu is for 12 and under and 65 and over.
        id: "texican-cafe", name: "Texican Cafe", neighborhood: "Menchaca Rd (south)", address: "11940 Menchaca Rd, Austin, TX 78748", location: { lat: 30.1457236, lng: -97.8340963, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: ["doordash", "ubereats"],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:30"]], 2: [["11:00", "21:30"]], 3: [["11:00", "21:30"]],
                 4: [["11:00", "21:30"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://texicancafe.com/austin-texican-cafe-manchaca-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "tx-tacos", name: "Crispy tacos with rice and beans", dishType: "entree", prices: { direct: 13.99 } },
          { id: "tx-tostada", name: "Plato de tostada", dishType: "entree", prices: { direct: 11.99 } },
          { id: "tx-burritos", name: "Plato de burritos (2)", dishType: "entree", prices: { direct: 15.99 } },
          { id: "tx-sour", name: "Sour cream enchiladas", dishType: "entree", prices: { direct: 16.99 } },
          { id: "tx-elpaso", name: "Original El Paso enchiladas", dishType: "entree", prices: { direct: 17.99 } },
          { id: "tx-guisada", name: "Carne guisada", dishType: "entree", prices: { direct: 16.99 } },
          { id: "tx-relleno", name: "Chile relleno", dishType: "entree", prices: { direct: 16.99 } },
          { id: "tx-burger", name: "Cheeseburger with fries", dishType: "burger", prices: { direct: 10.99 } },
          { id: "tx-strips", name: "Chicken strips", dishType: "entree", prices: { direct: 13.99 } },
          { id: "tx-kids", name: "Kids' taco plate with rice and beans", dishType: "kids-meal", kidsOnly: true, prices: { direct: 6.99 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Breakfast is served until 1 pm. Weekday lunch specials are left out. Kids' meals are for 10 and under.
        id: "la-posada", name: "La Posada", neighborhood: "West Gate", address: "6800 West Gate Blvd, Suite 143, Austin, TX 78745", location: { lat: 30.2083161, lng: -97.8154776, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["08:00", "21:00"]], 1: [["07:00", "21:00"]], 2: [["07:00", "21:00"]], 3: [["07:00", "21:00"]],
                 4: [["07:00", "22:00"]], 5: [["07:00", "22:00"]], 6: [["08:00", "22:00"]] },
        breakfastUntil: "13:00",
        sources: { website: "https://www.laposadasouth.com/menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "lp-bt", meal: "breakfast", name: "Breakfast taco", dishType: "breakfast-taco", prices: { direct: 2.79 } },
          { id: "lp-eggs", meal: "breakfast", name: "Two eggs with potatoes, beans and bacon", dishType: "entree", prices: { direct: 8.19 } },
          { id: "lp-migas", meal: "breakfast", name: "Migas", dishType: "entree", prices: { direct: 10.49 } },
          { id: "lp-crispy", name: "Crispy or soft tacos (3) with rice and beans", dishType: "entree", prices: { direct: 10.49 } },
          { id: "lp-ench", name: "Three cheese enchiladas with rice and beans", dishType: "entree", prices: { direct: 11.99 } },
          { id: "lp-ench-chk", name: "Three chicken enchiladas with rice and beans", dishType: "entree", prices: { direct: 14.99 } },
          { id: "lp-burger", name: "Hamburger plate (1/2 lb) with fries", dishType: "burger", prices: { direct: 9.99 } },
          { id: "lp-guisada", name: "Carne guisada plate", dishType: "entree", prices: { direct: 13.69 } },
          { id: "lp-fajita", name: "Sizzling fajitas for one", dishType: "entree", prices: { direct: 19.29 } },
          { id: "lp-fajita2", name: "Sizzling fajitas for two", dishType: "meal-for-2", portion: { serves: 2, source: "restaurant", note: "Menu says \"for two\"." }, prices: { direct: 37.99 } },
          { id: "lp-tacos12", name: "Taco platter (12 tacos, rice and beans)", dishType: "taco-family-pack", prices: { direct: 54.99 } },
          { id: "lp-ench12", name: "Enchilada platter (12, rice and beans)", dishType: "family-platter", prices: { direct: 59.99 } },
          { id: "lp-queso", name: "Chile con queso, regular", dishType: "queso", tags: ["vegetarian"], prices: { direct: 9.99 } },
          { id: "lp-kids", name: "Kids' meal", dishType: "kids-meal", kidsOnly: true, prices: { direct: 5.99 } },
          { id: "lp-soda", name: "Soft drink (with refill)", dishType: "drink", costDrivers: [], prices: { direct: 2.99 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Big seafood boils and platters are left out (the menu doesn't say how many they feed).
        id: "tlc", name: "TLC", neighborhood: "S Lamar", address: "1100 S Lamar Blvd, Suite 1150, Austin, TX 78704", location: { lat: 30.2558239, lng: -97.7631014, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Seafood", "American"],
        onApps: [],
        hours: { 0: [["11:00", "22:00"]], 1: [["11:00", "22:00"]], 2: [["11:00", "22:00"]], 3: [["11:00", "22:00"]],
                 4: [["11:00", "22:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://tlcaustin.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "tc-burger", name: "TLC bacon burger (1/2 lb)", dishType: "burger", prices: { direct: 19 } },
          { id: "tc-dkr", name: "DKR brisket sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "tc-fine", name: "One Fine Bird chicken sandwich", dishType: "sandwich", prices: { direct: 16 } },
          { id: "tc-enlight", name: "The Enlightenment vegetable sandwich", dishType: "sandwich", prices: { direct: 13 } },
          { id: "tc-gumbo", name: "Seafood gumbo, bowl", dishType: "entree", prices: { direct: 12 } },
          { id: "tc-chksalad", name: "Chicken & avocado salad", dishType: "entree", prices: { direct: 18 } },
          { id: "tc-brick", name: "Brick chicken (half chicken)", dishType: "entree", prices: { direct: 27 } },
          { id: "tc-salmon", name: "Miso glazed salmon", dishType: "entree", prices: { direct: 29 } },
          { id: "tc-boil", name: "Signature boil (snow crab and shrimp)", dishType: "entree", prices: { direct: 40 } },
          { id: "tc-fries", name: "Fries", dishType: "fries", prices: { direct: 8 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Beef and shrimp cost extra on some dishes, not counted.
        id: "pho-with-us", name: "Pho with Us", neighborhood: "Southpark Meadows", address: "9900 S I-35 Frontage Rd, Austin, TX 78748", location: { lat: 30.1555594, lng: -97.7926009, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Vietnamese"],
        onApps: [],
        hours: { 0: [["12:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "21:00"]],
                 4: [["11:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://phowithusaustin.com/austin-pho-with-us-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pu-classic", name: "Classic pho", dishType: "noodle-bowl", prices: { direct: 15 } },
          { id: "pu-light", name: "Pho Lightweight (vegan broth, tofu)", dishType: "noodle-bowl", tags: ["vegetarian"], prices: { direct: 14 } },
          { id: "pu-meat", name: "Pho Meat Lovers", dishType: "noodle-bowl", prices: { direct: 17 } },
          { id: "pu-bbh", name: "Bún bò Huế", dishType: "noodle-bowl", prices: { direct: 17 } },
          { id: "pu-rice", name: "Classic rice plate", dishType: "entree", prices: { direct: 16 } },
          { id: "pu-tso", name: "Gen Tso's chicken with rice", dishType: "entree", prices: { direct: 17 } },
          { id: "pu-friedrice", name: "Wok fried rice", dishType: "entree", prices: { direct: 17 } },
          { id: "pu-banhmi", name: "Cold cut bánh mì", dishType: "sandwich", prices: { direct: 16 } },
          { id: "pu-rolls", name: "Soft spring rolls", dishType: "spring-rolls", prices: { direct: 6 } },
          { id: "pu-dump", name: "Pork dumplings (8)", dishType: "dumplings", prices: { direct: 8 } },
          { id: "pu-kids-pho", name: "Kids' pho (Mini Me Pho)", dishType: "kids-meal", kidsOnly: true, prices: { direct: 8 } },
          { id: "pu-kids-rice", name: "Kids' rice plate (Mini Me Rice)", dishType: "kids-meal", kidsOnly: true, prices: { direct: 8 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Plates come with rice and beans.
        id: "gueros", name: "Güero's Taco Bar", neighborhood: "S Congress", address: "1412 S Congress Ave, Austin, TX 78704", location: { lat: 30.2491529, lng: -97.7502861, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "22:00"]],
                 4: [["11:00", "22:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://gueros.com/entrees-2/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "gt-street", name: "Street taco", dishType: "taco", prices: { direct: 4 } },
          { id: "gt-streetp", name: "Street taco plate (4)", dishType: "entree", prices: { direct: 20 } },
          { id: "gt-crispy", name: "Crispy taco plate (2)", dishType: "entree", prices: { direct: 21.4 } },
          { id: "gt-mole", name: "Enchiladas de mole", dishType: "entree", prices: { direct: 20.8 } },
          { id: "gt-burrito", name: "Burrito especial", dishType: "burrito", prices: { direct: 17.25 } },
          { id: "gt-tamale", name: "Tamale plate (3)", dishType: "entree", prices: { direct: 16.25 } },
          { id: "gt-tostada", name: "Tostada plato (2)", dishType: "entree", tags: ["vegetarian"], prices: { direct: 11.25 } },
          { id: "gt-fajita", name: "Steak or chicken fajitas for one", dishType: "entree", prices: { direct: 25 } },
          { id: "gt-fajita2", name: "Steak or chicken fajitas for two", dishType: "meal-for-2", portion: { serves: 2, source: "restaurant", note: "Menu says \"for two\"." }, prices: { direct: 45 } },
          { id: "gt-soda", name: "Soft drink", dishType: "drink", costDrivers: [], prices: { direct: 3 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South 1st location. Its site gives price ranges by filling: the higher price is used. Breakfast tacos are served all day.
        id: "el-tacorrido-sur", name: "El Tacorrido", neighborhood: "S 1st St", address: "2316 S 1st St, Austin, TX 78704", location: { lat: 30.2424727, lng: -97.7595827, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["07:00", "24:00"]], 1: [["07:00", "24:00"]], 2: [["07:00", "24:00"]], 3: [["07:00", "24:00"]],
                 4: [["07:00", "24:00"]], 5: [["07:00", "24:00"]], 6: [["07:00", "24:00"]] },
        sources: { website: "https://www.eltacorrido.com/location/el-tacorrido-sur/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "et-bt", meal: "breakfast", name: "Breakfast taco (up to three fillings)", dishType: "breakfast-taco", prices: { direct: 3.25 } },
          { id: "et-taco", name: "Taco", dishType: "taco", prices: { direct: 3.5 } },
          { id: "et-verduras", name: "Taco de verduras", dishType: "taco", tags: ["vegetarian"], prices: { direct: 3.75 } },
          { id: "et-torta", name: "Torta", dishType: "sandwich", prices: { direct: 9.5 } },
          { id: "et-hongos", name: "Torta de hongos (mushroom)", dishType: "sandwich", tags: ["vegetarian"], prices: { direct: 10.5 } },
          { id: "et-gordita", name: "Gordita", dishType: "small-plate", prices: { direct: 7.5 } },
          { id: "et-quesa", name: "Quesadilla", dishType: "small-plate", prices: { direct: 7.5 } },
          { id: "et-queso", name: "Queso blanco & chips", dishType: "queso", tags: ["vegetarian"], prices: { direct: 7 } },
          { id: "et-tea", name: "Iced tea", dishType: "drink", costDrivers: [], prices: { direct: 3 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Entrées come with rice, beans and a side.
        id: "cuba512", name: "Cuba512", neighborhood: "West Gate", address: "6800 West Gate Blvd, Suite 112, Austin, TX 78745", location: { lat: 30.2090073, lng: -97.8160037, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Cuban"],
        onApps: [],
        hours: { 0: [["11:00", "21:00"]], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "22:00"]],
                 4: [["11:00", "22:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://cuba512.com/menu/food/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "cu-cubano", name: "El Cubano sandwich", dishType: "sandwich", prices: { direct: 14.5 } },
          { id: "cu-chk", name: "Chicken sandwich", dishType: "sandwich", prices: { direct: 14 } },
          { id: "cu-guajiro", name: "Guajiro sandwich (vegetables and Swiss)", dishType: "sandwich", tags: ["vegetarian"], prices: { direct: 14 } },
          { id: "cu-ropa", name: "Ropa vieja", dishType: "entree", prices: { direct: 19 } },
          { id: "cu-lechon", name: "Lechón asado", dishType: "entree", prices: { direct: 19.5 } },
          { id: "cu-fricase", name: "Pollo fricasé", dishType: "entree", prices: { direct: 17 } },
          { id: "cu-tilapia", name: "Tilapia frita", dishType: "entree", prices: { direct: 15.5 } },
          { id: "cu-empanada", name: "Empanada (1)", dishType: "starter", prices: { direct: 4.75 } },
          { id: "cu-soda", name: "Soda", dishType: "drink", costDrivers: [], prices: { direct: 3.5 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Slaughter stand, open 24 hours. One menu for all its stands. Breakfast is served until 11 am.
        id: "p-terrys-slaughter", name: "P. Terry's Burger Stand", neighborhood: "Slaughter & I-35", address: "8600 S I-35 Frontage Rd, Austin, TX 78748", location: { lat: 30.1717064, lng: -97.7840404, source: "OpenStreetMap, 2026-12-29" },
        group: "burgers", cuisines: ["Burgers"],
        onApps: [],
        hours: { 0: [["00:00", "24:00"]], 1: [["00:00", "24:00"]], 2: [["00:00", "24:00"]], 3: [["00:00", "24:00"]],
                 4: [["00:00", "24:00"]], 5: [["00:00", "24:00"]], 6: [["00:00", "24:00"]] },
        breakfastUntil: "11:00",
        sources: { website: "https://pterrys.com/menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pt-egg", meal: "breakfast", name: "Bacon or sausage egg burger", dishType: "burger-small", prices: { direct: 3.5 } },
          { id: "pt-ham", name: "Hamburger", dishType: "burger-small", prices: { direct: 3.1 } },
          { id: "pt-cheese", name: "Cheeseburger", dishType: "burger-small", prices: { direct: 3.65 } },
          { id: "pt-double", name: "Double cheeseburger", dishType: "burger", prices: { direct: 5.25 } },
          { id: "pt-chk", name: "Chicken burger", dishType: "burger", prices: { direct: 5.1 } },
          { id: "pt-crispy", name: "Crispy chicken burger", dishType: "burger", prices: { direct: 5.1 } },
          { id: "pt-veggie", name: "Veggie burger", dishType: "burger-small", tags: ["vegetarian"], prices: { direct: 4.85 } },
          { id: "pt-bites", name: "Crispy chicken bites", dishType: "small-plate", prices: { direct: 5 } },
          { id: "pt-fries", name: "Fries", dishType: "fries", prices: { direct: 2.3 } },
          { id: "pt-soda", name: "Soft drink, small", dishType: "drink", costDrivers: [], prices: { direct: 2.05 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South location. After 10 pm it's the drive-through window only.
        id: "bamboo-bistro-south", name: "Bamboo Bistro", neighborhood: "West Gate", address: "6818 West Gate Blvd, Austin, TX 78745", location: { lat: 30.207698, lng: -97.815631, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Chinese", "Thai"],
        onApps: [],
        hours: { 0: [["00:00", "03:30"], ["10:30", "24:00"]], 1: [["00:00", "03:30"], ["10:30", "24:00"]], 2: [["00:00", "02:30"], ["10:30", "24:00"]], 3: [["00:00", "02:30"], ["10:30", "24:00"]],
                 4: [["00:00", "02:30"], ["10:30", "24:00"]], 5: [["00:00", "02:30"], ["10:30", "24:00"]], 6: [["00:00", "03:30"], ["10:30", "24:00"]] },
        sources: { website: "https://www.bamboobistroonline.com/menu?location=south", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "bb-mongolian", name: "Mongolian", dishType: "entree", prices: { direct: 13.75 } },
          { id: "bb-sesame", name: "Sesame chicken", dishType: "entree", prices: { direct: 13.75 } },
          { id: "bb-basil", name: "Thai basil", dishType: "entree", prices: { direct: 13.75 } },
          { id: "bb-friedrice", name: "Fried rice", dishType: "entree", prices: { direct: 13.75 } },
          { id: "bb-lomein", name: "Lo mein", dishType: "noodle-bowl", prices: { direct: 13.75 } },
          { id: "bb-padthai", name: "Pad Thai", dishType: "noodle-bowl", prices: { direct: 13.75 } },
          { id: "bb-ramen", name: "Spicy ramen", dishType: "noodle-bowl", prices: { direct: 13.75 } },
          { id: "bb-eggroll", name: "Chicken egg roll (1)", dishType: "spring-rolls", prices: { direct: 1.99 } },
          { id: "bb-potsticker", name: "Potstickers (6)", dishType: "small-plate", prices: { direct: 7.95 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. The menu doesn't give pizza sizes in inches. Weekday lunch specials are left out.
        id: "pinthouse-south-lamar", name: "Pinthouse Pizza", neighborhood: "S Lamar", address: "4236 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.236078, lng: -97.7958665, source: "OpenStreetMap, 2026-12-29" },
        group: "pizza", cuisines: ["Pizza"],
        onApps: [],
        hours: { 0: [["11:00", "22:00"]], 1: [["11:00", "22:00"]], 2: [["11:00", "22:00"]], 3: [["11:00", "22:00"]],
                 4: [["11:00", "22:00"]], 5: [["11:00", "23:00"]], 6: [["11:00", "23:00"]] },
        sources: { website: "https://pinthouse.com/pizza-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pz-byo-s", name: "Cheese pizza, small", dishType: "pizza-small", tags: ["vegetarian"], prices: { direct: 10.75 } },
          { id: "pz-byo-l", name: "Cheese pizza, large", dishType: "pizza-large", tags: ["vegetarian"], prices: { direct: 18.5 } },
          { id: "pz-pep-s", name: "Pepperoni & Basil pizza, small", dishType: "pizza-small", prices: { direct: 13.25 } },
          { id: "pz-pep-l", name: "Pepperoni & Basil pizza, large", dishType: "pizza-large", prices: { direct: 23.5 } },
          { id: "pz-works-l", name: "The Works pizza, large", dishType: "pizza-large", prices: { direct: 25 } },
          { id: "pz-hoe-l", name: "The Hoe Down pizza, large", dishType: "pizza-large", prices: { direct: 24 } },
          { id: "pz-caesar", name: "Caesar salad", dishType: "small-plate", prices: { direct: 11.5 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Lamar location, dinner menu.
        id: "maudies-too", name: "Maudie's Tex-Mex", neighborhood: "S Lamar", address: "1212 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.254737, lng: -97.762631, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["08:00", "21:30"]], 1: [["08:00", "21:30"]], 2: [["08:00", "21:30"]], 3: [["08:00", "21:30"]],
                 4: [["08:00", "21:30"]], 5: [["08:00", "22:00"]], 6: [["08:00", "22:00"]] },
        sources: { website: "https://www.maudies.com/dinner", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "md-josie", name: "Josie's enchiladas (2 cheese)", dishType: "entree", prices: { direct: 12.5 } },
          { id: "md-perfecto", name: "Enchiladas Perfecto (3 cheese)", dishType: "entree", prices: { direct: 14.5 } },
          { id: "md-tomatillo", name: "Chicken tomatillo enchiladas", dishType: "entree", prices: { direct: 13.5 } },
          { id: "md-regular", name: "Regular dinner (taco and two enchiladas)", dishType: "entree", prices: { direct: 14.5 } },
          { id: "md-ruthann", name: "Chicken burritos (2)", dishType: "entree", prices: { direct: 13.5 } },
          { id: "md-guisada", name: "Carne guisada burritos (2)", dishType: "entree", prices: { direct: 13.5 } },
          { id: "md-relleno", name: "Beef chile relleno with rice and beans", dishType: "entree", prices: { direct: 15 } },
          { id: "md-kids", name: "Kids' burger", dishType: "kids-meal", kidsOnly: true, prices: { direct: 7 } },
          { id: "md-soda", name: "Soda", dishType: "drink", costDrivers: [], prices: { direct: 3.25 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South First location. Dine-in starts at 11 am; to-go starts at 8. Breakfast is served until 11 am. Grilled meals come with rice and beans.
        id: "fresas-south-first", name: "Fresa's", neighborhood: "S 1st St", address: "1703 S 1st St, Austin, TX 78704", location: { lat: 30.247894, lng: -97.755324, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["08:00", "22:00"]], 1: [["08:00", "22:00"]], 2: [["08:00", "22:00"]], 3: [["08:00", "22:00"]],
                 4: [["08:00", "22:00"]], 5: [["08:00", "22:00"]], 6: [["08:00", "22:00"]] },
        breakfastUntil: "11:00",
        wholeDollars: true, // its menu prints prices like "14", with no $ sign (scripts/menu-watch.js)
        sources: { website: "https://www.fresaschicken.com/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "fr-bt", meal: "breakfast", name: "Breakfast taco (bacon, egg & cheese)", dishType: "breakfast-taco", prices: { direct: 3.85 } },
          { id: "fr-margie", meal: "breakfast", name: "The Margie breakfast taco (brisket)", dishType: "breakfast-taco", prices: { direct: 4.85 } },
          { id: "fr-fresa", name: "La Fresa chicken taco", dishType: "taco", prices: { direct: 5.65 } },
          { id: "fr-rey", name: "El Rey brisket taco", dishType: "taco", prices: { direct: 7.95 } },
          { id: "fr-super", name: "Super Bol (chicken)", dishType: "entree", prices: { direct: 15 } },
          { id: "fr-joya", name: "La Joya chicken wrap", dishType: "burrito", prices: { direct: 14 } },
          { id: "fr-gringa", name: "La Gringa quesadilla", dishType: "small-plate", prices: { direct: 12 } },
          { id: "fr-qtr", name: "Quarter grilled chicken with rice and beans", dishType: "entree", prices: { direct: 12 } },
          { id: "fr-half", name: "Half grilled chicken with rice and beans", dishType: "entree", portion: { serves: 1, source: "restaurant", note: "Menu says serves 1-2." }, prices: { direct: 22 } },
          { id: "fr-whole", name: "Whole grilled chicken with rice and beans", dishType: "meal-for-2", portion: { serves: 2, source: "restaurant", note: "Menu says serves 2-4." }, prices: { direct: 38 } },
          { id: "fr-queso", name: "Classic queso", dishType: "queso", tags: ["vegetarian"], prices: { direct: 12 } },
          { id: "fr-kids-bol", name: "Kid's Bol", dishType: "kids-meal", kidsOnly: true, prices: { direct: 8 } },
          { id: "fr-kids-quesa", name: "Kid's cheese quesadilla", dishType: "kids-meal", kidsOnly: true, tags: ["vegetarian"], prices: { direct: 6 } },
          { id: "fr-tea", name: "Iced tea", dishType: "drink", costDrivers: [], prices: { direct: 3 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. The menu doesn't give a pizza size.
        id: "dovetail-pizza", name: "Dovetail Pizza", neighborhood: "S 1st St", address: "1816 S 1st St, Austin, TX 78704", location: { lat: 30.2468373, lng: -97.7564356, source: "OpenStreetMap, 2026-12-29" },
        group: "pizza", cuisines: ["Pizza", "Italian"],
        onApps: [],
        hours: { 0: [["12:00", "22:00"]], 1: [["12:00", "22:00"]], 2: [["12:00", "22:00"]], 3: [["12:00", "22:00"]],
                 4: [["12:00", "22:00"]], 5: [["12:00", "23:00"]], 6: [["12:00", "23:00"]] },
        sources: { website: "https://dovetailpizza.com/austin-bouldin-creek-dovetail-pizza-and-bar-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "dv-cheese", name: "Cheese pizza", dishType: "pizza-house", tags: ["vegetarian"], prices: { direct: 19 } },
          { id: "dv-pep", name: "Pepperoni pizza", dishType: "pizza-house", prices: { direct: 22 } },
          { id: "dv-supreme", name: "Dovetail Supreme pizza", dishType: "pizza-house", prices: { direct: 25 } },
          { id: "dv-spag", name: "Spaghetti & meatball", dishType: "entree", prices: { direct: 21 } },
          { id: "dv-alfredo", name: "Chicken, shrimp or mushroom Alfredo", dishType: "entree", prices: { direct: 21 } },
          { id: "dv-parm", name: "Chicken parm", dishType: "entree", prices: { direct: 19 } },
          { id: "dv-sand", name: "Mortadella & burrata sandwich", dishType: "sandwich", prices: { direct: 19 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Lamar menu. Its site's Uber Eats link is for the Domain location, so no app is listed. Dishes served only after 4 pm and the lunch special are left out.
        id: "loro-south-lamar", name: "Loro", neighborhood: "S Lamar", address: "2115 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.2478111, lng: -97.7712879, source: "OpenStreetMap, 2026-12-29" },
        group: "bbq", cuisines: ["Barbecue"],
        onApps: [],
        hours: { 0: [["11:00", "22:00"]], 1: [["11:00", "22:00"]], 2: [["11:00", "22:00"]], 3: [["11:00", "22:00"]],
                 4: [["11:00", "22:00"]], 5: [["11:00", "23:00"]], 6: [["11:00", "23:00"]] },
        sources: { website: "https://www.loroeats.com/locations/austin/south-lamar/menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "lo-tofu", name: "Crispy Szechuan tofu bowl", dishType: "entree", prices: { direct: 14.25 } },
          { id: "lo-curry", name: "Malaysian curry chicken bowl", dishType: "entree", prices: { direct: 14.95 } },
          { id: "lo-pork", name: "Char siew pork belly bowl", dishType: "entree", prices: { direct: 15.5 } },
          { id: "lo-brisketb", name: "Chopped smoked brisket bowl", dishType: "entree", prices: { direct: 18.75 } },
          { id: "lo-brisket", name: "Smoked brisket sandwich", dishType: "sandwich", prices: { direct: 15.95 } },
          { id: "lo-chk", name: "Crispy chicken sandwich", dishType: "sandwich", prices: { direct: 13.75 } },
          { id: "lo-burger", name: "Loro cheeseburger", dishType: "burger", prices: { direct: 14.95 } },
          { id: "lo-potato", name: "Crispy potatoes", dishType: "bbq-side", prices: { direct: 7.95 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Also a hookah lounge (21 and over in the lounge). Plates come with two sides.
        id: "mezze-cafe", name: "Mezze Cafe", neighborhood: "W Oltorf", address: "504 W Oltorf St, Austin, TX 78704", location: { lat: 30.2416821, lng: -97.7581999, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Middle Eastern"],
        onApps: [],
        hours: { 0: [["00:00", "02:00"], ["11:00", "24:00"]], 1: [["11:00", "24:00"]], 2: [["00:00", "02:00"], ["11:00", "24:00"]], 3: [["11:00", "24:00"]],
                 4: [["11:00", "24:00"]], 5: [["11:00", "24:00"]], 6: [["00:00", "02:00"], ["11:00", "24:00"]] },
        sources: { website: "https://www.mezzecafeaustin.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "mz-chkwrap", name: "Chicken shawarma wrap", dishType: "sandwich", prices: { direct: 12.99 } },
          { id: "mz-falwrap", name: "Falafel wrap", dishType: "sandwich", tags: ["vegetarian"], prices: { direct: 12.99 } },
          { id: "mz-gyrowrap", name: "Gyro wrap", dishType: "sandwich", prices: { direct: 13.99 } },
          { id: "mz-chkplate", name: "Chicken shawarma plate", dishType: "entree", prices: { direct: 18.99 } },
          { id: "mz-falplate", name: "Falafel plate", dishType: "entree", tags: ["vegetarian"], prices: { direct: 17.99 } },
          { id: "mz-gyroplate", name: "Gyro plate", dishType: "entree", prices: { direct: 19.99 } },
          { id: "mz-salad", name: "Chicken shawarma salad", dishType: "entree", prices: { direct: 14.99 } },
          { id: "mz-hummus", name: "Hummus with pita", dishType: "starter", tags: ["vegetarian"], prices: { direct: 7.49 } },
          { id: "mz-soda", name: "Soft drink", dishType: "drink", costDrivers: [], prices: { direct: 2.49 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Main plates only: the enchilada and taco prices on its site are for lunch, so they're left out.
        id: "sazon", name: "Sazón", neighborhood: "S Lamar", address: "1816 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.2499685, lng: -97.7670565, source: "OpenStreetMap, 2026-12-29" },
        group: "tacos", cuisines: ["Mexican"],
        onApps: [],
        hours: { 0: [["10:00", "18:00"]], 1: [["11:00", "21:00"]], 2: [["11:00", "21:00"]], 3: [["11:00", "21:00"]],
                 4: [["11:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["10:00", "22:00"]] },
        sources: { website: "https://sazonaustin.com/austin-south-lamar-sazon-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "sz-migas", meal: "breakfast", name: "Migas", dishType: "entree", prices: { direct: 8.99 } },
          { id: "sz-chila", meal: "breakfast", name: "Chilaquiles", dishType: "entree", prices: { direct: 10.79 } },
          { id: "sz-carnitas", name: "Carnitas Michoacanas", dishType: "entree", prices: { direct: 13.79 } },
          { id: "sz-mole", name: "Mole casero con pollo", dishType: "entree", prices: { direct: 14.29 } },
          { id: "sz-cochinita", name: "Cochinita pibil", dishType: "entree", prices: { direct: 15.29 } },
          { id: "sz-relleno", name: "Chile relleno", dishType: "entree", prices: { direct: 16.79 } },
          { id: "sz-fajita", name: "Chicken fajitas", dishType: "entree", prices: { direct: 16.99 } },
          { id: "sz-queso", name: "Queso Gringo, small", dishType: "queso", tags: ["vegetarian"], prices: { direct: 7.99 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Slaughter shop. One menu for all its shops.
        id: "thundercloud-slaughter", name: "ThunderCloud Subs", neighborhood: "W Slaughter", address: "1807 W Slaughter Ln, Suite 500, Austin, TX 78748", location: { lat: 30.1713079, lng: -97.8231381, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Sandwiches"],
        onApps: [],
        hours: { 0: [["11:00", "20:30"]], 1: [["10:30", "21:00"]], 2: [["10:30", "21:00"]], 3: [["10:30", "21:00"]],
                 4: [["10:30", "21:00"]], 5: [["10:30", "21:00"]], 6: [["10:30", "21:00"]] },
        sources: { website: "https://thundercloud.com/main-menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "ts-turkey-s", name: "Turkey sub, small", dishType: "sub-small", prices: { direct: 5.75 } },
          { id: "ts-turkey-l", name: "Turkey sub, large", dishType: "sandwich", prices: { direct: 7.25 } },
          { id: "ts-ham-l", name: "Ham sub, large", dishType: "sandwich", prices: { direct: 6.25 } },
          { id: "ts-club-l", name: "The Club sub, large", dishType: "sandwich", prices: { direct: 8 } },
          { id: "ts-ny-l", name: "N.Y. Italian sub, large", dishType: "sandwich", prices: { direct: 7.5 } },
          { id: "ts-veggie-l", name: "Veggie Delite sub, large", dishType: "sandwich", tags: ["vegetarian"], prices: { direct: 8.25 } },
          { id: "ts-meatball-l", name: "Meatball sub, large", dishType: "sandwich", prices: { direct: 6.25 } },
          { id: "ts-kids", name: "Kid's Choice: mini sub, cookie and juice", dishType: "kids-meal", kidsOnly: true, includesDrink: true, prices: { direct: 4.5 } },
          { id: "ts-chips", name: "Chips", dishType: "starter", prices: { direct: 1.7 } },
          { id: "ts-soda", name: "Soda or tea, small", dishType: "drink", costDrivers: [], prices: { direct: 2.25 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Lamar location. Happy-hour prices are left out.
        id: "uncle-nickys", name: "Uncle Nicky's", neighborhood: "S Lamar", address: "2121 S Lamar Blvd, Suite 100, Austin, TX 78704", location: { lat: 30.2476543, lng: -97.7719211, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Italian", "Sandwiches"],
        onApps: [],
        hours: { 0: [["10:00", "22:00"]], 1: [["10:00", "22:00"]], 2: [["10:00", "22:00"]], 3: [["10:00", "22:00"]],
                 4: [["10:00", "22:00"]], 5: [["10:00", "22:00"]], 6: [["10:00", "22:00"]] },
        wholeDollars: true, // its menu prints prices like "14", with no $ sign (scripts/menu-watch.js)
        sources: { website: "https://unclenickys.com/menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "un-turkey", name: "Turkey pesto sandwich", dishType: "sandwich", prices: { direct: 15 } },
          { id: "un-parm", name: "Chicken parm sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "un-mambo", name: "Mambo Italian sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "un-pesto", name: "Basil pesto pasta", dishType: "entree", prices: { direct: 17 } },
          { id: "un-lasagna", name: "Nicky's lasagna", dishType: "entree", prices: { direct: 18 } },
          { id: "un-spag", name: "Spaghetti & meatballs", dishType: "entree", prices: { direct: 19 } },
          { id: "un-focaccia", name: "Focaccia", dishType: "bread-side", prices: { direct: 5 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Lamar location, which closes in the afternoon.
        id: "bird-bird-biscuit", name: "Bird Bird Biscuit", neighborhood: "S Lamar", address: "2121 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.2474561, lng: -97.7718377, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Breakfast", "Sandwiches"],
        onApps: [],
        hours: { 0: [["07:30", "15:00"]], 1: [["07:30", "14:00"]], 2: [["07:30", "14:00"]], 3: [["07:30", "14:00"]],
                 4: [["07:30", "14:00"]], 5: [["07:30", "14:00"]], 6: [["07:30", "15:00"]] },
        sources: { website: "https://www.birdbirdbiscuit.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "bi-bacon", meal: "breakfast", name: "Bird Bird Bacon biscuit (bacon, egg, cheddar)", dishType: "sandwich", prices: { direct: 9.75 } },
          { id: "bi-lovely", meal: "breakfast", name: "Lovely Day biscuit (chicken sausage, egg)", dishType: "sandwich", prices: { direct: 9.75 } },
          { id: "bi-little", meal: "breakfast", name: "Little Bird biscuit (egg, cheddar)", dishType: "sandwich", tags: ["vegetarian"], prices: { direct: 7.5 } },
          { id: "bi-queen", name: "Queen Beak chicken biscuit", dishType: "sandwich", prices: { direct: 11.5 } },
          { id: "bi-fire", name: "Firebird spicy chicken biscuit", dishType: "sandwich", prices: { direct: 12 } },
          { id: "bi-theo", name: "Theodore chicken biscuit (bacon, BBQ)", dishType: "sandwich", prices: { direct: 12 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Congress location. Its site links its DoorDash page. Some poke styles cost $2-3 more, not counted.
        id: "poke-poke", name: "Poke-Poke", neighborhood: "S Congress", address: "3100 S Congress Ave, Suite A, Austin, TX 78704", location: { lat: 30.2317864, lng: -97.7592054, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Hawaiian"],
        onApps: ["doordash"],
        hours: { 0: [["11:00", "20:00"]], 1: [["11:00", "20:00"]], 2: [["11:00", "20:00"]], 3: [["11:00", "20:00"]],
                 4: [["11:00", "20:00"]], 5: [["11:00", "20:00"]], 6: [["11:00", "20:00"]] },
        sources: { website: "https://poke-poke.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pk-ahi1", name: "Ahi poke bowl, 1 scoop", dishType: "small-plate", prices: { direct: 11 } },
          { id: "pk-ahi2", name: "Ahi poke bowl, 2 scoops", dishType: "entree", prices: { direct: 15 } },
          { id: "pk-sal1", name: "Salmon poke bowl, 1 scoop", dishType: "small-plate", prices: { direct: 13 } },
          { id: "pk-sal2", name: "Salmon poke bowl, 2 scoops", dishType: "entree", prices: { direct: 17 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. South Lamar location. One menu for all its locations. Weekday lunch specials are left out.
        id: "pluckers-south-lamar", name: "Pluckers Wing Bar", neighborhood: "S Lamar", address: "3909 S Lamar Blvd, Austin, TX 78704", location: { lat: 30.236733, lng: -97.7908405, source: "OpenStreetMap, 2026-12-29" },
        group: "burgers", cuisines: ["Wings", "Burgers"],
        onApps: [],
        hours: { 0: [["11:00", "24:00"]], 1: [["11:00", "24:00"]], 2: [["11:00", "24:00"]], 3: [["11:00", "24:00"]],
                 4: [["11:00", "24:00"]], 5: [["11:00", "24:00"]], 6: [["11:00", "24:00"]] },
        sources: { website: "https://www.pluckers.com/menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "pl-5", name: "5-wing combo with a side", dishType: "small-plate", prices: { direct: 13 } },
          { id: "pl-10", name: "10-wing combo with a side", dishType: "entree", prices: { direct: 20.75 } },
          { id: "pl-tenders", name: "Jumbo tenders basket", dishType: "entree", prices: { direct: 16 } },
          { id: "pl-burger", name: "Boring Burger", dishType: "burger", prices: { direct: 15.5 } },
          { id: "pl-bypass", name: "The Bypass Burger (bacon, cheese)", dishType: "burger", prices: { direct: 15.5 } },
          { id: "pl-chk", name: "Buffalo chicken sandwich", dishType: "sandwich", prices: { direct: 16.5 } },
          { id: "pl-grilled", name: "Mom's grilled cheese", dishType: "sandwich", prices: { direct: 11 } },
          { id: "pl-cobb", name: "Blue cheese chicken cobb salad", dishType: "entree", prices: { direct: 15 } },
          { id: "pl-queso", name: "Chips & queso", dishType: "queso", tags: ["vegetarian"], prices: { direct: 8.5 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Closes in the afternoon. Burgers and sandwiches come with a side.
        id: "austin-java", name: "Austin Java", neighborhood: "Menchaca Rd", address: "5404 Menchaca Rd, Austin, TX 78745", location: { lat: 30.2175575, lng: -97.7966867, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Breakfast", "American"],
        onApps: [],
        hours: { 0: [["07:00", "15:00"]], 1: [["07:00", "14:00"]], 2: [["07:00", "14:00"]], 3: [["07:00", "14:00"]],
                 4: [["07:00", "14:00"]], 5: [["07:00", "14:00"]], 6: [["07:00", "15:00"]] },
        sources: { website: "https://austinjava.com/food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "aj-bt", meal: "breakfast", name: "Breakfast taco", dishType: "breakfast-taco", prices: { direct: 4.75 } },
          { id: "aj-trad", meal: "breakfast", name: "Traditional breakfast", dishType: "entree", prices: { direct: 12 } },
          { id: "aj-migas", meal: "breakfast", name: "Migas", dishType: "entree", tags: ["vegetarian"], prices: { direct: 12 } },
          { id: "aj-pancake", meal: "breakfast", name: "Buttermilk pancakes (3)", dishType: "entree", tags: ["vegetarian"], prices: { direct: 10 } },
          { id: "aj-burger", name: "Build your own burger with a side", dishType: "burger", prices: { direct: 14 } },
          { id: "aj-chk", name: "Chicken sandwich with a side", dishType: "sandwich", prices: { direct: 13.5 } },
          { id: "aj-club", name: "Club sandwich with a side", dishType: "sandwich", prices: { direct: 14 } },
          { id: "aj-blt", name: "BLT with a side", dishType: "sandwich", prices: { direct: 12 } },
          { id: "aj-tacos", name: "Chicken taco plate (2)", dishType: "entree", prices: { direct: 13 } },
          { id: "aj-quesa", name: "Cheese quesadilla", dishType: "small-plate", tags: ["vegetarian"], prices: { direct: 9.25 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. House specialties, served with white rice. The page is undated (footer says 2019). Nick: confirm on a visit. Parties of 5 or more get a 15% gratuity added, not counted.
        id: "first-wok", name: "1st Wok", neighborhood: "W Stassney", address: "603 W Stassney Ln, Austin, TX 78745", location: { lat: 30.207851, lng: -97.7810104, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Chinese"],
        onApps: [],
        hours: { 0: [["12:00", "21:30"]], 1: [["11:00", "15:00"], ["16:30", "21:30"]], 2: [["11:00", "15:00"], ["16:30", "21:30"]], 3: [["11:00", "15:00"], ["16:30", "21:30"]],
                 4: [["11:00", "15:00"], ["16:30", "21:30"]], 5: [["11:00", "21:30"]], 6: [["11:00", "21:30"]] },
        sources: { website: "https://1stwoktx.com/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "fw-tso", name: "General Tso's chicken", dishType: "entree", prices: { direct: 12.95 } },
          { id: "fw-sesame", name: "Sesame chicken", dishType: "entree", prices: { direct: 12.95 } },
          { id: "fw-orange", name: "Orange flavored chicken", dishType: "entree", prices: { direct: 12.95 } },
          { id: "fw-lover", name: "Lover's Nest (beef and chicken)", dishType: "entree", prices: { direct: 12.25 } },
          { id: "fw-hunan", name: "Hunan shrimp", dishType: "entree", prices: { direct: 12.75 } },
          { id: "fw-sesbeef", name: "Sesame beef", dishType: "entree", prices: { direct: 13.75 } },
          { id: "fw-triple", name: "Triple Crown (beef, chicken, shrimp)", dishType: "entree", prices: { direct: 13.75 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Its site links its DoorDash and Uber Eats pages. Opens at 3 pm Monday to Thursday. The menu doesn't give a pizza size.
        id: "its-italian", name: "It's Italian Cucina", neighborhood: "S Lamar", address: "1500 S Lamar Blvd, Suite 110, Austin, TX 78704", location: { lat: 30.2525756, lng: -97.7642578, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Italian", "Pizza"],
        onApps: ["doordash", "ubereats"],
        hours: { 0: [["11:00", "21:00"]], 1: [["15:00", "21:00"]], 2: [["15:00", "21:00"]], 3: [["15:00", "21:00"]],
                 4: [["15:00", "21:00"]], 5: [["11:00", "22:00"]], 6: [["11:00", "22:00"]] },
        sources: { website: "https://itsitaliancucina.com/austin-south-lamar-its-italian-cucina-northern-italian-restaurant-food-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "ii-fett", name: "Fettuccine vegetali", dishType: "entree", prices: { direct: 18 } },
          { id: "ii-gnocchi", name: "Gnocchi with vodka sauce", dishType: "entree", prices: { direct: 20 } },
          { id: "ii-lasagna", name: "Lasagna", dishType: "entree", prices: { direct: 22 } },
          { id: "ii-rig", name: "Rigatoni with meatballs", dishType: "entree", prices: { direct: 23 } },
          { id: "ii-marg", name: "Margherita pizza", dishType: "pizza-house", tags: ["vegetarian"], prices: { direct: 19 } },
          { id: "ii-cap", name: "Capricciosa pizza", dishType: "pizza-house", prices: { direct: 16 } },
          { id: "ii-parm", name: "Chicken parmigiana", dishType: "entree", prices: { direct: 28 } },
          { id: "ii-foc", name: "Focaccia", dishType: "bread-side", prices: { direct: 6 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Dinner menu and hours only (weekend brunch has its own menu). Its site links its DoorDash and Uber Eats pages.
        id: "greek-bar", name: "The Greek Bar", neighborhood: "E Oltorf", address: "534 E Oltorf St, Austin, TX 78704", location: { lat: 30.2371474, lng: -97.7496672, source: "OpenStreetMap, 2026-12-29" },
        group: "plates", cuisines: ["Greek"],
        onApps: ["doordash", "ubereats"],
        hours: { 0: [["16:00", "22:00"]], 1: [], 2: [["16:00", "22:00"]], 3: [["16:00", "22:00"]],
                 4: [["16:00", "22:00"]], 5: [["16:00", "22:00"]], 6: [["16:00", "22:00"]] },
        sources: { website: "https://www.thegreekbar.com/dinner-menu", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "gb-pork", name: "Pork skewer with rice", dishType: "entree", prices: { direct: 21 } },
          { id: "gb-chk", name: "Chicken skewer with rice", dishType: "entree", prices: { direct: 22 } },
          { id: "gb-veg", name: "Vegetable skewer with rice", dishType: "entree", tags: ["vegetarian"], prices: { direct: 19 } },
          { id: "gb-lamb", name: "Lamb skewer with rice", dishType: "entree", prices: { direct: 24 } },
          { id: "gb-mouss", name: "Moussaka", dishType: "entree", prices: { direct: 22 } },
          { id: "gb-pita", name: "Pork mini pita", dishType: "small-plate", prices: { direct: 14 } },
          { id: "gb-salad", name: "Greek salad", dishType: "small-plate", tags: ["vegetarian"], prices: { direct: 17 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Sister restaurant of Moreno Burger Co. Opens at 9 am on weekends for breakfast, which isn't on file.
        id: "morenos-bbq", name: "Moreno Barbecue", neighborhood: "Southpark Meadows", address: "9900 S I-35 Frontage Rd, Suite M700, Austin, TX 78748", location: { lat: 30.1583844, lng: -97.7924239, source: "OpenStreetMap, 2026-12-29" },
        group: "bbq", cuisines: ["Barbecue"],
        onApps: [],
        hours: { 0: [["11:30", "19:00"]], 1: [], 2: [], 3: [["11:00", "20:00"]],
                 4: [["11:00", "20:00"]], 5: [["11:00", "20:00"]], 6: [["11:30", "20:00"]] },
        sources: { website: "https://www.morenobbq.com/menus", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "mq-plate1", name: "Plate: 1 meat (1/3 lb) and 2 sides", dishType: "entree", prices: { direct: 21.5 } },
          { id: "mq-plate2", name: "Plate: 2 meats (1/2 lb) and 2 sides", dishType: "entree", prices: { direct: 28.5 } },
          { id: "mq-brisket", name: "Brisket sandwich", dishType: "sandwich", prices: { direct: 17 } },
          { id: "mq-pork", name: "Pulled pork sandwich", dishType: "sandwich", prices: { direct: 15 } },
          { id: "mq-sausage", name: "Sausage sandwich", dishType: "sandwich", prices: { direct: 14.5 } },
          { id: "mq-taco", name: "Brisket taco", dishType: "taco-large", prices: { direct: 9.75 } },
          { id: "mq-side", name: "Side (8 oz)", dishType: "bbq-side", prices: { direct: 5 } },
          { id: "mq-fries", name: "Fries", dishType: "fries", prices: { direct: 3.5 } }
        ]
      },
      {
        // Read from the restaurant's own website on 2026-12-29. Dinner menu and hours only (weekend brunch has its own menu). Nigiri, sashimi and larger platters are left out.
        id: "lucky-robot", name: "Lucky Robot", neighborhood: "S Congress", address: "1303 S Congress Ave, Austin, TX 78704", location: { lat: 30.2508288, lng: -97.7489794, source: "OpenStreetMap, 2026-12-29" },
        group: "asian", cuisines: ["Japanese"],
        onApps: [],
        hours: { 0: [["16:30", "21:30"]], 1: [["16:30", "21:30"]], 2: [["16:30", "21:30"]], 3: [["16:30", "21:30"]],
                 4: [["16:30", "21:30"]], 5: [["16:30", "22:00"]], 6: [["16:30", "22:00"]] },
        sources: { website: "https://luckyrobotatx.com/main-menu/", toast: null, instagram: null, facebook: null, do512: null },
        lastChecked: "2026-12-29", verifiedBy: null, rating: null,
        channelFees: {},
        items: [
          { id: "lr-ramen", name: "Robot Ramen (pork)", dishType: "noodle-bowl", prices: { direct: 18 } },
          { id: "lr-tantan", name: "Tantan Ramen (vegan)", dishType: "noodle-bowl", tags: ["vegan", "vegetarian"], prices: { direct: 16 } },
          { id: "lr-karaage", name: "Chicken karaage", dishType: "small-plate", prices: { direct: 15 } },
          { id: "lr-spider", name: "Spider roll", dishType: "small-plate", prices: { direct: 15 } },
          { id: "lr-nashi", name: "Nashi salmon roll", dishType: "small-plate", prices: { direct: 16 } },
          { id: "lr-veg", name: "Veggiepillar roll", dishType: "small-plate", tags: ["vegan", "vegetarian"], prices: { direct: 17 } },
          { id: "lr-dump", name: "Pork & ginger dumplings", dishType: "starter", prices: { direct: 12 } },
          { id: "lr-bao", name: "Pork belly bao bun", dishType: "starter", prices: { direct: 9 } }
        ]
      }
    ]
  };
});
