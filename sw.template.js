/* Pre-Security Foundations service worker. Generated at build time: the cache name is a hash of every precached file. */
const CACHE = "presec-__VERSION__";
const PRECACHE = __PRECACHE__;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("presec-") && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Cross-origin requests (DNS-over-HTTPS, HTTP lab, AI sites) always go to the network: never cached.
  if (url.origin !== self.location.origin) return;
  // Navigations: network first (fresh HTML), fall back to the cached app shell when offline.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(async () => (await caches.match("/index.html", { cacheName: CACHE, ignoreVary: true })) || Response.error()));
    return;
  }
  // Static assets: cache first (file names are content-hashed), then network, caching anything new.
  event.respondWith((async () => {
    const hit = await caches.match(req, { cacheName: CACHE, ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === "basic") { const c = await caches.open(CACHE); c.put(req, res.clone()); }
    return res;
  })());
});
