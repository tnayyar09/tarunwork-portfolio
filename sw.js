const CACHE = "creativehub-v1";
const CORE = ["./", "index.html", "offline.html", "css/style.css", "js/config.js", "js/app.js", "js/lightbox.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("creativehub-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Pehle internet se, na mile to cache se
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin || req.headers.has("range")) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.status === 200) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
      }
      return res;
    }).catch(async () =>
      (await caches.match(req)) || (req.mode === "navigate" ? caches.match("offline.html") : Response.error()))
  );
});
