const CACHE_NAME = "christmas-island-quest-v5";
const APP_FILES = [
  "./",
  "./index.html",
  "./challenge-1.html",
  "./challenge-2.html",
  "./challenge-3.html",
  "./challenge-4.html",
  "./challenge-5.html",
  "./final.html",
  "./style.css?v=5",
  "./game.js?v=5",
  "./manifest.webmanifest"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  
  // Stratégie "Network First" pour HTML/CSS/JS afin d'éviter les caches obsolètes
  if (event.request.destination === 'document' || event.request.url.includes('style.css') || event.request.url.includes('game.js')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  } else {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }))
    );
  }
});
