// The production build fills in the version and the Vite asset filenames.
const VERSION = '91f2924891f85fb0';
const FILES = ["index.html","manifest.webmanifest","party-pop-64.png","party-pop-180.png","party-pop-192.png","party-pop-512.png","assets/index-Bo-nKXsl.js","assets/index-CPxBNbYW.css"];
const scope = self.registration.scope;
const prefix = 'party-pop:' + scope + ':';
const cacheName = prefix + VERSION;
const assets = FILES.map((file) => new URL(file, scope).href);
const index = new URL('index.html', scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(prefix) && key !== cacheName)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;

  const url = new URL(request.url);
  url.search = '';
  const key = url.href === scope ? index : url.href;
  if (!assets.includes(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (key === index || request.destination === 'manifest') {
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok) return response;
      } catch {
        // Fall back to the last complete build, including its matching scripts.
      }
    }
    return (await cache.match(key)) || fetch(request);
  })());
});
