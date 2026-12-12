// Service worker Suratku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = '__VERSI__';
const CACHE = 'suratku-' + VERSI;
const INTI = __INTI__;
const lingkup = new URL(self.registration.scope);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI.map((u) => new URL(u, lingkup).href))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('suratku-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== lingkup.origin || !url.pathname.startsWith(lingkup.pathname)) return;
  // halaman: jaringan dulu, simpanan bila luring
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(req, salin)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(new URL('./', lingkup).href))));
    return;
  }
  // aset berversi: simpanan dulu, lalu jaringan
  e.respondWith(caches.match(req).then((ada) => ada || fetch(req).then((res) => {
    if (res.ok && res.status === 200 && res.type === 'basic') { const salin = res.clone(); caches.open(CACHE).then((c) => c.put(req, salin)); }
    return res;
  })));
});
