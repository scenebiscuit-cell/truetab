/*
 * Fetches the U.S. Energy Information Administration's weekly average retail price of regular gasoline
 * for Texas (government data, free to use automatically) and writes it to data/gas.js for the page.
 * It talks only to api.eia.gov. It never visits a gas station's site, AAA, an app or anything else.
 *
 * Usage:  EIA_API_KEY=... node scripts/fetch-gas.js data/gas.js
 * The key is free from https://www.eia.gov/opendata/ and lives in the GitHub secret EIA_API_KEY.
 * It is never written to the data file or the page.
 */
const fs = require("fs");

const API_HOST = "https://api.eia.gov";
// Weekly Texas regular gasoline retail price, dollars per gallon (EIA series EMM_EPMR_PTE_STX_DPG).
const SERIES = { id: "EMM_EPMR_PTE_STX_DPG", state: "TX", label: "Texas average, regular gasoline" };

// EIA v2 answer -> { price, week } for the newest week, or throws.
function parseEia(json) {
  const rows = (json && json.response && json.response.data) || [];
  const good = rows
    .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.period || "") && Number.isFinite(Number(r.value)) && Number(r.value) > 0)
    .sort((a, b) => (a.period < b.period ? 1 : -1));
  if (!good.length) throw new Error("EIA answer had no weekly price");
  return { price: Math.round(Number(good[0].value) * 1000) / 1000, week: good[0].period };
}

async function fetchGas() {
  const key = process.env.EIA_API_KEY;
  if (!key) throw new Error("EIA_API_KEY is not set (add it as a GitHub secret)");
  const q = new URLSearchParams({
    api_key: key, frequency: "weekly", "data[0]": "value", "facets[series][]": SERIES.id,
    "sort[0][column]": "period", "sort[0][direction]": "desc", length: "4"
  });
  const res = await fetch(`${API_HOST}/v2/petroleum/pri/gnd/data/?${q}`, { headers: { "User-Agent": "TrueTab weekly gas price" } });
  if (!res.ok) throw new Error(`EIA answered HTTP ${res.status}`);
  const { price, week } = parseEia(await res.json());
  return { state: SERIES.state, label: SERIES.label, series: SERIES.id, price, week,
    fetched: new Date().toISOString().slice(0, 10), source: "U.S. Energy Information Administration" };
}

// The data file the page loads (window.GAS_DATA) and the tests require.
function gasFile(g) {
  return `/*
 * Weekly average gas price for the "worth the drive?" gas cost. Written by scripts/fetch-gas.js
 * (a GitHub Action, weekly) from the U.S. Energy Information Administration. Don't edit by hand.
 * price is dollars per gallon of regular; week is the Monday EIA measured it. null = not fetched yet.
 */
(function (root, data) {
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.GAS_DATA = data;
})(typeof self !== "undefined" ? self : this, ${JSON.stringify(g, null, 2)});
`;
}

module.exports = { API_HOST, SERIES, parseEia, fetchGas, gasFile };

if (require.main === module) {
  const outFile = process.argv[2] || "data/gas.js";
  fetchGas()
    .then((g) => {
      fs.writeFileSync(outFile, gasFile(g));
      console.log(`Wrote ${outFile}: ${g.label} $${g.price.toFixed(3)}, week of ${g.week}.`);
    })
    .catch((e) => {
      console.error(`Couldn't fetch the gas price: ${e.message}`);
      process.exit(1);
    });
}
