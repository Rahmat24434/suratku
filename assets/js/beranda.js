// Beranda: tampilkan contoh surat sungguhan (dibuat oleh mesin yang sama dengan editor) di dalam map.
import { TEMPLAT, BAWAAN_TAMPILAN, marginTemplat } from './templat.js?v=4299a05d21';
import { tataLetak, keSVG, CM } from './mesin.js?v=ddd965780d';
import { isoHariIni, isoHariKerja } from './angka.js?v=e39c6fe309';

const wadah = document.getElementById('contoh-surat');
const tombol = document.querySelectorAll('[data-contoh]');
const tautan = document.getElementById('contoh-tautan');

function contoh(id) {
  const t = TEMPLAT[id], v = {};
  for (const g of t.kelompok) for (const m of g.medan) {
    if (m.jenis === 'tanggal') v[m.id] = m.kerja ? isoHariKerja(Number(m.contoh) || 0) : isoHariIni(Number(m.contoh) || 0);
    else if (m.jenis === 'barang' || m.jenis === 'kartu') v[m.id] = m.contoh;
    else if (m.jenis === 'centang') v[m.id] = !!m.contoh;
    else if (m.contoh != null) v[m.id] = m.contoh;
  }
  const tm = { ...BAWAAN_TAMPILAN, ...(t.tampilan || {}) }, mg = marginTemplat(t, v);
  const res = tataLetak(t.susun(v, { ttd: null, logo: null }), {
    ...tm, margin: { atas: mg.atas * CM, kanan: mg.kanan * CM, bawah: mg.bawah * CM, kiri: mg.kiri * CM },
  });
  return keSVG(res, 0, 'Contoh ' + t.nama.toLowerCase());
}

function tampilkan(btn) {
  tombol.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  wadah.innerHTML = contoh(btn.dataset.contoh);
  if (tautan) { tautan.href = btn.dataset.href; tautan.textContent = 'Buat ' + btn.dataset.nama.toLowerCase(); }
}
tombol.forEach((b) => b.addEventListener('click', () => tampilkan(b)));
if (tombol.length) tampilkan(tombol[0]);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const a = [...tombol].find((b) => b.getAttribute('aria-pressed') === 'true'); if (a) tampilkan(a); });
const cfg = JSON.parse(document.getElementById('cfg').textContent);
if ('serviceWorker' in navigator && cfg.sw) navigator.serviceWorker.register(cfg.sw).catch(() => {});
