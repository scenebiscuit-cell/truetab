/*
 * Weekly average gas price for the "worth the drive?" gas cost. Written by scripts/fetch-gas.js
 * (a GitHub Action, weekly) from the U.S. Energy Information Administration. Don't edit by hand.
 * price is dollars per gallon of regular; week is the Monday EIA measured it. null = not fetched yet.
 */
(function (root, data) {
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.GAS_DATA = data;
})(typeof self !== "undefined" ? self : this, {
  "state": "TX",
  "label": "Texas average, regular gasoline",
  "series": "EMM_EPMR_PTE_STX_DPG",
  "price": null,
  "week": null,
  "fetched": null,
  "source": "U.S. Energy Information Administration"
});
