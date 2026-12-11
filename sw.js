const CACHE_NAME = 'hokm-master-v1.2.0';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon.svg',
  './css/base.css',
  './css/screens.css',
  './css/table.css',
  './js/data/i18n.js',
  './js/data/catalog.js',
  './js/data/mockWorld.js',
  './js/core/state.js',
  './js/core/svgArt.js',
  './js/core/audio.js',
  './js/game/ai.js',
  './js/game/engine.js',
  './js/game/tableUI.js',
  './js/ui/components.js',
  './js/ui/home.js',
  './js/ui/market.js',
  './js/ui/social.js',
  './js/ui/more.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch((err) => {
        console.warn('[SW] Some assets failed to pre-cache:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  /* Strict Network-First (bypassing HTTP cache) for fresh GitHub Pages updates, with full offline fallback */
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return response;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
