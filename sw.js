const CACHE = "korolivski-shakhy-v0-4-0"; // міняй при кожному оновленні
const ASSETS = ["./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest"];
const CHESS_CDN = "https://cdn.jsdelivr.net/npm/chess.js@";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Спочатку мережа, кеш лише коли немає інтернету
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const sameOrigin = new URL(req.url).origin === self.location.origin;
  const isChessLib = req.url.startsWith(CHESS_CDN);
  if (!sameOrigin && !isChessLib) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
