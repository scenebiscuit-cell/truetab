/*
 * Weekly menu watch, written by scripts/menu-watch.js (a GitHub Action). Don't edit by hand.
 * For each restaurant with prices on its own website: do the prices we list still appear on that page?
 * It never changes a price; "changed" means that menu needs a recheck.
 */
(function (root, data) {
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.MENU_WATCH = data;
})(typeof self !== "undefined" ? self : this, {
  "checked": "2026-12-17",
  "restaurants": {
    "el-chilito": {
      "status": "match",
      "seen": 52,
      "missing": [],
      "checked": "2026-12-17"
    },
    "evangeline-cafe": {
      "status": "match",
      "seen": 34,
      "missing": [],
      "checked": "2026-12-17"
    },
    "bee-dumpling": {
      "status": "match",
      "seen": 28,
      "missing": [],
      "checked": "2026-12-17"
    }
  }
});
