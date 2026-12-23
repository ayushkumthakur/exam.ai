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

  // Cache-first with background revalidation (stale-while-revalidate). These assets are either
  // content-hash-versioned via a `?v=N` query string that changes on every deploy (app.js, app2.js,
  // api-client.js, styles.bundle.css -- see server.js, which now also serves them with a one-year
  // immutable Cache-Control) or small shell files that rarely change (app-config.js, icon.svg,
  // a .webmanifest). Serving the cached copy instantly, rather than waiting on a network
  // round-trip first and only falling back to cache on failure, is what actually makes a repeat
  // visit feel instant; the background fetch still keeps the cache fresh for next time.
  if (['.js', '.css', '.svg', '.webmanifest'].some(ext => url.pathname.endsWith(ext))) {
    event.respondWith(
      caches.match(request).then(cached => {
        const revalidate = fetch(request).then(response => {
          if (response.ok) {
            const copy = response.clone();
            return caches.open(CACHE).then(cache => cache.put(request, copy)).then(() => response);
          }
          return response;
        }).catch(() => null);
        if (cached) { event.waitUntil(revalidate); return cached; }
        return revalidate.then(response => response || caches.match(url.pathname)).then(response => response || Response.error());
      })
    );
  }
});
