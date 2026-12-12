// Service worker Suratku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = 'd8db8c982b';
const CACHE = 'suratku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=0c5dd757a0", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/metrik.js?v=2952a5d544", "assets/js/angka.js?v=e39c6fe309", "assets/js/mesin.js?v=33ac1f61bb", "assets/js/templat.js?v=d8f5a121b9", "assets/js/docx.js?v=3d6d7bbf3f", "assets/js/app.js?v=1e170be7c6", "assets/js/beranda.js?v=8dbab9da94", "assets/js/halaman-terbilang.js?v=11578418ed", "assets/fonts/ui/courier-prime-latin-400-normal.woff2", "assets/fonts/ui/courier-prime-latin-700-normal.woff2", "assets/fonts/ui/public-sans-latin-wght-normal.woff2", "assets/fonts/dok/sr.woff2", "assets/fonts/dok/sb.woff2", "assets/fonts/dok/si.woff2", "assets/fonts/dok/ar.woff2", "assets/fonts/dok/ab.woff2", "assets/fonts/dok/ai.woff2", "assets/fonts/dok/sr.ttf?v=8f7731c97a", "assets/fonts/dok/sb.ttf?v=8f7731c97a", "assets/fonts/dok/si.ttf?v=8f7731c97a", "assets/fonts/dok/ar.ttf?v=8f7731c97a", "assets/fonts/dok/ab.ttf?v=8f7731c97a", "assets/fonts/dok/ai.ttf?v=8f7731c97a"];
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
