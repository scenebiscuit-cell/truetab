/*
 * REAL DATA: South Austin (78745 and next door: 78748, 78704). Menu prices copied by hand from each restaurant's own website
 * or its own Toast ordering page on 2026-11-22 (Bee Dumpling: its own site, 2026-11-23;
 * the seven added 2026-12-29: their own sites). Each restaurant lists its source.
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
      "bread-side":       { label: "Garlic bread",              group: "pizza",   defaultServes: 0 },
      "sandwich":         { label: "Sandwich or sub",           group: "plates",  defaultServes: 1 },
      "bbq-side":         { label: "Barbecue side",             group: "bbq",     defaultServes: 0 },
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
        hours: null,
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
      }
    ]
  };
});
