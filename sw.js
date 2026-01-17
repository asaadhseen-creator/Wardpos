
const CACHE_NAME = 'ward-pos-offline-v26.4';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './ward.1.js',
  './ward.2.js',
  './ward.3.js',
  './ward.1.js?v=V26.4',
  './ward.2.js?v=V26.4',
  './ward.3.js?v=V26.4',
  './manifest.json',
  './icon-512.png',
  './splash.png',
  './forecasting.js',
  './forecasting.js?v=V26.4'

];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)));
    })()
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => {
      return (
        res ||
        fetch(e.request)
          .then((fetchRes) => {

            if (fetchRes && fetchRes.ok) {
              const clone = fetchRes.clone();
              caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
            }
            return fetchRes;
          })
          .catch(() => res)
      );
    })
  );
});
