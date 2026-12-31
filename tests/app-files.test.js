// Checks the installable-app files (M9 step 1). Run with: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");

test("the web app manifest is valid and its icons exist", () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  assert.equal(m.short_name, "TrueTab");
  assert.equal(m.display, "standalone");
  assert.equal(m.start_url, "./"); // relative, so it works under /truetab/ on GitHub Pages
  for (const size of ["192x192", "512x512"]) assert.ok(m.icons.some((i) => i.sizes === size), size);
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(root, i.src)), i.src);
});

test("every file the service worker saves for offline exists", () => {
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const core = JSON.parse(sw.match(/const CORE = (\[[^\]]*\])/)[1]);
  for (const f of core) if (f !== "./") assert.ok(fs.existsSync(path.join(root, f)), f);
});

test("every page script parses (a typo in app.js would otherwise only show up in the browser)", () => {
  const { execFileSync } = require("node:child_process");
  for (const f of ["src/app.js", "src/engine.js", "src/report.js", "sw.js", "data/austin-78745.js"]) {
    execFileSync(process.execPath, ["--check", path.join(root, f)]);
  }
});

// The intro shows once: the script in index.html's head decides before the page paints.
test("the intro screen shows on a first visit only, never in the installed app or from a link to a result", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const head = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const run = ({ seen = null, installed = false, search = "", hash = "", blocked = false }) => {
    const classes = new Set();
    const document = { documentElement: { classList: { add: (c) => classes.add(c) }, setAttribute() {} } };
    const window = { matchMedia: (q) => ({ matches: installed && q.includes("standalone") }) };
    const localStorage = { getItem: (k) => { if (blocked) throw new Error("blocked"); return k === "truetab-intro-seen" ? seen : null; } };
    new Function("document", "window", "localStorage", "location", "navigator", head)(document, window, localStorage, { search, hash }, {});
    return classes.has("intro");
  };
  assert.equal(run({}), true);
  assert.equal(run({ seen: "1" }), false);
  assert.equal(run({ installed: true }), false);
  assert.equal(run({ search: "?day=3&time=11:00" }), false);
  assert.equal(run({ hash: "#r-somos" }), false);
  assert.equal(run({ blocked: true }), true); // storage turned off: the page still works
});

test("every page carries the same logo that scripts/icon.js draws", () => {
  const { LETTERS, TAB, files } = require("../scripts/icon.js");
  const root = path.join(__dirname, "..");
  for (const page of ["index", "calendar", "check", "post", "report"]) {
    const html = fs.readFileSync(path.join(root, `${page}.html`), "utf8");
    assert.ok(html.includes(`class="logo-ink" d="${LETTERS}"`) && html.includes(`class="logo-tab" d="${TAB}"`), page);
  }
  for (const [name, text] of Object.entries(files)) {
    assert.equal(fs.readFileSync(path.join(root, "img", name), "utf8").replace(/\r\n/g, "\n"), text, `run node scripts/icon.js (${name})`);
  }
});
