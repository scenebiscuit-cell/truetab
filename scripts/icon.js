// Draws TrueTab's logo files. One idea: the T is a printed tab (a receipt with a torn end).
// Run: node scripts/icon.js   Writes img/logo.svg (wordmark), img/mascot.svg (the T with a face, no background),
// img/icon.svg (app icon, inside Android's safe circle) and img/favicon.svg (same, cropped closer for browser tabs).
const fs = require("fs");
const path = require("path");
const C = { bg: "#f2b632", bar: "#0b6a62", paper: "#fffcf6", ink: "#1b2330", cheek: "#f4978e" };

// The wordmark: letters drawn by hand on a 100-high grid with 22-wide strokes. The pages carry the same paths
// inline (so they follow the theme), and the share image reads them from there; a test keeps them identical.
const LETTERS = [
  "M0 11H60M30 0V100", // T
  "M79 100V11H100Q117 11 117 28V36Q117 53 100 53H79M100 53Q117 53 117 70V100", // R
  "M149 0V72Q149 89 166 89H170Q187 89 187 72V0", // U
  "M256 11H219V89H256M219 50H251", // E
  "M355 100V28Q355 11 372 11H376Q393 11 393 28V100M355 64H393", // A
  "M423 11H444Q459 11 459 26V35Q459 50 444 50H423M444 50Q461 50 461 66V72Q461 89 444 89H423M423 0V100" // B
].join("");
const TAB = "M267 0H335V22H316V130L308.5 120L301 130L293.5 120L286 130V22H267Z"; // the second T, torn at the end

// The mascot: a teal printer bar with the receipt coming out of it, so together they make a T.
// `line` is the outline width, `bot` where the paper ends: short and bold for icons, long and finer when it's shown big.
const x0 = 160, x1 = 352, teeth = 5, w = (x1 - x0) / teeth;
function mascot(line, bot, extra) {
  let zig = "";
  for (let i = teeth; i > 0; i--) zig += ` L${(x0 + w * (i - 0.5)).toFixed(1)} ${bot - 24} L${(x0 + w * (i - 1)).toFixed(1)} ${bot}`;
  return `
  <path d="M${x0} 160 L${x1} 160 L${x1} ${bot}${zig} Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="${line}" stroke-linejoin="round"/>
  <rect x="112" y="106" width="288" height="86" rx="20" fill="${C.bar}" stroke="${C.ink}" stroke-width="${line}"/>
  <circle cx="208" cy="276" r="18" fill="${C.ink}"/><circle cx="304" cy="276" r="18" fill="${C.ink}"/>
  <ellipse cx="197" cy="317" rx="20" ry="12" fill="${C.cheek}"/><ellipse cx="315" cy="317" rx="20" ry="12" fill="${C.cheek}"/>
  <path d="M234 292 Q256 322 278 292" fill="none" stroke="${C.ink}" stroke-width="${line === 14 ? 12 : 9}" stroke-linecap="round"/>${extra || ""}
`;
}
const rows = `
  <path d="M196 378H272M300 378H316M196 408H250M300 408H316M196 438H284M300 438H316" fill="none" stroke="#cdbfa6" stroke-width="9" stroke-linecap="round"/>`;
const square = `
  <rect width="512" height="512" fill="${C.bg}"/>`;
const svg = (viewBox, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;

const files = {
  "logo.svg": svg("0 0 472 130", `
  <path d="${LETTERS}" fill="none" stroke="${C.ink}" stroke-width="22"/>
  <path d="${TAB}" fill="${C.bar}"/>
`),
  "mascot.svg": svg("106 100 300 408", mascot(9, 502, rows)),
  "icon.svg": svg("0 0 512 512", square + mascot(14, 426)),
  "favicon.svg": svg("76 86 360 360", square + mascot(14, 426))
};
if (require.main === module) {
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(__dirname, "..", "img", name), text);
  console.log("wrote " + Object.keys(files).join(", "));
}
module.exports = { LETTERS, TAB, files };
