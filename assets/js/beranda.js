// Beranda: tampilkan contoh surat sungguhan (dibuat oleh mesin yang sama dengan editor) di dalam map.
import { TEMPLAT, BAWAAN_TAMPILAN, marginTemplat } from './templat.js?v=857dc0b157';
import { tataLetak, keSVG, CM } from './mesin.js?v=588f899cf4';
import { isoHariIni, isoHariKerja } from './angka.js?v=d1a9417f25';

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
// saring daftar surat menurut kata yang diketik
const cari = document.getElementById('cari-surat');
if (cari) {
  const hasil = document.getElementById('cari-hasil'), wadahDaftar = cari.closest('section');
  const butir = [...wadahDaftar.querySelectorAll('.daftar-isi li')].map((x) => [x, ([...x.querySelectorAll('.nama, .ket')].map((s) => s.textContent).join(' ') + ' ' + (x.dataset.kata || '')).toLowerCase()]);
  const saring = () => {
    const kata = cari.value.toLowerCase().replace(/\b(contoh|buat|bikin|format|surat)\b/g, ' ').split(/\s+/).filter(Boolean);
    let n = 0;
    butir.forEach(([x, t]) => { const cocok = kata.every((k) => (k.length < 3 ? (' ' + t.replace(/[^a-z0-9]+/g, ' ') + ' ').includes(' ' + k + ' ') : t.includes(k))); x.hidden = !cocok; if (cocok) n++; });
    wadahDaftar.querySelectorAll('.kolom-isi > div').forEach((d) => { d.hidden = !d.querySelector('li:not([hidden])'); });
    hasil.textContent = !kata.length ? '' : n ? n + ' surat cocok.' : 'Belum ada surat dengan kata itu. Coba kata lain, atau pakai surat permohonan, surat keterangan, atau surat pernyataan yang isinya bebas.';
  };
  cari.addEventListener('input', saring);
  if (cari.value) saring();
}
const cfg = JSON.parse(document.getElementById('cfg').textContent);
if ('serviceWorker' in navigator && cfg.sw) navigator.serviceWorker.register(cfg.sw).catch(() => {});
