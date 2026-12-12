// Halaman terbilang: angka menjadi tulisan rupiah dalam tiga gaya, siap disalin.
import { bacaUang, rupiah, terbilangRupiah, BATAS } from './angka.js?v=e39c6fe309';

const inp = document.getElementById('angka');
const hasil = document.getElementById('hasil-terbilang');
const pesan = document.getElementById('pesan-terbilang');
const kuitansi = document.getElementById('ke-kuitansi');
const GAYA = [['kalimat', 'Huruf kalimat'], ['judul', 'Huruf awal kapital'], ['besar', 'Huruf kapital semua']];

function salin(teks, btn) {
  const selesai = () => { const l = btn.textContent; btn.textContent = 'Tersalin'; setTimeout(() => { btn.textContent = l; }, 1500); };
  if (navigator.clipboard) navigator.clipboard.writeText(teks).then(selesai, () => {});
}

function perbarui() {
  const n = bacaUang(inp.value);
  hasil.replaceChildren();
  if (!inp.value.trim()) { pesan.textContent = ''; kuitansi.hidden = true; return; }
  if (n == null) { pesan.textContent = 'Angka belum terbaca. Tulis misalnya 1500000, 1.500.000, atau 1,5 juta.'; kuitansi.hidden = true; return; }
  if (n > BATAS) { pesan.textContent = 'Angka terlalu besar. Batasnya 999 triliun lebih sedikit.'; kuitansi.hidden = true; return; }
  pesan.textContent = rupiah(n);
  for (const [g, label] of GAYA) {
    const t = terbilangRupiah(n, g);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'tombol tombol-kecil'; btn.textContent = 'Salin';
    btn.setAttribute('aria-label', 'Salin ' + label.toLowerCase());
    btn.addEventListener('click', () => salin(t, btn));
    const baris = document.createElement('div');
    baris.className = 'terbilang-baris';
    const dt = document.createElement('p'); dt.className = 'terbilang-label'; dt.textContent = label;
    const dd = document.createElement('p'); dd.className = 'terbilang-teks'; dd.textContent = t;
    baris.append(dt, dd, btn);
    hasil.append(baris);
  }
  kuitansi.hidden = false;
  kuitansi.href = kuitansi.dataset.dasar + '?jumlah=' + encodeURIComponent(String(n));
}
inp.addEventListener('input', perbarui);
perbarui();
const cfg = JSON.parse(document.getElementById('cfg').textContent);
if ('serviceWorker' in navigator && cfg.sw) navigator.serviceWorker.register(cfg.sw).catch(() => {});
