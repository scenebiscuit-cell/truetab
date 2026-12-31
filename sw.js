// TrueTab service worker: always tries the network first, so visitors get fresh prices;
// keeps a copy of what loaded so the app still opens offline with the last menus it saw.
const CACHE = "truetab";
const CORE = ["./", "index.html", "src/styles.css", "src/home.css", "src/engine.js", "src/app.js", "data/austin-78745.js", "data/gas.js", "data/menu-watch.js", "img/favicon.svg", "img/mascot.svg", "img/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

function cacheable(url) {
  return url.origin === self.location.origin || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || !cacheable(url)) return;
  e.respondWith(
    fetch(req)
      .then(async (res) => {
        if (res.ok) {
          const c = await caches.open(CACHE);
          // One copy per file: drop older ?v= versions before saving the new one.
          for (const old of await c.keys(req, { ignoreSearch: true })) await c.delete(old);
          await c.put(req, res.clone());
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./");
        return Response.error();
      })
  );
});
