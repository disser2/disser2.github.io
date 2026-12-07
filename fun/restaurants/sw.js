// Service Worker: Netzwerk zuerst (immer aktuelle Liste), Cache als Offline-Fallback.
const CACHE = 'wat-esse-mer-v2';
const SHELL = [
  './',
  'index.html',
  'css/styles.css',
  'js/app.js',
  'js/data.js',
  'js/util.js',
  'data/restaurants.json',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
];
const TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(event, req));
});

async function networkFirst(event, req) {
  const cache = await caches.open(CACHE);
  const network = fetch(req)
    .then((res) => {
      if (res.ok) event.waitUntil(cache.put(req, res.clone()));
      return res;
    });
  const timeout = new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS));

  try {
    const res = await Promise.race([network, timeout]);
    if (res) return res;
  } catch { /* offline */ }

  const cached = await cache.match(req, { ignoreSearch: true })
    || (req.mode === 'navigate' ? await cache.match('index.html') : undefined);
  if (cached) return cached;
  return network; // langsam, aber besser als nichts
}
