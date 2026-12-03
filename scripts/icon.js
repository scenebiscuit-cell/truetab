// Draws the TrueTab app icon (a long receipt folding in 3D). Run: node scripts/icon.js img/icon.svg  (add "guide" to see the maskable safe circle)
const fs = require("fs");
const out = process.argv[2], guide = process.argv[3] === "guide";
const C = { bg: "#0b6a62", paper: "#fffcf6", band: "#f2b632", ink: "#1b2330", inside: "#1b2330", T: "#0b6a62" };
const Wd = 150, SW = 8; // strip width, outline width

// Profile: list of [l, z, nl, nz] where (nl, nz) is the printed-side normal.
const P = [];
const line = (l0, z0, l1, z1, nl, nz, n) => { for (let i = 0; i <= n; i++) { const t = i / n; P.push([l0 + (l1 - l0) * t, z0 + (z1 - z0) * t, nl, nz]); } };
// arc around (cl, cz) radius r from angle a0 to a1 (deg, 0 = +l, 90 = +z); printed side outward if out=true
const arc = (cl, cz, r, a0, a1, outward, n) => { for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; const c = Math.cos(a), s = Math.sin(a); P.push([cl + r * c, cz + r * s, outward ? c : -c, outward ? s : -s]); } };

const r1 = 32, h1 = 92, A = 96;      // first arch
arc(A - 0, 0, 0, 0, 0, true, 0); P.pop();
line(0, 0, A - 14, 0, 0, 1, 6);                     // flat tail (printed side up)
arc(A - 14, 14, 14, -90, 0, false, 4);              // bend up (printed faces inside = -l side / up)
line(A, 14, A, h1, -1, 0, 8);                       // rise, printed faces -l
arc(A + r1, h1, r1, 180, 0, true, 14);              // over the top
line(A + 2 * r1, h1, A + 2 * r1, 12, 1, 0, 8);      // down, printed faces +l
arc(A + 2 * r1 + 12, 12, 12, 180, 270, false, 4);   // valley
const B = A + 2 * r1 + 24;
arc(B, 12, 12, 270, 360, false, 4);
const h2 = 250, r2 = 32;
line(B + 12, 12, B + 12, h2, -1, 0, 16);            // tall rise, printed faces -l
arc(B + 12 + r2, h2, r2, 180, 60, true, 10);        // top curl over, ends partway

// Isometric projection: l goes up-right, w goes down-right, z up.
const L = [0.866, -0.5], W = [0.866, 0.5];
let S = 1, O = [0, 0];
{ const xs=[], ys=[]; for (const [l,z] of P) for (const w of [0, Wd]) { xs.push(l*L[0]+w*W[0]); ys.push(l*L[1]+w*W[1]-z); }
  const x0=Math.min(...xs)-14, x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys)+10;
  S = 350 / Math.max(x1-x0, y1-y0); O = [256 - S*(x0+x1)/2, 256 - S*(y0+y1)/2]; }
const pr = (l, w, z) => [O[0] + S * (l * L[0] + w * W[0]), O[1] + S * (l * L[1] + w * W[1] - z)];
const pt = (p) => p.map((v) => v.toFixed(1)).join(" ");
// Toward the viewer in (l, w, z): (-1, 1, 1). Printed side visible if its normal points that way.
const vis = (nl, nz) => -nl + nz > 0.0001;

const quads = [];
for (let i = 0; i < P.length - 1; i++) {
  const [l0, z0, nl0, nz0] = P[i], [l1, z1, nl1, nz1] = P[i + 1];
  if (Math.hypot(l1 - l0, z1 - z0) < 0.01) continue;
  const nl = (nl0 + nl1) / 2, nz = (nz0 + nz1) / 2;
  quads.push({ i, l0, z0, l1, z1, front: vis(nl, nz), depth: -(l0 + l1) / 2 + (z0 + z1) / 2 * 0.3, mid: (i + 0.5) / (P.length - 1) });
}
// Painter's order: far (high l) first.
quads.sort((a, b) => a.depth - b.depth);

let body = "";
const flip = (i) => i > 0 && i < P.length - 1 && vis(P[i-1][2], P[i-1][3]) !== vis(P[i+1][2], P[i+1][3]);
for (const q of quads) {
  for (const k of [q.i, q.i + 1]) if (flip(k)) body += `<path d="M${pt(pr(P[k][0], 0, P[k][1]))} L${pt(pr(P[k][0], Wd, P[k][1]))}" stroke="${C.ink}" stroke-width="${(SW*S).toFixed(1)}" stroke-linecap="round"/>`;
  const a = pr(q.l0, 0, q.z0), b = pr(q.l1, 0, q.z1), c = pr(q.l1, Wd, q.z1), d = pr(q.l0, Wd, q.z0);
  // Fill overlaps its neighbours a little (no seam lines); edges use the exact corners.
  const dl = q.l1 - q.l0, dz = q.z1 - q.z0, len = Math.hypot(dl, dz), e = 1.2 / len;
  const fa = pr(q.l0 - dl*e, 0, q.z0 - dz*e), fb = pr(q.l1 + dl*e, 0, q.z1 + dz*e), fc = pr(q.l1 + dl*e, Wd, q.z1 + dz*e), fd = pr(q.l0 - dl*e, Wd, q.z0 - dz*e);
  // Mustard band across the middle of the run, like a highlight on the receipt.
  const fill = q.front ? (q.mid > 0.30 && q.mid < 0.46 ? C.band : C.paper) : C.inside;
  body += `<path d="M${pt(fa)} L${pt(fb)} L${pt(fc)} L${pt(fd)}Z" fill="${fill}"/>`;
  body += `<path d="M${pt(a)} L${pt(b)} M${pt(d)} L${pt(c)}" stroke="${C.ink}" stroke-width="${(SW*S).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
}
// Silhouettes where the visible side flips, plus both ends.
let sil = "";
const end = P[P.length - 1];
sil += `<path d="M${pt(pr(end[0], 0, end[1]))} L${pt(pr(end[0], Wd, end[1]))}" stroke="${C.ink}" stroke-width="${(SW*S).toFixed(1)}" stroke-linecap="round"/>`;
// Torn zigzag front end at l = 0.
let zz = `M${pt(pr(0, 0, 0))}`; const n = 5;
for (let k = 0; k < n; k++) { zz += ` L${pt(pr(-12, Wd * (k + 0.5) / n, 0))} L${pt(pr(0, Wd * (k + 1) / n, 0))}`; }
const zig = `<path d="${zz}" fill="${C.paper}" stroke="${C.ink}" stroke-width="${(SW*S).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"/>`;

// Print lines on the flat tail and the face of the tall rise.
let print = "";
const pl = (l, z, w0, w1) => `<path d="M${pt(pr(l, w0, z))} L${pt(pr(l, w1, z))}" stroke="${C.ink}" stroke-width="${((SW-1)*S).toFixed(1)}" stroke-linecap="round"/>`;
[[18, 30, 110], [38, 30, 124], [58, 30, 84]].forEach(([l, a, b]) => print += pl(l, 0, a, b));

[[132, 30, 124]].forEach(([z, a, b]) => print += pl(B + 12, z, a, b));
// Teal T printed on the tall face (plane spanned by w and z).
const tl = B + 12, tz = 240, o = pr(tl, 0, tz);
const m = `matrix(${(S * W[0]).toFixed(3)} ${(S * W[1]).toFixed(3)} 0 ${S} ${o[0].toFixed(1)} ${o[1].toFixed(1)})`;
const T = `<g transform="${m}"><rect x="28" y="0" width="94" height="28" rx="6" fill="${C.T}"/><rect x="60" y="0" width="30" height="104" rx="6" fill="${C.T}"/></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- TrueTab: a long receipt folding across the icon (isometric), cream paper, ink lines, mustard band, teal T. -->
  <rect width="512" height="512" fill="${C.bg}"/>
  ${guide ? '<circle cx="256" cy="256" r="205" fill="none" stroke="#fff8" stroke-dasharray="6 6"/>' : ""}
  ${zig}${body}${sil}${print}${T}
</svg>
`;
fs.writeFileSync(out, svg);
