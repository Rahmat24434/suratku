// Kalender 2027 siap cetak: setahun dalam satu lembar atau satu bulan per lembar,
// lengkap dengan libur nasional, cuti bersama (SKB 3 Menteri 2027), dan pasaran Jawa bila diminta.
// Lembar digambar sebagai SVG supaya hasil cetak, PDF, dan gambar PNG-nya sama persis.
import { LIBUR } from './libur.js?v=06b40adefc';
import { BULAN } from './angka.js?v=804e72992f';

const $ = (s) => document.getElementById(s);
const KUNCI = 'suratku:kalender-2027';
const TAHUN = 2027;
const KERTAS = { a4: [595.28, 841.89], f4: [609.45, 935.43] }; // pt (A4 210x297 mm, F4 215x330 mm)
const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
const PASARAN_PENDEK = ['Lg', 'Ph', 'Pn', 'Wg', 'Kl'];
const WARNA = { teks: '#1B2232', abu: '#6A7385', garis: '#C9D1DC', tinta: '#233A8E', libur: '#C62828', liburLatar: '#FCE4E4', cuti: '#B85C00', cutiLatar: '#FFF0D9' };
const HURUF = "'Public Sans', Arial, Helvetica, sans-serif";

const libur = new Map(LIBUR.filter((l) => l.t.startsWith(String(TAHUN))).map((l) => [l.t, l]));
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
// Pasaran: 1 Januari 2027 jatuh pada Jumat Pon; siklusnya Legi, Pahing, Pon, Wage, Kliwon.
const JANGKAR = Date.UTC(2027, 0, 1);
function pasaran(y, m, d) {
  const hari = Math.round((Date.UTC(y, m, d) - JANGKAR) / 86400000);
  return ((2 + hari) % 5 + 5) % 5;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function bungkus(teks, lebar, ukuran, maks = 3) {
  const per = Math.max(4, Math.floor(lebar / (ukuran * 0.5)));
  const baris = [];
  let kini = '';
  for (const kata of String(teks).split(/\s+/)) {
    const coba = kini ? kini + ' ' + kata : kata;
    if (coba.length <= per) kini = coba;
    else { if (kini) baris.push(kini); kini = kata.length > per ? kata.slice(0, per - 1) + '…' : kata; }
  }
  if (kini) baris.push(kini);
  if (baris.length > maks) { baris.length = maks; baris[maks - 1] = baris[maks - 1].replace(/.?$/, '…'); }
  return baris;
}
function sel(y, m, d, mulaiSenin) {
  const hari = new Date(y, m, d).getDay();
  return { hari, kolom: mulaiSenin ? (hari + 6) % 7 : hari, l: libur.get(iso(y, m, d)) };
}
const minggu = (y, m, mulaiSenin) => Math.ceil((sel(y, m, 1, mulaiSenin).kolom + new Date(y, m + 1, 0).getDate()) / 7);
function urutanHari(mulaiSenin) { return mulaiSenin ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]; }

function ukuranLembar(o) {
  const [a, b] = KERTAS[o.kertas] || KERTAS.a4;
  return o.arah === 'tegak' ? [a, b] : [b, a];
}

// ---------------------------------------------------------------- lembar setahun
function lembarTahun(o) {
  const [W, H] = ukuranLembar(o);
  const m = 26, mendatar = W > H;
  const kol = mendatar ? 4 : 3, bar = 12 / kol;
  const daftar = [...libur.values()];
  const kolDaftar = mendatar ? 3 : 2;
  const barisDaftar = Math.ceil(daftar.length / kolDaftar);
  const tinggiDaftar = 20 + barisDaftar * 9.6;
  const atas = m + 46, bawah = H - m - 14 - tinggiDaftar - 8;
  const celah = 14;
  const lebarBln = (W - 2 * m - (kol - 1) * celah) / kol;
  const tinggiBln = (bawah - atas - (bar - 1) * 10) / bar;
  const lc = lebarBln / 7;
  const tBaris = Math.min(mendatar ? 17 : 22, (tinggiBln - 26) / 6);
  const fAngka = Math.min(mendatar ? 9 : 10.5, tBaris * 0.6);
  const s = [];
  s.push(`<rect width="${W}" height="${H}" fill="#fff"/>`);
  s.push(`<text x="${m}" y="${m + 20}" font-size="22" font-weight="700" fill="${WARNA.tinta}">${esc(o.judul || 'Kalender ' + TAHUN)}</text>`);
  s.push(`<text x="${W - m}" y="${m + 12}" font-size="8" fill="${WARNA.abu}" text-anchor="end">Libur nasional dan cuti bersama sesuai SKB 3 Menteri Tahun ${TAHUN}</text>`);
  s.push(`<g font-size="8" text-anchor="end"><rect x="${W - m - 152}" y="${m + 19}" width="8" height="8" rx="2" fill="${WARNA.liburLatar}" stroke="${WARNA.libur}" stroke-width=".6"/><text x="${W - m - 84}" y="${m + 26}" fill="${WARNA.libur}">Libur nasional</text><rect x="${W - m - 74}" y="${m + 19}" width="8" height="8" rx="2" fill="${WARNA.cutiLatar}" stroke="${WARNA.cuti}" stroke-width=".6"/><text x="${W - m}" y="${m + 26}" fill="${WARNA.cuti}">Cuti bersama</text></g>`);
  const urut = urutanHari(o.mulai === 'senin');
  for (let b = 0; b < 12; b++) {
    const x0 = m + (b % kol) * (lebarBln + celah), y0 = atas + Math.floor(b / kol) * (tinggiBln + 10);
    s.push(`<text x="${x0 + 2}" y="${y0 + 11}" font-size="10.5" font-weight="700" fill="${WARNA.teks}">${BULAN[b]}</text>`);
    s.push(`<line x1="${x0}" y1="${y0 + 15}" x2="${x0 + lebarBln}" y2="${y0 + 15}" stroke="${WARNA.garis}" stroke-width=".6"/>`);
    urut.forEach((h, k) => s.push(`<text x="${x0 + k * lc + lc / 2}" y="${y0 + 24}" font-size="6.4" font-weight="700" text-anchor="middle" fill="${h === 0 ? WARNA.libur : WARNA.abu}">${HARI_PENDEK[h]}</text>`));
    const n = new Date(TAHUN, b + 1, 0).getDate();
    let baris = 0;
    for (let d = 1; d <= n; d++) {
      const c = sel(TAHUN, b, d, o.mulai === 'senin');
      if (d > 1 && c.kolom === 0) baris++;
      const cx = x0 + c.kolom * lc + lc / 2, cy = y0 + 28 + baris * tBaris;
      let warna = c.hari === 0 ? WARNA.libur : WARNA.teks;
      if (c.l) {
        const lt = c.l.jenis === 'libur' ? WARNA.liburLatar : WARNA.cutiLatar;
        warna = c.l.jenis === 'libur' ? WARNA.libur : WARNA.cuti;
        s.push(`<rect x="${cx - lc / 2 + 1}" y="${cy}" width="${lc - 2}" height="${tBaris - 1.5}" rx="2.5" fill="${lt}"/>`);
      }
      const ay = o.pasaran ? cy + tBaris * 0.52 : cy + tBaris * 0.68;
      s.push(`<text x="${cx}" y="${ay}" font-size="${fAngka}" font-weight="${c.l || c.hari === 0 ? 700 : 500}" text-anchor="middle" fill="${warna}">${d}</text>`);
      if (o.pasaran) s.push(`<text x="${cx}" y="${cy + tBaris * 0.88}" font-size="${Math.max(3.8, fAngka * 0.5)}" text-anchor="middle" fill="${WARNA.abu}">${PASARAN_PENDEK[pasaran(TAHUN, b, d)]}</text>`);
    }
  }
  // daftar libur
  const yD = bawah + 14;
  s.push(`<text x="${m}" y="${yD}" font-size="9.5" font-weight="700" fill="${WARNA.teks}">Libur nasional dan cuti bersama ${TAHUN}</text>`);
  const lebarKolD = (W - 2 * m) / kolDaftar;
  daftar.forEach((l, i) => {
    const k = Math.floor(i / barisDaftar), r = i % barisDaftar;
    const x = m + k * lebarKolD, y = yD + 13 + r * 9.6;
    const [, bb, dd] = l.t.split('-').map(Number);
    const w = l.jenis === 'libur' ? WARNA.libur : WARNA.cuti;
    s.push(`<circle cx="${x + 2.5}" cy="${y - 2.6}" r="2.2" fill="${w}"/><text x="${x + 8}" y="${y}" font-size="7.4" fill="${WARNA.teks}"><tspan font-weight="700">${dd} ${BULAN[bb - 1].slice(0, 3)}</tspan>  ${esc(l.nama)}</text>`);
  });
  s.push(`<text x="${W / 2}" y="${H - 12}" font-size="6.2" text-anchor="middle" fill="${WARNA.abu}">Cuti bersama untuk ASN ditetapkan dengan Keputusan Presiden. ${o.pasaran ? 'Pasaran: Lg Legi, Ph Pahing, Pn Pon, Wg Wage, Kl Kliwon. ' : ''}Dibuat gratis di rahmat24434.github.io/suratku</text>`);
  return { W, H, isi: s.join('') };
}

// ---------------------------------------------------------------- lembar per bulan
function lembarBulan(o, b) {
  const [W, H] = ukuranLembar(o);
  const m = 28;
  const mulaiSenin = o.mulai === 'senin';
  const urut = urutanHari(mulaiSenin);
  const daftar = [...libur.values()].filter((l) => Number(l.t.slice(5, 7)) === b + 1);
  const tinggiCatatan = 22 + Math.max(1, Math.ceil(daftar.length / 2)) * 11;
  const atas = m + 62, bawah = H - m - tinggiCatatan - 10;
  const n = new Date(TAHUN, b + 1, 0).getDate(), rows = minggu(TAHUN, b, mulaiSenin);
  const lc = (W - 2 * m) / 7, tc = (bawah - atas - 20) / rows;
  const s = [];
  s.push(`<rect width="${W}" height="${H}" fill="#fff"/>`);
  s.push(`<text x="${m}" y="${m + 30}" font-size="34" font-weight="700" fill="${WARNA.tinta}">${BULAN[b]} <tspan fill="${WARNA.teks}" font-weight="400">${TAHUN}</tspan></text>`);
  if (o.judul && o.judul !== 'Kalender ' + TAHUN) s.push(`<text x="${W - m}" y="${m + 14}" font-size="11" font-weight="700" fill="${WARNA.teks}" text-anchor="end">${esc(o.judul)}</text>`);
  s.push(`<g font-size="8.5" text-anchor="end"><rect x="${W - m - 166}" y="${m + 24}" width="9" height="9" rx="2" fill="${WARNA.liburLatar}" stroke="${WARNA.libur}" stroke-width=".6"/><text x="${W - m - 92}" y="${m + 32}" fill="${WARNA.libur}">Libur nasional</text><rect x="${W - m - 80}" y="${m + 24}" width="9" height="9" rx="2" fill="${WARNA.cutiLatar}" stroke="${WARNA.cuti}" stroke-width=".6"/><text x="${W - m}" y="${m + 32}" fill="${WARNA.cuti}">Cuti bersama</text></g>`);
  urut.forEach((h, k) => s.push(`<text x="${m + k * lc + lc / 2}" y="${atas + 13}" font-size="10" font-weight="700" text-anchor="middle" fill="${h === 0 ? WARNA.libur : WARNA.teks}">${HARI_PANJANG[h]}</text>`));
  const yg = atas + 20;
  for (let r = 0; r <= rows; r++) s.push(`<line x1="${m}" y1="${yg + r * tc}" x2="${W - m}" y2="${yg + r * tc}" stroke="${WARNA.garis}" stroke-width=".8"/>`);
  for (let k = 0; k <= 7; k++) s.push(`<line x1="${m + k * lc}" y1="${yg}" x2="${m + k * lc}" y2="${yg + rows * tc}" stroke="${WARNA.garis}" stroke-width=".8"/>`);
  let baris = 0;
  const fA = Math.min(22, tc * 0.34);
  for (let d = 1; d <= n; d++) {
    const c = sel(TAHUN, b, d, mulaiSenin);
    if (d > 1 && c.kolom === 0) baris++;
    const x = m + c.kolom * lc, y = yg + baris * tc;
    let warna = c.hari === 0 ? WARNA.libur : WARNA.teks;
    if (c.l) {
      warna = c.l.jenis === 'libur' ? WARNA.libur : WARNA.cuti;
      s.push(`<rect x="${x + 0.8}" y="${y + 0.8}" width="${lc - 1.6}" height="${tc - 1.6}" fill="${c.l.jenis === 'libur' ? WARNA.liburLatar : WARNA.cutiLatar}"/>`);
    }
    s.push(`<text x="${x + 7}" y="${y + fA + 4}" font-size="${fA}" font-weight="700" fill="${warna}">${d}</text>`);
    if (o.pasaran) s.push(`<text x="${x + lc - 6}" y="${y + 13}" font-size="8" text-anchor="end" fill="${WARNA.abu}">${PASARAN[pasaran(TAHUN, b, d)]}</text>`);
    if (c.l) {
      const fs = Math.min(7.6, tc * 0.12);
      bungkus(c.l.nama, lc - 12, fs, 3).forEach((t, i, a) => s.push(`<text x="${x + 6}" y="${y + tc - 6 - (a.length - 1 - i) * (fs + 1.6)}" font-size="${fs}" fill="${warna}">${esc(t)}</text>`));
    }
  }
  const yC = bawah + 18;
  s.push(`<text x="${m}" y="${yC}" font-size="10" font-weight="700" fill="${WARNA.teks}">Libur nasional dan cuti bersama ${BULAN[b]} ${TAHUN}</text>`);
  if (!daftar.length) s.push(`<text x="${m}" y="${yC + 14}" font-size="9" fill="${WARNA.abu}">Tidak ada libur nasional atau cuti bersama pada bulan ini.</text>`);
  const separuh = Math.ceil(daftar.length / 2);
  daftar.forEach((l, i) => {
    const x = m + (i < separuh ? 0 : (W - 2 * m) / 2), y = yC + 14 + (i % separuh) * 11;
    const d = Number(l.t.slice(8)), w = l.jenis === 'libur' ? WARNA.libur : WARNA.cuti;
    s.push(`<circle cx="${x + 3}" cy="${y - 3}" r="2.6" fill="${w}"/><text x="${x + 10}" y="${y}" font-size="9" fill="${WARNA.teks}"><tspan font-weight="700">${HARI_PANJANG[new Date(TAHUN, b, d).getDay()]}, ${d} ${BULAN[b]}</tspan>  ${esc(l.nama)}</text>`);
  });
  s.push(`<text x="${W / 2}" y="${H - 12}" font-size="6.5" text-anchor="middle" fill="${WARNA.abu}">Sesuai SKB 3 Menteri tentang Hari Libur Nasional dan Cuti Bersama Tahun ${TAHUN}. Cuti bersama untuk ASN ditetapkan dengan Keputusan Presiden. Dibuat gratis di rahmat24434.github.io/suratku</text>`);
  return { W, H, isi: s.join('') };
}

export function svgLembar(o, b = 0) {
  const l = o.tata === 'bulan' ? lembarBulan(o, b) : lembarTahun(o);
  const label = o.tata === 'bulan' ? `Kalender ${BULAN[b]} ${TAHUN}` : `Kalender ${TAHUN}`;
  return { ...l, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.W.toFixed(2)} ${l.H.toFixed(2)}" width="${l.W.toFixed(2)}pt" height="${l.H.toFixed(2)}pt" font-family="${HURUF}" role="img" aria-label="${label}">${l.isi}</svg>` };
}

// ---------------------------------------------------------------- antarmuka
const awal = { tata: 'tahun', arah: 'mendatar', kertas: 'a4', mulai: 'minggu', pasaran: false, judul: 'Kalender ' + TAHUN, bulan: Math.max(0, new Date().getFullYear() === TAHUN ? new Date().getMonth() : 0) };
let o = { ...awal };
try { o = { ...awal, ...JSON.parse(localStorage.getItem(KUNCI) || '{}') }; } catch (e) { /* abaikan */ }
const el = {
  pratinjau: $('k-pratinjau'), judul: $('k-judul'), pasaran: $('k-pasaran'), kertas: $('k-kertas'), bulan: $('k-bulan'), wadahBulan: $('k-wadah-bulan'),
  cetak: $('k-cetak'), png: $('k-png'), status: $('k-status'),
};
function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch (e) { /* abaikan */ } }
function status(t) { el.status.textContent = t; }
function segmen(nama) {
  const tombol = [...document.querySelectorAll(`[data-segmen="${nama}"] button`)];
  tombol.forEach((t) => {
    t.setAttribute('aria-pressed', String(t.dataset.nilai === o[nama]));
    t.addEventListener('click', () => { o[nama] = t.dataset.nilai; tombol.forEach((x) => x.setAttribute('aria-pressed', String(x === t))); perbarui(); });
  });
}
function perbarui() {
  el.wadahBulan.hidden = o.tata !== 'bulan';
  const l = svgLembar(o, o.bulan);
  el.pratinjau.innerHTML = l.svg;
  el.pratinjau.style.aspectRatio = `${l.W} / ${l.H}`;
  el.png.textContent = o.tata === 'bulan' ? `Unduh gambar ${BULAN[o.bulan]} (PNG)` : 'Unduh gambar (PNG)';
  el.cetak.textContent = o.tata === 'bulan' ? 'Cetak atau simpan PDF (12 lembar)' : 'Cetak atau simpan PDF';
  simpan();
}
function cetak() {
  let area = $('area-cetak');
  if (!area) { area = document.createElement('div'); area.id = 'area-cetak'; area.setAttribute('aria-hidden', 'true'); }
  if (area.parentNode !== document.body) document.body.append(area);
  const daftar = o.tata === 'bulan' ? BULAN.map((_, i) => svgLembar(o, i)) : [svgLembar(o)];
  const { W, H } = daftar[0];
  area.innerHTML = daftar.map((l) => `<div class="lembar-cetak" style="width:${W}pt;height:${H}pt">${l.svg}</div>`).join('');
  let gaya = $('gaya-cetak');
  if (!gaya) { gaya = document.createElement('style'); gaya.id = 'gaya-cetak'; document.head.append(gaya); }
  gaya.textContent = `@page { size: ${W.toFixed(2)}pt ${H.toFixed(2)}pt; margin: 0 }`;
  status('Jendela cetak terbuka. Pilih printer, atau "Simpan sebagai PDF" untuk menyimpan berkasnya.');
  setTimeout(() => window.print(), 60);
}
window.addEventListener('afterprint', () => { const a = $('area-cetak'); if (a) a.replaceChildren(); });
async function unduhPng() {
  el.png.disabled = true;
  try {
    const l = svgLembar(o, o.bulan);
    const skala = 2.4;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([l.svg.replace(HURUF, 'Arial, Helvetica, sans-serif')], { type: 'image/svg+xml' }));
    await new Promise((ok, gagal) => { img.onload = ok; img.onerror = gagal; img.src = url; });
    const c = document.createElement('canvas');
    c.width = Math.round(l.W * skala); c.height = Math.round(l.H * skala);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = o.tata === 'bulan' ? `kalender-${BULAN[o.bulan].toLowerCase()}-${TAHUN}.png` : `kalender-${TAHUN}.png`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    status('Gambar kalender sudah diunduh.');
  } catch (e) { status('Gambar gagal dibuat. Coba tombol cetak lalu pilih Simpan sebagai PDF.'); }
  el.png.disabled = false;
}

if (el.pratinjau) {
  BULAN.forEach((n, i) => el.bulan.append(new Option(n, String(i))));
  el.bulan.value = String(o.bulan);
  el.judul.value = o.judul;
  el.pasaran.checked = !!o.pasaran;
  el.kertas.value = o.kertas;
  ['tata', 'arah', 'mulai'].forEach(segmen);
  el.judul.addEventListener('input', () => { o.judul = el.judul.value.slice(0, 60); perbarui(); });
  el.pasaran.addEventListener('change', () => { o.pasaran = el.pasaran.checked; perbarui(); });
  el.kertas.addEventListener('change', () => { o.kertas = el.kertas.value; perbarui(); });
  el.bulan.addEventListener('change', () => { o.bulan = Number(el.bulan.value); perbarui(); });
  el.cetak.addEventListener('click', cetak);
  el.png.addEventListener('click', unduhPng);
  perbarui();
}
