const VERSION = "4f89c25579c59fa3";
const FILES = [
  "assets/esm-DWHXqSMG.js",
  "assets/index-BTSnSOJ2.css",
  "assets/index-DTarvxXB.js",
  "assets/manrope-cyrillic-wght-normal-Dvxsihut.woff2",
  "assets/manrope-greek-wght-normal-DL7QRZyv.woff2",
  "assets/manrope-latin-ext-wght-normal-Ch3YOpNY.woff2",
  "assets/manrope-latin-wght-normal-DHIcAJRg.woff2",
  "assets/manrope-vietnamese-wght-normal-usUDDRr7.woff2",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "index.html",
  "manifest.webmanifest"
];

/* VERSION and FILES are supplied by the production build. */
const scope = self.registration.scope;
const cachePrefix = 'teardown-lab:' + scope + ':';
const cacheName = cachePrefix + VERSION;
const home = new URL('index.html', scope).href;
const assets = new Set(FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(Array.from(assets, url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const outdated = (await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(outdated.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const navigation = request.mode === 'navigate' && (url.href === scope || url.href === home);
  if (!navigation && !assets.has(request.url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(navigation ? home : request);
    return cached ?? fetch(request);
  })());
});
