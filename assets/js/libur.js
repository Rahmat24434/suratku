// Hari libur nasional dan cuti bersama untuk kalkulator cuti dan formulir cuti ASN.
// Desember 2026: Keppres 42/2025 (cuti bersama ASN 2026). Tahun 2027: SKB Menteri Agama, Menteri Ketenagakerjaan,
// dan Menteri PANRB Nomor 1205, 3, dan 2 Tahun 2026. Cuti bersama ASN 2027 ditetapkan lagi dengan Keputusan Presiden.
import { keTanggal } from './angka.js?v=43d891d081';

export const LIBUR = [
  { t: '2026-12-24', jenis: 'cuti', nama: 'Cuti bersama Natal' },
  { t: '2026-12-25', jenis: 'libur', nama: 'Kelahiran Yesus Kristus (Natal)' },
  { t: '2027-01-01', jenis: 'libur', nama: 'Tahun Baru 2027 Masehi' },
  { t: '2027-01-05', jenis: 'libur', nama: 'Isra Mikraj Nabi Muhammad SAW' },
  { t: '2027-02-05', jenis: 'cuti', nama: 'Cuti bersama Tahun Baru Imlek' },
  { t: '2027-02-06', jenis: 'libur', nama: 'Tahun Baru Imlek 2578 Kongzili' },
  { t: '2027-03-08', jenis: 'libur', nama: 'Hari Suci Nyepi Tahun Baru Saka 1949' },
  { t: '2027-03-09', jenis: 'cuti', nama: 'Cuti bersama Idulfitri' },
  { t: '2027-03-10', jenis: 'libur', nama: 'Idulfitri 1448 Hijriah' },
  { t: '2027-03-11', jenis: 'libur', nama: 'Idulfitri 1448 Hijriah' },
  { t: '2027-03-12', jenis: 'cuti', nama: 'Cuti bersama Idulfitri' },
  { t: '2027-03-15', jenis: 'cuti', nama: 'Cuti bersama Idulfitri' },
  { t: '2027-03-25', jenis: 'cuti', nama: 'Cuti bersama Wafat Yesus Kristus' },
  { t: '2027-03-26', jenis: 'libur', nama: 'Wafat Yesus Kristus' },
  { t: '2027-03-28', jenis: 'libur', nama: 'Kebangkitan Yesus Kristus (Paskah)' },
  { t: '2027-05-01', jenis: 'libur', nama: 'Hari Buruh Internasional' },
  { t: '2027-05-06', jenis: 'libur', nama: 'Kenaikan Yesus Kristus' },
  { t: '2027-05-17', jenis: 'libur', nama: 'Iduladha 1448 Hijriah' },
  { t: '2027-05-18', jenis: 'cuti', nama: 'Cuti bersama Iduladha' },
  { t: '2027-05-19', jenis: 'cuti', nama: 'Cuti bersama Waisak' },
  { t: '2027-05-20', jenis: 'libur', nama: 'Hari Raya Waisak 2571 BE' },
  { t: '2027-06-01', jenis: 'libur', nama: 'Hari Lahir Pancasila' },
  { t: '2027-06-06', jenis: 'libur', nama: '1 Muharam Tahun Baru Islam 1449 Hijriah' },
  { t: '2027-08-15', jenis: 'libur', nama: 'Maulid Nabi Muhammad SAW' },
  { t: '2027-08-17', jenis: 'libur', nama: 'Proklamasi Kemerdekaan RI' },
  { t: '2027-12-24', jenis: 'cuti', nama: 'Cuti bersama Natal' },
  { t: '2027-12-25', jenis: 'libur', nama: 'Kelahiran Yesus Kristus (Natal)' },
  { t: '2027-12-26', jenis: 'libur', nama: 'Isra Mikraj Nabi Muhammad SAW' },
];
// rentang tanggal yang daftar liburnya lengkap
export const CAKUPAN = { dari: '2026-12-01', sampai: '2027-12-31' };

const PETA = new Map(LIBUR.map((l) => [l.t, l]));
export function keIso(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function cariLibur(iso) { return PETA.get(iso) || null; }
export function dalamCakupan(iso) { return iso >= CAKUPAN.dari && iso <= CAKUPAN.sampai; }

// Status satu tanggal: 'kerja' | 'minggu' | 'sabtu' | 'libur' | 'cuti' (cuti bersama)
export function statusHari(iso, { sabtu = false, cutiBersama = true } = {}) {
  const d = keTanggal(iso);
  if (!d) return null;
  const l = PETA.get(iso);
  if (l && l.jenis === 'libur') return 'libur';
  if (l && l.jenis === 'cuti' && cutiBersama && d.getDay() !== 0 && !(d.getDay() === 6 && !sabtu)) return 'cuti';
  if (d.getDay() === 0) return 'minggu';
  if (d.getDay() === 6 && !sabtu) return 'sabtu';
  return 'kerja';
}

// Hitung hari kerja dari isoA sampai isoB (inklusif). sabtu: kantor masuk hari Sabtu.
export function hariKerja(isoA, isoB, opsi = {}) {
  const a = keTanggal(isoA), b = keTanggal(isoB || isoA);
  const hasil = { jumlah: 0, hari: 0, lewati: [], luarCakupan: false };
  if (!a || !b || b < a) return hasil;
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
    const iso = keIso(d), st = statusHari(iso, opsi);
    hasil.hari++;
    if (!dalamCakupan(iso)) hasil.luarCakupan = true;
    if (st === 'kerja') hasil.jumlah++;
    else hasil.lewati.push({ t: iso, status: st, nama: (PETA.get(iso) || {}).nama || '' });
    if (hasil.hari > 3700) break;
  }
  return hasil;
}

// Tanggal hari kerja ke-n mulai isoA (isoA ikut dihitung bila hari kerja).
export function tambahHariKerja(isoA, n, opsi = {}) {
  const d = keTanggal(isoA);
  if (!d || !(n > 0)) return '';
  let k = 0, aman = 0;
  for (; aman < 4000; d.setDate(d.getDate() + 1), aman++) {
    if (statusHari(keIso(d), opsi) === 'kerja' && ++k === n) return keIso(d);
  }
  return '';
}

// Hari kerja pertama sesudah isoA.
export function hariKerjaBerikut(isoA, opsi = {}) {
  const d = keTanggal(isoA);
  if (!d) return '';
  for (let i = 0; i < 60; i++) {
    d.setDate(d.getDate() + 1);
    if (statusHari(keIso(d), opsi) === 'kerja') return keIso(d);
  }
  return '';
}

// Selisih bulan dan hari dari isoA sampai isoB (inklusif), untuk cuti besar, melahirkan, dan CLTN.
export function selisihBulan(isoA, isoB) {
  const a = keTanggal(isoA), b = keTanggal(isoB || isoA);
  if (!a || !b || b < a) return { bulan: 0, hari: 0 };
  const akhir = new Date(b); akhir.setDate(akhir.getDate() + 1);
  let bulan = (akhir.getFullYear() - a.getFullYear()) * 12 + (akhir.getMonth() - a.getMonth());
  const geser = (n) => { const t = new Date(a); t.setMonth(t.getMonth() + n); return t; };
  if (geser(bulan) > akhir) bulan--;
  const hari = Math.round((akhir - geser(bulan)) / 864e5);
  return { bulan, hari };
}
