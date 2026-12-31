// Draws TrueTab's logo files. The wordmark's second T is a printed tab (a receipt with a torn end);
// the mascot is a street taco with a face and a bite out of its side.
// Run: node scripts/icon.js   Writes img/logo.svg (wordmark), img/mascot.svg (taco, no background),
// img/icon.svg (app icon, inside Android's safe circle) and img/favicon.svg (same, cropped closer for browser tabs).
const fs = require("fs");
const path = require("path");
const C = { bg: "#0b6a62", ink: "#1b2330", teal: "#0b6a62", tortilla: "#f6cf73", tortillaBack: "#e5b04c", char: "#cf9440",
  meat: "#a8472a", onion: "#fffcf6", cilantro: "#5fae3f", cheek: "#ee8272" };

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

// The mascot. Two soft corn tortillas folded around chopped meat, onion and cilantro.
const OUTLINE = 14;
const fold = (cx, base, rx, ry) => `M${cx - rx} ${base - 24}C${cx - rx} ${(base - ry * 0.72).toFixed(1)} ${(cx - rx * 0.56).toFixed(1)} ${base - ry} ${cx} ${base - ry}`
  + `S${cx + rx} ${(base - ry * 0.72).toFixed(1)} ${cx + rx} ${base - 24}Q${cx + rx} ${base} ${cx + rx - 34} ${base}H${cx - rx + 34}Q${cx - rx} ${base} ${cx - rx} ${base - 24}Z`;
const back = fold(264, 384, 182, 216), middle = fold(254, 388, 186, 186), front = fold(250, 394, 184, 170);
// A point on the filling's arc: degrees from the left end, and how far out.
const onArc = (deg, k) => [-Math.cos(deg * Math.PI / 180) * 180 * k + 256, -Math.sin(deg * Math.PI / 180) * 212 * k + 384].map((v) => +v.toFixed(1));
const meat = [[28, 40], [48, 46], [69, 46], [90, 48], [111, 46], [132, 46], [152, 40]].map(([deg, r], i) => {
  const [x, y] = onArc(deg, 0.98);
  return `<rect x="${(x - r * 0.9).toFixed(1)}" y="${(y - r * 0.72).toFixed(1)}" width="${(r * 1.8).toFixed(1)}" height="${(r * 1.6).toFixed(1)}" rx="17" transform="rotate(${deg - 90 + (i % 2 ? 14 : -12)} ${x} ${y})"/>`;
}).join("");
const onion = [[38, 1.02], [64, 1], [78, 1.12], [108, 0.98], [122, 1.1], [146, 1.05]].map(([deg, k]) => {
  const [x, y] = onArc(deg, k);
  return `<rect x="${(x - 13).toFixed(1)}" y="${(y - 13).toFixed(1)}" width="26" height="26" rx="6" transform="rotate(${(deg * 1.7).toFixed(1)} ${x} ${y})"/>`;
}).join("");
const cilantro = [[52, 1.1], [84, 0.99], [100, 1.09], [134, 1.02]].map(([deg, k]) => {
  const [x, y] = onArc(deg, k);
  return `<g transform="translate(${x} ${y}) rotate(${deg - 90})"><circle cx="-13" cy="4" r="13"/><circle cx="13" cy="4" r="13"/><circle cy="-12" r="14"/></g>`;
}).join("");
// The bite: overlapping circles cut out of everything. The ink shape under it is cut a little less, which outlines the bite.
const bite = (id, grow) => `<mask id="${id}"><rect width="512" height="512" fill="#fff"/>`
  + [[446, 206, 42], [420, 266, 38], [424, 326, 34], [450, 378, 38]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + grow}"/>`).join("")
  + `<rect x="420" y="150" width="140" height="270"/></mask>`;
const mascot = `
  ${bite("bite-ink", 0)}${bite("bite", OUTLINE)}
  <g transform="translate(14 -14) rotate(-6 256 290)">
    <g mask="url(#bite-ink)"><g fill="${C.ink}" stroke="${C.ink}" stroke-width="${OUTLINE * 2}" stroke-linejoin="round"><path d="${back}"/><path d="${middle}"/><path d="${front}"/>${meat}</g></g>
    <g mask="url(#bite)">
      <path d="${back}" fill="${C.tortillaBack}"/>
      <g fill="${C.meat}">${meat}</g><g fill="${C.onion}">${onion}</g><g fill="${C.cilantro}">${cilantro}</g>
      <path d="${middle}" fill="${C.tortillaBack}" stroke="${C.ink}" stroke-width="11"/><path d="${front}" fill="${C.tortilla}"/>
      <g fill="${C.char}" opacity="0.55"><ellipse cx="136" cy="318" rx="15" ry="9"/><ellipse cx="188" cy="252" rx="13" ry="8"/><ellipse cx="314" cy="250" rx="17" ry="9"/><ellipse cx="160" cy="366" rx="12" ry="7"/><ellipse cx="320" cy="362" rx="16" ry="8"/></g>
      <circle cx="190" cy="298" r="17" fill="${C.ink}"/><circle cx="284" cy="298" r="17" fill="${C.ink}"/>
      <ellipse cx="172" cy="334" rx="19" ry="11" fill="${C.cheek}"/><ellipse cx="302" cy="334" rx="19" ry="11" fill="${C.cheek}"/>
      <path d="M215 314Q237 342 259 314" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>
    </g>
  </g>
`;
const square = `
  <rect width="512" height="512" fill="${C.bg}"/>`;
const svg = (viewBox, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;

const files = {
  "logo.svg": svg("0 0 472 130", `
  <path d="${LETTERS}" fill="none" stroke="${C.ink}" stroke-width="22"/>
  <path d="${TAB}" fill="${C.teal}"/>
`),
  "mascot.svg": svg("64 104 390 312", mascot),
  "icon.svg": svg("0 0 512 512", `${square}<g transform="translate(256 256) scale(0.86) translate(-259 -262)">${mascot}</g>`),
  "favicon.svg": svg("46 48 424 424", square + mascot)
};
if (require.main === module) {
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(__dirname, "..", "img", name), text);
  console.log("wrote " + Object.keys(files).join(", "));
}
module.exports = { LETTERS, TAB, files };
