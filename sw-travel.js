// Keeps the China travel kit readable with no signal, once it has been opened.
// Its scope is that one page (see the register call there), so no other page is touched.
const NAME = "travel-kit-2";
const FILES = ["china-travel-kit.html", "guide.css?v=1", "img/icon.png", "img/wordmark.png", "img/favicon.png?v=2", "img/app-store-badge.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(all => Promise.all(all.filter(n => n.startsWith("travel-kit-") && n !== NAME).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
// Fresh copy when there is a signal; the saved one after 4 seconds or with none.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === "navigate";
  e.respondWith((async () => {
    const cache = await caches.open(NAME);
    const saved = await cache.match(page ? "china-travel-kit.html" : e.request);
    const net = fetch(e.request).then(r => { if (r.ok && (page || saved)) cache.put(page ? "china-travel-kit.html" : e.request, r.clone()); return r; });
    if (!saved) return net;
    return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 4000))]);
  })());
});
