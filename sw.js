const CACHE_NAME = 'gym-tracker-v3';
const ASSETS = [
  '/gym-tracker/',
  '/gym-tracker/index.html',
  '/gym-tracker/manifest.json',
  '/gym-tracker/icon-192.png',
  '/gym-tracker/icon-512.png',
  'https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap'
];

// Install — cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate — clear old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — serve from cache, fall back to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Cache successful GET responses
        if (response.ok && event.request.method === 'GET') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // If offline and not cached, return the main page for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('/gym-tracker/index.html');
        }
      });
    })
  );
});
