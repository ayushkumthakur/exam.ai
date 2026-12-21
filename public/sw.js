const CACHE = 'cea-shell-v30';
const SHELL = [
  '/',
  '/styles.bundle.css?v=1',
  '/api-client.js?v=1',
  '/app-config.js',
  '/app2.js?v=17',
  '/app.js?v=38',
  '/icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put('/', copy)));
        }
        return response;
      }).catch(async () => (await caches.match(request)) || (await caches.match('/')))
    );
    return;
  }

  if (['.js', '.css', '.svg', '.webmanifest'].some(ext => url.pathname.endsWith(ext))) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
        }
        return response;
      }).catch(async () => (await caches.match(request)) || (await caches.match(url.pathname)))
    );
  }
});
