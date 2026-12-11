// Draws the TrueTab app icon: a chubby, smiling kawaii receipt mascot (an original character).
// Run: node scripts/icon.js img/icon.svg   (add "guide" to see the maskable safe circle)
const fs = require("fs");
const out = process.argv[2], guide = process.argv[3] === "guide";
const C = { bg: "#0b6a62", bgGlow: "#13857b", paper: "#fffcf6", shade: "#f1e6d2", band: "#f2b632",
  ink: "#1b2330", cheek: "#f4978e", mouth: "#c8463d", tongue: "#f7a9a0", line: "#d9cdb8" };

// Chubby receipt body: wide, short, very round top corners and soft bulging sides; zigzag torn bottom.
const x0 = 128, x1 = 384, top = 118, bot = 392, r = 84, teeth = 7;
const w = (x1 - x0) / teeth;
let zig = "";
for (let i = teeth; i > 0; i--) zig += ` L${(x0 + w * (i - 0.5)).toFixed(1)} ${bot - 20} L${(x0 + w * (i - 1)).toFixed(1)} ${bot}`;
const body = `M${x0} ${top + r} C${x0} ${top + 20} ${x0 + 20} ${top} ${x0 + r} ${top} L${x1 - r} ${top}`
  + ` C${x1 - 20} ${top} ${x1} ${top + 20} ${x1} ${top + r} C${x1 + 8} ${top + 160} ${x1 + 4} ${bot - 40} ${x1} ${bot}${zig}`
  + ` C${x0 - 4} ${bot - 40} ${x0 - 8} ${top + 160} ${x0} ${top + r} Z`;

// Big sparkly eyes, set low and wide (cuter proportions).
const eye = (cx) => `
  <ellipse cx="${cx}" cy="250" rx="24" ry="30" fill="${C.ink}"/>
  <ellipse cx="${cx + 7}" cy="236" rx="9" ry="11" fill="#fff"/>
  <circle cx="${cx - 8}" cy="262" r="5" fill="#fff"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="${C.bg}"/>
  <circle cx="256" cy="256" r="196" fill="${C.bgGlow}"/>
  <g stroke="${C.ink}" stroke-width="10" stroke-linecap="round" fill="none">
    <path d="M${x0 + 2} 318 Q104 314 98 286"/>
    <path d="M${x1 - 2} 318 Q408 314 414 286"/>
  </g>
  <circle cx="97" cy="278" r="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>
  <circle cx="415" cy="278" r="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>
  <path d="${body}" fill="${C.paper}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M${x1 - 30} ${top + 60} Q${x1 - 22} 260 ${x1 - 28} ${bot - 44}" fill="none" stroke="${C.shade}" stroke-width="14" stroke-linecap="round"/>
  <rect x="206" y="152" width="100" height="18" rx="9" fill="${C.band}"/>
  ${eye(206)}${eye(306)}
  <ellipse cx="172" cy="298" rx="22" ry="13" fill="${C.cheek}"/>
  <ellipse cx="340" cy="298" rx="22" ry="13" fill="${C.cheek}"/>
  <path d="M240 290 Q256 318 272 290 Z" fill="${C.mouth}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M248 303 Q256 298 264 303 Q261 311 256 311 Q251 311 248 303 Z" fill="${C.tongue}"/>
  <g stroke="${C.line}" stroke-width="9" stroke-linecap="round">
    <path d="M200 344 L276 344"/><path d="M296 344 L314 344"/>
  </g>${guide ? `
  <circle cx="256" cy="256" r="205" fill="none" stroke="#f0f" stroke-width="2"/>` : ""}
</svg>
`;
fs.writeFileSync(out, svg);
console.log("wrote " + out);
