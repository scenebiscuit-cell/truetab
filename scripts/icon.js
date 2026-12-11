// Draws the TrueTab app icon: a smiling kawaii receipt mascot (an original character).
// Run: node scripts/icon.js img/icon.svg   (add "guide" to see the maskable safe circle)
const fs = require("fs");
const out = process.argv[2], guide = process.argv[3] === "guide";
const C = { bg: "#0b6a62", bgGlow: "#13857b", paper: "#fffcf6", shade: "#f1e6d2", band: "#f2b632",
  ink: "#1b2330", cheek: "#f4978e", mouth: "#c8463d", tongue: "#f7a9a0", line: "#d9cdb8" };

// Receipt body: rounded top, zigzag torn bottom. Centered, inside the maskable safe circle (r = 205).
const x0 = 150, x1 = 362, top = 96, bot = 404, r = 30, teeth = 8;
const w = (x1 - x0) / teeth;
let zig = "";
for (let i = teeth; i > 0; i--) zig += ` L${x0 + w * (i - 0.5)} ${bot - 18} L${x0 + w * (i - 1)} ${bot}`;
const body = `M${x0} ${top + r} Q${x0} ${top} ${x0 + r} ${top} L${x1 - r} ${top} Q${x1} ${top} ${x1} ${top + r} L${x1} ${bot}${zig} Z`;

// Big shiny anime eyes.
const eye = (cx) => `
  <ellipse cx="${cx}" cy="226" rx="20" ry="26" fill="${C.ink}"/>
  <ellipse cx="${cx + 6}" cy="214" rx="8" ry="10" fill="#fff"/>
  <circle cx="${cx - 7}" cy="238" r="4" fill="#fff"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="${C.bg}"/>
  <circle cx="256" cy="256" r="196" fill="${C.bgGlow}"/>
  <g stroke="${C.ink}" stroke-width="10" stroke-linecap="round" fill="none">
    <path d="M${x0 + 2} 300 Q114 290 104 252"/>
    <path d="M${x1 - 2} 300 Q398 288 410 246"/>
  </g>
  <circle cx="102" cy="244" r="15" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>
  <circle cx="412" cy="238" r="15" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>
  <path d="${body}" fill="${C.paper}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M${x1 - 26} ${top + 18} L${x1 - 26} ${bot - 30}" stroke="${C.shade}" stroke-width="14" stroke-linecap="round"/>
  <rect x="${x0 + 30}" y="128" width="${x1 - x0 - 60}" height="22" rx="11" fill="${C.band}"/>
  ${eye(212)}${eye(300)}
  <ellipse cx="184" cy="276" rx="17" ry="10" fill="${C.cheek}"/>
  <ellipse cx="328" cy="276" rx="17" ry="10" fill="${C.cheek}"/>
  <path d="M230 268 Q256 312 282 268 Z" fill="${C.mouth}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M243 287 Q256 280 269 287 Q264 300 256 301 Q248 300 243 287 Z" fill="${C.tongue}"/>
  <g stroke="${C.line}" stroke-width="9" stroke-linecap="round">
    <path d="M190 330 L276 330"/><path d="M298 330 L322 330"/>
    <path d="M190 356 L252 356"/><path d="M298 356 L322 356"/>
  </g>${guide ? `
  <circle cx="256" cy="256" r="205" fill="none" stroke="#f0f" stroke-width="2"/>` : ""}
</svg>
`;
fs.writeFileSync(out, svg);
console.log("wrote " + out);
