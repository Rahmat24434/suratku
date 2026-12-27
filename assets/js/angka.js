// Angka, uang, dan tanggal dalam bahasa Indonesia. Dipakai oleh templat surat dan halaman terbilang.

const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
const SKALA = [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta']];

function bulat(n) {
  if (n < 12) return SATUAN[n];
  if (n < 20) return bulat(n - 10) + ' belas';
  if (n < 100) return bulat(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + bulat(n % 10) : '');
  if (n < 200) return 'seratus' + (n > 100 ? ' ' + bulat(n - 100) : '');
  if (n < 1000) return bulat(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + bulat(n % 100) : '');
  if (n < 2000) return 'seribu' + (n > 1000 ? ' ' + bulat(n - 1000) : '');
  if (n < 1e6) return bulat(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + bulat(n % 1000) : '');
  for (const [b, nama] of SKALA) {
    if (n >= b) {
      const kepala = Math.floor(n / b), sisa = n - kepala * b;
      return bulat(kepala) + ' ' + nama + (sisa ? ' ' + bulat(sisa) : '');
    }
  }
  return String(n);
}

export const BATAS = 999999999999999; // 999 triliun lebih

// terbilang(1500) -> "seribu lima ratus"
export function terbilang(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  if (n > BATAS) return '';
  return bulat(n);
}

// Ubah teks masukan ("Rp1.500.000,50", "1500000.5", "1,5 juta") menjadi angka. Hasil null bila tidak terbaca.
export function bacaUang(teks) {
  let s = String(teks == null ? '' : teks).trim().toLowerCase();
  if (!s) return null;
  let kali = 1;
  const m = s.match(/\s*(rb|ribu|k|jt|juta|m|miliar|milyar|t|triliun)\s*$/);
  if (m) {
    kali = { rb: 1e3, ribu: 1e3, k: 1e3, jt: 1e6, juta: 1e6, m: 1e9, miliar: 1e9, milyar: 1e9, t: 1e12, triliun: 1e12 }[m[1]];
    s = s.slice(0, m.index);
  }
  s = s.replace(/rp\.?/g, '').replace(/[\s_]/g, '').replace(/,-$/, '').replace(/\.-$/, '');
  if (!s) return null;
  const titik = (s.match(/\./g) || []).length, koma = (s.match(/,/g) || []).length;
  if (koma > 1) return null;
  if (koma === 1) s = s.replace(/\./g, '').replace(',', '.'); // gaya Indonesia: 1.500,50
  else if (titik > 1) s = s.replace(/\./g, ''); // 1.500.000
  else if (titik === 1) {
    const [a, b] = s.split('.');
    // "1.500" (ribuan) vs "1.5" (desimal): tiga angka di belakang titik dianggap pemisah ribuan
    s = b.length === 3 && kali === 1 ? a + b : s;
  }
  if (!/^\d*\.?\d*$/.test(s) || s === '.' || s === '') return null;
  const v = Number(s) * kali;
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : null;
}

// Volume RAB: "40", "40 orang x 2 hari", "2 x 4 x 1,5" -> hasil kali semua angka. Null bila tidak ada angka.
export function bacaVolume(teks) {
  const angka = String(teks == null ? '' : teks).match(/\d+(?:[.,]\d+)*/g);
  if (!angka) return null;
  let hasil = 1;
  for (const a of angka) { const n = bacaUang(a); if (n == null) return null; hasil *= n; }
  return Math.round(hasil * 1e6) / 1e6;
}

export function ribuan(n) {
  const v = Math.floor(Math.abs(n));
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// rupiah(1500000) -> "Rp1.500.000"; rupiah(1500.5) -> "Rp1.500,50"
export function rupiah(n, { spasi = false, sen = 'perlu' } = {}) {
  if (n == null || !Number.isFinite(Number(n))) return '';
  n = Number(n);
  const neg = n < 0;
  n = Math.abs(n);
  const bulatan = Math.floor(n + 1e-9), s = Math.round((n - bulatan) * 100);
  let out = ribuan(bulatan);
  if (s > 0 || sen === 'selalu') out += ',' + String(s).padStart(2, '0');
  return (neg ? '-' : '') + 'Rp' + (spasi ? ' ' : '') + out;
}

// Terbilang rupiah lengkap dengan sen. gaya: 'kalimat' | 'judul' | 'besar'
export function terbilangRupiah(n, gaya = 'kalimat') {
  if (n == null || !Number.isFinite(Number(n))) return '';
  n = Math.abs(Number(n));
  if (n > BATAS) return '';
  const b = Math.floor(n + 1e-9), s = Math.round((n - b) * 100);
  let t = terbilang(b) + ' rupiah';
  if (s > 0) t += ' ' + terbilang(s) + ' sen';
  return gayakan(t, gaya);
}

export function gayakan(t, gaya) {
  if (gaya === 'besar') return t.toUpperCase();
  if (gaya === 'judul') return t.replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// "2 (dua)"
export function angkaKurung(n) {
  n = Math.floor(Number(n) || 0);
  return n + ' (' + terbilang(n) + ')';
}

// ---------------------------------------------------------------- tanggal
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function keTanggal(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function isoHariIni(geser = 0) {
  const d = new Date();
  d.setDate(d.getDate() + geser);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// libur nasional yang tanggalnya tetap tiap tahun
const LIBUR_TETAP = ['1-1', '5-1', '6-1', '8-17', '12-25'];
// geser hari, lalu lompat ke hari kerja berikutnya bila jatuh di Sabtu, Minggu, atau libur bertanggal tetap
export function isoHariKerja(geser = 0) {
  const d = new Date();
  d.setDate(d.getDate() + geser);
  while (d.getDay() === 0 || d.getDay() === 6 || LIBUR_TETAP.includes((d.getMonth() + 1) + '-' + d.getDate())) d.setDate(d.getDate() + 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// "12 Desember 2026"
export function tanggal(iso) {
  const d = keTanggal(iso);
  return d ? d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() : '';
}

// "Sabtu, 12 Desember 2026"
export function hariTanggal(iso) {
  const d = keTanggal(iso);
  return d ? HARI[d.getDay()] + ', ' + tanggal(iso) : '';
}

export function namaHari(iso) {
  const d = keTanggal(iso);
  return d ? HARI[d.getDay()] : '';
}

export function bulanRomawi(iso) {
  const d = keTanggal(iso) || new Date();
  return ROMAWI[d.getMonth()];
}

export function tahun(iso) {
  const d = keTanggal(iso) || new Date();
  return String(d.getFullYear());
}

// Jumlah hari dari a sampai b (keduanya ikut dihitung). hariKerja: 0 = semua hari, 5 = Senin–Jumat, 6 = Senin–Sabtu
export function jumlahHari(isoA, isoB, hariKerja = 0) {
  const a = keTanggal(isoA), b = keTanggal(isoB || isoA);
  if (!a || !b || b < a) return 0;
  let n = 0;
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
    const h = d.getDay();
    if (hariKerja === 5 && (h === 0 || h === 6)) continue;
    if (hariKerja === 6 && h === 0) continue;
    n++;
    if (n > 3660) break;
  }
  return n;
}

// "15 sampai 17 Desember 2026" / "30 Desember 2026 sampai 2 Januari 2027"
export function rentangTanggal(isoA, isoB) {
  const a = keTanggal(isoA), b = keTanggal(isoB);
  if (!a) return '';
  if (!b || b.getTime() === a.getTime()) return tanggal(isoA);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return a.getDate() + ' sampai ' + tanggal(isoB);
  if (a.getFullYear() === b.getFullYear()) return a.getDate() + ' ' + BULAN[a.getMonth()] + ' sampai ' + tanggal(isoB);
  return tanggal(isoA) + ' sampai ' + tanggal(isoB);
}

// Statistik kunjungan anonim (GoatCounter, tanpa cookie, tanpa isian). Kodenya: /alatku/assets/stat.js
;(function () { try { if (location.hostname === 'urusanku.id' && !window.__rStatMuat) { window.__rStatMuat = 1; var s = document.createElement('script'); s.src = '/alatku/assets/stat.js?v=1'; s.async = true; (document.head || document.documentElement).appendChild(s); } } catch (e) { /* abaikan */ } })();
