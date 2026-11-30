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
