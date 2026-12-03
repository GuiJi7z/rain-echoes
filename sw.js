/* 雨夜回响 · 离线缓存 */
const CACHE = 'rain-echoes-v6';
const ASSETS = [
  './',
  'index.html',
  'time-rewind',
  'time-rewind.html',
  'rain-knock',
  'rain-knock.html',
  'echo-map',
  'echo-map.html',
  'rain-radio',
  'rain-radio.html',
  'half-open',
  'half-open.html',
  'changelog',
  'changelog.html',
  '404.html',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'screenshots/share.png',
  'screenshots/share-rewind.png',
  'screenshots/share-rain-knock.png',
  'screenshots/share-echo-map.png',
  'screenshots/share-rain-radio.png',
  'screenshots/share-half-open.png',
  'site.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => key !== CACHE ? caches.delete(key) : null)))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const direct = await caches.match(request);
        if (direct) return direct;

        if (request.mode === 'navigate') {
          const path = url.pathname;
          const candidates = [];
          if (path.endsWith('/')) candidates.push(path + 'index.html');
          else candidates.push(path + '.html');
          candidates.push('index.html');
          for (const candidate of candidates){
            const cached = await caches.match(new URL(candidate, self.registration.scope).href);
            if (cached) return cached;
          }
        }
        return caches.match(new URL('index.html', self.registration.scope).href) || Response.error();
      })
  );
});
