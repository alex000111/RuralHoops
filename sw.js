const CACHE_NAME = 'rural-hoops-v20-pro-ai-lgpd';
const CRITICAL_ASSETS = [
  './',
  './index.html',
  './offline-sync-and-tools.js',
  './pro-assistant.js',
  './rural-analytics-and-ai.js',
  './logo.png',
  './manifest.json'
];
const OPTIONAL_ASSETS = [
  './scout/',
  './scout/index.html',
  './scout/styles.css?v=12',
  './scout/app.js?v=12',
  './scout/icon.svg',
  './scout/manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await Promise.allSettled(
          CRITICAL_ASSETS.map((url) =>
            fetch(new Request(url, { cache: 'reload' })).then((resp) => {
              if (resp && resp.ok) return cache.put(url, resp);
            })
          )
        );
        await Promise.allSettled(
          OPTIONAL_ASSETS.map((url) =>
            fetch(new Request(url, { cache: 'reload' })).then((resp) => {
              if (resp && resp.ok) return cache.put(url, resp);
            })
          )
        );
      })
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

async function matchSameOriginCache(request) {
  const exact = await caches.match(request, { ignoreSearch: true });
  if (exact) return exact;
  if (request.mode === 'navigate') {
    return (
      (await caches.match('./index.html', { ignoreSearch: true })) ||
      (await caches.match('./', { ignoreSearch: true }))
    );
  }
  return undefined;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (url.origin === self.location.origin) {
    // Nunca cacheia endpoints dinâmicos de Netlify Functions
    if (url.pathname.startsWith('/.netlify/functions/')) return;

    event.respondWith((async () => {
      const cached = await matchSameOriginCache(event.request);

      if (self.navigator && self.navigator.onLine === false && cached) {
        return cached;
      }

      const networkFetch = fetch(event.request).then(async (networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, networkResponse.clone());
        }
        return networkResponse;
      });

      if (!cached) {
        return networkFetch;
      }

      let timeoutId;
      try {
        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error('network-timeout')), 1800);
        });
        const response = await Promise.race([networkFetch, timeoutPromise]);
        clearTimeout(timeoutId);
        if (response && response.ok) return response;
        return cached;
      } catch (err) {
        clearTimeout(timeoutId);
        event.waitUntil(networkFetch.catch(() => {}));
        return cached;
      }
    })());
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});

// Suporte a Notificações Nativas na Barra do Aparelho (Android / iOS PWA / Desktop)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_SYSTEM_NOTIFICATION') {
    const { title, body, tag, url } = event.data.payload || {};
    event.waitUntil(
      self.registration.showNotification(title || 'Rural Hoops UFRPE', {
        body: body || 'Nova atualização da comissão técnica disponível.',
        icon: './logo.png',
        badge: './logo.png',
        tag: tag || 'rural-hoops-notify',
        vibrate: [180, 80, 180],
        data: { url: url || './' }
      })
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = {
    title: '🏀 Rural Hoops UFRPE',
    body: 'Nova atualização de treino ou aniversário disponível no app!',
    tag: 'rural-hoops-push'
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      payload = Object.assign(payload, parsed);
    }
  } catch (e) {}
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './logo.png',
      badge: './logo.png',
      tag: payload.tag,
      vibrate: [200, 100, 200],
      data: { url: './' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(event.notification.data?.url || './');
      }
    })
  );
});
