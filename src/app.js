/* TrueTab page script: the only file that touches the page. Math lives in engine.js. */
(function () {
  const data = window.MENU_DATA;
  const M = window.TrueTab;
  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + n.toFixed(2);

  // Build an element safely (text is always set as text, never as HTML).
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") node.className = v;
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  const STATUS = {
    fits: { text: "Fits budget", cls: "tag-fits" },
    "just-over": { text: "Just over", cls: "tag-just-over" },
    over: { text: "Over budget", cls: "tag-over" }
  };

  /* ---------- Headline types itself in ---------- */
  // Each letter becomes a span that appears on a delay (CSS does the timing), then the marker underlines "actually".
  (function typeHeadline() {
    const h1 = document.querySelector(".hero h1");
    if (!h1 || !document.documentElement.classList.contains("type-in")) return;
    h1.setAttribute("aria-label", h1.textContent);
    let i = 0;
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const t of texts) {
      const frag = document.createDocumentFragment();
      for (const ch of t.data) {
        if (ch === " ") { frag.append(" "); i++; continue; }
        const s = el("span", { class: "ch", "aria-hidden": "true" }, ch);
        s.style.setProperty("--i", i++);
        frag.append(s);
      }
      t.replaceWith(frag);
    }
    h1.style.setProperty("--n", i);
    h1.classList.add("typed");
  })();

  /* ---------- Theme ---------- */
  const themeBtn = $("theme-toggle");
  // An icon button (moon in light, sun in dark); its label says what it switches to.
  function syncThemeButton() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const label = dark ? "Light theme" : "Dark theme";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.setAttribute("title", label);
    themeBtn.setAttribute("aria-pressed", String(dark));
  }
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("truetab-theme", next); } catch (e) {}
    syncThemeButton();
  });
  syncThemeButton();

  /* ---------- Report a problem (footer) ---------- */
  const reportUrl = M.photoFormLink(data.supportForm, "", []);
  if (reportUrl) {
    $("report-link").href = reportUrl;
    $("report-wrap").hidden = false;
  }
  // Restaurant owners send their specials (M6); Nick verifies each before it counts.
  const specialUrl = M.photoFormLink(data.specialForm, "", []);
  if (specialUrl) {
    $("special-link").href = specialUrl;
    $("special-wrap").hidden = false;
  }

  /* ---------- Install the app, share it ---------- */
  // Chrome/Edge/Android fire beforeinstallprompt when the site can be installed: then one tap installs it.
  // iPhone has no install prompt, so the button explains Add to Home Screen instead.
  const installBtn = $("install-btn");
  const appMsg = $("app-msg");
  let sayTimer = null;
  function say(text) { // a short note at the bottom of the screen; clears itself
    appMsg.textContent = text;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { appMsg.textContent = ""; }, 8000);
  }
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installPrompt = null;
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {}); // offline copy; the site works without it
  }
  if (ios && !standalone) {
    installBtn.setAttribute("aria-label", "Install: add TrueTab to your Home Screen");
    installBtn.hidden = false;
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    if (!standalone) installBtn.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installBtn.hidden = true;
    say("Installed. Look for TrueTab on your home screen or in your apps.");
  });
  installBtn.addEventListener("click", async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (choice.outcome === "accepted") installBtn.hidden = true;
      return;
    }
    say(ios
      ? "In Safari, tap the Share button (the square with an arrow), then Add to Home Screen."
      : "Open your browser's menu and choose Install app or Add to Home screen.");
  });
  $("share-btn").addEventListener("click", async () => {
    const url = new URL("./", location.href).href;
    if (navigator.share) {
      try { await navigator.share({ title: "TrueTab", text: "What does your budget actually get you in Austin?", url }); } catch (e) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      say("Link copied. Paste it to a friend.");
    } catch (e) {
      say("Copy this link: " + url);
    }
  });

  /* ---------- Tabs (page, search settings, How it works, each result card) ---------- */
  // Click, or Left/Right/Home/End on a focused tab, shows its panel. Returns select(i).
  function wireTabs(tabEls, panelEls, onSelect) {
    function select(i, focus) {
      tabEls.forEach((t, j) => {
        const on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panelEls[j].hidden = !on;
      });
      if (focus) tabEls[i].focus();
      if (onSelect) onSelect(i);
    }
    tabEls.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        const n = tabEls.length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(to, true);
      });
    });
    select(Math.max(0, tabEls.findIndex((t) => t.getAttribute("aria-selected") === "true")));
    return select;
  }
  // A tablist already in the page: its tabs name their panels with aria-controls.
  function wireStaticTabs(list, onSelect) {
    const tabEls = [...list.querySelectorAll('[role="tab"]')];
    return wireTabs(tabEls, tabEls.map((t) => $(t.getAttribute("aria-controls"))), onSelect);
  }
  const VIEWS = ["feed", "dish", "mine", "how"];
  const showView = wireStaticTabs(document.querySelector('.tabs[role="tablist"]'), (i) => { document.body.dataset.view = VIEWS[i]; });
  document.querySelectorAll('.subtabs[role="tablist"]:not(.steps)').forEach((list) => wireStaticTabs(list));
  const showStep = wireStaticTabs(document.querySelector('.steps[role="tablist"]'), (i) => { document.body.dataset.atStep = String(i); });
  $("notice-how").addEventListener("click", (e) => {
    e.preventDefault();
    showView(3, true);
  });

  /* ---------- Intro screen: first visit only, then straight to the search (remembered on this device) ---------- */
  const root = document.documentElement;
  function enterApp() {
    if (!root.classList.contains("intro")) return;
    root.classList.remove("intro");
    try { localStorage.setItem("truetab-intro-seen", "1"); } catch (e) {}
    window.scrollTo(0, 0);
  }
  $("enter-btn").addEventListener("click", () => { enterApp(); showView(0, true); });
  $("intro-tonight").addEventListener("click", () => $("tonight-btn").click());
  $("intro-again").addEventListener("click", () => {
    root.classList.add("intro");
    window.scrollTo(0, 0);
    $("enter-btn").focus({ preventScroll: true });
  });
  $("skip-link").addEventListener("click", () => { enterApp(); showView(0); });

  /* ---------- My savings (F3): logged on this device only, never sent ---------- */
  const SAVINGS_KEY = "truetab-savings";
  function readSavings() {
    try {
      const list = JSON.parse(localStorage.getItem(SAVINGS_KEY));
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function writeSavings(list) {
    try { localStorage.setItem(SAVINGS_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  // An empty list: a dashed box with a way to go find something.
  function emptyBox(text) {
    const go = el("button", { type: "button", class: "btn btn-ghost" }, "Find a spot");
    go.addEventListener("click", () => { showView(0, true); });
    return el("div", { class: "empty-box" }, el("p", {}, text), go);
  }
  const shortDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  function renderSavings() {
    const month = isoDate(new Date()).slice(0, 7);
    const s = M.savingsSummary(readSavings(), month);
    const monthName = new Date().toLocaleDateString("en-US", { month: "long" });
    $("savings-summary").replaceChildren(s.count
      ? el("span", {}, "This month (" + monthName + "): ", el("strong", {}, `est. ${money(s.total)} saved`), ` across ${s.count} order${s.count === 1 ? "" : "s"}, compared with the cheapest delivery app each spot is on.`)
      : emptyBox(`Nothing logged for ${monthName} yet. Find a spot, then tap I got this.`));
    const body = $("savings-table").querySelector("tbody");
    body.replaceChildren(...s.entries.map((e) => el("tr", {},
      el("td", {}, shortDate(e.date)),
      el("td", {}, e.restaurant, el("span", { class: "sub" }, e.way)),
      el("td", { class: "num" }, money(e.total)),
      el("td", { class: "num" }, e.app ? `${money(e.saving)} vs ${e.app}` : "Not on an app"))));
    $("savings-wrap").hidden = !s.count;
    $("savings-actions").hidden = !readSavings().length;
  }
  function logOrder(r) {
    const s = M.savingVsApp(r);
    const list = readSavings();
    list.push({ date: isoDate(new Date()), restaurant: r.restaurant.name, way: r.best.channelLabel, total: r.best.price.total,
      app: s ? s.app : null, saving: s ? s.saving : 0 });
    return writeSavings(list);
  }
  $("savings-copy").addEventListener("click", async () => {
    const lines = readSavings().map((e) => `${e.date}  ${e.restaurant} (${e.way})  est. ${money(e.total)}` + (e.app ? `  saved est. ${money(e.saving)} vs ${e.app}` : ""));
    try {
      await navigator.clipboard.writeText(lines.join(String.fromCharCode(10)));
      $("savings-msg").textContent = "Copied. Paste it anywhere.";
    } catch (e) {
      $("savings-msg").textContent = "Couldn't copy here. Select the table and copy it instead.";
    }
  });
  $("savings-clear").addEventListener("click", () => {
    if (!window.confirm("Clear your whole savings history on this device? This can't be undone.")) return;
    try { localStorage.removeItem(SAVINGS_KEY); } catch (e) {}
    renderSavings();
    $("savings-msg").textContent = "Your savings history is cleared.";
  });

  /* ---------- Is a delivery membership worth it? ---------- */
  const plans = data.memberships || [];
  const planSel = $("member-plan");
  for (const m of plans) planSel.append(el("option", { value: m.id }, m.label));
  function renderMembership() {
    const plan = plans.find((m) => m.id === planSel.value);
    const channel = plan && data.channels.find((c) => c.id === plan.channelId);
    const num = (id) => parseFloat($(id).value);
    const orders = Math.floor(num("member-orders"));
    const v = channel && M.membershipValue({ monthly: num("member-price"), orders, food: num("member-food"),
      channel, markupPct: data.defaultMarkupPct, taxRate: data.taxRate });
    if (!v) {
      $("member-result").textContent = "Fill in all three numbers to see if it pays off.";
      return;
    }
    const n = `${orders} order${orders === 1 ? "" : "s"}`;
    $("member-result").replaceChildren(
      el("p", {}, el("strong", {}, v.net > 0.005 ? `Worth it: est. ${money(v.net)} ahead a month.` : v.net < -0.005 ? `Not worth it: est. ${money(-v.net)} behind a month.` : "You'd break even."),
        ` At ${n} a month it saves about ${money(v.saved)} in delivery fees. You need ${v.breakEven} order${v.breakEven === 1 ? "" : "s"} a month to cover the price.`),
      el("p", {}, `Even with ${plan.label}, each of those orders costs est. ${money(v.overPickup)} more than picking it up, before tip.`));
    $("member-source").replaceChildren(
      `Based on a typical ${money(v.perOrder)} delivery fee and a ${Math.round(data.defaultMarkupPct * 100)}% app markup. Both are estimates. Members may also pay a lower service fee, but the apps don't say how much, so it isn't counted. Small orders, some restaurants and longer trips may not qualify. Price before tax, checked ${shortDate(plan.checked)} (`,
      el("a", { href: plan.source, target: "_blank", rel: "noopener" }, "source", el("span", { class: "sr-only" }, " (opens in a new tab)")), ").");
  }
  function setPlanPrice() {
    const plan = plans.find((m) => m.id === planSel.value);
    if (plan) $("member-price").value = plan.monthly.toFixed(2);
  }
  planSel.addEventListener("change", setPlanPrice);
  $("member-form").addEventListener("input", renderMembership);
  $("member-form").addEventListener("change", renderMembership);
  $("member-form").addEventListener("submit", (e) => e.preventDefault());
  setPlanPrice();
  renderMembership();

  $("tab-mine").addEventListener("click", () => { renderSavings(); renderUsual(); });
  renderSavings();

  /* ---------- My usual orders (F7): saved on this device only ---------- */
  const USUAL_KEY = "truetab-usual-orders";
  function readUsualOrders() {
    try {
      const list = JSON.parse(localStorage.getItem(USUAL_KEY));
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function writeUsualOrders(list) {
    try { localStorage.setItem(USUAL_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function saveUsual(r) {
    const today = isoDate(new Date());
    const menu = new Map(M.menuOn(data, r.restaurant, r.best.channelId, today).map((m) => [m.id, m]));
    const lines = r.best.order.lines
      .map((l) => ({ itemId: menu.has(l.itemId) ? l.itemId : l.baseItemId, qty: l.qty }))
      .filter((l) => menu.has(l.itemId))
      .map((l) => Object.assign(l, { unitPrice: menu.get(l.itemId).price }));
    if (!lines.length) return false;
    const list = readUsualOrders();
    list.push({ id: Date.now().toString(36), restaurantId: r.restaurant.id, channelId: r.best.channelId, savedOn: today, lines });
    return writeUsualOrders(list);
  }
  function renderUsual() {
    const now = new Date();
    const when = { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes(), date: isoDate(now) };
    const list = readUsualOrders();
    const box = $("usual-list");
    if (!list.length) {
      box.replaceChildren(emptyBox("No saved orders yet. Find a spot, then tap Save."));
      return;
    }
    box.replaceChildren(...list.map((saved) => {
      const u = M.usualOrder(data, saved, when, isoDate(now));
      const remove = el("button", { type: "button", class: "btn-link" }, "Remove", el("span", { class: "sr-only" }, u ? ` ${u.restaurantName} order` : " saved order"));
      remove.addEventListener("click", () => {
        writeUsualOrders(readUsualOrders().filter((x) => x.id !== saved.id));
        renderUsual();
        $("usual-msg").textContent = "Removed.";
      });
      if (!u) return el("article", { class: "usual" }, el("p", {}, "This restaurant or way to order isn't on TrueTab anymore."), remove);
      const since = shortDate(u.savedOn);
      const change = Math.abs(u.change) < 0.005 ? `Same price as on ${since}`
        : u.change > 0 ? `Up ${money(u.change)} since ${since}` : `Down ${money(-u.change)} since ${since}`;
      return el("article", { class: "usual" },
        el("h3", {}, u.restaurantName),
        el("p", { class: "meta" }, u.channelLabel, " · ", u.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")),
        el("p", {}, el("span", { class: "price-label" }, "Estimated total today "), el("strong", { class: "price" }, money(u.total))),
        el("div", { class: "tags" },
          el("span", { class: "tag " + (u.change > 0.005 ? "tag-over" : u.change < -0.005 ? "tag-fits" : "tag-same") }, change),
          u.deals.length ? el("span", { class: "tag tag-fits" }, "Deal on now") : null),
        u.deals.length ? el("p", { class: "help" }, u.deals.map((d) => d.title).join(" · ")) : null,
        u.gone ? el("p", { class: "help" }, `${u.gone} item${u.gone === 1 ? " is" : "s are"} no longer on the menu, so ${u.gone === 1 ? "it isn't" : "they aren't"} counted.`) : null,
        el("p", { class: "help" }, "Before tip, without deals", u.estimated ? "; app prices estimated." : "."),
        remove);
    }));
  }
  renderUsual();

  /* ---------- Feed my group ---------- */
  const hasRatings = data.restaurants.some((r) => r.rating && typeof r.rating.stars === "number");
  if (!hasRatings) {
    const sortSel = $("sort");
    sortSel.querySelector('option[value="value"]').remove();
    sortSel.value = "cheapest";
    sortSel.closest(".field").hidden = true; // only one way to sort until ratings are added
  }
  /* Diet checkboxes (a search step: they change which dishes make up each order). */
  function checkbox(name, value, label, checked) {
    return el("label", {}, el("input", { type: "checkbox", name, value, checked: checked ? true : null }), label);
  }
  const dietList = $("diet-list");
  for (const [id, label] of Object.entries(data.dietTags || {})) dietList.append(checkbox("diet", id, label, false));

  /* Cuisine is a filter on the results. Nothing picked = every cuisine; it always starts that way. */
  const allCuisines = [...new Set(data.restaurants.flatMap((r) => r.cuisines || []))].sort();
  const pickedCuisines = new Set();
  try { localStorage.removeItem("truetab-hidden-cuisines"); } catch (e) {} // old remembered choice, no longer used

  /* Steps: Next and Back move between them; Show results works from any step. */
  let resultsShown = false;
  let tonight = null; // { usual: bool } while showing Tonight's top 5
  const TONIGHT_TOP = 5;
  document.querySelectorAll("button[data-step]").forEach((b) => b.addEventListener("click", () => showStep(Number(b.dataset.step), true)));
  // One screen at a time. Phones show one stage: "search", then "list", then "detail" (one spot).
  // Wide screens show the search, the list and the open spot side by side once there are results.
  const changeBtn = $("change-search");
  const wide = matchMedia("(min-width: 48rem)");
  function setStage(stage) {
    document.body.dataset.stage = stage;
    changeBtn.hidden = stage === "search";
  }
  setStage("search");
  changeBtn.addEventListener("click", () => {
    setStage("search");
    const step = $("feed-form").querySelector('.step[aria-selected="true"]');
    if (step) step.focus({ preventScroll: true });
  });
  function showResults() {
    resultsShown = true;
    selectedId = null; // a new search opens on its first spot, with nothing filtered out
    findBox.value = "";
    budgetOnly = false;
    pickedCuisines.clear();
    setStage("list");
    $("results-area").hidden = false;
    renderFeed();
    $("spot-list").scrollTop = 0;
    $("results-heading").focus({ preventScroll: true });
  }

  /* The list picks which spot's card is open. */
  let selectedId = null;
  function selectSpot(id, open) {
    const cards = [...$("results").querySelectorAll("article.card")];
    if (!cards.some((c) => c.id === "r-" + id)) return null;
    selectedId = id;
    cards.forEach((c) => { c.hidden = c.id !== "r-" + id; });
    const at = lastShown.findIndex((r) => r.restaurant.id === id);
    $("detail-count").textContent = `${at + 1} of ${lastShown.length}`;
    $("spot-prev").disabled = at <= 0;
    $("spot-next").disabled = at >= lastShown.length - 1;
    $("spot-list").querySelectorAll(".spot").forEach((b) => {
      if (b.dataset.id === id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    const target = $("r-" + id);
    if (open) {
      if (wide.matches) showMap(false);
      else if (document.body.dataset.stage !== "detail") history.pushState({ spot: id }, ""); // the phone's Back button returns to the list
      setStage("detail");
      $("detail").scrollTop = 0;
      target.focus({ preventScroll: true });
    }
    return target;
  }
  function backToList() {
    setStage("list");
    const row = $("spot-list").querySelector('[aria-current="true"]');
    if (row) row.focus();
  }
  $("back-to-list").addEventListener("click", () => {
    if (history.state && history.state.spot) history.back(); else backToList();
  });
  window.addEventListener("popstate", () => { if (document.body.dataset.stage === "detail") backToList(); });
  function spotRow(r, topPick, n, onOpen, dish) {
    const b = r.best;
    const verdict = b.check ? VERDICT[b.check.verdict] : null;
    const st = STATUS[r.status];
    const row = el("button", { type: "button", class: "spot" + (topPick ? " spot-top" : ""), "data-id": r.restaurant.id },
      el("span", { class: "spot-n", "aria-hidden": "true" }, String(n + 1)),
      el("span", { class: "spot-main" },
        el("span", { class: "spot-name" }, r.restaurant.name),
        el("span", { class: "spot-sub" }, [milesAway(r), (r.restaurant.cuisines || []).join(", "), b.channelLabel].filter(Boolean).join(" · ")),
        dish ? el("span", { class: "spot-hit" }, `Has ${dish.name}, ${money(dish.price)}`)
          : el("span", { class: "spot-order" }, b.order.lines.map((l) => `${l.qty} × ${l.name}`).join(", "))),
      el("span", { class: "spot-side" },
        el("span", { class: "spot-price" }, el("small", {}, "est. "), money(b.price.total)),
        topPick ? el("span", { class: "tag tag-top" }, "Top pick")
          : b.bogo ? el("span", { class: "tag tag-bogo" }, "BOGO")
          : verdict ? el("span", { class: `tag ${verdict[1]}` }, verdict[0])
          : r.status !== "fits" ? el("span", { class: `tag ${st.cls}` }, st.text) : null));
    row.addEventListener("click", onOpen || (() => selectSpot(r.restaurant.id, true)));
    return el("li", {}, row);
  }
  const milesAway = (r) => (userLoc && r.restaurant.location ? `${M.distanceMiles(userLoc, r.restaurant.location).toFixed(1)} mi` : null);
  // Up and Down move through the list, like any list; Enter opens the spot.
  $("spot-list").addEventListener("keydown", (e) => {
    const rows = [...$("spot-list").querySelectorAll(".spot")];
    const i = rows.indexOf(document.activeElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (i < 0 || to === undefined || !rows[to]) return;
    e.preventDefault();
    rows[to].focus();
  });
  // Previous and Next inside an open spot, so comparing two doesn't mean going back to the list.
  function hop(by) {
    const i = lastShown.findIndex((r) => r.restaurant.id === selectedId) + by;
    if (!lastShown[i]) return;
    selectSpot(lastShown[i].restaurant.id, true);
    const row = $("spot-list").querySelector('[aria-current="true"]');
    if (row) row.scrollIntoView({ block: "nearest" });
  }
  $("spot-prev").addEventListener("click", () => hop(-1));
  $("spot-next").addEventListener("click", () => hop(1));

  /* Find and sort: narrow the list by name or dish, or put the closest first. */
  let budgetOnly = false; // the "In budget" chip
  const findBox = $("find");
  findBox.addEventListener("input", () => { selectedId = null; renderFeed(); $("spot-list").scrollTop = 0; });
  findBox.addEventListener("keydown", (e) => { if (e.key === "Enter") findBox.blur(); }); // phones: Enter puts the keyboard away
  $("order").addEventListener("change", () => {
    selectedId = null; // open whatever is first now
    $("spot-list").scrollTop = 0;
    if ($("order").value !== "near" || userLoc) { renderFeed(); return; }
    say("Finding your location…");
    askLocation((ok) => {
      if (ok) say("");
      if (!ok) {
        $("order").value = "price";
        say("Nearest needs your location, and it wasn't shared. Showing cheapest first.");
      }
    });
  });

  /* − and + beside the numbers. They fire the same input event as typing. */
  document.querySelectorAll(".step-btn").forEach((b) => b.addEventListener("click", () => {
    const input = $(b.dataset.for);
    const max = input.max === "" ? Infinity : Number(input.max);
    input.value = String(Math.min(max, Math.max(0, (parseFloat(input.value) || 0) + Number(b.dataset.by))));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }));
  document.querySelectorAll("[data-show]").forEach((b) => b.addEventListener("click", () => {
    tonight = null;
    const q = readQuery();
    // The usual group and budget, kept on this device only for Tonight. Never sent anywhere.
    if (q.adults + q.kids > 0) {
      try { localStorage.setItem("truetab-usual", JSON.stringify({ adults: q.adults, kids: q.kids, budget: q.budget })); } catch (e) {}
    }
    showResults();
  }));

  /* Tonight (F2): right now, the usual group and budget, open places only, deals first, top 5. */
  function readUsual() {
    try {
      const u = JSON.parse(localStorage.getItem("truetab-usual"));
      if (u && Number.isFinite(u.adults) && Number.isFinite(u.kids) && Number.isFinite(u.budget) && u.adults + u.kids > 0) return u;
    } catch (e) {}
    return null;
  }
  /* Welcome back: someone who has searched before gets their usual group filled in, and the hero
     shows the best spot for them right now instead of the first-visit headline. */
  const returning = readUsual();
  if (returning) {
    for (const k of ["adults", "kids", "budget"]) $(k).value = String(returning[k]);
    document.body.classList.add("returning");
  }
  function renderWelcome(q) {
    if (!returning) return;
    const people = q.adults + q.kids;
    const m = q.when.minutes;
    const meal = q.meal === "breakfast" || (q.meal !== "lunch-dinner" && m < 11 * 60) ? "Breakfast" : m < 16 * 60 ? "Lunch" : "Dinner";
    document.querySelector(".hero h1").replaceChildren(people
      ? `${meal} for ${people}${q.budget > 0 ? `, up to ${money(q.budget).replace(/\.00$/, "")}` : ""}` : "Who's eating?");
    const results = people ? M.search(data, q).results : [];
    const best = results[0];
    const lead = document.querySelector(".hero .lead");
    const pick = $("welcome-pick");
    pick.replaceChildren();
    if (!best) {
      lead.textContent = people ? "Nothing matches these settings right now. Try another time under When." : "Add at least one adult or kid.";
      return;
    }
    const fits = best.status === "fits";
    const now = $("when-day").value === "now";
    lead.textContent = fits ? (now ? "Your best bet right now:" : "Your best bet then:") : "Nothing fits that budget. The closest:";
    const row = spotRow(best, fits, 0, () => { tonight = null; showResults(); selectSpot(best.restaurant.id, true); });
    pick.append(row.firstChild);
  }
  $("tonight-btn").addEventListener("click", () => {
    enterApp();
    const usual = readUsual();
    const set = (id, v) => { $(id).value = String(v); };
    set("adults", usual ? usual.adults : 1);
    set("kids", usual ? usual.kids : 0);
    set("budget", usual ? usual.budget : 0);
    set("when-day", "now");
    set("meal", "auto");
    set("budget-min", 0);
    $("deals-only").checked = false;
    tonight = { usual: !!usual };
    showView(0);
    showResults();
  });
  $("see-all").addEventListener("click", () => {
    tonight = null;
    renderFeed();
    $("results-heading").focus();
  });

  /* When: "Right now" uses the visitor's clock; a chosen day shows a time box. */
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function readWhen() {
    const day = $("when-day").value;
    const timeField = $("when-time-field");
    if (day === "now") {
      timeField.hidden = true;
      const d = new Date();
      $("when-help").textContent = `${DAYS[d.getDay()]} ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes(), date: isoDate(d) };
    }
    timeField.hidden = false;
    $("when-help").textContent = "Deals running then are included.";
    const t = $("when-time").value || "18:00";
    // The next date that falls on the chosen day, so deals past their end date drop off.
    const next = new Date();
    next.setDate(next.getDate() + ((Number(day) - next.getDay() + 7) % 7));
    return { day: Number(day), minutes: M.toMinutes(t), date: isoDate(next) };
  }
  function isoDate(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function readQuery() {
    const num = (id, fallback) => {
      const v = parseFloat($(id).value);
      return Number.isFinite(v) && v >= 0 ? v : fallback;
    };
    const addTip = $("add-tip").checked;
    $("tip-field").hidden = !addTip; // the tip percentage only shows once a tip is added
    const checked = (list) => [...list.querySelectorAll("input:checked")].map((i) => i.value);
    return {
      budgetMin: num("budget-min", 0),
      budget: num("budget", 0),
      adults: Math.floor(num("adults", 0)),
      kids: Math.floor(num("kids", 0)),
      mode: $("mode").value,
      diet: checked(dietList),
      meal: $("meal").value,
      sort: $("sort").value,
      tipPct: addTip ? parseFloat($("tip").value) : 0,
      dealsOnly: $("deals-only").checked,
      drinks: $("add-drinks").checked,
      side: $("add-side").checked,
      when: readWhen()
    };
  }

  // "2 adults and 1 kid"
  function groupWords(q) {
    return [q.adults && `${q.adults} adult${q.adults === 1 ? "" : "s"}`, q.kids && `${q.kids} kid${q.kids === 1 ? "" : "s"}`].filter(Boolean).join(" and ");
  }
  // One line that always shows the settings tucked away in the other search tabs.
  function settingsLine(q) {
    const label = (id) => $(id).selectedOptions[0].textContent.replace(/\s*\(.*\)$/, "");
    const parts = [
      q.budget > 0 ? `Up to ${money(q.budget).replace(/\.00$/, "")}` : "No budget limit",
      groupWords(q) || "nobody yet",
      label("mode"), $("when-day").value === "now" ? "right now" : `${DAYS[q.when.day]} at ${clock(q.when.minutes)}`];
    if (q.meal !== "auto") parts.push(label("meal").toLowerCase());
    if (q.budgetMin > 0) parts.push(`at least ${money(q.budgetMin)}`);
    if (q.diet.length) parts.push(q.diet.map((d) => data.dietTags[d].toLowerCase()).join(" and ") + " only");
    if (q.drinks || q.side) parts.push("with " + [q.drinks && "a drink each", q.side && "a side to share"].filter(Boolean).join(" and "));
    if (q.dealsOnly) parts.push("deals only");
    parts.push(q.tipPct ? `${label("tip")} tip added` : "tip not included");
    $("settings-line").replaceChildren(el("span", { class: "sr-only" }, "Search settings: "), parts.join(" · "));
  }
  function clock(minutes) {
    const h = Math.floor(minutes / 60);
    const m = String(minutes % 60).padStart(2, "0");
    return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
  }

  // Cuisine chips: "All" plus every cuisine, each with how many results it has right now.
  function cuisineFilter(results, q) {
    const count = (c) => results.filter((r) => (r.restaurant.cuisines || []).includes(c)).length;
    const chip = (label, pressed, onClick, disabled) => el("button", {
      type: "button", class: "chip", "aria-pressed": String(pressed), disabled: disabled ? true : null
    }, label);
    const fit = results.filter((r) => r.status === "fits").length;
    const inBudget = chip(`In budget (${fit})`, budgetOnly, null, !fit && !budgetOnly);
    inBudget.addEventListener("click", () => {
      budgetOnly = !budgetOnly;
      renderFeed();
      const again = $("cuisine-filter").firstChild;
      if (again) again.focus({ preventScroll: true });
    });
    const all = chip(`All (${results.length})`, pickedCuisines.size === 0, null);
    all.addEventListener("click", () => { pickedCuisines.clear(); renderFeed(); });
    const chips = [...allCuisines].sort((a, b) => count(b) - count(a)).map((c) => { // most spots first, empty ones last
      const n = count(c);
      const b = chip(`${c} (${n})`, pickedCuisines.has(c), null, n === 0 && !pickedCuisines.has(c));
      b.addEventListener("click", () => {
        if (pickedCuisines.has(c)) pickedCuisines.delete(c); else pickedCuisines.add(c);
        if (pickedCuisines.size === allCuisines.length) pickedCuisines.clear(); // every one picked = All
        renderFeed();
        const again = [...$("cuisine-filter").children].find((x) => x.textContent.startsWith(c + " ("));
        if (again && !again.disabled) again.focus();
      });
      return b;
    });
    const row = $("cuisine-filter");
    const left = row.scrollLeft; // keep your place in the row
    row.replaceChildren(...(q.budget > 0 && fit < results.length ? [inBudget] : []), all, ...chips);
    row.scrollLeft = left;
  }

  function renderFeed() {
    const q = readQuery();
    settingsLine(q);
    renderWelcome(q);
    if (!resultsShown) return;
    const box = $("results");
    box.replaceChildren();
    $("spot-list").replaceChildren();
    $("results-area").classList.add("no-spots"); // cleared once there is a list to show
    lastShown = [];
    $("see-all-wrap").hidden = true;
    if (q.adults + q.kids === 0) {
      $("feed-summary").textContent = "";
      $("cuisine-filter").replaceChildren();
      box.append(el("div", { class: "empty" }, el("p", {}, "Add at least one adult or kid (step 1) to see what fits.")));
      return;
    }
    if (q.budget > 0 && q.budgetMin > q.budget) {
      $("feed-summary").textContent = "";
      $("cuisine-filter").replaceChildren();
      box.append(el("div", { class: "empty" }, el("p", {}, `Your minimum spend (${money(q.budgetMin)}, step 4) is more than your budget (${money(q.budget)}, step 1). Lower the minimum or raise the budget.`)));
      return;
    }
    // Search every cuisine, then filter: the chips can show a count for each one.
    const all = M.search(data, q);
    if (!(q.budget > 0)) budgetOnly = false;
    cuisineFilter(all.results, q);
    const picked = [...pickedCuisines];
    const inCuisine = picked.length ? all.results.filter((r) => M.cuisineAllowed(r.restaurant, picked)) : all.results;
    const found = M.findSpots(inCuisine.filter((r) => !budgetOnly || r.status === "fits"), findBox.value, data.dishTypes);
    const dishes = new Map(found.map((f) => [f.result.restaurant.id, f.dish]));
    const byDistance = $("order").value === "near" && userLoc && !tonight;
    const out = Object.assign({}, all, { results: found.map((f) => f.result) });
    if (byDistance) out.results = M.nearestFirst(out.results, userLoc);
    out.extraPortion = M.extraPortionCost(data, q);
    out.lunchDinner = M.lunchVsDinner(data, q);
    const fits = out.results.filter((r) => r.status === "fits").length;
    const summary = $("feed-summary");
    const whole = (n) => money(n).replace(/\.00$/, "");
    const range = q.budgetMin > 0 && q.budget > 0 ? `${whole(q.budgetMin)}–${whole(q.budget)}`
      : q.budget > 0 ? `the ${money(q.budget).replace(/\.00$/, "")} budget` : null;
    const spots = (n) => `${n} spot${n === 1 ? "" : "s"}`;
    summary.replaceChildren(
      ...(range && out.results.length
        ? [el("strong", {}, `${fits} of ${spots(out.results.length)}`), ` fit${out.results.length === 1 ? "s" : ""} ${range}.`]
        : [el("strong", {}, spots(out.results.length)), ` for ${groupWords(q)}.`]),
      out.hiddenBelow ? ` ${out.hiddenBelow} under your minimum.` : "",
      out.closedNow ? ` ${out.closedNow} more closed ${$("when-day").value === "now" ? "now" : "then"}.` : "",
      out.people >= M.CATERING_FROM ? " For a group this big, call ahead so the kitchen is ready." : "",
      (() => {
        const n = out.results.filter((x) => x.best.bogo).length;
        return n ? el("strong", { class: "bogo-count" }, ` ${n} with buy-one-get-one.`) : "";
      })()
    );
    if (!out.results.length) {
      const typed = findBox.value.trim();
      const why = typed && inCuisine.length ? `No spot or dish here matches "${typed}".`
        : budgetOnly && inCuisine.length ? "None of these fit your budget. Turn off In budget, or raise what you'll spend."
        : picked.length ? "None of the cuisines you picked match. Try All cuisines."
        : q.meal === "breakfast" ? "No breakfast spots match then. Try another time, or set Meal to Anything (step 2)."
        : q.dealsOnly ? "No deals or buy-one-get-one offers match right now. Untick Deals only (step 2) or try another time."
        : out.hiddenBelow && !all.results.length ? "Every spot costs less than your minimum spend. Lower it in step 4."
        : out.closedNow && !all.results.length ? "Every spot is closed then. Try another day or time (step 2)."
        : "Nothing matches. Try a different diet setting or another way to eat.";
      const filtered = typed || budgetOnly || picked.length;
      const reset = filtered ? el("button", { type: "button", class: "btn btn-ghost" }, "Show every spot") : null;
      if (reset) reset.addEventListener("click", () => {
        findBox.value = "";
        budgetOnly = false;
        pickedCuisines.clear();
        renderFeed();
        findBox.focus({ preventScroll: true });
      });
      box.append(el("div", { class: "empty" }, el("p", {}, why), reset));
      return;
    }
    let shown = out.results;
    $("order").closest(".order").hidden = !!tonight; // Tonight has its own order: deals first
    if (tonight) {
      shown = M.tonightOrder(out.results, TONIGHT_TOP);
      const n = out.results.length;
      summary.replaceChildren(el("strong", {}, `${shown.length === n ? spots(n) : `Top ${shown.length} of ${spots(n)}`} open now`), ` for ${groupWords(q)}, deals first.`);
      if (!tonight.usual) summary.append(" Search with your group once and we'll remember it here.");
      if (shown.length < out.results.length) {
        $("see-all").textContent = `See all ${out.results.length} results`;
        $("see-all-wrap").hidden = false;
      }
    }
    $("results-area").classList.remove("no-spots");
    // Top pick belongs to the best spot for the whole search, wherever filters or sorting put it.
    const bestFit = !tonight && all.results[0].status === "fits" ? all.results[0] : null;
    shown.forEach((r, i) => {
      const top = r === bestFit;
      $("spot-list").append(spotRow(r, top, i, null, dishes.get(r.restaurant.id)));
      box.append(card(r, out, q, top, i));
    });
    lastShown = shown;
    // Keep the open spot open when a filter or setting changes; otherwise open the first one.
    if (!selectSpot(selectedId, false)) selectSpot(shown[0].restaurant.id, false);
    drawMap(shown);
  }

  /* ---------- "?" tips: one shared popover, filled in when a "?" is tapped (works by tap, click and keyboard) ---------- */
  const tipBox = el("div", { id: "tip", class: "tip-box", popover: "auto", tabindex: "-1", autofocus: true, role: "note" });
  $("main").append(tipBox);
  let tipFrom = null;
  tipBox.addEventListener("toggle", (e) => {
    if (e.newState !== "open" || !tipFrom) { tipBox.classList.remove("placed"); return; }
    const b = tipFrom.getBoundingClientRect(), t = tipBox.getBoundingClientRect(), gap = 8, edge = 12;
    tipBox.style.left = `${Math.max(edge, Math.min(b.left + b.width / 2 - t.width / 2, innerWidth - t.width - edge))}px`;
    const below = b.bottom + gap;
    tipBox.style.top = `${Math.max(edge, below + t.height + edge <= innerHeight ? below : b.top - gap - t.height)}px`;
    tipBox.classList.add("placed");
  });
  // about: what the tip explains (for screen readers). fill: () => the tip's contents.
  function tip(about, fill) {
    const b = el("button", { type: "button", class: "tip-btn", "aria-label": about }, el("span", { "aria-hidden": "true" }, "?"));
    b.popoverTargetElement = tipBox;
    b.addEventListener("click", () => {
      if (tipBox.matches(":popover-open")) return; // this tap closes it
      tipFrom = b;
      tipBox.replaceChildren(el("strong", { class: "tip-title" }, about), ...[].concat(fill()));
    });
    return b;
  }
  const tipText = (...lines) => () => lines.map((t) => el("p", {}, t));
  const pctOf = (n) => `${Math.round(n * 10000) / 100}%`;
  const TIPS = {
    kids: ["How we count kids", tipText(`A kid eats about ${data.appetite.kid} of what an adult does, so 2 kids need a bit more than 1 adult portion. If kids' meals are cheaper, each kid gets one.`)],
    drive: ["When pickup is worth the drive", tipText("Results show what picking up saves over delivery, but only when it's at least this much.", "If you share your location, we take gas off first, using your car's MPG.")],
    compared: ["How we compare", tipText("We take the price per portion at each spot and find the middle one. Cheaper is more than 5% under it, Pricier is more than 5% over it.")]
  };
  document.querySelectorAll("[data-tip]").forEach((slot) => slot.replaceWith(tip(...TIPS[slot.dataset.tip])));

  // The money rows behind a total. Shared by the Price tab and the "how it's figured" tips.
  function priceRows(p) {
    return [
      ["Food", p.subtotal],
      p.deliveryFee ? ["Delivery fee", p.deliveryFee] : null,
      p.serviceFee ? ["Service fee", p.serviceFee] : null,
      p.smallOrderFee ? ["Small-order fee", p.smallOrderFee] : null,
      p.otherFee ? ["Other app fees", p.otherFee] : null,
      p.cardSurcharge ? ["Restaurant's card fee", p.cardSurcharge] : null,
      p.toGoFee ? ["Restaurant's to-go box fee", p.toGoFee] : null,
      ["Tax", p.tax],
      p.tip ? ["Tip", p.tip] : null
    ].filter(Boolean);
  }
  function priceTable(p) {
    return el("table", { class: "breakdown" },
      el("tbody", {},
        priceRows(p).map(([k, v]) => el("tr", {}, el("td", {}, k), el("td", {}, money(v)))),
        el("tr", { class: "total" }, el("td", {}, "Estimated total"), el("td", {}, money(p.total)))));
  }
  // How one way to order is figured, with this order's own numbers.
  function howFigured(o) {
    const p = o.price, base = data.channels.find((c) => c.id === o.channelId);
    const text = [];
    if (o.estimated && o.basis) text.push(basisNote(o));
    else if (o.estimated) {
      text.push(`We don't have menu prices from ${o.channelLabel}, so this is a guess: the restaurant's price plus ${pctOf(o.markupPct)}, because food usually costs more in the apps.`);
      text.push(`Then typical fees: ${money(base.deliveryFee)} delivery, and a ${pctOf(base.serviceFeePct)} service fee (at least ${money(base.serviceFeeMin)}). Food under ${money(base.smallOrderThreshold)} adds a ${money(base.smallOrderFee)} small-order fee.`);
      text.push("Real fees change with distance and time. Apps may also tax their fees, which we leave out, so checkout can run a little higher.");
    } else if (o.kind === "delivery") text.push("The restaurant delivers this itself: its own menu price, its delivery fee and tax.");
    else text.push(`The restaurant's own menu price plus ${pctOf(data.taxRate)} sales tax.` + (o.kind === "pickup" ? " No delivery fee and no tip." : " Table service usually means a tip too.")
      + (p.cardSurcharge || p.toGoFee ? " This spot adds its own fee, shown here." : ""));
    return [...text.map((t) => el("p", {}, t)), priceTable(p)];
  }

  // What an app estimate is based on: real checkouts, or the typical markup.
  function basisNote(o) {
    const pct = `${Math.round(o.markupPct * 100)}%`;
    if (o.basis) {
      const when = new Date(o.basis.latest + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return `From ${o.basis.count} real ${o.channelLabel} checkout${o.basis.count === 1 ? "" : "s"} here (latest ${when}). Food ran about ${pct} more than the restaurant's own price, plus the fees people really paid. Still an estimate, since fees change with distance and time.`;
    }
    return `This is a guess. We don't have ${o.channelLabel}'s prices for this spot yet, so we added ${pct} to the restaurant's own prices, plus typical fees. Your real checkout may be different.`;
  }

  // "How many people did this feed?" (M7): links to Nick's form with the restaurant and dishes filled in.
  // Answers become customer-report portions once Nick reviews them, replacing the ~ estimates.
  function portionLink(r, b) {
    const url = M.photoFormLink(data.portionForm, r.restaurant.name, b.order.lines.map((l) => l.name));
    if (!url) return null;
    return el("p", { class: "meta" }, "Ordered this? ",
      el("a", { href: url, target: "_blank", rel: "noopener" }, "Tell us how many people it fed", el("span", { class: "sr-only" }, " (opens Google Forms in a new tab)")),
      ". It makes the portion estimates better.");
  }

  function card(r, out, q, topPick, n) {
    const b = r.best;
    const itemById = new Map((r.restaurant.items || []).map((i) => [i.id, i]));
    const st = STATUS[r.status];
    const rating = r.restaurant.rating;
    const photoOf = (l) => (itemById.get(l.baseItemId || l.itemId) || {}).photo;
    const lines = el("ul", { class: "lines", "aria-label": "Order" },
      b.order.lines.map((l) =>
        el("li", {},
          photoOf(l) ? el("img", { class: "line-thumb", src: photoOf(l).src, alt: "", loading: "lazy", width: "48", height: "48" }) : null,
          el("span", {}, `${l.qty} × ${l.name}`),
          el("span", { class: "num" },
            l.deal ? el("span", { class: "was" }, money(l.deal.was * l.qty))
              : l.promoWas ? el("span", { class: "was" }, money(l.promoWas * l.qty)) : null,
            (l.estimated ? "est. " : "") + money(l.lineTotal)),
          el("span", { class: `src src-${l.servesEach.source}` }, l.servesEach.label)
        )
      )
    );
    const sendCheckout = M.photoFormLink(data.checkoutForm, r.restaurant.name, []);
    const p = b.price;
    const breakdown = [
      priceTable(p),
      p.tipIfAdded
        ? el("p", { class: "help" }, `Tip not included. ${Math.round(p.tipSuggestedPct * 100)}% would add about ${money(p.tipIfAdded)}. To count it, turn on "Add a tip" in step 4.`)
        : null,
      lunchDinnerLine(r, out),
      leftoverLine(r, out, p),
      cateringLine(r, q, p),
      b.estimated ? el("p", { class: "help" }, basisNote(b)) : null,
      reportUrl
        ? el("p", { class: "help" }, "See a wrong price? ", el("a", { href: reportUrl, target: "_blank", rel: "noopener" }, "Report it", el("span", { class: "sr-only" }, " (opens Google Forms in a new tab)")), ` and mention ${r.restaurant.name.replace(/\.$/, "")}.`)
        : null,
      b.estimated && sendCheckout
        ? el("p", { class: "help" }, `Ordered from here on ${b.channelLabel}? `, el("a", { href: sendCheckout, target: "_blank", rel: "noopener" }, "Send your checkout", el("span", { class: "sr-only" }, " (opens Google Forms in a new tab)")), " so we can make this guess better.")
        : null
    ];
    const channels = el("table", { class: "channels" },
      el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Way to order"), el("th", { scope: "col" }, "Est. total"))),
      el("tbody", {},
        r.options.map((o, i) =>
          el("tr", { class: i === 0 ? "cheapest" : null },
            el("td", {}, el("span", { class: "way" }, o.channelLabel, tip(`How the ${o.channelLabel} total is figured`, () => howFigured(o))),
              el("span", { class: "way-notes" }, [
                i === 0 ? "Cheapest" : o.price.total - r.options[0].price.total < 0.005 ? "Same price" : `${money(M.cents(o.price.total - r.options[0].price.total))} more`,
                o.basis ? `from ${o.basis.count} real checkout${o.basis.count === 1 ? "" : "s"}` : o.estimated ? "our guess at app prices" : null,
                o.check ? "deal included" : null].filter(Boolean).join(" · "))),
            el("td", {}, money(o.price.total)))
        )
      )
    );

    const addPhoto = M.photoFormLink(data.photoForm, r.restaurant.name, b.order.lines.map((l) => l.name));
    const addPhotoLink = (text) => addPhoto
      ? el("a", { href: addPhoto, target: "_blank", rel: "noopener" }, text, el("span", { class: "sr-only" }, " (opens Google Forms in a new tab)"))
      : null;

    // Details live in tabs (short names so they fit one row on a phone); only ones with something to show.
    const sections = [
      ["order", "Order", [lines,
        staleNote(r.restaurant)]],
      ["price", "Price", breakdown],
      r.options.length > 1 ? ["ways", "Options", [channels]] : null,
      b.check ? ["deal", "Deal", [dealBlock(b)]] : null,
      ["info", "Info", [
        r.restaurant.address ? el("p", { class: "meta" }, r.restaurant.address) : null,
        headLinks(r.restaurant),
        sourceLine(r.restaurant),
        addPhoto ? el("p", { class: "meta" }, "Ate here? ", addPhotoLink("Send a photo of your food"), ". Nick checks each one before it goes up.") : null,
        portionLink(r, b)]]
    ].filter(Boolean);
    const id = (key, part) => `r${n}-${part}-${key}`;
    const tabEls = sections.map(([key, label], i) =>
      el("button", { type: "button", class: "subtab", role: "tab", id: id(key, "tab"), "aria-controls": id(key, "panel"),
        "aria-selected": String(i === 0) }, label));
    const panelEls = sections.map(([key, , body]) =>
      el("div", { class: "subpanel card-panel", role: "tabpanel", id: id(key, "panel"), "aria-labelledby": id(key, "tab"), tabindex: "0" }, body));
    wireTabs(tabEls, panelEls);

    const extra = b.order.portions - out.portions;
    const verdict = b.check ? VERDICT[b.check.verdict] : null;
    const tags = el("div", { class: "tags" },
      topPick ? el("span", { class: "tag tag-top" }, "Top pick") : null,
      el("span", { class: `tag ${st.cls}` }, st.text),
      b.bogo ? el("span", { class: "tag tag-bogo" }, "BOGO") : null,
      verdict ? el("span", { class: `tag ${verdict[1]}` }, verdict[0]) : null);
    // A restaurant photo, else a photo of a dish in this order. All are Nick's own (docs/DATA.md).
    const photo = r.restaurant.photo || b.order.lines.map(photoOf).find(Boolean);
    const top = photo
      ? el("figure", { class: "card-photo" },
        el("img", { src: photo.src, alt: photo.alt, loading: "lazy", width: "640", height: "360" }),
        el("figcaption", {}, `Photo: ${photo.by}`))
      : null;
    return el("article", { class: "card" + (topPick ? " top-pick" : ""), id: "r-" + r.restaurant.id, tabindex: "-1" },
      top,
      el("div", { class: "card-head" },
        el("div", {},
          el("h3", {}, r.restaurant.name),
          el("p", { class: "meta" }, [(r.restaurant.cuisines || []).join(", "), r.restaurant.neighborhood,
            rating && typeof rating.stars === "number" ? `${rating.stars.toFixed(1)} stars (${rating.count.toLocaleString()} ${rating.source} ratings)` : null
          ].filter(Boolean).join(" · "),
            M.directionsUrl(r.restaurant) ? [" · ", el("a", { class: "dir-link", href: M.directionsUrl(r.restaurant), target: "_blank", rel: "noopener" }, "Directions",
              el("span", { class: "sr-only" }, ` to ${r.restaurant.name} in Google Maps (opens in a new tab)`))] : null)),
        tags),
      el("div", { class: "price-row" },
        el("div", {},
          el("span", { class: "price-label" }, "Estimated total", tip("How this total is figured", () => howFigured(b))),
          el("span", { class: "price" }, money(p.total)),
          out.people > 1 ? el("span", { class: "price-note" }, `est. ${money(b.perPerson)} per person`) : null),
        el("div", { class: "price-why" },
          el("p", { class: "via" }, "Cheapest way: ", el("strong", {}, b.channelLabel),
            b.freeKids
              ? `. ${b.freeKids} kid${b.freeKids === 1 ? " eats" : "s eat"} free.`
              : `. Enough for ${groupWords(q)}` + (extra >= 0.5 ? `, with about ${portionWord(extra)} left over.` : ".")),
          missingLine(b.order.missing),
          driveLine(r),
          gasLine(r))),
      gettingThis(r, q, n),
      el("div", { class: "card-tabs" },
        el("div", { class: "subtabs subtabs-card", role: "tablist", "aria-label": `${r.restaurant.name} details` }, tabEls),
        panelEls)
    );
  }

  /* "I'm getting this": log the order in My savings, with what it saves against the apps. */
  // Small line icons for the card's action row (decorative: each button has a visible label).
  const ICONS = {
    check: "M5 12.5l4.5 4.5L19 7.5",
    bookmark: "M7 4h10v16l-5-4-5 4z",
    share: "M12 15V4m0 0L8 8m4-4l4 4M5 13v6h14v-6",
    split: "M7 4v6a5 5 0 0 0 5 5 5 5 0 0 0 5-5V4M12 15v5"
  };
  function icon(name) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", ICONS[name]);
    svg.append(path);
    return svg;
  }
  const actionBtn = (name, label) => el("button", { type: "button", class: "act" }, icon(name), el("span", { class: "act-label" }, label));

  function gettingThis(r, q, n) {
    const s = M.savingVsApp(r);
    const note = el("p", { class: "help act-note", "aria-live": "polite" });
    const btn = actionBtn("check", "I got this");
    btn.addEventListener("click", () => {
      if (!logOrder(r)) { note.textContent = "Couldn't save on this device (private browsing?)."; return; }
      btn.disabled = true;
      btn.querySelector(".act-label").textContent = "Logged";
      note.textContent = s && s.saving > 0 ? `Logged: est. ${money(s.saving)} saved vs ${s.app}.` : "Logged in My orders.";
      renderSavings();
    });
    const share = actionBtn("share", "Share");
    share.addEventListener("click", async () => {
      share.disabled = true;
      try { note.textContent = await shareImage(r); }
      catch (e) { note.textContent = "Couldn't make the image in this browser."; }
      share.disabled = false;
    });
    const keep = actionBtn("bookmark", "Save");
    keep.addEventListener("click", () => {
      if (!saveUsual(r)) { note.textContent = "Couldn't save on this device (private browsing?)."; return; }
      keep.disabled = true;
      keep.querySelector(".act-label").textContent = "Saved";
      note.textContent = "Saved as a usual order. My orders shows its price each visit.";
      renderUsual();
    });
    // Split the bill opens under the actions, built the first time.
    const splitBox = el("div", { class: "split split-open", id: `r${n}-split`, hidden: true });
    const split = actionBtn("split", "Split");
    split.setAttribute("aria-expanded", "false");
    split.setAttribute("aria-controls", splitBox.id);
    split.addEventListener("click", () => {
      const open = split.getAttribute("aria-expanded") !== "true";
      split.setAttribute("aria-expanded", String(open));
      splitBox.hidden = !open;
      if (open && !splitBox.childNodes.length) splitPanel(splitBox, r, q, n);
      if (open) { const first = splitBox.querySelector("input, select"); if (first) first.focus(); }
    });
    return el("div", { class: "getting" },
      el("div", { class: "acts" }, btn, keep, share, split), note, splitBox);
  }

  // Under the name: Directions and the three review sites, as one short row of links.
  function headLinks(rest) {
    const sites = reviewSites(rest);
    if (!sites.length) return null;
    const newTab = (t) => el("span", { class: "sr-only" }, t);
    return el("p", { class: "card-links" },
      sites.map(([name, url]) => el("a", { href: url, target: "_blank", rel: "noopener" }, name, newTab(` reviews of ${rest.name} (opens in a new tab)`))));
  }

  /* ---------- Split the bill (F6): names stay on this page, nothing is saved or sent ---------- */
  function splitPanel(box, r, q, n) {
    const rest = r.restaurant;
    const uid = (part) => `r${n}-split-${part}`;
    const ways = r.options.map((o) => ({ id: o.channelId, label: o.channelLabel }));
    let way = r.best.channelId;
    let feeMode = "even";
    let orderer = 0;
    const people = [];
    const msg = el("p", { class: "help", "aria-live": "polite" });

    const waySel = el("select", { id: uid("way") }, ways.map((w) => el("option", { value: w.id }, w.label)));
    waySel.value = way;
    waySel.addEventListener("change", () => { way = waySel.value; draw(); });
    const feeSel = el("select", { id: uid("fees") },
      el("option", { value: "even" }, "Evenly"), el("option", { value: "food" }, "By what each person ordered"));
    feeSel.addEventListener("change", () => { feeMode = feeSel.value; draw(); });

    const nameIn = el("input", { id: uid("name"), type: "text", autocomplete: "off", maxlength: "24", placeholder: "First name" });
    const addBtn = el("button", { type: "button", class: "btn btn-ghost" }, "Add person");
    const addPerson = () => {
      const name = nameIn.value.trim().slice(0, 24);
      if (!name) { msg.textContent = "Type a first name, then Add person."; nameIn.focus(); return; }
      people.push({ name, lines: [] });
      nameIn.value = "";
      draw();
      msg.textContent = `Added ${name}. Pick what ${name} is getting.`;
      const pick = box.querySelector(`#${uid("pick-" + (people.length - 1))}`);
      if (pick) pick.focus();
    };
    addBtn.addEventListener("click", addPerson);
    nameIn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addPerson(); } });

    const peopleBox = el("div", { class: "split-people" });
    const result = el("div", { class: "split-result" });

    function personBlock(p, i, menu) {
      const pick = el("select", { id: uid("pick-" + i) }, menu.map((m) => el("option", { value: m.id }, `${m.name} (${m.estimated ? "est. " : ""}${money(m.price)})`)));
      const qty = el("input", { id: uid("qty-" + i), type: "number", inputmode: "numeric", min: "1", max: "20", step: "1", value: "1" });
      const add = el("button", { type: "button", class: "btn btn-ghost" }, "Add");
      add.addEventListener("click", () => {
        const k = Math.min(20, Math.max(1, Math.floor(Number(qty.value) || 1)));
        const same = p.lines.find((l) => l.itemId === pick.value);
        if (same) same.qty += k; else p.lines.push({ itemId: pick.value, qty: k });
        draw();
        msg.textContent = `Added to ${p.name}.`;
      });
      const byId = new Map(menu.map((m) => [m.id, m]));
      const lines = el("ul", { class: "split-lines" }, p.lines.map((l, j) => {
        const m = byId.get(l.itemId);
        const rm = el("button", { type: "button", class: "btn-link" }, "Remove", el("span", { class: "sr-only" }, ` ${m ? m.name : "item"} from ${p.name}`));
        rm.addEventListener("click", () => { p.lines.splice(j, 1); draw(); msg.textContent = "Removed."; });
        return el("li", {}, m ? `${l.qty} × ${m.name}` : `${l.qty} × (not sold this way)`, " ", rm);
      }));
      const who = el("input", { type: "radio", name: uid("orderer"), id: uid("orderer-" + i), checked: i === orderer ? true : null });
      who.addEventListener("change", () => { orderer = i; draw(); });
      const drop = el("button", { type: "button", class: "btn-link" }, "Remove person", el("span", { class: "sr-only" }, ` ${p.name}`));
      drop.addEventListener("click", () => {
        people.splice(i, 1);
        if (orderer >= people.length) orderer = 0;
        draw();
        msg.textContent = `Removed ${p.name}.`;
      });
      return el("fieldset", { class: "split-person" },
        el("legend", {}, p.name),
        el("div", { class: "split-add" },
          el("div", { class: "field" }, el("label", { for: pick.id }, "Item"), pick),
          el("div", { class: "field split-qty" }, el("label", { for: qty.id }, "How many"), qty),
          add),
        lines,
        el("div", { class: "split-person-foot" },
          el("label", { class: "inline-check", for: who.id }, who, " Placing the order"),
          drop));
    }

    function draw() {
      const menu = M.menuOn(data, rest, way, isoDate(new Date()));
      peopleBox.replaceChildren(...people.map((p, i) => personBlock(p, i, menu)));
      result.replaceChildren();
      if (!people.length) {
        result.append(el("p", { class: "help" }, "Add everyone who's ordering, then pick what each person is getting."));
        return;
      }
      const s = M.splitBill(data, rest, way, people, { feeMode, orderer, tipPct: q.tipPct, today: isoDate(new Date()) });
      if (!s || !s.price.subtotal) {
        result.append(el("p", { class: "help" }, "Pick at least one item to see the split."));
        return;
      }
      const est = s.estimated ? "est. " : "";
      const rows = s.people.map((p, i) => {
        const copy = el("button", { type: "button", class: "btn-link" }, "Copy for Venmo", el("span", { class: "sr-only" }, ` (${p.name})`));
        copy.addEventListener("click", async () => {
          const what = people[i].lines.map((l) => { const m = menu.find((x) => x.id === l.itemId); return m ? `${l.qty} × ${m.name}` : null; }).filter(Boolean).join(", ");
          const text = `${rest.name} (${s.channelLabel}): ${p.name} owes ${est}${money(p.total)} for ${what || "their share"}, plus their share of tax${s.price.fees ? " and fees" : ""}${s.price.tip ? " and tip" : ""}. Split with TrueTab.`;
          try { await navigator.clipboard.writeText(text); msg.textContent = `Copied ${p.name}'s line. Paste it into Venmo's note.`; }
          catch (e) { msg.textContent = text; }
        });
        return el("tr", {},
          el("th", { scope: "row" }, p.name, i === s.orderer ? " (placing the order)" : "",
            el("span", { class: "sub" }, `Food ${money(p.food)} · tax ${money(p.tax)}` + (s.price.fees ? ` · fees ${money(p.fees)}` : "") + (s.price.tip ? ` · tip ${money(p.tip)}` : ""))),
          el("td", { class: "num" }, el("strong", {}, est + money(p.total))), el("td", {}, copy));
      });
      result.append(
        el("div", { class: "table-wrap", role: "region", "aria-label": `Split for ${rest.name}`, tabindex: "0" }, el("table", { class: "dish-table split-table" },
          el("thead", {}, el("tr", {}, ["Person", "Owes"].map((h) => el("th", { scope: "col" }, h)), el("th", { scope: "col" }, el("span", { class: "sr-only" }, "Copy")))),
          el("tbody", {}, rows),
          el("tfoot", {}, el("tr", {}, el("th", { scope: "row" }, "Estimated total"), el("td", { class: "num" }, el("strong", {}, money(s.price.total))), el("td", {}))))),
        el("p", { class: "help" },
          `Tax${s.price.tip ? " and tip" : ""} split by what each person ordered; fees split ${feeMode === "even" ? "evenly" : "by what each person ordered"}. `,
          s.pennies ? `${s.people[s.orderer].name} pays ${s.pennies} extra cent${s.pennies === 1 ? "" : "s"} left over from rounding. ` : "",
          s.price.tip ? "" : (s.price.tipSuggestedPct ? "Before tip (turn on Add a tip in step 4 to split one). " : ""),
          "Deals aren't counted in the split. ", s.estimated ? "App prices and fees are estimated. " : "", "TrueTab never handles payments."));
    }

    box.append(
      el("p", { class: "help" }, "Ordering together? Add each person by first name and what they're getting. Names stay on this page; nothing is saved."),
      el("div", { class: "split-controls" },
        el("div", { class: "field" }, el("label", { for: waySel.id }, "Order through"), waySel),
        el("div", { class: "field" }, el("label", { for: feeSel.id }, "Split fees"), feeSel)),
      el("div", { class: "split-new" },
        el("div", { class: "field" }, el("label", { for: nameIn.id }, "Add a person"), nameIn), addBtn),
      peopleBox, result, msg);
    draw();
  }

  /* ---------- Map and worth the drive (F8): location only in memory, never saved or sent ---------- */
  let userLoc = null;
  let mapOpen = false;
  let lastShown = [];
  function showMap(open) {
    mapOpen = open;
    $("map-toggle").setAttribute("aria-expanded", String(open));
    $("map-toggle").textContent = open ? "List" : "Map";
    if (wide.matches && open) $("map-toggle").textContent = "Close map";
    $("map-box").hidden = !open;
    $("results-area").classList.toggle("map-open", open);
    drawMap(lastShown);
  }
  $("map-toggle").addEventListener("click", () => showMap(!mapOpen));
  // A pin opens that spot, like tapping it in the list.
  $("map").addEventListener("click", (e) => {
    const pin = e.target.closest(".map-pin");
    if (!pin) return;
    e.preventDefault();
    selectSpot(pin.getAttribute("href").slice("#r-".length), true);
  });
  $("locate").addEventListener("click", () => askLocation());
  function askLocation(done) {
    if (!navigator.geolocation) { $("map-msg").textContent = "This browser can't share a location. The map and results still work."; if (done) done(false); return; }
    $("map-msg").textContent = "Asking for your location…";
    navigator.geolocation.getCurrentPosition((pos) => {
      userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      $("map-msg").textContent = "Distances are in a straight line.";
      renderFeed();
      if (done) done(true);
    }, () => {
      $("map-msg").textContent = "Location not shared. The map and results still work without it.";
      if (done) done(false);
    }, { timeout: 10000, maximumAge: 300000 });
  }
  const MAP_CLOSEST = 18;
  let mapAt = null;   // where the visitor moved the map to; null = fit every spot
  let mapNow = null;  // the view on screen
  let mapList = "";   // which spots it shows, so a new list fits the map again
  function drawMap(shown) {
    const box = $("map");
    if (!mapOpen) return;
    const pins = shown.map((r, i) => ({ r, n: i + 1, loc: r.restaurant.location })).filter((x) => x.loc);
    const missing = shown.filter((r) => !r.restaurant.location).map((r) => r.restaurant.name);
    const list = pins.map((p) => p.r.restaurant.id).sort().join();
    if (list !== mapList) { mapAt = null; mapList = list; }
    // Only fit your location in when it's nearby, so the map doesn't zoom out to another city.
    const near = userLoc && pins.some((p) => M.distanceMiles(userLoc, p.loc) < 30);
    const pts = pins.map((p) => p.loc).concat(near ? [userLoc] : []);
    if (!pts.length) { box.replaceChildren(el("p", { class: "help map-empty" }, "None of these spots are on the map yet.")); return; }
    const w = box.clientWidth || 600, h = box.clientHeight || 360;
    const v = mapNow = M.mapView(pts, w, h, 40, mapAt);
    const spots = v.points.slice(0, pins.length);
    const groups = v.zoom >= MAP_CLOSEST ? spots.map((_, i) => [i]) : M.groupPins(spots, 38);
    const place = (i) => `left:${v.points[i].left}px;top:${v.points[i].top}px`;
    const layer = el("div", { class: "map-layer" },
      ...v.tiles.map((t) => el("img", { src: `https://tile.openstreetmap.org/${t.z}/${t.x}/${t.y}.png`, alt: "", width: "256", height: "256", draggable: "false", style: `left:${t.left}px;top:${t.top}px` })),
      ...groups.map((g) => {
        const p = pins[g[0]];
        if (g.length === 1) {
          return el("a", { class: "map-pin", href: "#r-" + p.r.restaurant.id, draggable: "false", style: place(g[0]) },
            String(p.n), el("span", { class: "sr-only" }, `. ${p.r.restaurant.name}, estimated ${money(p.r.best.price.total)}`));
        }
        const b = el("button", { type: "button", class: "map-group", style: place(g[0]) }, String(g.length), el("span", { class: "sr-only" }, " spots here. Zoom in"));
        b.addEventListener("click", () => {
          const fit = M.mapView(g.map((i) => pins[i].loc), w, h, 48);
          mapAt = { zoom: Math.min(MAP_CLOSEST, Math.max(fit.zoom, v.zoom + 1)), center: fit.center };
          drawMap(lastShown);
          $("map").querySelector(".map-pin, .map-group").focus({ preventScroll: true });
        });
        return b;
      }),
      ...(near ? [el("span", { class: "map-you", style: place(pins.length), role: "img", "aria-label": "You" })] : []));
    const zoomBtn = (label, text, by) => {
      const b = el("button", { type: "button", class: "map-btn", "aria-label": label, disabled: (by > 0 ? v.zoom >= MAP_CLOSEST : v.zoom <= 9) ? true : null }, text);
      b.addEventListener("click", () => {
        zoomMap(by);
        const again = $("map").querySelector(`[aria-label="${label}"]`);
        if (again && !again.disabled) again.focus({ preventScroll: true });
      });
      return b;
    };
    const fitAll = mapAt ? el("button", { type: "button", class: "map-btn map-fit" }, "Show all") : null;
    if (fitAll) fitAll.addEventListener("click", () => { mapAt = null; drawMap(lastShown); });
    box.replaceChildren(layer, el("div", { class: "map-zoom" }, zoomBtn("Zoom in", "+", 1), zoomBtn("Zoom out", "−", -1)), ...(fitAll ? [fitAll] : []));
    $("locate").hidden = !!userLoc;
    if (missing.length) $("map-msg").textContent = `Not on the map yet: ${missing.join(", ")}.`;
  }
  function zoomMap(by) {
    if (!mapNow) return;
    mapAt = { zoom: Math.min(MAP_CLOSEST, Math.max(9, mapNow.zoom + by)), center: mapNow.center };
    drawMap(lastShown);
  }
  /* Drag to move, pinch or scroll to zoom. A drag never counts as a tap on a pin. */
  (function moveMap() {
    const box = $("map");
    const down = new Map();
    let start = null, pinch = 0, moved = false, wheelAt = 0;
    const apart = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    box.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".map-btn")) return;
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (down.size === 1) { start = { x: e.clientX, y: e.clientY }; moved = false; pinch = 0; }
      if (down.size === 2) { pinch = apart(); moved = true; }
    });
    window.addEventListener("pointermove", (e) => {
      if (!down.has(e.pointerId)) return;
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (down.size !== 1 || pinch || !start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      const layer = box.querySelector(".map-layer");
      if (layer) layer.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    const end = (e) => {
      if (!down.has(e.pointerId)) return;
      if (down.size === 2 && pinch) {
        const by = Math.round(Math.log2(apart() / pinch) * 1.5);
        down.clear();
        if (by) zoomMap(by);
        return;
      }
      down.delete(e.pointerId);
      if (moved && !pinch && start && mapNow) {
        if (e.type === "pointerup") mapAt = M.mapMoved(mapNow, e.clientX - start.x, e.clientY - start.y);
        drawMap(lastShown);
      }
      start = null;
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    box.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    box.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (e.timeStamp - wheelAt < 250) return;
      wheelAt = e.timeStamp;
      zoomMap(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
  })();
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => drawMap(lastShown), 200); // pins follow the map's new width
  });
  function driveLine(r) {
    const c = M.pickupCallout(r, readDriveMin(), userLoc, readCar());
    if (!c) return null;
    const where = c.miles === null ? "" : ` · ${c.miles} mi away, roughly a ${c.minutes} min drive`;
    const gas = c.afterGas === null ? "" : ` (est. ${money(c.afterGas)} after gas)`;
    return el("p", { class: "drive" }, `Pickup saves est. ${money(c.saving)} vs ${c.vs} delivery${gas}${where}.`);
  }

  /* Gas cost (F8): the car's MPG and ZIP stay on this device; the price is EIA's weekly Texas average. */
  const gasData = window.GAS_DATA || null;
  (function restoreCar() {
    try {
      const c = JSON.parse(localStorage.getItem("truetab-car"));
      if (c && c.mpg > 0) $("mpg").value = String(c.mpg);
      if (c && /^\d{5}$/.test(c.zip || "")) $("zip").value = c.zip;
    } catch (e) {}
  })();
  function readCar() {
    const mpg = parseFloat($("mpg").value);
    const zip = $("zip").value.trim();
    return { mpg, zip, state: M.stateForZip(zip), gas: gasData, today: isoDate(new Date()) };
  }
  ["mpg", "zip"].forEach((id) => $(id).addEventListener("change", () => {
    const c = readCar();
    try { localStorage.setItem("truetab-car", JSON.stringify({ mpg: c.mpg, zip: c.zip })); } catch (e) {}
  }));
  function gasLine(r) {
    if (!userLoc || !r.restaurant.location || !["pickup", "dine-in"].includes(r.best.kind)) return null;
    const car = readCar();
    const miles = M.distanceMiles(userLoc, r.restaurant.location);
    const g = M.gasCost(miles, car.mpg, car.gas, car.state, car.today);
    if (g.status === "ok") {
      return el("p", { class: "gas" }, `${g.roundTrip} mi round trip, about ${money(g.cost)} in gas (Texas average ${money(g.price)}, week of ${shortDate(g.week)}). Not included in the total.`);
    }
    return el("p", { class: "gas" }, `${g.roundTrip} mi round trip. ` + (g.status === "outside" ? "Gas prices are Texas only for now." : ""));
  }
  function readDriveMin() {
    const v = parseFloat($("drive-min").value);
    return Number.isFinite(v) && v >= 0 ? v : 0;
  }

  /* ---------- Share cards (F5): one result drawn as a 1080 x 1080 image, in the browser ---------- */
  function wrapText(ctx, text, width, maxLines) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    for (const w of words) {
      const next = line ? line + " " + w : w;
      if (ctx.measureText(next).width > width && line) { lines.push(line); line = w; }
      else line = next;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    }
    return lines;
  }
  // The Draplin look: cream paper, a white card with a thick ink outline,
  // condensed caps for names and numbers, a mustard bar under the total. Always light, so it reads anywhere it's posted.
  async function drawShareCard(t) {
    const S = 1080, P = 72;
    const c = document.createElement("canvas");
    c.width = S; c.height = S;
    const ctx = c.getContext("2d");
    try {
      await Promise.all([
        ...["400", "700"].map((w) => document.fonts.load(`${w} 40px Figtree`)),
        ...["700", "800"].map((w) => document.fonts.load(`${w} 40px "Barlow Condensed"`))
      ]);
    } catch (e) {}
    const PAPER = "#f5efe3", RECEIPT = "#fffcf6", INK = "#1b2330", MUTED = "#575247", TEAL = "#0b6a62", MARKER = "#f2b632";
    const font = (w, px, display) => {
      ctx.font = display ? `${w} ${px}px "Barlow Condensed", Figtree, system-ui, sans-serif` : `${w} ${px}px Figtree, system-ui, sans-serif`;
      if ("letterSpacing" in ctx) ctx.letterSpacing = display ? "1px" : "0px";
    };
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, S, S);

    // Header: TRUETAB wordmark (teal T) and the area, over a heavy ink rule.
    font(800, 64, true);
    ctx.fillStyle = TEAL; ctx.fillText("T", P, 118);
    const tW = ctx.measureText("T").width;
    ctx.fillStyle = INK; ctx.fillText("RUETAB", P + tW, 118);
    font(700, 30, true); ctx.fillStyle = MUTED; ctx.textAlign = "right";
    ctx.fillText("SOUTH AUSTIN", S - P, 112);
    ctx.textAlign = "left";
    ctx.fillStyle = INK; ctx.fillRect(P, 146, S - 2 * P, 8);

    // The card: rounded corners, soft shadow, thick ink outline.
    const rx = P, ry = 190, rw = S - 2 * P, rb = 900, r = 28;
    const outline = () => {
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.lineTo(rx + rw - r, ry); ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
      ctx.lineTo(rx + rw, rb - r); ctx.quadraticCurveTo(rx + rw, rb, rx + rw - r, rb);
      ctx.lineTo(rx + r, rb); ctx.quadraticCurveTo(rx, rb, rx, rb - r);
      ctx.lineTo(rx, ry + r); ctx.quadraticCurveTo(rx, ry, rx + r, ry);
      ctx.closePath();
    };
    outline();
    ctx.save();
    ctx.shadowColor = "rgba(27, 35, 48, 0.22)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    ctx.fillStyle = RECEIPT; ctx.fill();
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();

    const X = rx + 52, W = rw - 104;
    let y = ry + 34;
    const text = (str, w, px, color, gap, maxLines, lh, display) => {
      font(w, px, display); ctx.fillStyle = color;
      for (const line of wrapText(ctx, str, W, maxLines || 1)) { y += px * (lh || 1.2); ctx.fillText(line, X, y); }
      y += gap;
    };
    text(t.restaurant.toUpperCase(), 800, 76, INK, 6, 2, 1, true);
    text(t.who, 400, 32, MUTED, 26, 1);
    // Dashed divider between the name and the total.
    ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X + W, y); ctx.stroke(); ctx.restore();
    y += 18;
    text(t.totalLabel.toUpperCase(), 700, 30, MUTED, 0, 1, 1.2, true);
    // Total with a mustard marker bar behind its lower third.
    font(800, 150, true);
    const totalW = ctx.measureText(t.total).width;
    y += 136;
    ctx.fillStyle = MARKER; ctx.fillRect(X - 6, y - 40, totalW + 12, 34);
    ctx.fillStyle = INK; ctx.fillText(t.total, X, y);
    y += 14;
    if (t.perPerson) text(t.perPerson, 700, 32, INK, 6, 1);
    text(t.via, 400, 28, INK, 14, 2, 1.25);
    if (t.deal) text(t.deal, 700, 28, TEAL, 14, 2, 1.25);

    // Order lines: name left, price right, as many as fit on the card.
    const fits = Math.max(0, Math.floor((rb - 28 - y) / 36));
    let lines = t.lines, more = t.more;
    if (lines.length + (more ? 1 : 0) > fits) {
      // Keep one row for "+ N more" whenever anything is cut.
      const keep = Math.max(0, fits - 1);
      more += lines.length - keep;
      lines = lines.slice(0, keep);
      if (!fits) more = 0;
    }
    for (const l of lines) {
      const [name, price] = l.split(/\s{3}/);
      y += 36;
      font(400, 27); ctx.fillStyle = INK;
      ctx.fillText(wrapText(ctx, name, W - 190, 1)[0], X, y);
      if (price) { font(700, 27); ctx.textAlign = "right"; ctx.fillText(price, X + W, y); ctx.textAlign = "left"; }
    }
    if (more) { y += 36; font(400, 27); ctx.fillStyle = MUTED; ctx.fillText(`+ ${more} more`, X, y); }

    // Footer on the paper: the date and estimate note, then the site address.
    font(400, 24); ctx.fillStyle = MUTED;
    const foot = wrapText(ctx, t.date, S - 2 * P, 2);
    let fy = S - 104 - (foot.length - 1) * 30;
    for (const f of foot) { ctx.fillText(f, P, fy); fy += 30; }
    font(800, 40, true); ctx.fillStyle = TEAL;
    ctx.fillText(t.site.toUpperCase(), P, S - 40);
    return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), "image/png"));
  }
  async function shareImage(r) {
    const q = readQuery();
    const t = M.shareText(r, { adults: q.adults, kids: q.kids }, isoDate(new Date()));
    const blob = await drawShareCard(t);
    const file = new File([blob], `truetab-${r.restaurant.id}.png`, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `TrueTab: ${r.restaurant.name}`, text: "https://scenebiscuit.com/truetab/" });
        return "Shared.";
      } catch (e) {
        if (e && e.name === "AbortError") return "";
      }
    }
    const a = el("a", { href: URL.createObjectURL(blob), download: file.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    return `Image saved as ${file.name}.`;
  }

  /* ---------- Is the deal actually a value? ---------- */
  const VERDICT = {
    real: ["Real deal", "tag-fits"],
    small: ["Small saving", "tag-just-over"],
    "not-worth-it": ["Not worth it", "tag-over"]
  };

  function dealBlock(b) {
    const c = b.check;
    if (!c) return null;
    const [label, cls] = VERDICT[c.verdict];
    const what = b.deals.length
      ? b.deals.map((d) => d.title).join(" · ") + (b.freeKids ? ` (${b.freeKids} kid${b.freeKids === 1 ? "" : "s"} free)` : "")
      : "Buy one, get one on the restaurant's own menu";
    const reasons = [];
    reasons.push(c.saving > 0.005
      ? `Est. ${money(c.saving)} (${c.pct}%) less than the cheapest order here without it.`
      : "Doesn't save your group anything.");
    if (c.vsNoDeal < -0.005) reasons.push(`But ${c.noDealLabel} with no deal is ${money(-c.vsNoDeal)} cheaper.`);
    else if (!c.noDealSameChannel) reasons.push(`${money(c.vsNoDeal)} less than the best no-deal option (${c.noDealLabel}).`);
    for (const n of c.nearby) {
      const how = n.status === "cheaper" ? "below" : n.status === "pricier" ? "above" : "about the same as";
      reasons.push(`${n.name} is ${money(n.perPortion)} a portion with the deal, ${how} the usual ${money(n.median)} for similar dishes nearby (${n.count} checked).`);
    }
    for (const r of c.raised) {
      reasons.push(`Heads up: ${r.name} went from ${money(r.from)} to ${money(r.to)} on ${r.date}, right before this deal started.`);
    }
    const notes = b.deals.filter((d) => d.note).map((d) => d.note);
    // Specials the restaurant sent in and Nick confirmed get a Verified stamp and say so.
    const fromRestaurant = b.deals.filter((d) => d.submitted && d.verified);
    return el("div", { class: "deal" },
      el("div", { class: "deal-head" },
        el("span", { class: `tag ${cls}` }, label),
        fromRestaurant.length ? el("span", { class: "tag tag-verified" }, "Verified") : null,
        el("strong", {}, what)),
      fromRestaurant.length
        ? el("p", { class: "deal-note" }, `Sent in by the restaurant and confirmed by Nick on ${fromRestaurant.map((d) => d.verified).sort().pop()}.`)
        : null,
      el("ul", { class: "deal-reasons" }, reasons.map((t) => el("li", {}, t))),
      notes.length ? el("p", { class: "deal-note" }, notes.join(" ")) : null);
  }

  /* Reviews side by side: links to each site's page for this restaurant (no ratings are stored). */
  function reviewSites(rest) {
    if (!rest.address) return [];
    const q = encodeURIComponent(`${rest.name.replace(/\s*\(.*?\)\s*/g, " ").trim()} ${rest.address}`);
    const sites = [
      ["Google", `https://www.google.com/maps/search/?api=1&query=${q}`],
      ["Yelp", `https://www.yelp.com/search?find_desc=${encodeURIComponent(rest.name)}&find_loc=${encodeURIComponent(rest.address)}`],
      ["Tripadvisor", `https://www.tripadvisor.com/Search?q=${q}`]
    ];
    return sites;
  }

  /* Where the prices came from and when. */
  // Freshness: the last full check, a later automatic check that still found our prices on the menu page,
  // and a plain warning when the menu has changed since or nothing has been checked for over 30 days.
  function freshness(rest) {
    const watch = window.MENU_WATCH && window.MENU_WATCH.restaurants && window.MENU_WATCH.restaurants[rest.id];
    return M.priceFreshness(rest.lastChecked, watch, isoDate(new Date()));
  }
  const priceSource = (rest) => rest.sources && (rest.sources.website || rest.sources.toast);
  function sourceLine(rest) {
    const src = priceSource(rest);
    if (!src) return null;
    const host = rest.sources.website ? "restaurant's website" : "restaurant's Toast ordering page";
    const f = freshness(rest);
    return el("p", { class: "meta" }, "Prices from the ", el("a", { href: src, target: "_blank", rel: "noopener" }, host),
      f ? `, checked ${f.checked}.` : ".",
      f && f.auto ? ` Still matched the menu page on ${f.auto} (automatic check).` : "");
  }
  // The warning sits with the order itself, never tucked away in Info.
  function staleNote(rest) {
    const f = priceSource(rest) ? freshness(rest) : null;
    const warn = !f ? null
      : f.changed ? "The menu has changed since we checked. Prices may be different."
      : f.stale ? `We last checked these prices ${shortDate(f.checked)}. They may have changed.` : null;
    return warn ? el("p", { class: "meta" }, el("strong", { class: "stale-note" }, warn)) : null;
  }

  // Leftovers counted as value. If the order already has a whole extra portion, say what it's worth;
  // otherwise say what one more portion for later would add. Not for kids-eat-free orders.
  function leftoverLine(r, out, p) {
    const b = r.best;
    if (b.freeKids) return null;
    const left = M.leftovers(b.order.portions, out.portions, p.total);
    if (left) return el("p", { class: "meta leftovers" },
      `You'll have about ${portionWord(left.portions)} left over, worth est. ${money(left.worth)}.`);
    const more = out.extraPortion && out.extraPortion(r);
    return more ? el("p", { class: "meta leftovers" }, `Want leftovers for tomorrow? One more portion adds about ${money(more.add)} (est.).`) : null;
  }

  // A drink or side was asked for, but this menu has none on file: say the total is without it.
  function missingLine(missing) {
    if (!missing || !missing.length) return null;
    return el("p", { class: "meta leftovers" }, el("strong", { class: "stale-note" },
      `We don't have a ${missing.join(" or ")} price for this spot, so the total leaves ${missing.length > 1 ? "them" : "it"} out.`));
  }

  // "Cheaper at lunch": the same group at noon vs. 6 pm on the day searched.
  function lunchDinnerLine(r, out) {
    const f = out.lunchDinner && out.lunchDinner(r.restaurant.id);
    if (!f) return null;
    const hours = f.start && f.end ? ` Special runs ${clock(M.toMinutes(f.start))} to ${clock(M.toMinutes(f.end))}.` : "";
    return el("p", { class: "meta leftovers" }, el("strong", {}, `Cheaper at ${f.cheaper}: `),
      `est. ${money(f.saving)} less than ${f.cheaper === "lunch" ? "dinner" : "lunch"} for this group.${hours}`);
  }

  // Groups of 10+: what the restaurant's catering packs would cost instead, and how old that catering menu is.
  function cateringLine(r, q, p) {
    const c = M.cateringOption(data, r.restaurant, q);
    if (!c) return null;
    const dated = new Date(c.catering.dated + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const gap = M.cents(c.total - p.total);
    return el("p", { class: "meta leftovers" }, el("strong", {}, "Or cater it: "),
      `${c.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}, est. ${money(c.total)} with tax`,
      Math.abs(gap) < 0.005 ? ", the same as this order." : `, ${money(Math.abs(gap))} ${gap > 0 ? "more" : "less"} than this order.`,
      " Pickup, order ahead. Confirm the price: the ",
      el("a", { href: c.catering.source, target: "_blank", rel: "noopener" }, "catering menu", el("span", { class: "sr-only" }, " (opens in a new tab)")), ` is dated ${dated}.`);
  }

  function portionWord(n) {
    return `${fmt(n)} portion${fmt(n) === "1" ? "" : "s"}`;
  }

  function fmt(n) {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }

  $("feed-form").addEventListener("input", renderFeed);
  $("feed-form").addEventListener("submit", (e) => e.preventDefault());
  renderFeed();

  // A link like index.html?day=1&time=11:00&mode=pickup#r-evangeline-cafe (from Deals this week)
  // opens the results at that day and time and jumps to that restaurant.
  (function openFromLink() {
    const p = new URLSearchParams(location.search);
    const day = p.get("day");
    if (!/^[0-6]$/.test(day || "")) return;
    $("when-day").value = day;
    if (/^\d{2}:\d{2}$/.test(p.get("time") || "")) $("when-time").value = p.get("time");
    if ([...$("mode").options].some((o) => o.value === p.get("mode"))) $("mode").value = p.get("mode");
    showResults();
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.matches("article.card")) {
      selectSpot(target.id.slice("r-".length), false);
      setStage("detail");
      target.focus({ preventScroll: true });
    }
  })();

  /* ---------- Compare a dish ---------- */
  const dishSelect = $("dish");
  const usedTypes = new Set(data.restaurants.flatMap((r) => r.items.map((i) => i.dishType)));
  for (const [id, t] of Object.entries(data.dishTypes)) {
    if (usedTypes.has(id)) dishSelect.append(el("option", { value: id }, t.label));
  }
  const priceOn = $("price-on");
  priceOn.append(el("option", { value: "direct" }, "Restaurant"));
  for (const c of data.channels) {
    const collected = data.restaurants.some((r) => r.items.some((i) => typeof (i.prices || {})[c.priceKey] === "number"));
    if (c.priceKey !== "direct" && collected) priceOn.append(el("option", { value: c.priceKey }, c.label));
  }

  function renderDish() {
    const out = M.compareDish(data, dishSelect.value, priceOn.value);
    const body = $("dish-table").querySelector("tbody");
    body.replaceChildren();
    const label = data.dishTypes[dishSelect.value].label.toLowerCase();
    $("dish-summary").textContent = out.rows.length
      ? `${out.rows.length} ${out.rows.length === 1 ? "match" : "matches"} for ${label}. The middle price is ${money(out.median)} ${out.rows[0].perPortion == null ? "each" : "a portion"}. Food only, before fees and tax.`
      : `None of our spots list ${label} there. Try another dish or "Prices from".`;
    const BADGE = { cheaper: "Cheaper", same: "About the same", pricier: "Pricier" };
    for (const row of out.rows) {
      body.append(
        el("tr", {},
          el("td", {}, row.item.name, el("span", { class: "sub" }, `${row.restaurant.name} · ${row.restaurant.neighborhood}`), el("span", { class: "sub" }, row.serves.label)),
          el("td", { class: "num" }, money(row.price)),
          el("td", { class: "num" }, row.perPortion == null ? "n/a" : money(row.perPortion)),
          el("td", {}, el("span", { class: `tag tag-${row.badge}` }, BADGE[row.badge]))
        )
      );
    }
  }
  $("dish-form").addEventListener("input", renderDish);
  $("dish-form").addEventListener("submit", (e) => e.preventDefault());
  renderDish();
})();
