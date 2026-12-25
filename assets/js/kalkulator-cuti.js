// Kalkulator cuti ASN: lama cuti dalam hari kerja (tanpa Sabtu, Minggu, libur nasional, dan cuti bersama),
// tanggal masuk kembali, dan perkiraan sisa cuti tahunan. Hasilnya bisa dikirim ke formulir cuti.
import { LIBUR, CAKUPAN, statusHari, hariKerja, tambahHariKerja, hariKerjaBerikut, selisihBulan, keIso, dalamCakupan } from './libur.js?v=335d97910d';
import { keTanggal, tanggal, hariTanggal, angkaKurung, BULAN, HARI, isoHariKerja } from './angka.js?v=6cc7b863f8';

const $ = (s) => document.getElementById(s);
const KUNCI = 'suratku:kalkulator-cuti';
const JENIS = {
  tahunan: { nama: 'Cuti tahunan', satuan: 'hari kerja' },
  besar: { nama: 'Cuti besar', satuan: 'bulan' },
  sakit: { nama: 'Cuti sakit', satuan: 'hari' },
  melahirkan: { nama: 'Cuti melahirkan', satuan: 'bulan' },
  penting: { nama: 'Cuti karena alasan penting', satuan: 'hari kerja' },
  cltn: { nama: 'Cuti di luar tanggungan negara', satuan: 'bulan' },
};
const el = {
  jenis: $('c-jenis'), mulai: $('c-mulai'), selesai: $('c-selesai'), lama: $('c-lama'), satuan: $('c-satuan'),
  kerja: $('c-kerja'), cb: $('c-cb'), n2: $('c-n2'), n1: $('c-n1'), ambil: $('c-ambil'),
  modeSelesai: $('c-mode-selesai'), modeLama: $('c-mode-lama'), wadahSelesai: $('c-wadah-selesai'), wadahLama: $('c-wadah-lama'), wadahSisa: $('c-wadah-sisa'),
  angka: $('c-angka'), satuanHasil: $('c-satuan-hasil'), rentang: $('c-rentang'), masuk: $('c-masuk'), kalender: $('c-kalender'), lewati: $('c-lewati'),
  sisa: $('c-sisa'), catatan: $('c-catatan'), formulir: $('c-formulir'), salin: $('c-salin'), status: $('c-status'),
  legenda: $('c-legenda'), blokLewati: $('c-blok-lewati'),
};

let mode = 'selesai';
function setMode(m) {
  mode = m;
  el.modeSelesai.setAttribute('aria-pressed', String(m === 'selesai'));
  el.modeLama.setAttribute('aria-pressed', String(m === 'lama'));
  el.wadahSelesai.hidden = m !== 'selesai';
  el.wadahLama.hidden = m !== 'lama';
}
const angka = (x) => { const n = parseInt(String(x || '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) ? n : 0; };
const pendek = (iso) => { const d = keTanggal(iso); return d ? d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) : ''; };

function tambahBulan(iso, n) {
  const d = keTanggal(iso);
  if (!d) return '';
  const hari = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const akhirBulan = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(hari, akhirBulan));
  d.setDate(d.getDate() - 1);
  return keIso(d);
}

function bacaIsian() {
  const j = el.jenis.value, opsi = { sabtu: el.kerja.value === '6', cutiBersama: el.cb.checked };
  let mulai = el.mulai.value, selesai = el.selesai.value;
  if (mode === 'lama' && mulai) {
    const n = angka(el.lama.value);
    if (n > 0) selesai = JENIS[j].satuan === 'hari kerja' ? tambahHariKerja(mulai, n, opsi) : JENIS[j].satuan === 'hari' ? keIso(new Date(keTanggal(mulai).getTime() + (n - 1) * 864e5 + 3600e3)) : tambahBulan(mulai, n);
    else selesai = '';
  }
  return { j, opsi, mulai, selesai };
}

function hitung() {
  const { j, opsi, mulai, selesai } = bacaIsian();
  el.satuan.textContent = JENIS[j].satuan;
  el.wadahSisa.hidden = j !== 'tahunan';
  const catatan = [];
  const kosong = () => {
    el.angka.textContent = '0'; el.satuanHasil.textContent = JENIS[j].satuan;
    el.rentang.textContent = 'Pilih tanggal mulai dan tanggal selesai cuti.'; el.masuk.textContent = '';
    el.kalender.replaceChildren(); el.lewati.replaceChildren(); el.sisa.replaceChildren();
    el.catatan.replaceChildren(); el.formulir.dataset.siap = '';
    el.legenda.hidden = true; el.blokLewati.hidden = true;
  };
  if (!mulai || !selesai || selesai < mulai) { kosong(); if (mulai && selesai && selesai < mulai) el.rentang.textContent = 'Tanggal selesai lebih awal dari tanggal mulai.'; simpan(); return null; }

  const h = hariKerja(mulai, selesai, opsi);
  const { bulan, hari } = selisihBulan(mulai, selesai);
  let nilai, satuan;
  if (JENIS[j].satuan === 'hari kerja') { nilai = h.jumlah; satuan = 'hari kerja'; }
  else if (JENIS[j].satuan === 'hari') { nilai = h.hari; satuan = 'hari'; }
  else { nilai = bulan; satuan = 'bulan' + (hari ? ' ' + hari + ' hari' : ''); }
  el.angka.textContent = String(nilai);
  el.satuanHasil.textContent = satuan;
  el.rentang.textContent = (mulai === selesai ? hariTanggal(mulai) : hariTanggal(mulai) + ' sampai ' + hariTanggal(selesai)) + (JENIS[j].satuan === 'hari kerja' ? ', ' + h.hari + ' hari kalender' : '');
  const masuk = hariKerjaBerikut(selesai, opsi);
  el.masuk.textContent = masuk ? 'Masuk kembali ' + hariTanggal(masuk) : '';

  // kalender (sampai sekitar empat bulan)
  el.kalender.replaceChildren();
  const a = keTanggal(mulai), b = keTanggal(selesai);
  const nBulan = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1 + (masuk && keTanggal(masuk).getMonth() !== b.getMonth() ? 1 : 0);
  if (nBulan <= 4) {
    for (let i = 0; i < nBulan; i++) el.kalender.append(gambarBulan(new Date(a.getFullYear(), a.getMonth() + i, 1), mulai, selesai, masuk, opsi, JENIS[j].satuan === 'hari kerja'));
  }

  // hari yang tidak dihitung
  el.lewati.replaceChildren();
  if (JENIS[j].satuan === 'hari kerja') {
    const libur = h.lewati.filter((x) => x.status === 'libur' || x.status === 'cuti');
    const akhirPekan = h.lewati.filter((x) => x.status === 'sabtu' || x.status === 'minggu').length;
    libur.forEach((x) => el.lewati.append(li(hariTanggal(x.t) + ': ' + x.nama + (x.status === 'cuti' ? ' (cuti bersama)' : ''))));
    if (akhirPekan) el.lewati.append(li(akhirPekan + ' hari Sabtu dan Minggu' + (opsi.sabtu ? ' (Minggu saja, karena kantor masuk Sabtu)' : '')));
    if (!libur.length && !akhirPekan) el.lewati.append(li('Semua tanggal dalam rentang ini adalah hari kerja.'));
  }

  // sisa cuti tahunan
  el.sisa.replaceChildren();
  if (j === 'tahunan') {
    const n1 = Math.min(6, angka(el.n1.value)), n2 = Math.min(6, angka(el.n2.value)), ambil = angka(el.ambil.value);
    const hak = Math.min(24, 12 + n1 + n2), sisa = hak - ambil - nilai;
    el.sisa.append(
      baris('Hak cuti tahunan tahun ini', hak + ' hari kerja', '12 hari tahun berjalan' + (n1 ? ' + ' + n1 + ' sisa N-1' : '') + (n2 ? ' + ' + n2 + ' sisa N-2' : '')),
      baris('Sudah diambil tahun ini', ambil + ' hari kerja'),
      baris('Cuti ini', nilai + ' hari kerja'),
      baris(sisa < 0 ? 'Kekurangan' : 'Sisa setelah cuti ini', Math.abs(sisa) + ' hari kerja', '', sisa < 0 ? 'kurang' : 'sisa'),
    );
    if (sisa < 0) catatan.push('Lama cuti melebihi hak cuti tahunan yang tersisa. Kurangi jumlah hari atau periksa catatan cuti di bagian kepegawaian.');
    if (angka(el.n1.value) > 6 || angka(el.n2.value) > 6) catatan.push('Sisa cuti tahun sebelumnya yang dapat dibawa paling banyak 6 hari kerja per tahun.');
  }

  // catatan aturan
  if (j === 'tahunan') catatan.push('Cuti tahunan dapat diambil paling sedikit 1 hari kerja. Cuti bersama tidak mengurangi hak cuti tahunan.');
  if (j === 'penting' && (bulan > 1 || (bulan === 1 && hari > 0))) catatan.push('Cuti karena alasan penting paling lama 1 bulan.');
  if (j === 'penting') catatan.push('Alasan penting antara lain keluarga inti, mertua, atau menantu sakit keras atau meninggal dunia, melangsungkan perkawinan, dan mendampingi istri melahirkan.');
  if (j === 'besar') catatan.push((bulan > 3 || (bulan === 3 && hari > 0)) ? 'Cuti besar paling lama 3 bulan.' : 'Cuti besar paling lama 3 bulan, untuk PNS yang telah bekerja paling singkat 5 tahun terus-menerus.', 'PNS yang mengambil cuti besar tidak berhak atas cuti tahunan pada tahun yang sama.');
  if (j === 'melahirkan') catatan.push((bulan > 3 || (bulan === 3 && hari > 0)) ? 'Cuti melahirkan paling lama 3 bulan.' : 'Cuti melahirkan 3 bulan untuk kelahiran anak pertama sampai ketiga. Untuk anak keempat dan seterusnya, yang diberikan adalah cuti besar.');
  if (j === 'sakit') catatan.push('Cuti sakit dihitung dalam hari kalender dan diajukan dengan surat keterangan dokter sesuai ketentuan.');
  if (j === 'cltn') catatan.push(bulan > 36 || (bulan === 36 && hari > 0) ? 'Cuti di luar tanggungan negara paling lama 3 tahun.' : 'Cuti di luar tanggungan negara paling lama 3 tahun, untuk PNS yang telah bekerja paling singkat 5 tahun terus-menerus karena alasan pribadi yang mendesak.');
  if (h.luarCakupan || (masuk && !dalamCakupan(masuk))) catatan.push('Sebagian tanggal berada di luar daftar libur yang tersedia (' + tanggal(CAKUPAN.dari) + ' sampai ' + tanggal(CAKUPAN.sampai) + '), jadi libur nasional pada tanggal tersebut belum diperhitungkan.');
  el.catatan.replaceChildren(...catatan.map((c) => li(c)));
  el.legenda.hidden = !el.kalender.childElementCount;
  el.blokLewati.hidden = !el.lewati.childElementCount;

  const hasil = { j, mulai, selesai, nilai, satuan, masuk, h, opsi };
  el.formulir.dataset.siap = '1';
  simpan();
  return hasil;
}

function li(t) { const x = document.createElement('li'); x.textContent = t; return x; }
function baris(label, nilai, ket = '', kelas = '') {
  const d = document.createElement('div');
  d.className = 'sisa-baris' + (kelas ? ' sisa-' + kelas : '');
  const a = document.createElement('span'); a.textContent = label;
  const b = document.createElement('strong'); b.textContent = nilai;
  d.append(a, b);
  if (ket) { const c = document.createElement('small'); c.textContent = ket; d.append(c); }
  return d;
}

const NAMA_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
function gambarBulan(awal, mulai, selesai, masuk, opsi, hariKerjaSaja) {
  const wadah = document.createElement('div');
  wadah.className = 'bulan';
  const judul = document.createElement('p');
  judul.className = 'bulan-judul';
  judul.textContent = BULAN[awal.getMonth()] + ' ' + awal.getFullYear();
  const kisi = document.createElement('div');
  kisi.className = 'bulan-kisi';
  NAMA_HARI.forEach((n) => { const x = document.createElement('span'); x.className = 'bulan-hari'; x.textContent = n; kisi.append(x); });
  const geser = (awal.getDay() + 6) % 7;
  for (let i = 0; i < geser; i++) kisi.append(document.createElement('span'));
  const akhir = new Date(awal.getFullYear(), awal.getMonth() + 1, 0).getDate();
  for (let t = 1; t <= akhir; t++) {
    const iso = keIso(new Date(awal.getFullYear(), awal.getMonth(), t));
    const st = statusHari(iso, opsi), dalam = iso >= mulai && iso <= selesai;
    const x = document.createElement('span');
    x.textContent = String(t);
    const k = ['tgl'];
    if (st === 'libur') k.push('tgl-libur');
    else if (st === 'cuti') k.push('tgl-cb');
    else if (st === 'sabtu' || st === 'minggu') k.push('tgl-akhir');
    if (dalam) k.push(hariKerjaSaja && st !== 'kerja' ? 'tgl-lewat' : 'tgl-cuti');
    if (iso === masuk) k.push('tgl-masuk');
    x.className = k.join(' ');
    const lib = LIBUR.find((l) => l.t === iso);
    if (lib) x.title = lib.nama;
    kisi.append(x);
  }
  wadah.append(judul, kisi);
  return wadah;
}

function ringkasan(r) {
  if (!r) return '';
  const lewat = r.h.lewati.filter((x) => x.status === 'libur' || x.status === 'cuti').map((x) => tanggal(x.t) + ' (' + x.nama.toLowerCase() + ')');
  return JENIS[r.j].nama + ' ' + r.nilai + ' ' + r.satuan + ', ' + (r.mulai === r.selesai ? hariTanggal(r.mulai) : hariTanggal(r.mulai) + ' sampai ' + hariTanggal(r.selesai)) + '.' +
    (r.masuk ? ' Masuk kembali ' + hariTanggal(r.masuk) + '.' : '') +
    (JENIS[r.j].satuan === 'hari kerja' && lewat.length ? ' Tidak dihitung: ' + lewat.join(', ') + ', serta Sabtu dan Minggu.' : '');
}

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify({ j: el.jenis.value, mulai: el.mulai.value, selesai: el.selesai.value, lama: el.lama.value, kerja: el.kerja.value, cb: el.cb.checked, n2: el.n2.value, n1: el.n1.value, ambil: el.ambil.value, mode }));
  } catch (e) { /* abaikan */ }
}
function muat() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (e) { s = null; }
  if (s) {
    el.jenis.value = s.j || 'tahunan'; el.mulai.value = s.mulai || ''; el.selesai.value = s.selesai || ''; el.lama.value = s.lama || '';
    el.kerja.value = s.kerja || '5'; el.cb.checked = s.cb !== false; el.n2.value = s.n2 || ''; el.n1.value = s.n1 || ''; el.ambil.value = s.ambil || '';
    setMode(s.mode === 'lama' ? 'lama' : 'selesai');
  } else {
    el.mulai.value = isoHariKerja(7);
    el.selesai.value = tambahHariKerja(el.mulai.value, 3, { sabtu: false, cutiBersama: true });
    setMode('selesai');
  }
}

let terakhir = null;
const segarkan = () => { terakhir = hitung(); };
[el.jenis, el.mulai, el.selesai, el.lama, el.kerja, el.cb, el.n2, el.n1, el.ambil].forEach((x) => x.addEventListener(x.type === 'checkbox' || x.tagName === 'SELECT' ? 'change' : 'input', segarkan));
el.modeSelesai.addEventListener('click', () => {
  const { selesai } = bacaIsian();
  if (selesai) el.selesai.value = selesai;
  setMode('selesai'); segarkan();
});
el.modeLama.addEventListener('click', () => {
  if (terakhir && !el.lama.value) el.lama.value = String(JENIS[el.jenis.value].satuan === 'bulan' ? Math.max(1, selisihBulan(terakhir.mulai, terakhir.selesai).bulan) : terakhir.nilai);
  setMode('lama'); segarkan(); el.lama.focus();
});
el.formulir.addEventListener('click', () => {
  const r = hitung();
  if (!r) return;
  const nilai = { jenis: r.j, mulai: r.mulai, selesai: r.selesai, hitung: r.opsi.sabtu ? '6' : '5' };
  if (!r.opsi.cutiBersama && JENIS[r.j].satuan === 'hari kerja') nilai.lama = angkaKurung(r.nilai) + ' hari kerja';
  if (r.j === 'tahunan') { if (el.n1.value.trim()) nilai.n1 = String(angka(el.n1.value)); if (el.n2.value.trim()) nilai.n2 = String(angka(el.n2.value)); }
  try { localStorage.setItem('suratku:titip:formulir-cuti', JSON.stringify({ waktu: Date.now(), nilai })); } catch (e) { /* tetap lanjut */ }
});
el.salin.addEventListener('click', async () => {
  const t = ringkasan(terakhir);
  if (!t) return;
  try { await navigator.clipboard.writeText(t); el.status.textContent = 'Ringkasan sudah disalin.'; } catch (e) { el.status.textContent = t; }
});

muat();
segarkan();
const cfg = JSON.parse(document.getElementById('cfg').textContent);
if ('serviceWorker' in navigator && cfg.sw) navigator.serviceWorker.register(cfg.sw).catch(() => {});
