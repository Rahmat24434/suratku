// Service worker Suratku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = '7c096fc0b6s';
const CACHE = 'suratku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=dc5f7722d7", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/metrik.js?v=14f3f0fdbd", "assets/js/angka.js?v=43d891d081", "assets/js/libur.js?v=cedcd7e241", "assets/js/mesin.js?v=cc5e15d029", "assets/js/templat.js?v=02985e3f18", "assets/js/docx.js?v=e9aed2428e", "assets/js/app.js?v=a5f3549cba", "assets/js/beranda.js?v=ea83deb867", "assets/js/halaman-terbilang.js?v=864de71bc9", "assets/js/kalkulator-cuti.js?v=14374b6dc7", "assets/fonts/ui/courier-prime-latin-400-normal.woff2", "assets/fonts/ui/courier-prime-latin-700-normal.woff2", "assets/fonts/ui/public-sans-latin-wght-normal.woff2", "assets/fonts/dok/sr.woff2", "assets/fonts/dok/sb.woff2", "assets/fonts/dok/si.woff2", "assets/fonts/dok/ar.woff2", "assets/fonts/dok/ab.woff2", "assets/fonts/dok/ai.woff2", "assets/fonts/dok/sr.ttf?v=4116eea5de", "assets/fonts/dok/sb.ttf?v=4116eea5de", "assets/fonts/dok/si.ttf?v=4116eea5de", "assets/fonts/dok/ar.ttf?v=4116eea5de", "assets/fonts/dok/ab.ttf?v=4116eea5de", "assets/fonts/dok/ai.ttf?v=4116eea5de"];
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
