// Service worker Suratku: dibuat oleh _src/build.py dari _src/sw.template.js
const VERSI = 'c382301220';
const CACHE = 'suratku-' + VERSI;
const INTI = ["./", "assets/css/style.css?v=039172ac5f", "assets/img/favicon.svg", "manifest.webmanifest", "assets/js/metrik.js?v=14f3f0fdbd", "assets/js/angka.js?v=d1a9417f25", "assets/js/libur.js?v=8d843a4e4e", "assets/js/mesin.js?v=588f899cf4", "assets/js/templat.js?v=857dc0b157", "assets/js/templat-janji.js?v=0d4cae74bb", "assets/js/templat-lain.js?v=491cec12be", "assets/js/docx.js?v=7a080f4e4f", "assets/js/app.js?v=6b54fcdc25", "assets/js/beranda.js?v=83f5a9e04a", "assets/js/halaman-terbilang.js?v=9b83efadcc", "assets/js/kalkulator-cuti.js?v=e130a0c139", "assets/js/kalender.js?v=c91b4005f9", "assets/fonts/ui/courier-prime-latin-400-normal.woff2", "assets/fonts/ui/courier-prime-latin-700-normal.woff2", "assets/fonts/ui/public-sans-latin-wght-normal.woff2", "assets/fonts/dok/sr.woff2", "assets/fonts/dok/sb.woff2", "assets/fonts/dok/si.woff2", "assets/fonts/dok/ar.woff2", "assets/fonts/dok/ab.woff2", "assets/fonts/dok/ai.woff2", "assets/fonts/dok/sr.ttf?v=4116eea5de", "assets/fonts/dok/sb.ttf?v=4116eea5de", "assets/fonts/dok/si.ttf?v=4116eea5de", "assets/fonts/dok/ar.ttf?v=4116eea5de", "assets/fonts/dok/ab.ttf?v=4116eea5de", "assets/fonts/dok/ai.ttf?v=4116eea5de"];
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
