const CACHE_NAME = 'rural-scout-v14-offline-fixed';
const APP_FILES = ['./', './index.html', './styles.css?v=12', './app.js?v=12', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(
        APP_FILES.map((u) => fetch(new Request(u, { cache: 'reload' })).then((r) => { if (r && r.ok) return cache.put(u, r); }))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached =
      (await caches.match(event.request, { ignoreSearch: true })) ||
      (event.request.mode === 'navigate' ? await caches.match('./index.html', { ignoreSearch: true }) : undefined);

    if (self.navigator && self.navigator.onLine === false && cached) return cached;

    try {
      const net = await fetch(event.request);
      if (net && net.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, net.clone()).catch(() => {});
      }
      return net;
    } catch (e) {
      if (cached) return cached;
      throw e;
    }
  })());
});
