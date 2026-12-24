// Service worker Suratku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = '6308b79586';
const CACHE = 'suratku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=548f55f842", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/metrik.js?v=14f3f0fdbd", "assets/js/angka.js?v=804e72992f", "assets/js/libur.js?v=06b40adefc", "assets/js/mesin.js?v=cc5e15d029", "assets/js/templat.js?v=94000494a6", "assets/js/docx.js?v=e9aed2428e", "assets/js/app.js?v=72d565d8ce", "assets/js/beranda.js?v=59145df465", "assets/js/halaman-terbilang.js?v=664f77c91f", "assets/js/kalkulator-cuti.js?v=b0a5794490", "assets/js/kalender.js?v=9d88789c4c", "assets/fonts/ui/courier-prime-latin-400-normal.woff2", "assets/fonts/ui/courier-prime-latin-700-normal.woff2", "assets/fonts/ui/public-sans-latin-wght-normal.woff2", "assets/fonts/dok/sr.woff2", "assets/fonts/dok/sb.woff2", "assets/fonts/dok/si.woff2", "assets/fonts/dok/ar.woff2", "assets/fonts/dok/ab.woff2", "assets/fonts/dok/ai.woff2", "assets/fonts/dok/sr.ttf?v=4116eea5de", "assets/fonts/dok/sb.ttf?v=4116eea5de", "assets/fonts/dok/si.ttf?v=4116eea5de", "assets/fonts/dok/ar.ttf?v=4116eea5de", "assets/fonts/dok/ab.ttf?v=4116eea5de", "assets/fonts/dok/ai.ttf?v=4116eea5de"];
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
