// Templat Suratku: isian formulir, contoh isi, dan susunan surat (daftar blok untuk mesin.js dan docx.js).
import {
  tanggal, hariTanggal, rentangTanggal, jumlahHari, angkaKurung, terbilangRupiah, rupiah, ribuan, bacaUang, bacaVolume,
} from './angka.js?v=d1a9417f25';
import { hariKerja, selisihBulan, keIso } from './libur.js?v=8d843a4e4e';

// ---------------------------------------------------------------- pembantu isian
const teks = (id, label, contoh = '', o = {}) => ({ id, label, jenis: 'teks', contoh, ...o });
const area = (id, label, contoh = '', o = {}) => ({ id, label, jenis: 'area', contoh, ...o });
const tgl = (id, label, contoh = 0, o = {}) => ({ id, label, jenis: 'tanggal', contoh, ...o });
const pilih = (id, label, opsi, contoh, o = {}) => ({ id, label, jenis: 'pilih', opsi, contoh: contoh == null ? opsi[0][0] : contoh, ...o });
const centang = (id, label, contoh = false, o = {}) => ({ id, label, jenis: 'centang', contoh, ...o });
const uang = (id, label, contoh = '', o = {}) => ({ id, label, jenis: 'uang', contoh, ...o });
const cepat = (id, label, target, opsi, mode = 'ganti') => ({ id, label, jenis: 'cepat', target, opsi, mode });

const grupTempat = (kota = 'Banjarmasin') => ({ judul: 'Tempat dan tanggal surat', medan: [teks('kota', 'Kota', kota), tgl('tanggal', 'Tanggal surat', 0)] });
const grupTtd = (label = 'Tanda tangan', bantuan) => ({ judul: label, medan: [{ id: 'ttd', jenis: 'ttd', label: 'Tanda tangan (opsional)', bantuan }] });
const pakaiKop = (v) => !!v.kop;
const grupKop = (c) => ({
  judul: 'Kop surat',
  medan: [
    centang('kop', 'Pakai kop surat', c.aktif !== false),
    teks('kop_nama', 'Nama instansi atau organisasi', c.nama, { tampil: pakaiKop }),
    teks('kop_sub', 'Baris kedua (opsional)', c.sub || '', { tampil: pakaiKop }),
    teks('kop_alamat', 'Alamat', c.alamat || '', { tampil: pakaiKop }),
    teks('kop_kontak', 'Telepon, surel, atau situs (opsional)', c.kontak || '', { tampil: pakaiKop }),
    { id: 'logo', jenis: 'logo', label: 'Logo (opsional)', tampil: pakaiKop },
  ],
});
const grupTujuan = (c = {}) => ({
  judul: 'Ditujukan kepada',
  medan: [
    teks('kepada_nama', 'Nama penerima surat', c.nama == null ? 'Bapak Hendra Wijaya' : c.nama, { bantuan: 'Tulis lengkap dengan sapaan, misalnya Bapak atau Ibu.' }),
    teks('kepada_jabatan', 'Jabatan penerima', c.jabatan == null ? 'Manajer Personalia' : c.jabatan),
    teks('perusahaan', c.labelInstansi || 'Nama perusahaan atau instansi', c.instansi == null ? 'PT Sinar Harapan Mandiri' : c.instansi),
    teks('kepada_alamat', 'Alamat penerima', 'di tempat', { bantuan: 'Cukup "di tempat" bila surat diantar langsung.' }),
  ],
});
const grupDiri = (o = {}) => ({
  judul: o.judul || 'Data diri',
  medan: [
    teks('nama', 'Nama lengkap', o.nama || 'Rina Kartika'),
    teks('jabatan', 'Jabatan', o.jabatan || 'Staf Administrasi'),
    teks('bagian', 'Bagian atau divisi', o.bagian || 'Keuangan'),
    teks('nik', 'Nomor induk karyawan (opsional)', ''),
  ],
});

// ---------------------------------------------------------------- pembantu susunan
const TITIK = '........................................';
const ada = (x) => String(x == null ? '' : x).trim() !== '';
const isi = (x, cadangan = TITIK) => (ada(x) ? String(x).trim() : cadangan);
const tanpaTitik = (x) => String(x || '').trim().replace(/[.\s]+$/, '');
const kecilAwal = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const baris = (...xs) => xs.filter(ada).map((x) => String(x).trim()).join('\n');
const tempatTanggal = (v) => isi(v.kota, '..........') + ', ' + (tanggal(v.tanggal) || '....................');
const P = (x, o = {}) => ({ j: 'p', isi: x, rata: 'j', ...o });
const J = (h = 1) => ({ j: 'jarak', h });
const judulSurat = (t) => ({ j: 'p', isi: [{ t, b: true, u: true }], rata: 'c', s: 1, kw: true });
const KIRI = 1; // inden daftar data (cm)

export function sapaan(nama) {
  const n = String(nama || '').trim().toLowerCase();
  if (/^(bapak|bpk\.?|pak|tuan|sdr\.?|saudara)(\s|$)/.test(n)) return 'Bapak';
  if (/^(ibu|bu|nyonya|ny\.?|sdri\.?|saudari)(\s|$)/.test(n)) return 'Ibu';
  return 'Bapak/Ibu';
}
const tanpaSapaan = (nama) => String(nama || '').trim().replace(/^(bapak|bpk\.?|pak|ibu|bu|sdr\.?|sdri\.?|saudara|saudari|tuan|nyonya|ny\.?)\s+/i, '');
const tujuan = (v) => ({ j: 'p', isi: baris('Kepada Yth.', isi(v.kepada_nama), v.kepada_jabatan, v.perusahaan, isi(v.kepada_alamat, 'di tempat')) });
const tujuanBebas = (v) => ({ j: 'p', isi: baris('Kepada Yth.', isi(v.kepada, TITIK)) });
const kop = (v, g) => (v.kop ? {
  j: 'kop', logo: g.logo || null,
  baris: [{ t: v.kop_nama, ukuran: 'besar', b: true }, { t: v.kop_sub, ukuran: 'sedang', b: true }, { t: v.kop_alamat }, { t: v.kop_kontak }],
} : null);
const dataDiri = (v) => [['Nama', isi(v.nama)], ['Jabatan', isi(v.jabatan)], ['Bagian', isi(v.bagian)]].concat(ada(v.nik) ? [['NIK karyawan', v.nik.trim()]] : []);

function waktu(v, kata = 'hari') {
  if (!v.mulai) return 'pada hari ........, tanggal ....................';
  const n = jumlahHari(v.mulai, v.selesai || v.mulai);
  if (n <= 1) return 'pada hari ' + hariTanggal(v.mulai);
  return 'selama ' + angkaKurung(n) + ' ' + kata + ', yaitu pada tanggal ' + rentangTanggal(v.mulai, v.selesai);
}

// "Label: isi" per baris -> pasangan untuk blok kv
export function bacaRincian(teksRincian) {
  return String(teksRincian || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(':');
    return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ''];
  });
}
const butir = (teksDaftar) => String(teksDaftar || '').split('\n').map((l) => l.trim().replace(/^(\d+[.)]|[-*•])\s*/, '')).filter(Boolean);

function ttdOrganisasi(v, g) {
  const out = [];
  const ketua = { atas: [ada(v.ketua_jabatan) ? v.ketua_jabatan.trim() + ',' : 'Hormat saya,'], nama: v.ketua_nama, gambar: g.ttd, garis: true, bawah: [v.ketua_nip] };
  if (ada(v.sekretaris_nama)) {
    out.push({ j: 'p', isi: 'Hormat kami,', rata: 'c', kw: true });
    out.push({ j: 'ttd', kolom: [{ atas: [isi(v.sekretaris_jabatan, 'Sekretaris') + ','], nama: v.sekretaris_nama, garis: true, bawah: [v.sekretaris_nip] }, ketua] });
  } else {
    if (ada(v.ketua_jabatan)) ketua.atas = ['Hormat kami,', v.ketua_jabatan.trim() + ','];
    out.push({ j: 'ttd', kolom: [ketua] });
  }
  if (v.mengetahui && ada(v.mengetahui_nama)) {
    out.push(J());
    out.push({ j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Mengetahui,', isi(v.mengetahui_jabatan, '') + ','], nama: v.mengetahui_nama, garis: true, bawah: [v.mengetahui_nip] }] });
  }
  return out;
}
const grupPenandaTangan = (c) => ({
  judul: 'Penanda tangan',
  medan: [
    teks('ketua_nama', 'Nama penanda tangan utama', c.ketua),
    teks('ketua_jabatan', 'Jabatan', c.ketuaJabatan, { bantuan: 'Kosongkan bila surat pribadi.' }),
    teks('ketua_nip', 'NIP atau nomor anggota (opsional)', ''),
    teks('sekretaris_nama', 'Nama penanda tangan kedua (opsional)', c.sekretaris || '', { bantuan: 'Misalnya sekretaris. Kosongkan bila cukup satu tanda tangan.' }),
    teks('sekretaris_jabatan', 'Jabatan penanda tangan kedua', c.sekretarisJabatan || 'Sekretaris', { tampil: (v) => ada(v.sekretaris_nama) }),
    teks('sekretaris_nip', 'NIP atau nomor anggota (opsional)', '', { tampil: (v) => ada(v.sekretaris_nama) }),
    centang('mengetahui', 'Tambah kolom "Mengetahui"', false),
    teks('mengetahui_nama', 'Nama yang mengetahui', c.mengetahui || '', { tampil: (v) => v.mengetahui }),
    teks('mengetahui_jabatan', 'Jabatan yang mengetahui', c.mengetahuiJabatan || '', { tampil: (v) => v.mengetahui }),
    teks('mengetahui_nip', 'NIP (opsional)', '', { tampil: (v) => v.mengetahui }),
    { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan penanda tangan utama (opsional)' },
  ],
});

const MARGIN = { atas: 2.5, kanan: 2.5, bawah: 2.5, kiri: 3 };
const MARGIN_KOP = { atas: 1.5, kanan: 2.5, bawah: 2.5, kiri: 3 };
const MARGIN_RAPAT = { atas: 1.5, kanan: 2, bawah: 1.5, kiri: 2 };

// ---------------------------------------------------------------- lembar label (semua ukuran dalam cm)
const cmDari = (x, cadangan) => { const n = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isFinite(n) ? n : cadangan; };
const LEBAR_KERTAS = { A4: [21, 29.7], F4: [21.5, 33], Letter: [21.59, 27.94], A5: [14.8, 21] };
export function lembarLabel(v, tm) {
  const gx = cmDari(v.geser_x, 0) / 10, gy = cmDari(v.geser_y, 0) / 10;
  if (v.jenis === 'polos') {
    const [w, h] = LEBAR_KERTAS[(tm && tm.kertas) || 'A4'] || LEBAR_KERTAS.A4, lw = 6.4, lh = 3.2, kolom = Math.max(1, Math.floor((w - 0.8) / lw)), baris = Math.max(1, Math.floor((h - 0.8) / lh));
    return { lw, lh, kolom, baris, jx: 0, jy: 0, kiri: Math.max(0, (w - kolom * lw) / 2 + gx), atas: Math.max(0, (h - baris * lh) / 2 + gy) };
  }
  if (v.jenis === 'sendiri') {
    const n = (k, c, a, b) => Math.min(b, Math.max(a, cmDari(v['l_' + k], c)));
    return { kw: n('kw', 21, 3, 60), kh: n('kh', 16.5, 3, 60), lw: n('lw', 6.4, 1, 60), lh: n('lh', 3.2, 0.8, 60), kolom: Math.round(n('kolom', 3, 1, 12)), baris: Math.round(n('baris', 4, 1, 40)), kiri: n('kiri', 0.5, 0, 20), atas: n('atas', 0.5, 0, 20), jx: n('jx', 0.3, 0, 10), jy: n('jy', 0.3, 0, 10) };
  }
  const L = v.jenis === '121' ? { kw: 16.5, kh: 21, lw: 7.5, lh: 3.8, kolom: 2, baris: 5, jx: 0.3, jy: 0.3, kiri: 0.6, atas: 0.4 } : { kw: 21, kh: 16.5, lw: 6.4, lh: 3.2, kolom: 3, baris: 4, jx: 0.3, jy: 0.3, kiri: 0.6, atas: 0.5 };
  return { ...L, kiri: Math.max(0, L.kiri + gx), atas: Math.max(0, L.atas + gy) };
}

// ---------------------------------------------------------------- naskah dinas (susunan mengikuti Permendagri 1/2023)
const MARGIN_DINAS = { atas: 1.5, kanan: 2, bawah: 2, kiri: 3 };
const MARGIN_DINAS_POLOS = { atas: 2.5, kanan: 2, bawah: 2, kiri: 3 };
const TAMPILAN_DINAS = { huruf: 'sans', ukuran: 12, spasi: 1.15 };
const BANTU_ISI = 'Satu baris satu paragraf. Baris yang diawali 1., a., atau tanda - otomatis menjadi daftar.';
const MASUK = 0.75; // inden daftar dan isi di bawah sub-judul (cm)

const grupKopDinas = (aktif = true) => ({
  judul: 'Kop naskah dinas',
  medan: [
    centang('kop', 'Pakai kop naskah dinas', aktif),
    teks('kop_pemda', 'Baris pertama', 'PEMERINTAH KABUPATEN SUKAMAJU', { tampil: pakaiKop, bantuan: 'Misalnya PEMERINTAH KABUPATEN atau PEMERINTAH PROVINSI, diikuti nama daerah.' }),
    teks('kop_nama', 'Nama perangkat daerah atau unit kerja', 'DINAS KOMUNIKASI DAN INFORMATIKA', { tampil: pakaiKop }),
    teks('kop_alamat', 'Alamat', 'Jalan Merdeka Nomor 1, Sukamaju 70000', { tampil: pakaiKop }),
    teks('kop_kontak', 'Telepon, surel, atau laman (opsional)', '', { tampil: pakaiKop }),
    { id: 'logo', jenis: 'logo', label: 'Lambang daerah (opsional)', tampil: pakaiKop },
  ],
});
const kopDinas = (v, g) => (v.kop ? {
  j: 'kop', logo: g.logo || null,
  baris: [{ t: v.kop_pemda, ukuran: 'sedang', b: true }, { t: v.kop_nama, ukuran: 'besar', b: true }, { t: v.kop_alamat }, { t: v.kop_kontak }],
} : null);
const judulDinas = (t, sub) => [{ j: 'p', isi: [{ t, b: true }], rata: 'c', s: 1, kw: true }, sub ? { j: 'p', isi: sub, rata: 'c', kw: true } : null];
const nip = (x) => (ada(x) ? 'NIP ' + String(x).trim().replace(/^nip\.?\s*/i, '') : '');
const barisJabatan = (x, cadangan = '') => {
  const b = String(x || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!b.length) return cadangan ? [cadangan] : [];
  b[b.length - 1] = b[b.length - 1].replace(/,\s*$/, '') + ',';
  return b;
};
const grupPejabat = (c = {}) => ({
  judul: c.judul || 'Penanda tangan',
  medan: [
    area('pej_jabatan', 'Jabatan', c.jabatan || '', { baris: 2, bantuan: 'Untuk penandatanganan atas nama, tulis dua baris: a.n. Kepala Dinas, lalu jabatanmu.' }),
    teks('pej_nama', 'Nama', c.nama || ''),
    teks('pej_pangkat', 'Pangkat/golongan (opsional)', c.pangkat || ''),
    teks('pej_nip', 'NIP (opsional)', '', { bantuan: 'Kosongkan bila penanda tangan tidak memiliki NIP, misalnya kepala daerah.' }),
    { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan (opsional)' },
  ],
});
const kolomPejabat = (v, g, atas = []) => ({
  atas: [...atas, ...barisJabatan(v.pej_jabatan, '..............................,')], nama: v.pej_nama, garis: true, bawah: [v.pej_pangkat, nip(v.pej_nip)], gambar: g.ttd || null,
});
const kartuPegawai = (id, contoh, label = 'Pegawai') => ({
  id, jenis: 'kartu', label, tambah: 'Tambah pegawai', contoh,
  kolom: [['nama', 'Nama'], ['nip', 'NIP'], ['pangkat', 'Pangkat/golongan'], ['jabatan', 'Jabatan']],
});
const CONTOH_PEGAWAI = [
  { nama: 'Rina Kartika, S.Kom., M.T.', nip: '', pangkat: 'Penata Tingkat I (III/d)', jabatan: 'Kepala Bidang Persandian dan Keamanan Informasi' },
  { nama: 'Dimas Pratama, S.T.', nip: '', pangkat: 'Penata Muda (III/a)', jabatan: 'Pranata Komputer Ahli Pertama' },
];
const pegawaiTerisi = (daftar) => (daftar || []).filter((p) => ada(p.nama) || ada(p.nip) || ada(p.jabatan));

// Isi bebas: satu baris satu paragraf; baris berawalan 1., a., atau - menjadi daftar.
function isiBebas(teksIsi, o = {}) {
  const kiri = o.kiri || 0, jarak = o.jarak == null ? 0.4 : o.jarak;
  const blok = [];
  let daftar = null, induk = false;
  const pola = [[/^(\d{1,2})[.)]\s+/, 'angka'], [/^([a-z])[.)]\s+/, 'huruf'], [/^[-*•]\s+/, 'titik']];
  for (const l of String(teksIsi || '').split('\n').map((x) => x.trim()).filter(Boolean)) {
    let cocok = null;
    for (const [re, gaya] of pola) { const m = l.match(re); if (m) { cocok = { gaya, isi: l.slice(m[0].length), m }; break; } }
    if (cocok) {
      if (!daftar || daftar.gaya !== cocok.gaya) {
        const mulai = cocok.gaya === 'angka' ? Number(cocok.m[1]) - 1 : cocok.gaya === 'huruf' ? cocok.m[1].charCodeAt(0) - 97 : 0;
        if (blok.length && !daftar) blok.push(J(jarak));
        daftar = { j: 'daftar', gaya: cocok.gaya, butir: [], mulai, gant: MASUK, kiri: kiri + (cocok.gaya !== 'angka' && induk ? MASUK : 0) };
        blok.push(daftar);
      }
      daftar.butir.push(cocok.isi);
      if (cocok.gaya === 'angka') induk = true;
    } else {
      if (blok.length) blok.push(J(jarak));
      blok.push(P(l, { kiri }));
      daftar = null; induk = false;
    }
  }
  return blok;
}
const isiAtau = (x, kiri) => (ada(x) ? isiBebas(x, { kiri }) : [P(TITIK, { kiri })]);
const subJudul = (gaya, i, t, kiri = 0, tebal = true) => ({ j: 'daftar', gaya, mulai: i, gant: MASUK, kiri, butir: [[{ t, b: tebal }]], kw: true, rata: 'l' });

// ---------------------------------------------------------------- formulir cuti ASN (Anak Lampiran I.b Peraturan BKN 24/2017)
const JENIS_CUTI = [['tahunan', 'Cuti Tahunan'], ['besar', 'Cuti Besar'], ['sakit', 'Cuti Sakit'], ['melahirkan', 'Cuti Melahirkan'], ['penting', 'Cuti Karena Alasan Penting'], ['cltn', 'Cuti di Luar Tanggungan Negara']];
export function lamaCuti(v) {
  if (ada(v.lama)) return String(v.lama).trim();
  if (!v.mulai) return '';
  const selesai = v.selesai || v.mulai;
  if (v.jenis === 'tahunan' || v.jenis === 'penting') {
    const h = hariKerja(v.mulai, selesai, { sabtu: String(v.hitung) === '6' });
    return h.jumlah ? angkaKurung(h.jumlah) + ' hari kerja' : '';
  }
  if (v.jenis === 'sakit') { const n = jumlahHari(v.mulai, selesai); return n ? angkaKurung(n) + ' hari' : ''; }
  const { bulan, hari } = selisihBulan(v.mulai, selesai);
  if (v.jenis === 'cltn' && bulan >= 12 && bulan % 12 === 0 && !hari) return angkaKurung(bulan / 12) + ' tahun';
  return [bulan ? angkaKurung(bulan) + ' bulan' : '', hari ? angkaKurung(hari) + ' hari' : ''].filter(Boolean).join(' ');
}
// Masa kerja dari NIP PNS (digit 9 sampai 14 = TMT CPNS tahun dan bulan) sampai tanggal formulir.
export function masaKerjaNip(nomor, iso) {
  const d = String(nomor || '').replace(/\D/g, '');
  if (d.length !== 18) return '';
  const th = Number(d.slice(8, 12)), bl = Number(d.slice(12, 14));
  if (!(th > 1950 && bl >= 1 && bl <= 12)) return ''; // NIP PPPK berbulan 21, jadi tidak terbaca
  const m = /^(\d{4})-(\d{2})/.exec(iso || '') || [];
  const t = Number(m[1]) || new Date().getFullYear(), b = Number(m[2]) || new Date().getMonth() + 1;
  const total = (t - th) * 12 + (b - bl);
  if (total < 0) return '';
  return Math.floor(total / 12) + ' tahun ' + (total % 12) + ' bulan';
}


// ---------------------------------------------------------------- KAK dan RAB
const CONTOH_RAB = [
  { nama: 'Belanja makanan dan minuman rapat', qty: '', satuan: '', harga: '' },
  { nama: 'Makan siang peserta', qty: '40 orang x 2 hari', satuan: 'OK', harga: '40000' },
  { nama: 'Kudapan peserta', qty: '40 orang x 2 hari x 2 kali', satuan: 'OK', harga: '20000' },
  { nama: 'Honorarium narasumber', qty: '', satuan: '', harga: '' },
  { nama: 'Narasumber dari instansi pusat', qty: '2 orang x 4 jam', satuan: 'OJ', harga: '900000' },
  { nama: 'Belanja alat tulis kantor', qty: '', satuan: '', harga: '' },
  { nama: 'Map, buku, dan pena peserta', qty: '40', satuan: 'paket', harga: '25000' },
  { nama: 'Belanja penggandaan', qty: '', satuan: '', harga: '' },
  { nama: 'Penggandaan modul', qty: '40', satuan: 'eksemplar', harga: '30000' },
];
const BANTU_RAB = 'Baris tanpa volume dan harga menjadi judul kelompok, misalnya nama belanja atau kode rekening; jumlah kelompok dihitung otomatis. Volume boleh ditulis seperti 40 orang x 2 hari.';
const medanRAB = (id = 'rab') => ({
  id, jenis: 'barang', label: 'Rincian anggaran biaya', volume: true, contoh: CONTOH_RAB, bantuan: BANTU_RAB,
  labelKolom: { nama: 'Uraian', qty: 'Volume', satuan: 'Satuan', harga: 'Harga satuan', tambah: 'Tambah baris', baris: 'baris' },
});
const ROMAWI_KECIL = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
// Susun baris tabel RAB: baris tanpa volume dan harga = judul kelompok (A, B, ...), jumlahnya di kolom terakhir.
function susunRAB(daftar) {
  const rows = (daftar || []).filter((r) => ada(r.nama) || ada(r.qty) || ada(r.harga));
  const out = [];
  let total = 0, nomor = 0, nKel = 0, kel = null;
  for (const r of rows) {
    const q = bacaVolume(r.qty), h = bacaUang(r.harga);
    const judul = ada(r.nama) && !ada(r.qty) && !ada(r.harga);
    if (judul) {
      kel = { sel: [[{ t: ROMAWI_KECIL[nKel % 26], b: true }], [{ t: String(r.nama).trim(), b: true }], '', '', '', ''], jumlah: 0 };
      nKel++; nomor = 0; out.push(kel);
      continue;
    }
    const j = q != null && h != null ? Math.round(q * h * 100) / 100 : null;
    if (j != null) { total += j; if (kel) kel.jumlah += j; }
    nomor++;
    out.push({ sel: [String(nomor), String(r.nama || '').trim(), String(r.qty || '').trim(), String(r.satuan || '').trim(), h != null ? uangPolos(h) : '', j != null ? uangPolos(j) : ''] });
  }
  const baris = out.map((x) => { if (x.jumlah != null) x.sel[5] = [{ t: uangPolos(x.jumlah), b: true }]; return x.sel; });
  return { baris, total: Math.round(total * 100) / 100, adaKelompok: nKel > 0 };
}
const KOLOM_RAB = [{ judul: 'No.', lebar: 6, rata: 'c' }, { judul: 'Uraian', lebar: 33, rata: 'l' }, { judul: 'Volume', lebar: 16, rata: 'c' }, { judul: 'Satuan', lebar: 12, rata: 'c' },
  { judul: 'Harga satuan (Rp)', lebar: 15, rata: 'r' }, { judul: 'Jumlah (Rp)', lebar: 18, rata: 'r' }];
const tabelRAB = (r) => ({ j: 'tabel', kolom: KOLOM_RAB, baris: r.baris.length ? r.baris : [['', '', '', '', '', '']], kaki: [['JUMLAH', uangPolos(r.total)]], ulangJudul: true, s: -1 });
const kalimatBiaya = (total, sumberDana) => total > 0
  ? `Biaya yang diperlukan sebesar ${rupiah(total)} (${terbilangRupiah(total, 'kalimat').toLowerCase()})${ada(sumberDana) ? ' yang dibebankan pada ' + String(sumberDana).trim().replace(/\.$/, '') : ''}`
  : 'Biaya yang diperlukan ' + TITIK;
// Tahapan: satu baris satu tahap; "Tahap | Waktu" menjadi tabel dua kolom.
function blokTahapan(teksTahap, kiri) {
  const baris = String(teksTahap || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.replace(/^(\d+[.)]|[-*•])\s*/, ''));
  if (!baris.length) return [P(TITIK, { kiri })];
  if (baris.some((l) => l.includes('|') || l.includes('\t'))) {
    const tb = baris.map((l, i) => { const [a, ...b] = l.split(/\s*[|\t]\s*/); return [String(i + 1), a || '', b.join(' ') || '']; });
    return [{ j: 'tabel', kolom: [{ judul: 'No.', lebar: 8, rata: 'c' }, { judul: 'Tahapan', lebar: 60, rata: 'l' }, { judul: 'Waktu', lebar: 32, rata: 'l' }], baris: tb, s: -1, kiri }];
  }
  return [{ j: 'daftar', gaya: 'angka', butir: baris, kiri, gant: MASUK }];
}
const grupPenandaKAK = (c) => ({
  judul: c.judul,
  medan: [
    area('pa_jabatan', 'Jabatan yang mengetahui', c.paJabatan, { baris: 2, bantuan: 'Misalnya Kepala Dinas selaku Pengguna Anggaran. Kosongkan bila tidak perlu kolom ini.' }),
    teks('pa_nama', 'Nama', c.paNama, { tampil: (v) => ada(v.pa_jabatan) }),
    teks('pa_pangkat', 'Pangkat/golongan (opsional)', c.paPangkat, { tampil: (v) => ada(v.pa_jabatan) }),
    teks('pa_nip', 'NIP (opsional)', '', { tampil: (v) => ada(v.pa_jabatan) }),
    area('pptk_jabatan', 'Jabatan penyusun', c.pptkJabatan, { baris: 2 }),
    teks('pptk_nama', 'Nama penyusun', c.pptkNama),
    teks('pptk_pangkat', 'Pangkat/golongan (opsional)', c.pptkPangkat),
    teks('pptk_nip', 'NIP (opsional)', ''),
    { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan penyusun (opsional)' },
  ],
});
function ttdKAK(v, g) {
  const kanan = { atas: [tempatTanggal(v), ...barisJabatan(v.pptk_jabatan, '..............................,')], nama: v.pptk_nama, garis: true, bawah: [v.pptk_pangkat, nip(v.pptk_nip)], gambar: g.ttd || null };
  if (!ada(v.pa_jabatan)) return { j: 'ttd', kolom: [kanan] };
  const kiri = { atas: ['Mengetahui/Menyetujui,', ...barisJabatan(v.pa_jabatan)], nama: v.pa_nama, garis: true, bawah: [v.pa_pangkat, nip(v.pa_nip)] };
  return { j: 'ttd', kolom: [kiri, kanan], posisi: 'tengah' };
}

// ---------------------------------------------------------------- templat
export const TEMPLAT = {
  'izin-kerja': {
    nama: 'Surat izin tidak masuk kerja',
    kelompok: [
      grupDiri(),
      grupTujuan(),
      {
        judul: 'Izin',
        medan: [
          cepat('alasan_cepat', 'Pilih alasan', 'alasan', [
            ['Sakit', 'sedang sakit dan perlu beristirahat sesuai anjuran dokter', { lampiran: true }],
            ['Keperluan keluarga', 'ada keperluan keluarga yang tidak dapat ditinggalkan', { lampiran: false }],
            ['Mendampingi keluarga sakit', 'harus mendampingi anggota keluarga yang sedang dirawat di rumah sakit', { lampiran: false }],
            ['Keluarga berduka', 'ada anggota keluarga yang meninggal dunia', { lampiran: false }],
            ['Acara keluarga', 'menghadiri acara pernikahan keluarga di luar kota', { lampiran: false }],
            ['Mengurus dokumen', 'harus mengurus dokumen penting yang tidak dapat diwakilkan', { lampiran: false }],
          ]),
          area('alasan', 'Alasan (lanjutan kata "karena")', 'sedang sakit dan perlu beristirahat sesuai anjuran dokter'),
          tgl('mulai', 'Tidak masuk mulai', 1, { kerja: true }),
          tgl('selesai', 'Sampai tanggal', 1, { kerja: true, bantuan: 'Samakan dengan tanggal mulai bila hanya satu hari.' }),
          centang('lampiran', 'Lampirkan surat keterangan dokter', true),
        ],
      },
      grupTempat(),
      grupTtd(),
    ],
    susun(v, g) {
      const s = sapaan(v.kepada_nama);
      return {
        judul: 'Surat izin tidak masuk kerja' + (ada(v.nama) ? ' - ' + v.nama.trim() : ''),
        blok: [
          { j: 'kepala', baris: [['Hal', 'Izin tidak masuk kerja']], kanan: tempatTanggal(v) }, J(),
          tujuan(v), J(),
          P('Dengan hormat,'), J(),
          P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', baris: dataDiri(v), kiri: KIRI },
          P('dengan ini memberitahukan bahwa saya tidak dapat masuk kerja ' + waktu(v) + ' karena ' + isi(tanpaTitik(v.alasan)) + '.' +
            (v.lampiran ? ' Sebagai bahan pertimbangan, bersama surat ini saya lampirkan surat keterangan dokter.' : '')), J(),
          P('Pekerjaan yang tertunda akan saya selesaikan setelah kembali bekerja. Demikian surat izin ini saya sampaikan. Atas perhatian dan pengertian ' + s + ', saya ucapkan terima kasih.'), J(),
          { j: 'ttd', kolom: [{ atas: ['Hormat saya,'], nama: v.nama, gambar: g.ttd }] },
        ],
      };
    },
  },

  'izin-sekolah': {
    nama: 'Surat izin sekolah',
    kelompok: [
      { judul: 'Orang tua atau wali', medan: [teks('ortu', 'Nama orang tua atau wali', 'Ahmad Fauzi'), pilih('hubungan', 'Hubungan dengan siswa', [['orang tua', 'Orang tua'], ['wali', 'Wali'], ['orang tua/wali', 'Orang tua/wali']], 'orang tua')] },
      { judul: 'Siswa', medan: [teks('siswa', 'Nama siswa', 'Nabila Putri'), teks('kelas', 'Kelas', 'VIII B'), teks('nis', 'NIS atau NISN (opsional)', ''), teks('sekolah', 'Nama sekolah', 'SMP Tunas Harapan')] },
      { judul: 'Ditujukan kepada', medan: [teks('guru', 'Nama atau sebutan guru', 'Bapak/Ibu Wali Kelas VIII B', { bantuan: 'Bisa nama wali kelas, misalnya Ibu Sri Wahyuni.' })] },
      {
        judul: 'Izin',
        medan: [
          cepat('alasan_cepat', 'Pilih alasan', 'alasan', [
            ['Sakit', 'sakit dan perlu beristirahat di rumah'],
            ['Berobat', 'harus berobat ke dokter'],
            ['Keperluan keluarga', 'ada keperluan keluarga yang tidak dapat ditinggalkan', { lampiran: false }],
            ['Acara keluarga', 'mengikuti acara keluarga di luar kota', { lampiran: false }],
            ['Keluarga berduka', 'ada anggota keluarga yang meninggal dunia', { lampiran: false }],
          ]),
          area('alasan', 'Alasan (lanjutan kata "karena")', 'sakit dan perlu beristirahat di rumah'),
          tgl('mulai', 'Tidak masuk mulai', 0, { kerja: true }),
          tgl('selesai', 'Sampai tanggal', 0, { kerja: true }),
          centang('lampiran', 'Lampirkan surat keterangan dokter', false),
        ],
      },
      grupTempat(),
      grupTtd(),
    ],
    susun(v, g) {
      const s = sapaan(v.guru);
      return {
        judul: 'Surat izin sekolah' + (ada(v.siswa) ? ' - ' + v.siswa.trim() : ''),
        blok: [
          P(tempatTanggal(v), { rata: 'r' }), J(),
          { j: 'p', isi: baris('Kepada Yth.', isi(v.guru), v.sekolah, 'di tempat') }, J(),
          P('Dengan hormat,'), J(),
          P('Saya yang bertanda tangan di bawah ini, ' + (v.hubungan || 'orang tua') + ' dari:'),
          { j: 'kv', baris: [['Nama', isi(v.siswa)], ['Kelas', isi(v.kelas)]].concat(ada(v.nis) ? [['NIS', v.nis.trim()]] : []), kiri: KIRI },
          P('memberitahukan bahwa anak saya tidak dapat mengikuti pelajaran ' + waktu(v) + ' karena ' + isi(tanpaTitik(v.alasan)) + '.' +
            (v.lampiran ? ' Bersama surat ini saya lampirkan surat keterangan dokter.' : '')), J(),
          P('Oleh karena itu, saya mohon ' + s + ' berkenan memberikan izin. Atas perhatian ' + s + ', saya ucapkan terima kasih.'), J(),
          { j: 'ttd', kolom: [{ atas: ['Hormat saya,', (v.hubungan === 'wali' ? 'Wali murid' : v.hubungan === 'orang tua/wali' ? 'Orang tua/wali murid' : 'Orang tua murid') + ','], nama: v.ortu, gambar: g.ttd }] },
        ],
      };
    },
  },

  kuasa: {
    nama: 'Surat kuasa',
    kelompok: [
      {
        judul: 'Pemberi kuasa',
        medan: [teks('p1_nama', 'Nama lengkap', 'Ahmad Fauzi'), teks('p1_nik', 'NIK', '', { ph: '16 angka sesuai KTP' }), teks('p1_pekerjaan', 'Pekerjaan', 'Karyawan swasta'),
          area('p1_alamat', 'Alamat', 'Jl. Merdeka No. 10, RT 003 RW 001, Banjarmasin')],
      },
      {
        judul: 'Penerima kuasa',
        medan: [teks('p2_nama', 'Nama lengkap', 'Siti Aminah'), teks('p2_nik', 'NIK', '', { ph: '16 angka sesuai KTP' }), teks('p2_pekerjaan', 'Pekerjaan', 'Wiraswasta'),
          area('p2_alamat', 'Alamat', 'Jl. Kenanga No. 25, RT 005 RW 002, Banjarmasin')],
      },
      {
        judul: 'Urusan yang dikuasakan',
        medan: [
          cepat('urusan_cepat', 'Pilih contoh urusan', 'urusan', [
            ['Mengambil ijazah', 'mengambil ijazah asli dan transkrip nilai atas nama Pemberi Kuasa'],
            ['Mengambil BPKB', 'mengambil Buku Pemilik Kendaraan Bermotor (BPKB) atas nama Pemberi Kuasa'],
            ['Membayar pajak kendaraan', 'mengurus pembayaran pajak tahunan kendaraan bermotor atas nama Pemberi Kuasa, termasuk menandatangani dokumen yang diperlukan'],
            ['Mengambil paket', 'mengambil paket kiriman atas nama Pemberi Kuasa'],
            ['Mengurus dokumen', 'mengurus dan mengambil dokumen atas nama Pemberi Kuasa'],
          ]),
          area('urusan', 'Penerima kuasa diberi wewenang untuk', 'mengambil ijazah asli dan transkrip nilai atas nama Pemberi Kuasa'),
          teks('alasan', 'Alasan memberi kuasa (opsional)', 'Pemberi Kuasa sedang bertugas di luar kota', { bantuan: 'Lanjutan kalimat "Surat kuasa ini dibuat karena".' }),
          pilih('berlaku', 'Masa berlaku', [['selesai', 'Sampai urusan selesai'], ['tanggal', 'Sampai tanggal tertentu']], 'selesai'),
          tgl('berlaku_sampai', 'Berlaku sampai', 30, { tampil: (v) => v.berlaku === 'tanggal' }),
          centang('meterai', 'Tampilkan tempat meterai', true, { bantuan: 'Surat kuasa umumnya dibubuhi meterai Rp10.000 bila dipakai sebagai bukti.' }),
        ],
      },
      grupTempat(),
      grupTtd('Tanda tangan pemberi kuasa'),
    ],
    susun(v, g) {
      const data = (p) => [['Nama', isi(v[p + '_nama'])], ['NIK', isi(v[p + '_nik'])], ['Pekerjaan', isi(v[p + '_pekerjaan'])], ['Alamat', isi(v[p + '_alamat'])]];
      return {
        judul: 'Surat kuasa' + (ada(v.p1_nama) ? ' - ' + v.p1_nama.trim() : ''),
        blok: [
          judulSurat('SURAT KUASA'), J(),
          P('Yang bertanda tangan di bawah ini:'),
          { j: 'kv', baris: data('p1'), kiri: KIRI },
          P(['selanjutnya disebut ', { t: 'Pemberi Kuasa', b: true }, '.']), J(),
          P('Dengan ini memberikan kuasa kepada:'),
          { j: 'kv', baris: data('p2'), kiri: KIRI },
          P(['selanjutnya disebut ', { t: 'Penerima Kuasa', b: true }, '.']), J(),
          P('Penerima Kuasa diberi wewenang untuk ' + isi(tanpaTitik(v.urusan)) + '.' + (ada(v.alasan) ? ' Surat kuasa ini dibuat karena ' + tanpaTitik(v.alasan) + '.' : '')), J(),
          P('Surat kuasa ini berlaku sejak ditandatangani ' + (v.berlaku === 'tanggal' ? 'sampai tanggal ' + (tanggal(v.berlaku_sampai) || '....................') : 'sampai urusan tersebut selesai') +
            '. Demikian surat kuasa ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'), J(),
          { j: 'ttd', kolom: [{ atas: ['Penerima Kuasa,'], nama: v.p2_nama }, { atas: [tempatTanggal(v), 'Pemberi Kuasa,'], nama: v.p1_nama, meterai: !!v.meterai, gambar: g.ttd }] },
        ],
      };
    },
  },

  pernyataan: {
    nama: 'Surat pernyataan',
    kelompok: [
      {
        judul: 'Data diri',
        medan: [teks('nama', 'Nama lengkap', 'Rina Kartika'), teks('nik', 'NIK', '', { ph: '16 angka sesuai KTP' }), teks('ttl', 'Tempat, tanggal lahir', 'Banjarmasin, 14 Agustus 1998'),
          teks('pekerjaan', 'Pekerjaan', 'Karyawan swasta'), area('alamat', 'Alamat', 'Jl. Merdeka No. 10, RT 003 RW 001, Banjarmasin')],
      },
      {
        judul: 'Isi pernyataan',
        medan: [
          cepat('isi_cepat', 'Tambah pernyataan umum', 'pernyataan', [
            ['Dokumen benar dan asli', 'Seluruh dokumen dan data yang saya lampirkan adalah benar dan sesuai dengan aslinya.'],
            ['Bersedia ditempatkan', 'Saya bersedia ditempatkan di seluruh wilayah kerja perusahaan sesuai kebutuhan.'],
            ['Belum menikah', 'Saya belum pernah menikah dan saat ini tidak terikat perkawinan dengan siapa pun.'],
            ['Tidak terikat kerja', 'Saya tidak sedang terikat hubungan kerja dengan perusahaan atau instansi mana pun.'],
            ['Mematuhi peraturan', 'Saya sanggup mematuhi seluruh peraturan dan tata tertib yang berlaku.'],
          ], 'tambah'),
          area('pernyataan', 'Pernyataan (satu baris untuk satu poin)', 'Seluruh dokumen dan data yang saya lampirkan adalah benar dan sesuai dengan aslinya.\nSaya bersedia ditempatkan di seluruh wilayah kerja perusahaan sesuai kebutuhan.', { baris: 4 }),
          teks('keperluan', 'Keperluan (opsional)', 'melengkapi persyaratan lamaran kerja', { bantuan: 'Lanjutan kalimat "Surat pernyataan ini saya buat untuk".' }),
          centang('sanksi', 'Tambahkan kalimat kesediaan menerima sanksi', true),
          centang('meterai', 'Tampilkan tempat meterai', true),
        ],
      },
      grupTempat(),
      grupTtd(),
    ],
    susun(v, g) {
      const poin = butir(v.pernyataan);
      const blok = [
        judulSurat('SURAT PERNYATAAN'), J(),
        P('Saya yang bertanda tangan di bawah ini:'),
        { j: 'kv', baris: [['Nama', isi(v.nama)], ['NIK', isi(v.nik)], ['Tempat, tanggal lahir', isi(v.ttl)], ['Pekerjaan', isi(v.pekerjaan)], ['Alamat', isi(v.alamat)]], kiri: KIRI },
      ];
      if (poin.length <= 1) blok.push(P('dengan ini menyatakan bahwa ' + kecilAwal(isi(tanpaTitik(poin[0]))) + '.'));
      else blok.push(P('dengan ini menyatakan bahwa:'), { j: 'daftar', butir: poin, kiri: KIRI });
      blok.push(J());
      const akhir = [];
      if (ada(v.keperluan)) akhir.push('Surat pernyataan ini saya buat untuk ' + tanpaTitik(v.keperluan) + '.');
      if (v.sanksi) akhir.push('Apabila di kemudian hari pernyataan ini terbukti tidak benar, saya bersedia menerima sanksi sesuai ketentuan yang berlaku.');
      if (akhir.length) blok.push(P(akhir.join(' ')), J());
      blok.push(P('Demikian surat pernyataan ini saya buat dengan sebenar-benarnya, dalam keadaan sadar, dan tanpa paksaan dari pihak mana pun.'), J());
      blok.push({ j: 'ttd', kolom: [{ atas: [tempatTanggal(v), 'Yang membuat pernyataan,'], nama: v.nama, meterai: !!v.meterai, gambar: g.ttd }] });
      return { judul: 'Surat pernyataan' + (ada(v.nama) ? ' - ' + v.nama.trim() : ''), blok };
    },
  },

  resign: {
    nama: 'Surat pengunduran diri',
    kelompok: [
      grupDiri(),
      grupTujuan(),
      {
        judul: 'Pengunduran diri',
        medan: [
          tgl('terakhir', 'Hari terakhir bekerja', 30, { kerja: true, bantuan: 'Umumnya paling cepat 30 hari setelah surat diserahkan.' }),
          teks('sejak', 'Bekerja sejak (opsional)', 'Maret 2022', { bantuan: 'Contoh: Maret 2022.' }),
          area('alasan', 'Alasan (opsional, lanjutan kata "karena")', 'ingin melanjutkan pendidikan ke jenjang yang lebih tinggi'),
          centang('serah', 'Sebutkan kesediaan membantu serah terima pekerjaan', true),
        ],
      },
      grupTempat(),
      grupTtd(),
    ],
    susun(v, g) {
      const s = sapaan(v.kepada_nama), pt = isi(v.perusahaan, 'perusahaan');
      return {
        judul: 'Surat pengunduran diri' + (ada(v.nama) ? ' - ' + v.nama.trim() : ''),
        blok: [
          { j: 'kepala', baris: [['Hal', 'Pengunduran diri']], kanan: tempatTanggal(v) }, J(),
          tujuan(v), J(),
          P('Dengan hormat,'), J(),
          P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', baris: dataDiri(v), kiri: KIRI },
          P('dengan ini mengajukan pengunduran diri dari ' + pt + ', dengan hari terakhir bekerja pada ' + (hariTanggal(v.terakhir) || '....................') + '.' +
            (ada(v.alasan) ? ' Keputusan ini saya ambil karena ' + tanpaTitik(v.alasan) + '.' : '')), J(),
          P('Saya berterima kasih atas kesempatan dan pengalaman berharga selama bekerja di ' + pt + (ada(v.sejak) ? ' sejak ' + v.sejak.trim() : '') + '.' +
            (v.serah ? ' Sampai hari terakhir, saya akan tetap menjalankan tugas dengan baik dan membantu proses serah terima pekerjaan.' : '')), J(),
          P('Saya juga memohon maaf apabila selama bekerja terdapat kesalahan. Demikian surat ini saya sampaikan. Atas perhatian ' + s + ', saya ucapkan terima kasih.'), J(),
          { j: 'ttd', kolom: [{ atas: ['Hormat saya,'], nama: v.nama, gambar: g.ttd }] },
        ],
      };
    },
  },

  cuti: {
    nama: 'Surat permohonan cuti',
    kelompok: [
      grupDiri(),
      grupTujuan(),
      {
        judul: 'Cuti',
        medan: [
          pilih('jenis', 'Jenis cuti', [['cuti tahunan', 'Cuti tahunan'], ['cuti menikah', 'Cuti menikah'], ['cuti melahirkan', 'Cuti melahirkan'], ['cuti karena alasan penting', 'Cuti karena alasan penting'], ['cuti sakit', 'Cuti sakit']], 'cuti tahunan'),
          tgl('mulai', 'Mulai cuti', 14, { kerja: true }),
          tgl('selesai', 'Sampai tanggal', 18, { kerja: true }),
          pilih('hitung', 'Cara menghitung lama cuti', [['5', 'Hari kerja Senin sampai Jumat'], ['6', 'Hari kerja Senin sampai Sabtu'], ['0', 'Semua hari (kalender)']], '5'),
          area('keperluan', 'Keperluan (lanjutan kata "untuk")', 'menghadiri pernikahan saudara di Surabaya'),
          teks('pengganti', 'Pekerjaan ditangani oleh (opsional)', 'Sdr. Dimas Pratama'),
          teks('alamat_cuti', 'Alamat selama cuti (opsional)', ''),
          centang('setuju', 'Tambah kolom persetujuan atasan', false),
        ],
      },
      grupTempat(),
      grupTtd(),
    ],
    susun(v, g) {
      const s = sapaan(v.kepada_nama), hk = Number(v.hitung) || 0;
      const n = v.mulai ? jumlahHari(v.mulai, v.selesai || v.mulai, hk) : 0, satuan = hk ? 'hari kerja' : 'hari';
      const kapan = !v.mulai ? 'pada tanggal ....................' : n <= 1 && (!v.selesai || v.selesai === v.mulai) ? 'pada hari ' + hariTanggal(v.mulai) :
        'selama ' + angkaKurung(n) + ' ' + satuan + ', yaitu pada tanggal ' + rentangTanggal(v.mulai, v.selesai);
      const jenis = v.jenis || 'cuti tahunan';
      const tambahan = [];
      if (ada(v.pengganti)) tambahan.push('Selama cuti, pekerjaan saya akan ditangani oleh ' + tanpaTitik(v.pengganti) + '.');
      if (ada(v.alamat_cuti)) tambahan.push('Selama menjalani cuti, saya dapat dihubungi di alamat ' + tanpaTitik(v.alamat_cuti) + '.');
      const pemohon = { atas: ['Hormat saya,'], nama: v.nama, gambar: g.ttd };
      return {
        judul: 'Surat permohonan ' + jenis + (ada(v.nama) ? ' - ' + v.nama.trim() : ''),
        blok: [
          { j: 'kepala', baris: [['Hal', 'Permohonan ' + jenis]], kanan: tempatTanggal(v) }, J(),
          tujuan(v), J(),
          P('Dengan hormat,'), J(),
          P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', baris: dataDiri(v), kiri: KIRI },
          P('mengajukan permohonan ' + jenis + ' ' + kapan + ', untuk ' + isi(tanpaTitik(v.keperluan)) + '.' + (tambahan.length ? ' ' + tambahan.join(' ') : '')), J(),
          P('Demikian permohonan ini saya sampaikan. Atas perhatian dan persetujuan ' + s + ', saya ucapkan terima kasih.'), J(),
          v.setuju
            ? { j: 'ttd', kolom: [{ atas: ['Menyetujui,', isi(v.kepada_jabatan, 'Atasan langsung') + ','], nama: tanpaSapaan(v.kepada_nama), garis: true }, pemohon] }
            : { j: 'ttd', kolom: [pemohon] },
        ],
      };
    },
  },

  keterangan: {
    nama: 'Surat keterangan',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'PT SINAR HARAPAN MANDIRI', sub: 'Distributor Alat Tulis dan Perlengkapan Kantor', alamat: 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249' }),
      { judul: 'Judul dan nomor', medan: [teks('judul', 'Judul surat', 'SURAT KETERANGAN KERJA'), teks('nomor', 'Nomor surat', '045/SK-HRD/XII/2026')] },
      { judul: 'Yang menerangkan', medan: [teks('pej_nama', 'Nama', 'Hendra Wijaya'), teks('pej_jabatan', 'Jabatan', 'Manajer Personalia'), teks('pej_nip', 'NIP atau nomor pegawai (opsional)', '')] },
      {
        judul: 'Yang diterangkan',
        medan: [area('data', 'Data (satu baris "Label: isi")', 'Nama: Rina Kartika\nNIK karyawan: 2022.0317\nJabatan: Staf Administrasi\nAlamat: Jl. Merdeka No. 10, Banjarmasin', { baris: 5, bantuan: 'Contoh baris: Tempat, tanggal lahir: Banjarmasin, 14 Agustus 1998' })],
      },
      {
        judul: 'Isi keterangan',
        medan: [
          area('isi', 'Keterangan (lanjutan dari data di atas)', 'adalah benar karyawan PT Sinar Harapan Mandiri sejak 1 Maret 2022 sampai sekarang dengan jabatan terakhir Staf Administrasi. Selama bekerja, yang bersangkutan menunjukkan dedikasi dan kinerja yang baik.', { baris: 4 }),
          teks('keperluan', 'Keperluan (opsional)', 'persyaratan pengajuan kredit pemilikan rumah', { bantuan: 'Lanjutan kalimat "Surat keterangan ini diberikan untuk".' }),
        ],
      },
      grupTempat(),
      grupTtd('Tanda tangan yang menerangkan', 'Surat keterangan hanya sah bila ditandatangani pejabat atau pengurus yang berwenang.'),
    ],
    contohLain: [
      {
        nama: 'Keterangan domisili dari RT',
        nilai: {
          kop: true, kop_nama: 'RUKUN TETANGGA 005 RUKUN WARGA 002', kop_sub: 'KELURAHAN SUKAMAJU', kop_alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin', kop_kontak: '',
          judul: 'SURAT KETERANGAN DOMISILI', nomor: '012/RT.005/XII/2026', pej_nama: 'Mulyadi', pej_jabatan: 'Ketua RT 005', pej_nip: '',
          data: 'Nama: Ahmad Fauzi\nNIK: \nTempat, tanggal lahir: Banjarmasin, 2 Mei 1990\nJenis kelamin: Laki-laki\nPekerjaan: Karyawan swasta\nAlamat: Jl. Kenanga No. 25, RT 005 RW 002',
          isi: 'adalah benar warga kami yang berdomisili di alamat tersebut sejak tahun 2019 sampai sekarang.', keperluan: 'persyaratan pembukaan rekening bank',
        },
      },
      {
        nama: 'Keterangan kerja dari perusahaan',
        nilai: {
          kop: true, kop_nama: 'PT SINAR HARAPAN MANDIRI', kop_sub: 'Distributor Alat Tulis dan Perlengkapan Kantor', kop_alamat: 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249', kop_kontak: '',
          judul: 'SURAT KETERANGAN KERJA', nomor: '045/SK-HRD/XII/2026', pej_nama: 'Hendra Wijaya', pej_jabatan: 'Manajer Personalia', pej_nip: '',
          data: 'Nama: Rina Kartika\nNIK karyawan: 2022.0317\nJabatan: Staf Administrasi\nAlamat: Jl. Merdeka No. 10, Banjarmasin',
          isi: 'adalah benar karyawan PT Sinar Harapan Mandiri sejak 1 Maret 2022 sampai sekarang dengan jabatan terakhir Staf Administrasi. Selama bekerja, yang bersangkutan menunjukkan dedikasi dan kinerja yang baik.',
          keperluan: 'persyaratan pengajuan kredit pemilikan rumah',
        },
      },
    ],
    susun(v, g) {
      const data = bacaRincian(v.data).map(([k, x]) => [k, isi(x)]);
      const blok = [kop(v, g), v.kop ? J() : null,
        judulSurat(isi(v.judul, 'SURAT KETERANGAN')),
        ada(v.nomor) ? { j: 'p', isi: 'Nomor: ' + v.nomor.trim(), rata: 'c' } : null, J(),
        P('Yang bertanda tangan di bawah ini:'),
        { j: 'kv', baris: [['Nama', isi(v.pej_nama)], ['Jabatan', isi(v.pej_jabatan)]], kiri: KIRI, acuan: ['Nama', 'Jabatan'].concat(data.map(([k]) => k)) },
        P('dengan ini menerangkan bahwa:'),
        data.length ? { j: 'kv', baris: data, kiri: KIRI, acuan: ['Nama', 'Jabatan'].concat(data.map(([k]) => k)) } : null,
        P(isi(tanpaTitik(v.isi)) + '.'), J(),
        P((ada(v.keperluan) ? 'Surat keterangan ini diberikan untuk ' + tanpaTitik(v.keperluan) + '. ' : '') + 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.'), J(),
        { j: 'ttd', kolom: [{ atas: [tempatTanggal(v), isi(v.pej_jabatan, '') + ','], nama: v.pej_nama, garis: true, bawah: [ada(v.pej_nip) ? 'NIP ' + v.pej_nip.trim().replace(/^nip\.?\s*/i, '') : ''], gambar: g.ttd }] },
      ];
      return { judul: tanpaTitik(isi(v.judul, 'Surat keterangan')), blok };
    },
  },

  permohonan: {
    nama: 'Surat permohonan',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'KARANG TARUNA BINA REMAJA', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin' }),
      { judul: 'Nomor dan hal', medan: [teks('nomor', 'Nomor surat (opsional)', '015/KT-BR/XII/2026'), teks('lampiran', 'Lampiran (opsional)', '-'), teks('hal', 'Hal', 'Permohonan izin penggunaan lapangan')] },
      { judul: 'Ditujukan kepada', medan: [area('kepada', 'Kepada Yth.', 'Bapak Lurah Sukamaju\ndi tempat', { baris: 3 })] },
      {
        judul: 'Isi surat',
        medan: [
          area('pembuka', 'Paragraf pembuka', 'Sehubungan dengan rencana pertandingan persahabatan bola voli antar-RT, kami bermaksud memohon izin menggunakan lapangan Kelurahan Sukamaju pada:', { baris: 4 }),
          area('rincian', 'Rincian (opsional, satu baris "Label: isi")', 'Hari, tanggal: Minggu, 21 Desember 2026\nWaktu: 07.00 sampai 12.00 WITA\nTempat: Lapangan Kelurahan Sukamaju', { baris: 4 }),
          area('penutup', 'Paragraf penutup', 'Besar harapan kami Bapak berkenan memberikan izin. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.', { baris: 3 }),
        ],
      },
      grupTempat(),
      grupPenandaTangan({ ketua: 'Rizky Ananda', ketuaJabatan: 'Ketua', sekretaris: 'Dewi Lestari', mengetahui: 'Mulyadi', mengetahuiJabatan: 'Ketua RT 005' }),
    ],
    contohLain: [
      {
        nama: 'Permohonan magang (pribadi)',
        nilai: {
          kop: false, nomor: '', lampiran: '1 berkas', hal: 'Permohonan magang', kepada: 'Bapak/Ibu Pimpinan PT Sinar Harapan Mandiri\ndi tempat',
          pembuka: 'Saya, Nabila Putri, mahasiswa Program Studi Administrasi Bisnis, bermaksud mengajukan permohonan magang di perusahaan yang Bapak/Ibu pimpin dengan rincian sebagai berikut:',
          rincian: 'Waktu magang: 2 Februari sampai 30 April 2027\nBidang yang diminati: Administrasi dan keuangan',
          penutup: 'Sebagai bahan pertimbangan, saya lampirkan surat pengantar dari kampus dan daftar riwayat hidup. Atas perhatian dan kesempatan yang diberikan, saya ucapkan terima kasih.',
          ketua_nama: 'Nabila Putri', ketua_jabatan: '', ketua_nip: '', sekretaris_nama: '', mengetahui: false,
        },
      },
    ],
    susun(v, g) {
      const rinci = bacaRincian(v.rincian);
      const blok = [kop(v, g), v.kop ? J() : null,
        { j: 'kepala', baris: [['Nomor', v.nomor], ['Lampiran', v.lampiran], ['Hal', v.hal]].filter(([, x]) => ada(x)).map(([k, x]) => [k, x.trim()]), kanan: tempatTanggal(v) }, J(),
        tujuanBebas(v), J(),
        P('Dengan hormat,'), J(),
        P(isi(v.pembuka)),
        rinci.length ? { j: 'kv', baris: rinci, kiri: KIRI } : null, J(),
        P(isi(v.penutup)), J(),
        ...ttdOrganisasi(v, g),
      ];
      return { judul: ada(v.hal) ? v.hal.trim() : 'Surat permohonan', blok };
    },
  },

  undangan: {
    nama: 'Surat undangan',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'RUKUN TETANGGA 005 RUKUN WARGA 002', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin' }),
      { judul: 'Nomor dan hal', medan: [teks('nomor', 'Nomor surat (opsional)', '007/RT.005/XII/2026'), teks('lampiran', 'Lampiran (opsional)', '-'), teks('hal', 'Hal', 'Undangan rapat warga')] },
      { judul: 'Ditujukan kepada', medan: [area('kepada', 'Kepada Yth.', 'Bapak/Ibu Warga RT 005\ndi tempat', { baris: 3 })] },
      {
        judul: 'Acara',
        medan: [
          area('pembuka', 'Paragraf pembuka', 'Mengharap kehadiran Bapak/Ibu pada rapat warga yang akan dilaksanakan pada:', { baris: 3 }),
          tgl('hari', 'Tanggal acara', 7),
          teks('waktu', 'Waktu', '19.30 WITA sampai selesai'),
          teks('tempat', 'Tempat', 'Rumah Ketua RT 005, Jl. Kenanga No. 3'),
          area('acara', 'Acara (satu baris untuk satu acara)', 'Pembahasan iuran kebersihan\nPersiapan kerja bakti akhir tahun\nLain-lain', { baris: 3 }),
          area('penutup', 'Paragraf penutup', 'Mengingat pentingnya acara tersebut, kami mengharapkan kehadiran Bapak/Ibu tepat waktu. Atas perhatiannya, kami ucapkan terima kasih.', { baris: 3 }),
        ],
      },
      grupTempat(),
      grupPenandaTangan({ ketua: 'Mulyadi', ketuaJabatan: 'Ketua RT 005', sekretaris: 'Siti Rahmah', sekretarisJabatan: 'Sekretaris', mengetahui: '', mengetahuiJabatan: 'Ketua RW 002' }),
    ],
    susun(v, g) {
      const acara = butir(v.acara);
      const teksAcara = acara.length > 1 ? acara.map((a, i) => (i + 1) + '. ' + a).join('\n') : isi(acara[0]);
      const blok = [kop(v, g), v.kop ? J() : null,
        { j: 'kepala', baris: [['Nomor', v.nomor], ['Lampiran', v.lampiran], ['Hal', v.hal]].filter(([, x]) => ada(x)).map(([k, x]) => [k, x.trim()]), kanan: tempatTanggal(v) }, J(),
        tujuanBebas(v), J(),
        P('Dengan hormat,'), J(),
        P(isi(v.pembuka)),
        { j: 'kv', baris: [['Hari, tanggal', hariTanggal(v.hari) || TITIK], ['Waktu', isi(v.waktu)], ['Tempat', isi(v.tempat)], ['Acara', teksAcara]], kiri: KIRI }, J(),
        P(isi(v.penutup)), J(),
        ...ttdOrganisasi(v, g),
      ];
      return { judul: ada(v.hal) ? v.hal.trim() : 'Surat undangan', blok };
    },
  },

  kuitansi: {
    nama: 'Kuitansi',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      {
        judul: 'Isi kuitansi',
        medan: [
          teks('nomor', 'Nomor kuitansi', 'KW-012/XII/2026'),
          teks('dari', 'Sudah terima dari', 'Budi Santoso'),
          uang('jumlah', 'Jumlah uang', '5500000'),
          area('untuk', 'Untuk pembayaran', 'Sewa kios nomor 12 untuk bulan Januari 2027', { baris: 2 }),
          pilih('gaya', 'Gaya terbilang', [['judul', 'Lima Juta Rupiah'], ['kalimat', 'Lima juta rupiah'], ['besar', 'LIMA JUTA RUPIAH']], 'judul'),
          centang('pagar', 'Beri tanda # di awal dan akhir terbilang', true),
        ],
      },
      {
        judul: 'Penerima uang',
        medan: [
          teks('penerima', 'Nama penerima', 'Nurhayati'),
          teks('penerima_jabatan', 'Keterangan penerima (opsional)', 'Pemilik kios'),
          pilih('meterai', 'Tempat meterai', [['otomatis', 'Otomatis (di atas Rp5 juta)'], ['ya', 'Selalu tampilkan'], ['tidak', 'Jangan tampilkan']], 'otomatis'),
        ],
      },
      { judul: 'Nama usaha (opsional)', medan: [teks('usaha_nama', 'Nama usaha', ''), teks('usaha_alamat', 'Alamat usaha', '')] },
      grupTempat(),
      { judul: 'Cetak', medan: [pilih('rangkap', 'Jumlah kuitansi per halaman', [['1', '1 kuitansi'], ['2', '2 kuitansi (asli dan salinan)'], ['3', '3 kuitansi']], '2')] },
      grupTtd('Tanda tangan penerima'),
    ],
    susun(v, g) {
      const n = bacaUang(v.jumlah);
      let tb = n != null ? terbilangRupiah(n, v.gaya || 'judul') : '';
      if (tb && v.pagar) tb = '# ' + tb + ' #';
      const jumlahTeks = n != null ? rupiah(n) + (Math.round(n * 100) % 100 ? '' : ',-') : '';
      const meterai = v.meterai === 'ya' || (v.meterai !== 'tidak' && n != null && n > 5000000);
      const satu = {
        j: 'kuitansi', judul: 'KUITANSI', nomor: v.nomor, dari: v.dari, terbilang: tb, untuk: v.untuk, jumlah: jumlahTeks, tempatTanggal: tempatTanggal(v),
        peran: 'Yang menerima,', nama: v.penerima, jabatan: v.penerima_jabatan, meterai, gambar: g.ttd, usaha: { nama: v.usaha_nama, alamat: v.usaha_alamat },
      };
      const blok = [];
      for (let i = 0; i < (Number(v.rangkap) || 1); i++) { if (i) blok.push({ j: 'potong' }); blok.push(satu); }
      return { judul: 'Kuitansi' + (ada(v.nomor) ? ' ' + v.nomor.trim() : ''), blok, meterai, jumlah: n };
    },
  },

  nota: {
    nama: 'Nota',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      { judul: 'Toko atau usaha', medan: [teks('toko', 'Nama toko', 'TOKO BERKAH JAYA'), teks('toko_alamat', 'Alamat', 'Jl. Veteran No. 88, Banjarmasin'), teks('toko_kontak', 'Telepon atau WhatsApp (opsional)', ''), { id: 'logo', jenis: 'logo', label: 'Logo (opsional)' }] },
      { judul: 'Nota', medan: [teks('nomor', 'Nomor nota', 'NT-0123'), teks('pembeli', 'Nama pembeli', 'Bapak Andi Saputra'), teks('pembeli_alamat', 'Alamat pembeli (opsional)', '')] },
      {
        judul: 'Barang',
        medan: [
          {
            id: 'barang', jenis: 'barang', label: 'Daftar barang',
            contoh: [
              { nama: 'Kertas HVS A4 70 gram', qty: '5', satuan: 'rim', harga: '52000' },
              { nama: 'Tinta printer hitam', qty: '2', satuan: 'botol', harga: '35000' },
              { nama: 'Map plastik', qty: '20', satuan: 'lembar', harga: '2500' },
            ],
          },
          uang('diskon', 'Potongan harga (opsional)', ''),
          uang('biaya', 'Ongkos kirim atau biaya lain (opsional)', ''),
          uang('dp', 'Uang muka yang sudah dibayar (opsional)', ''),
          centang('terbilang', 'Tulis total dengan huruf (terbilang)', true),
          area('catatan', 'Catatan (opsional)', 'Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan.', { baris: 2 }),
        ],
      },
      { judul: 'Tempat, tanggal, dan penanda tangan', medan: [teks('kota', 'Kota', 'Banjarmasin'), tgl('tanggal', 'Tanggal nota', 0), teks('penjual', 'Nama penjual atau kasir (opsional)', '')] },
      grupTtd('Tanda tangan penjual'),
    ],
    susun(v, g) {
      const rows = (v.barang || []).filter((r) => ada(r.nama) || ada(r.harga));
      let sub = 0;
      const baris2 = rows.map((r, i) => {
        const q = bacaUang(r.qty), h = bacaUang(r.harga);
        const j = q != null && h != null ? Math.round(q * h * 100) / 100 : null;
        if (j != null) sub += j;
        const qt = q != null ? String(q).replace('.', ',') + (ada(r.satuan) ? ' ' + r.satuan.trim() : '') : '';
        return [String(i + 1), String(r.nama || ''), qt, h != null ? uangPolos(h) : '', j != null ? uangPolos(j) : ''];
      });
      const diskon = bacaUang(v.diskon) || 0, biaya = bacaUang(v.biaya) || 0, dp = bacaUang(v.dp) || 0;
      const total = Math.max(0, sub - diskon + biaya);
      const kaki = [];
      if (diskon || biaya) kaki.push(['Jumlah', uangPolos(sub)]);
      if (diskon) kaki.push(['Potongan', '-' + uangPolos(diskon)]);
      if (biaya) kaki.push(['Biaya lain', uangPolos(biaya)]);
      kaki.push(['Total', uangPolos(total)]);
      if (dp) { kaki.push(['Uang muka', uangPolos(dp)]); kaki.push(['Sisa pembayaran', uangPolos(Math.max(0, total - dp))]); }
      const blok = [
        { j: 'kop', logo: g.logo || null, baris: [{ t: v.toko, ukuran: 'besar', b: true }, { t: v.toko_alamat }, { t: v.toko_kontak }] }, J(0.6),
        { j: 'p', isi: [{ t: 'NOTA', b: true }], rata: 'c', s: 3, kw: true }, J(0.4),
        { j: 'kepala', baris: [['Nomor', isi(v.nomor, '..........')], ['Kepada', isi(v.pembeli)]].concat(ada(v.pembeli_alamat) ? [['Alamat', v.pembeli_alamat.trim()]] : []), kanan: tempatTanggal(v) }, J(0.6),
        {
          j: 'tabel', kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: 'Nama barang', lebar: 41, rata: 'l' }, { judul: 'Banyak', lebar: 16, rata: 'c' }, { judul: 'Harga (Rp)', lebar: 17, rata: 'r' }, { judul: 'Jumlah (Rp)', lebar: 19, rata: 'r' }],
          baris: baris2.length ? baris2 : [['', '', '', '', '']], kaki,
        },
      ];
      if (v.terbilang && total > 0) blok.push(J(0.4), { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(total, 'kalimat'), i: true }] });
      if (ada(v.catatan)) blok.push(J(0.4), { j: 'p', isi: 'Catatan: ' + v.catatan.trim(), s: -1 });
      blok.push(J(), { j: 'ttd', kolom: [{ atas: ['Tanda terima,'], nama: tanpaSapaan(v.pembeli), kurung: true, tebal: false }, { atas: ['Hormat kami,'], nama: ada(v.penjual) ? v.penjual : '', kurung: true, tebal: false, gambar: g.ttd }] });
      return { judul: 'Nota' + (ada(v.nomor) ? ' ' + v.nomor.trim() : ''), blok, total };
    },
  },

  invoice: {
    nama: 'Invoice',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1, huruf: 'sans' },
    kelompok: [
      { judul: 'Yang menagih', medan: [teks('usaha', 'Nama usaha atau namamu', 'CV Banua Kreatif'), teks('usaha_alamat', 'Alamat', 'Jl. Tanjung Selatan No. 17, Murung Pudak, Tabalong'), teks('usaha_kontak', 'Telepon, surel, atau NPWP (opsional)', 'WA 0812-3456-7890, halo@contoh.id'), { id: 'logo', jenis: 'logo', label: 'Logo (opsional)' }] },
      { judul: 'Ditagihkan kepada', medan: [teks('klien', 'Nama pelanggan atau perusahaan', 'PT Sinar Harapan Mandiri'), area('klien_alamat', 'Alamat (opsional)', 'Jl. Veteran No. 88, Banjarmasin', { baris: 2 }), teks('klien_up', 'Untuk perhatian (opsional)', 'Ibu Rina Kartika, Bagian Keuangan')] },
      { judul: 'Nomor dan tanggal', medan: [
        teks('nomor', 'Nomor invoice', 'INV/2026/12/001', { bantuan: 'Nomor sebaiknya berurutan dan tidak pernah dipakai dua kali.' }), tgl('tanggal', 'Tanggal invoice', 0),
        pilih('tempo', 'Jatuh tempo', [['0', 'Saat invoice diterima'], ['7', '7 hari'], ['14', '14 hari'], ['30', '30 hari'], ['60', '60 hari'], ['tgl', 'Pilih tanggal sendiri']], '14'),
        tgl('tempo_tgl', 'Tanggal jatuh tempo', 14, { tampil: (v) => v.tempo === 'tgl' }), teks('po', 'Nomor pesanan atau PO (opsional)', ''),
      ] },
      { judul: 'Rincian tagihan', medan: [
        { id: 'barang', jenis: 'barang', label: 'Barang atau jasa', labelKolom: { nama: 'Uraian' }, contoh: [{ nama: 'Desain logo dan panduan pemakaian', qty: '1', satuan: 'paket', harga: '1500000' }, { nama: 'Pengelolaan media sosial, Desember 2026', qty: '1', satuan: 'bulan', harga: '2000000' }, { nama: 'Cetak brosur A5 dua sisi', qty: '500', satuan: 'lembar', harga: '900' }] },
        uang('diskon', 'Potongan harga (opsional)', ''), uang('biaya', 'Ongkos kirim atau biaya lain (opsional)', ''),
        pilih('ppn', 'PPN', [['tidak', 'Tanpa PPN'], ['ya', 'Tambahkan PPN (12% dari 11/12 harga)']], 'tidak', { bantuan: 'Hanya Pengusaha Kena Pajak yang boleh memungut PPN, dan wajib membuat faktur pajak.' }),
        uang('dp', 'Sudah dibayar atau uang muka (opsional)', ''), centang('terbilang', 'Tulis jumlah dengan huruf (terbilang)', true),
      ] },
      { judul: 'Cara membayar', medan: [area('bayar', 'Rekening tujuan, satu keterangan per baris', 'Bank: Bank Contoh\nNomor rekening: 000-000-0000\nAtas nama: CV Banua Kreatif', { baris: 3 }), area('catatan', 'Catatan (opsional)', 'Cantumkan nomor invoice pada keterangan transfer.', { baris: 2 })] },
      { judul: 'Penanda tangan', medan: [teks('kota', 'Kota', 'Tanjung'), teks('penagih', 'Nama', 'Dewi Lestari'), teks('penagih_jabatan', 'Jabatan (opsional)', 'Bagian Keuangan')] },
      grupTtd(),
    ],
    susun(v, g) {
      const rows = (v.barang || []).filter((r) => ada(r.nama) || ada(r.harga));
      let sub = 0;
      const isiTabel = rows.map((r, i) => {
        const q = bacaUang(r.qty), h = bacaUang(r.harga), j = q != null && h != null ? Math.round(q * h * 100) / 100 : null;
        if (j != null) sub += j;
        return [String(i + 1), String(r.nama || ''), q != null ? String(q).replace('.', ',') + (ada(r.satuan) ? ' ' + r.satuan.trim() : '') : '', h != null ? uangPolos(h) : '', j != null ? uangPolos(j) : ''];
      });
      const diskon = bacaUang(v.diskon) || 0, biaya = bacaUang(v.biaya) || 0, dp = bacaUang(v.dp) || 0, dasar = Math.max(0, sub - diskon + biaya);
      const ppn = v.ppn === 'ya' ? Math.floor(dasar * 11 / 12 * 0.12 + 1e-6) : 0, total = dasar + ppn, sisa = Math.max(0, total - dp), kaki = [];
      if (diskon || biaya || ppn) kaki.push(['Jumlah', uangPolos(sub)]);
      if (diskon) kaki.push(['Potongan', '-' + uangPolos(diskon)]);
      if (biaya) kaki.push(['Biaya lain', uangPolos(biaya)]);
      if (ppn) kaki.push(['PPN (12% x 11/12)', uangPolos(ppn)]);
      kaki.push(['Total', uangPolos(total)]);
      if (dp) kaki.push(['Sudah dibayar', '-' + uangPolos(dp)], ['Sisa tagihan', uangPolos(sisa)]);
      const tempo = v.tempo === 'tgl' ? tanggal(v.tempo_tgl) : v.tempo === '0' ? 'saat invoice diterima' : v.tanggal ? tanggal(keIso(new Date(new Date(v.tanggal + 'T12:00:00').getTime() + Number(v.tempo || 0) * 864e5))) : '';
      const tagih = dp ? sisa : total, bayar = bacaRincian(v.bayar);
      const blok = [
        { j: 'kop', logo: g.logo || null, baris: [{ t: v.usaha, ukuran: 'besar', b: true }, { t: v.usaha_alamat }, { t: v.usaha_kontak }] }, J(0.8),
        { j: 'p', isi: [{ t: 'INVOICE', b: true }], s: 7, kw: true }, J(0.4),
        { j: 'kepala', baris: [['Nomor', isi(v.nomor, '..........')], ['Tanggal', tanggal(v.tanggal) || '....................'], ['Jatuh tempo', [{ t: tempo || '....................', b: true }]]].concat(ada(v.po) ? [['Nomor pesanan', v.po.trim()]] : []) }, J(0.7),
        { j: 'p', isi: 'Ditagihkan kepada:', kw: true }, { j: 'p', isi: [{ t: isi(v.klien), b: true }], kw: true },
      ];
      if (ada(v.klien_alamat)) blok.push({ j: 'p', isi: v.klien_alamat.trim() });
      if (ada(v.klien_up)) blok.push({ j: 'p', isi: 'u.p. ' + v.klien_up.trim() });
      blok.push(J(0.7), { j: 'tabel', ulangJudul: true, kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: 'Uraian', lebar: 43, rata: 'l' }, { judul: 'Banyak', lebar: 15, rata: 'c' }, { judul: 'Harga (Rp)', lebar: 17, rata: 'r' }, { judul: 'Jumlah (Rp)', lebar: 18, rata: 'r' }], baris: isiTabel.length ? isiTabel : [['', '', '', '', '']], kaki });
      if (v.terbilang && tagih > 0) blok.push(J(0.4), { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(tagih, 'kalimat'), i: true }] });
      if (bayar.length) blok.push(J(0.8), { j: 'p', isi: [{ t: 'Pembayaran', b: true }], kw: true }, { j: 'kv', baris: bayar });
      if (ada(v.catatan)) blok.push(J(0.5), { j: 'p', isi: 'Catatan: ' + v.catatan.trim(), s: -1 });
      blok.push(J(), { j: 'ttd', kolom: [{ atas: [tempatTanggal(v), 'Hormat kami,'], nama: v.penagih, gambar: g.ttd, garis: true, bawah: [v.penagih_jabatan] }] });
      return { judul: 'Invoice' + (ada(v.nomor) ? ' ' + v.nomor.trim() : ''), blok, total };
    },
  },

  // ================================================================ sekolah dan undangan
  'cover-makalah': {
    nama: 'Cover makalah',
    margin: { atas: 3.5, kanan: 3, bawah: 3, kiri: 4 },
    tampilan: { ukuran: 12, spasi: 1.15 },
    contohUtama: { id: 'kuliah', nama: 'Makalah kuliah' },
    contohLain: [
      { id: 'sekolah', nama: 'Makalah sekolah', nilai: { judul: 'Pencemaran Sungai Tabalong dan Cara Mengatasinya', jenis_teks: 'MAKALAH', keterangan: 'Disusun untuk memenuhi tugas mata pelajaran Biologi', pembimbing_label: 'Guru pembimbing', pembimbing: 'Ibu Siti Aminah, S.Pd.', penyusun: 'Ahmad Fauzi\nNur Hidayah\nRizky Maulana', kelas: 'Kelas X-2', lembaga: 'SMA Negeri 1 Contoh', kota: 'Tanjung', tahun: '2027' } },
      { id: 'kkn', nama: 'Laporan kegiatan', nilai: { judul: 'Laporan Pelaksanaan Kuliah Kerja Nyata Desa Contoh', jenis_teks: 'LAPORAN', keterangan: 'Disusun sebagai pertanggungjawaban pelaksanaan kegiatan', pembimbing_label: 'Dosen pembimbing lapangan', pembimbing: 'Dr. Hendra Wijaya, M.Si.', penyusun: 'Kelompok 7', kelas: '', lembaga: 'LEMBAGA PENELITIAN DAN PENGABDIAN KEPADA MASYARAKAT\nUNIVERSITAS CONTOH', kota: 'BANJARMASIN', tahun: '2027' } },
    ],
    kelompok: [
      { judul: 'Judul', medan: [area('judul', 'Judul makalah', 'Peran Teknologi Informasi dalam Pelayanan Publik di Desa', { baris: 2 }), centang('kapital', 'Judul dengan huruf kapital semua', true), teks('jenis_teks', 'Jenis tulisan', 'MAKALAH', { bantuan: 'Misalnya makalah, laporan praktikum, proposal, atau resensi.' }), area('keterangan', 'Keterangan tugas', 'Diajukan untuk memenuhi tugas mata kuliah Sistem Informasi Manajemen', { baris: 2 })] },
      { judul: 'Dosen atau guru', medan: [pilih('pembimbing_label', 'Sebutan', ['Dosen pengampu', 'Dosen pembimbing', 'Dosen pembimbing lapangan', 'Guru pembimbing', 'Guru mata pelajaran'].map((x) => [x, x]), 'Dosen pengampu'), area('pembimbing', 'Nama lengkap dengan gelar', 'Dr. Hendra Wijaya, M.Kom.', { baris: 1, bantuan: 'Kalau lebih dari satu, tulis satu nama per baris.' })] },
      { judul: 'Logo', medan: [{ id: 'logo', jenis: 'logo', label: 'Logo kampus atau sekolah' }, pilih('logo_tinggi', 'Tinggi logo', [['3.5', '3,5 cm'], ['4.5', '4,5 cm'], ['5.5', '5,5 cm']], '4.5')] },
      { judul: 'Penyusun', medan: [area('penyusun', 'Nama penyusun, satu per baris', 'Rina Kartika; 2210512034\nAndi Saputra; 2210512041\nNurhayati; 2210512057', { baris: 4, bantuan: 'NIM atau NIS ditulis sesudah titik koma. Daftar dari Excel juga bisa ditempel.' }), teks('kelas', 'Kelas atau kelompok (opsional)', '')] },
      { judul: 'Kampus atau sekolah', medan: [area('lembaga', 'Program studi, fakultas, dan nama kampus', 'PROGRAM STUDI TEKNIK INFORMATIKA\nFAKULTAS TEKNOLOGI INFORMASI\nUNIVERSITAS CONTOH', { baris: 3 }), teks('kota', 'Kota', 'BANJARMASIN'), teks('tahun', 'Tahun', '2027')] },
    ],
    susun(v, g) {
      const tengah = (t, o = {}) => ({ j: 'p', isi: [{ t, b: o.b }], rata: 'c', s: o.s || 0 }), judul = isi(v.judul, 'JUDUL MAKALAH');
      const orang = String(v.penyusun || '').split('\n').map((l) => l.split(/\t|;|\|/).map((x) => x.trim()).filter(Boolean)).filter((x) => x.length), lembaga = String(v.lembaga || '').split('\n').map((x) => x.trim()).filter(Boolean);
      const blok = [tengah(v.kapital ? judul.toUpperCase() : judul, { b: true, s: 3 }), { j: 'lentur', bagi: 0.8 }];
      if (ada(v.jenis_teks)) blok.push(tengah(v.jenis_teks.trim(), { b: true, s: 1 }), J(0.5));
      if (ada(v.keterangan)) blok.push(tengah(v.keterangan.trim()), J(0.7));
      if (ada(v.pembimbing)) blok.push(tengah(v.pembimbing_label + ':'), ...v.pembimbing.split('\n').filter(ada).map((x) => tengah(x.trim(), { b: true })));
      blok.push({ j: 'lentur' });
      if (g.logo) blok.push({ j: 'lambang', im: g.logo, tinggi: Number(v.logo_tinggi) || 4.5, lebar: 9 }, { j: 'lentur' });
      if (orang.length) blok.push(tengah('Disusun oleh:'), J(0.3), ...orang.map((o) => tengah(o[0] + (o[1] ? ' (' + o.slice(1).join(', ') + ')' : ''), { b: true })));
      if (ada(v.kelas)) blok.push(tengah(v.kelas.trim()));
      blok.push({ j: 'lentur', bagi: 1.2 }, ...lembaga.map((x) => tengah(x, { b: true, s: 1 })));
      if (ada(v.kota)) blok.push(tengah(v.kota.trim(), { b: true, s: 1 }));
      if (ada(v.tahun)) blok.push(tengah(v.tahun.trim(), { b: true, s: 1 }));
      return { judul: 'Cover ' + judul.replace(/\s+/g, ' ').slice(0, 60), blok, info: g.logo ? '' : 'Logo belum dipasang, unggah di bagian Logo' };
    },
  },
  'label-undangan': {
    nama: 'Label undangan',
    banyakHalaman: true,
    margin: (v, tm) => { const L = lembarLabel(v, tm); return { atas: L.atas, bawah: 0, kiri: L.kiri, kanan: 0 }; },
    kertasKhusus: (v) => { const L = lembarLabel(v); return L.kw ? { w: L.kw / 2.54 * 72, h: L.kh / 2.54 * 72, nama: 'lembar label ' + String(L.kw).replace('.', ',') + ' x ' + String(L.kh).replace('.', ',') + ' cm' } : null; },
    tampilan: { ukuran: 11, spasi: 1, huruf: 'sans' },
    kelompok: [
      { judul: 'Penerima', medan: [
        area('penerima', 'Nama penerima, satu per baris', 'Bapak Ahmad Fauzi dan Keluarga\nIbu Hj. Siti Aminah; Jl. Ir. P.H.M. Noor No. 12, Tanjung\nBapak Hendra Wijaya\nRina Kartika dan Suami\nBapak Budi Santoso dan Keluarga; RT 05 Kelurahan Mabuun\nIbu Nurhayati\nTeman-teman Kelas XII IPA 2\nBapak Kepala Desa Contoh\nAndi Saputra dan Pasangan\nBapak H. Muhammad Yusuf\nIbu Dewi Lestari\nKeluarga Besar Bapak Rahman\nBapak Joko Susilo dan Keluarga\nIbu Kartini', { baris: 9, bantuan: 'Tempel saja dari Excel atau WhatsApp. Alamat ditulis sesudah titik koma, atau di kolom kedua Excel.' }),
        teks('awal', 'Tulisan di atas nama', 'Kepada Yth.'), teks('akhir', 'Tulisan di bawah nama kalau tanpa alamat', 'di Tempat'), centang('tebal', 'Nama ditebalkan', true),
      ] },
      { judul: 'Kertas label', medan: [
        pilih('jenis', 'Jenis kertas', [['103', 'Label nomor 103: 12 per lembar, 64 x 32 mm'], ['121', 'Label nomor 121: 10 per lembar, 75 x 38 mm'], ['polos', 'Kertas biasa atau stiker A4/F4, digunting sendiri'], ['sendiri', 'Atur ukuran sendiri']], '103'),
        teks('mulai', 'Mulai dari label ke-', '1', { inputmode: 'numeric', bantuan: 'Kalau sebagian label di lembar pertama sudah terpakai.' }), centang('garis', 'Cetak garis tepi (untuk uji cetak atau digunting)', false),
        teks('geser_x', 'Geser ke kanan (mm)', '0', { inputmode: 'numeric', bantuan: 'Isi angka minus untuk menggeser ke kiri.', tampil: (v) => v.jenis !== 'sendiri' }), teks('geser_y', 'Geser ke bawah (mm)', '0', { inputmode: 'numeric', tampil: (v) => v.jenis !== 'sendiri' }),
        ...[['kw', 'Lebar lembar (cm)', '21'], ['kh', 'Tinggi lembar (cm)', '16,5'], ['lw', 'Lebar satu label (cm)', '6,4'], ['lh', 'Tinggi satu label (cm)', '3,2'], ['kolom', 'Jumlah label mendatar', '3'], ['baris', 'Jumlah label menurun', '4'], ['kiri', 'Jarak dari tepi kiri (cm)', '0,5'], ['atas', 'Jarak dari tepi atas (cm)', '0,5'], ['jx', 'Jarak antarlabel mendatar (cm)', '0,3'], ['jy', 'Jarak antarlabel menurun (cm)', '0,3']].map(([k, l, c]) => teks('l_' + k, l, c, { inputmode: 'decimal', tampil: (v) => v.jenis === 'sendiri' })),
      ] },
    ],
    susun(v, g) {
      const L = lembarLabel(v, { kertas: g.kertas }), lewati = Math.min(L.kolom * L.baris - 1, Math.max(0, (parseInt(v.mulai, 10) || 1) - 1));
      const orang = String(v.penerima || '').split('\n').map((l) => l.split(/\t|;|\|/).map((x) => x.trim()).filter(Boolean)).filter((x) => x.length);
      const daftar = Array(lewati).fill(null).concat((orang.length ? orang : [['....................']]).map((o) => [ada(v.awal) ? { t: v.awal.trim(), s: -1 } : null, { t: o[0], b: !!v.tebal, s: 1 }, o[1] ? { t: o.slice(1).join(', '), s: -1 } : ada(v.akhir) ? { t: v.akhir.trim(), s: -1 } : null].filter(Boolean)));
      const per = L.kolom * L.baris, blok = [];
      for (let i = 0; i < daftar.length; i += per) { if (i) blok.push({ j: 'putus' }); blok.push({ j: 'label', kolom: L.kolom, w: L.lw, h: L.lh, jx: L.jx, jy: L.jy, garis: !!v.garis, isi: daftar.slice(i, i + per) }); }
      return { judul: 'Label undangan', blok, info: orang.length + ' nama, ' + per + ' label per lembar' };
    },
  },

  // ================================================================ naskah dinas ASN
  'nota-dinas': {
    nama: 'Nota dinas',
    contohUtama: { id: 'persetujuan-kegiatan', nama: 'Permohonan persetujuan kegiatan' },
    contohLain: [
      {
        id: 'undangan-rapat', nama: 'Undangan rapat internal',
        nilai: {
          kepada: 'Para Kepala Bidang dan Kepala Subbagian', dari: 'Sekretaris Dinas Komunikasi dan Informatika', tembusan: 'Kepala Dinas Komunikasi dan Informatika',
          nomor: '003/ND/Diskominfo/I/2027', sifat: 'Segera', lampiran: '-', hal: 'Undangan rapat evaluasi kegiatan',
          isi: 'Dalam rangka evaluasi pelaksanaan kegiatan triwulan IV Tahun 2026, kami mengundang Saudara menghadiri rapat yang akan dilaksanakan pada:\n1. Hari, tanggal: Kamis, 7 Januari 2027.\n2. Waktu: pukul 09.00 WITA sampai selesai.\n3. Tempat: Ruang Rapat Dinas Komunikasi dan Informatika.\n4. Acara: evaluasi realisasi kegiatan dan rencana kerja triwulan I Tahun 2027.\nMohon membawa data realisasi fisik dan keuangan bidang masing-masing. Apabila berhalangan hadir, mohon menugaskan pejabat atau pegawai yang membidangi.\nAtas perhatian dan kehadiran Saudara diucapkan terima kasih.',
          pej_jabatan: 'Sekretaris', pej_nama: 'Budi Santoso, S.Sos., M.AP.', pej_pangkat: 'Pembina (IV/a)', pej_nip: '',
        },
      },
      {
        id: 'penyampaian-laporan', nama: 'Penyampaian laporan kegiatan',
        nilai: {
          nomor: '021/ND/Diskominfo/I/2027', hal: 'Penyampaian laporan bimbingan teknis keamanan informasi',
          isi: 'Menindaklanjuti nota dinas Nomor 045/ND/Diskominfo/XII/2026 tentang permohonan persetujuan bimbingan teknis keamanan informasi, dengan hormat kami laporkan hal-hal sebagai berikut:\n1. Kegiatan dilaksanakan pada Kamis, 21 Januari 2027, di Aula Dinas Komunikasi dan Informatika.\n2. Peserta yang hadir berjumlah 38 dari 40 orang operator yang diundang.\n3. Peserta menyepakati penggantian kata sandi akun aplikasi paling lambat Jumat, 29 Januari 2027.\nLaporan lengkap dan daftar hadir kami sampaikan dalam lampiran.\nDemikian disampaikan, atas perhatian dan arahan Bapak diucapkan terima kasih.',
        },
      },
      {
        id: 'permintaan-data', nama: 'Permintaan data ke bidang lain',
        nilai: {
          kepada: 'Para Kepala Bidang', dari: 'Kepala Subbagian Perencanaan dan Keuangan', tembusan: 'Sekretaris Dinas Komunikasi dan Informatika',
          nomor: '005/ND/Diskominfo/I/2027', sifat: 'Segera', lampiran: '1 (satu) lembar', hal: 'Permintaan data capaian kinerja Tahun 2026',
          isi: 'Sehubungan dengan penyusunan Laporan Kinerja Tahun 2026, kami mohon bantuan Saudara menyampaikan data sebagai berikut:\n1. Realisasi indikator kinerja bidang beserta bukti dukungnya.\n2. Realisasi anggaran setiap subkegiatan.\n3. Kendala, solusi, dan rencana tindak lanjut.\nData diisi pada format terlampir dan kami harapkan sudah diterima paling lambat Jumat, 15 Januari 2027.\nAtas kerja sama Saudara diucapkan terima kasih.',
          pej_jabatan: 'Kepala Subbagian Perencanaan dan Keuangan', pej_nama: 'Siti Aminah, S.E.', pej_pangkat: 'Penata (III/c)', pej_nip: '',
        },
      },
      {
        id: 'permohonan-barang', nama: 'Permohonan pengadaan barang',
        nilai: {
          kepada: 'Sekretaris Dinas Komunikasi dan Informatika', tembusan: '', nomor: '009/ND/Diskominfo/I/2027', hal: 'Permohonan pengadaan laptop',
          isi: 'Dua unit laptop yang dipakai untuk pelayanan di Bidang Persandian dan Keamanan Informasi rusak, dan biaya perbaikannya mendekati harga unit baru. Agar pelayanan tetap berjalan, kami mohon pengadaan barang sebagai berikut:\n1. Laptop: 2 unit.\n2. Tetikus nirkabel: 2 buah.\n3. Tas laptop: 2 buah.\nPengadaan dapat dibebankan pada anggaran bidang Tahun Anggaran 2027. Hasil pemeriksaan kerusakan kami sampaikan dalam lampiran.\nDemikian disampaikan, atas perhatian dan persetujuan Bapak diucapkan terima kasih.',
        },
      },
      {
        id: 'usulan-surat-tugas', nama: 'Usulan surat tugas',
        nilai: {
          nomor: '012/ND/Diskominfo/I/2027', sifat: 'Segera', lampiran: '1 (satu) lembar', hal: 'Usulan penerbitan surat tugas',
          isi: 'Menindaklanjuti undangan Dinas Komunikasi dan Informatika Provinsi tentang rapat koordinasi keamanan informasi, kami mengusulkan pegawai berikut untuk ditugaskan:\n1. Rina Kartika, S.Kom., M.T., Kepala Bidang Persandian dan Keamanan Informasi.\n2. Dimas Prasetyo, S.Kom., Pranata Komputer Ahli Pertama.\nRapat dilaksanakan pada Selasa dan Rabu, 26 dan 27 Januari 2027. Biaya perjalanan dinas dibebankan pada anggaran bidang, dan surat undangan kami lampirkan.\nApabila Bapak berkenan, kami mohon diterbitkan surat tugas. Atas perhatian dan persetujuan Bapak diucapkan terima kasih.',
        },
      },
    ],
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(),
      {
        judul: 'Kepala nota dinas',
        medan: [
          teks('kepada', 'Yth.', 'Kepala Dinas Komunikasi dan Informatika'),
          teks('dari', 'Dari', 'Kepala Bidang Persandian dan Keamanan Informasi'),
          area('tembusan', 'Tembusan (opsional, satu baris satu pihak)', 'Sekretaris Dinas Komunikasi dan Informatika', { baris: 2 }),
          tgl('tanggal', 'Tanggal', 0),
          teks('nomor', 'Nomor', '045/ND/Diskominfo/XII/2026', { bantuan: 'Ikuti format penomoran dan kode klasifikasi arsip di instansimu.' }),
          pilih('sifat', 'Sifat', [['Biasa', 'Biasa'], ['Segera', 'Segera'], ['Sangat Segera', 'Sangat segera'], ['Rahasia', 'Rahasia']], 'Biasa'),
          teks('lampiran', 'Lampiran', '1 (satu) berkas'),
          teks('hal', 'Hal', 'Permohonan persetujuan bimbingan teknis keamanan informasi'),
          centang('garis', 'Garis pemisah di bawah kepala nota dinas', true),
        ],
      },
      {
        judul: 'Isi nota dinas',
        medan: [area('isi', 'Isi', 'Dalam rangka meningkatkan kesadaran keamanan informasi aparatur, Bidang Persandian dan Keamanan Informasi merencanakan bimbingan teknis bagi operator perangkat daerah dengan rincian sebagai berikut:\n1. Waktu: Kamis, 21 Januari 2027, pukul 08.30 WITA sampai selesai.\n2. Tempat: Aula Dinas Komunikasi dan Informatika.\n3. Peserta: 40 orang operator dari perangkat daerah.\nSehubungan dengan hal tersebut, kami mohon persetujuan Bapak atas pelaksanaan kegiatan dimaksud. Rincian kebutuhan anggaran kami sampaikan dalam lampiran.\nDemikian disampaikan, atas perhatian dan arahan Bapak diucapkan terima kasih.', { baris: 9, bantuan: BANTU_ISI })],
      },
      grupPejabat({ jabatan: 'Kepala Bidang Persandian dan Keamanan Informasi', nama: 'Rina Kartika, S.Kom., M.T.', pangkat: 'Penata Tingkat I (III/d)' }),
    ],
    susun(v, g) {
      const tembusan = butir(v.tembusan);
      const kepala = [['Yth.', isi(v.kepada)], ['Dari', isi(v.dari)]];
      if (tembusan.length) kepala.push(['Tembusan', { butir: tembusan }]);
      kepala.push(['Tanggal', tanggal(v.tanggal) || TITIK], ['Nomor', isi(v.nomor)], ['Sifat', isi(v.sifat)], ['Lampiran', isi(v.lampiran, '-')], ['Hal', isi(v.hal)]);
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null, ...judulDinas('NOTA DINAS'), J(0.6),
        { j: 'kv', baris: kepala },
        v.garis ? { j: 'garis', h: 1.2 } : J(0.8),
        ...isiAtau(v.isi, 0), J(),
        { j: 'ttd', kolom: [kolomPejabat(v, g)] }];
      return { judul: 'Nota dinas' + (ada(v.hal) ? ' - ' + tanpaTitik(v.hal) : ''), blok };
    },
  },

  'telaahan-staf': {
    nama: 'Telaahan staf',
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(),
      {
        judul: 'Kepala telaahan staf',
        medan: [
          teks('kepada', 'Yth.', 'Kepala Dinas Komunikasi dan Informatika'),
          teks('dari', 'Dari', 'Kepala Bidang Persandian dan Keamanan Informasi'),
          tgl('tanggal', 'Tanggal', 0),
          teks('nomor', 'Nomor', '046/TS/Diskominfo/XII/2026'),
          teks('lampiran', 'Lampiran', '-'),
          teks('hal', 'Hal', 'Pemanfaatan sertifikat elektronik untuk penandatanganan naskah dinas'),
          centang('garis', 'Garis pemisah di bawah kepala telaahan staf', true),
        ],
      },
      {
        judul: 'Isi telaahan staf',
        medan: [
          area('persoalan', 'I. Persoalan', 'Penandatanganan naskah dinas di lingkungan Dinas masih dilakukan secara manual sehingga penyelesaian surat sering tertunda ketika pejabat tidak berada di kantor.', { baris: 3, bantuan: BANTU_ISI }),
          area('praanggapan', 'II. Praanggapan', 'Pemanfaatan sertifikat elektronik dapat mempercepat penyelesaian naskah dinas sekaligus menjamin keaslian dan keutuhan dokumen.', { baris: 3 }),
          area('fakta', 'III. Fakta-fakta yang mempengaruhi', '1. Sebagian besar naskah dinas masih ditandatangani secara manual.\n2. Pemerintah daerah telah memiliki aplikasi tata naskah dinas elektronik.\n3. Sebagian pejabat belum memiliki sertifikat elektronik.', { baris: 4 }),
          area('analisis', 'IV. Analisis', 'Dengan sertifikat elektronik, naskah dinas dapat ditandatangani tanpa menunggu pejabat berada di kantor. Penerima juga dapat memeriksa keaslian dan keutuhan dokumen secara mandiri.', { baris: 3 }),
          area('kesimpulan', 'V. Kesimpulan', 'Pemanfaatan sertifikat elektronik layak diterapkan secara bertahap, dimulai dari pejabat struktural di lingkungan Dinas.', { baris: 3 }),
          area('saran', 'VI. Saran', 'Mohon persetujuan Bapak untuk mengusulkan penerbitan sertifikat elektronik bagi pejabat struktural dan menyelenggarakan sosialisasi penggunaannya.', { baris: 3 }),
        ],
      },
      grupPejabat({ jabatan: 'Kepala Bidang Persandian dan Keamanan Informasi', nama: 'Rina Kartika, S.Kom., M.T.', pangkat: 'Penata Tingkat I (III/d)' }),
    ],
    susun(v, g) {
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null, ...judulDinas('TELAAHAN STAF'), J(0.6),
        { j: 'kv', baris: [['Yth.', isi(v.kepada)], ['Dari', isi(v.dari)], ['Tanggal', tanggal(v.tanggal) || TITIK], ['Nomor', isi(v.nomor)], ['Lampiran', isi(v.lampiran, '-')], ['Hal', isi(v.hal)]] },
        v.garis ? { j: 'garis', h: 1.2 } : J(0.8)];
      [['persoalan', 'Persoalan'], ['praanggapan', 'Praanggapan'], ['fakta', 'Fakta-Fakta yang Mempengaruhi'], ['analisis', 'Analisis'], ['kesimpulan', 'Kesimpulan'], ['saran', 'Saran']]
        .forEach(([id, judul], i) => { blok.push(subJudul('romawi', i, judul, 0), ...isiAtau(v[id], MASUK), J(0.6)); });
      blok.push(J(0.4), { j: 'ttd', kolom: [kolomPejabat(v, g)] });
      return { judul: 'Telaahan staf' + (ada(v.hal) ? ' - ' + tanpaTitik(v.hal) : ''), blok };
    },
  },

  kak: {
    nama: 'Kerangka acuan kerja (KAK)',
    banyakHalaman: true,
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(false),
      {
        judul: 'Judul dan identitas kegiatan',
        medan: [
          pilih('judul', 'Judul dokumen', [['KERANGKA ACUAN KERJA (KAK)', 'Kerangka Acuan Kerja (KAK)'], ['KERANGKA ACUAN KERJA', 'Kerangka Acuan Kerja'], ['TERM OF REFERENCE (TOR)', 'Term of Reference (TOR)']], 'KERANGKA ACUAN KERJA (KAK)'),
          teks('nama_keg', 'Nama kegiatan di bawah judul', 'Bimbingan Teknis Keamanan Informasi bagi Pengelola Aplikasi'),
          teks('tahun', 'Tahun anggaran', '2027'),
          teks('unit', 'Perangkat daerah atau unit kerja', 'Dinas Komunikasi dan Informatika Kabupaten Sukamaju'),
          teks('program', 'Program', 'Program Penyelenggaraan Persandian untuk Pengamanan Informasi', { bantuan: 'Salin nomenklatur program, kegiatan, dan sub kegiatan dari DPA atau SIPD. Kosongkan baris yang tidak perlu.' }),
          teks('kegiatan', 'Kegiatan', 'Penyelenggaraan Persandian untuk Pengamanan Informasi Pemerintah Daerah Kabupaten/Kota'),
          teks('subkeg', 'Sub kegiatan', 'Pelaksanaan Keamanan Informasi Pemerintahan Daerah Kabupaten/Kota Berbasis Elektronik dan Nonelektronik'),
          teks('keluaran', 'Keluaran (output)', 'Pengelola aplikasi perangkat daerah yang mengikuti bimbingan teknis keamanan informasi'),
          teks('indikator', 'Indikator keluaran', 'Jumlah pengelola aplikasi yang mengikuti bimbingan teknis'),
          teks('target', 'Target atau volume keluaran', '40 orang'),
          teks('lokasi', 'Lokasi', 'Aula Dinas Komunikasi dan Informatika Kabupaten Sukamaju'),
          teks('sumber', 'Sumber dana', 'APBD Kabupaten Sukamaju Tahun Anggaran 2027'),
          uang('pagu', 'Pagu anggaran (opsional)', '', { bantuan: 'Kosongkan untuk memakai jumlah rincian anggaran biaya.' }),
        ],
      },
      {
        judul: 'A. Latar belakang',
        medan: [
          area('dasar', '1. Dasar hukum (satu baris satu dasar)', 'Undang-Undang Nomor 23 Tahun 2014 tentang Pemerintahan Daerah;\nPeraturan Pemerintah Nomor 12 Tahun 2019 tentang Pengelolaan Keuangan Daerah;\nPeraturan Badan Siber dan Sandi Negara Nomor 10 Tahun 2019 tentang Pelaksanaan Persandian untuk Pengamanan Informasi di Pemerintah Daerah;\nPeraturan Daerah Kabupaten Sukamaju tentang Anggaran Pendapatan dan Belanja Daerah Tahun Anggaran 2027.', { baris: 5 }),
          area('gambaran', '2. Gambaran umum', 'Jumlah aplikasi yang dikelola perangkat daerah terus bertambah, sementara sebagian pengelolanya belum memahami pengamanan dasar seperti pengelolaan akun, pembaruan sistem, dan pencadangan data. Bimbingan teknis diperlukan agar setiap perangkat daerah mampu menerapkan pengamanan dasar pada aplikasi yang dikelolanya.', { baris: 4, bantuan: BANTU_ISI }),
        ],
      },
      {
        judul: 'Isi kerangka acuan',
        medan: [
          area('maksud', 'Maksud dan tujuan (opsional)', 'Maksud kegiatan ini adalah meningkatkan pemahaman pengelola aplikasi tentang keamanan informasi. Tujuannya agar setiap perangkat daerah mampu menerapkan pengamanan dasar pada aplikasi yang dikelolanya.', { baris: 3 }),
          area('penerima', 'Penerima manfaat', 'Pengelola aplikasi dan administrator jaringan dari 20 perangkat daerah di lingkungan Pemerintah Kabupaten Sukamaju.', { baris: 2 }),
          area('metode', 'Metode pelaksanaan', 'Kegiatan dilaksanakan secara swakelola oleh Dinas Komunikasi dan Informatika dengan menghadirkan narasumber dari instansi pembina keamanan informasi.', { baris: 3, bantuan: BANTU_ISI }),
          area('tahapan', 'Tahapan dan waktu pelaksanaan', 'Persiapan dan koordinasi dengan narasumber | Februari 2027\nPenyampaian undangan kepada perangkat daerah | Maret 2027\nPelaksanaan bimbingan teknis | Maret 2027\nPenyusunan laporan kegiatan | April 2027', { baris: 4, bantuan: 'Satu baris satu tahap. Tulis "tahapan | waktu" agar menjadi tabel.' }),
          area('kurun', 'Kurun waktu pencapaian keluaran', 'Kegiatan dilaksanakan selama 3 (tiga) bulan, mulai Februari sampai April 2027.', { baris: 2 }),
        ],
      },
      {
        judul: 'Biaya yang diperlukan',
        medan: [
          medanRAB(),
          pilih('rab_letak', 'Letak rincian biaya', [['isi', 'Di dalam KAK'], ['lampiran', 'Sebagai lampiran di halaman baru'], ['tidak', 'Hanya jumlahnya']], 'isi'),
        ],
      },
      { judul: 'Penutup', medan: [area('penutup', 'Penutup', 'Demikian Kerangka Acuan Kerja ini dibuat sebagai acuan dalam pelaksanaan kegiatan.', { baris: 2 })] },
      grupTempat('Sukamaju'),
      grupPenandaKAK({ judul: 'Penanda tangan', paJabatan: 'Kepala Dinas Komunikasi dan Informatika\nselaku Pengguna Anggaran', paNama: 'Hendra Wijaya, S.Sos., M.Si.', paPangkat: 'Pembina Tingkat I (IV/b)',
        pptkJabatan: 'Pejabat Pelaksana Teknis Kegiatan', pptkNama: 'Rina Kartika, S.Kom., M.T.', pptkPangkat: 'Penata Tingkat I (III/d)' }),
    ],
    susun(v, g) {
      const rab = susunRAB(v.rab);
      const pagu = bacaUang(v.pagu);
      const totalBiaya = pagu != null ? pagu : rab.total;
      const SUB = MASUK * 2;
      const judul = isi(v.judul, 'KERANGKA ACUAN KERJA (KAK)');
      const identitas = [['Perangkat daerah', v.unit], ['Program', v.program], ['Kegiatan', v.kegiatan], ['Sub kegiatan', v.subkeg], ['Keluaran', v.keluaran],
        ['Indikator keluaran', v.indikator], ['Target keluaran', v.target], ['Lokasi', v.lokasi], ['Sumber dana', v.sumber]]
        .filter(([, x]) => ada(x)).map(([k, x]) => [k, String(x).trim()]);
      if (totalBiaya > 0) identitas.push(['Pagu anggaran', rupiah(totalBiaya)]);
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null,
        { j: 'p', isi: [{ t: judul, b: true }], rata: 'c', s: 1, kw: true },
        ada(v.nama_keg) ? { j: 'p', isi: [{ t: v.nama_keg.trim().toUpperCase(), b: true }], rata: 'c', kw: true } : null,
        ada(v.tahun) ? { j: 'p', isi: [{ t: 'TAHUN ANGGARAN ' + v.tahun.trim(), b: true }], rata: 'c', kw: true } : null, J(),
        identitas.length ? { j: 'kv', baris: identitas } : null, identitas.length ? J(0.8) : null];
      let h = 0;
      const bagian = (t) => blok.push(subJudul('HURUF', h++, t));
      const dasar = butir(v.dasar);
      bagian('Latar Belakang');
      blok.push(subJudul('angka', 0, 'Dasar hukum', MASUK, false),
        dasar.length ? { j: 'daftar', gaya: 'huruf', butir: dasar, kiri: SUB, gant: MASUK } : P(TITIK, { kiri: SUB }), J(0.4),
        subJudul('angka', 1, 'Gambaran umum', MASUK, false), ...isiAtau(v.gambaran, SUB), J(0.6));
      if (ada(v.maksud)) { bagian('Maksud dan Tujuan'); blok.push(...isiBebas(v.maksud, { kiri: MASUK }), J(0.6)); }
      bagian('Penerima Manfaat'); blok.push(...isiAtau(v.penerima, MASUK), J(0.6));
      bagian('Strategi Pencapaian Keluaran');
      blok.push(subJudul('angka', 0, 'Metode pelaksanaan', MASUK, false), ...isiAtau(v.metode, SUB), J(0.4),
        subJudul('angka', 1, 'Tahapan dan waktu pelaksanaan', MASUK, false), ...blokTahapan(v.tahapan, SUB), J(0.6));
      bagian('Kurun Waktu Pencapaian Keluaran'); blok.push(...isiAtau(v.kurun, MASUK), J(0.6));
      bagian('Biaya yang Diperlukan');
      const letak = v.rab_letak || 'isi';
      const kal = kalimatBiaya(totalBiaya, v.sumber);
      if (letak === 'isi' && rab.baris.length) blok.push(P(kal + ', dengan rincian sebagai berikut:', { kiri: MASUK }), J(0.4), { ...tabelRAB(rab), kiri: MASUK }, J(0.6));
      else blok.push(P(kal + (letak === 'lampiran' && rab.baris.length ? ', dengan rincian sebagaimana terlampir.' : '.'), { kiri: MASUK }), J(0.6));
      bagian('Penutup'); blok.push(...isiAtau(v.penutup, MASUK), J());
      blok.push({ j: 'grup', blok: [ttdKAK(v, g)] });
      if (letak === 'lampiran' && rab.baris.length) {
        blok.push({ j: 'putus' }, { j: 'p', isi: [{ t: 'LAMPIRAN', b: true }], kw: true }, { j: 'p', isi: judul.replace(/\s*\(.*\)$/, '') + (ada(v.nama_keg) ? ' ' + v.nama_keg.trim() : ''), kw: true }, J(0.6),
          { j: 'p', isi: [{ t: 'RINCIAN ANGGARAN BIAYA', b: true }], rata: 'c', kw: true }, J(0.6), tabelRAB(rab), J(0.4),
          { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(rab.total, 'kalimat'), i: true }] });
      }
      return { judul: (judul.startsWith('TERM') ? 'TOR' : 'KAK') + (ada(v.nama_keg) ? ' ' + tanpaTitik(v.nama_keg) : ''), blok };
    },
  },

  rab: {
    nama: 'Rincian anggaran biaya (RAB)',
    banyakHalaman: true,
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: { ...TAMPILAN_DINAS, ukuran: 11 },
    kelompok: [
      grupKopDinas(false),
      {
        judul: 'Judul dan kegiatan',
        medan: [
          pilih('judul', 'Judul dokumen', [['RENCANA ANGGARAN BIAYA', 'Rencana anggaran biaya'], ['RINCIAN ANGGARAN BIAYA', 'Rincian anggaran biaya']], 'RENCANA ANGGARAN BIAYA'),
          teks('nama_keg', 'Nama kegiatan', 'Bimbingan Teknis Keamanan Informasi bagi Pengelola Aplikasi'),
          teks('unit', 'Perangkat daerah atau unit kerja (opsional)', 'Dinas Komunikasi dan Informatika Kabupaten Sukamaju'),
          teks('subkeg', 'Sub kegiatan (opsional)', ''),
          teks('lokasi', 'Lokasi (opsional)', 'Aula Dinas Komunikasi dan Informatika'),
          teks('tahun', 'Tahun anggaran', '2027'),
        ],
      },
      { judul: 'Rincian', medan: [medanRAB(), centang('terbilang', 'Tulis jumlah dengan huruf (terbilang)', true)] },
      grupTempat('Sukamaju'),
      grupPenandaKAK({ judul: 'Penanda tangan', paJabatan: 'Kepala Dinas Komunikasi dan Informatika\nselaku Pengguna Anggaran', paNama: 'Hendra Wijaya, S.Sos., M.Si.', paPangkat: 'Pembina Tingkat I (IV/b)',
        pptkJabatan: 'Pejabat Pelaksana Teknis Kegiatan', pptkNama: 'Rina Kartika, S.Kom., M.T.', pptkPangkat: 'Penata Tingkat I (III/d)' }),
    ],
    susun(v, g) {
      const rab = susunRAB(v.rab);
      const judul = isi(v.judul, 'RENCANA ANGGARAN BIAYA');
      const id = [['Kegiatan', v.nama_keg], ['Sub kegiatan', v.subkeg], ['Perangkat daerah', v.unit], ['Lokasi', v.lokasi], ['Tahun anggaran', v.tahun]]
        .filter(([, x]) => ada(x)).map(([k, x]) => [k, String(x).trim()]);
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null, { j: 'p', isi: [{ t: judul, b: true }], rata: 'c', s: 1, kw: true }, J(0.6),
        id.length ? { j: 'kv', baris: id } : null, id.length ? J(0.6) : null, tabelRAB(rab)];
      if (v.terbilang && rab.total > 0) blok.push(J(0.4), { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(rab.total, 'kalimat'), i: true }] });
      blok.push(J(), { j: 'grup', blok: [ttdKAK(v, g)] });
      return { judul: 'RAB' + (ada(v.nama_keg) ? ' ' + tanpaTitik(v.nama_keg) : ''), blok, jumlah: rab.total };
    },
  },

  'surat-tugas': {
    nama: 'Surat tugas',
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(),
      {
        judul: 'Judul dan nomor',
        medan: [
          pilih('judul', 'Jenis naskah', [['SURAT TUGAS', 'Surat tugas'], ['SURAT PERINTAH TUGAS', 'Surat perintah tugas'], ['SURAT PERINTAH', 'Surat perintah']], 'SURAT TUGAS'),
          teks('nomor', 'Nomor', '047/ST/Diskominfo/XII/2026', { bantuan: 'Ikuti format penomoran dan kode klasifikasi arsip di instansimu.' }),
        ],
      },
      {
        judul: 'Dasar',
        medan: [
          area('menimbang', 'Menimbang (opsional, satu baris satu pertimbangan)', '', { baris: 2 }),
          area('dasar', 'Dasar (satu baris satu dasar)', 'Dokumen Pelaksanaan Anggaran Dinas Komunikasi dan Informatika Tahun Anggaran 2026.\nSurat Kepala Dinas Komunikasi dan Informatika Provinsi perihal undangan rapat koordinasi keamanan informasi.', { baris: 4 }),
        ],
      },
      { judul: 'Pegawai yang ditugaskan', medan: [kartuPegawai('pegawai', CONTOH_PEGAWAI)] },
      {
        judul: 'Tugas',
        medan: [area('untuk', 'Untuk (satu baris satu tugas)', 'Mengikuti rapat koordinasi keamanan informasi di Banjarmasin.\nMelaporkan hasil pelaksanaan tugas kepada Kepala Dinas.\nMelaksanakan tugas ini dengan penuh tanggung jawab.', { baris: 4 })],
      },
      grupTempat('Sukamaju'),
      grupPejabat({ jabatan: 'Kepala Dinas Komunikasi dan Informatika', nama: 'Hendra Wijaya, S.Sos., M.Si.', pangkat: 'Pembina Tingkat I (IV/b)' }),
    ],
    susun(v, g) {
      const pegawai = pegawaiTerisi(v.pegawai);
      const kepada = (pegawai.length ? pegawai : [{}]).map((p) => ({ kv: [['Nama', isi(p.nama)], ['Pangkat/gol', isi(p.pangkat)], ['NIP', isi(p.nip)], ['Jabatan', isi(p.jabatan)]] }));
      const acuan = ['Menimbang', 'Dasar', 'Kepada', 'Untuk'];
      const dasar = butir(v.dasar), untuk = butir(v.untuk), timbang = butir(v.menimbang);
      const atas = [];
      if (timbang.length) atas.push(['Menimbang', { butir: timbang, gaya: 'huruf' }]);
      atas.push(['Dasar', { butir: dasar.length ? dasar : [TITIK] }]);
      const judul = isi(v.judul, 'SURAT TUGAS');
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null,
        ...judulDinas(judul, 'NOMOR ' + isi(v.nomor, '..........')), J(),
        { j: 'kv', baris: atas, acuan }, J(0.6),
        { j: 'p', isi: [{ t: judul === 'SURAT PERINTAH' ? 'Memberi Perintah' : 'MEMERINTAHKAN:', b: true }], rata: 'c', kw: true }, J(0.6),
        { j: 'kv', baris: [['Kepada', { butir: kepada }]], acuan }, J(0.4),
        { j: 'kv', baris: [['Untuk', { butir: untuk.length ? untuk : [TITIK] }]], acuan }, J(),
        { j: 'ttd', kolom: [kolomPejabat(v, g, [tempatTanggal(v)])] }];
      return { judul: judul.charAt(0) + judul.slice(1).toLowerCase() + (ada(v.nomor) ? ' ' + v.nomor.trim() : ''), blok };
    },
  },

  'laporan-perjalanan-dinas': {
    nama: 'Laporan hasil perjalanan dinas',
    banyakHalaman: true,
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(false),
      { judul: 'Judul laporan', medan: [teks('tentang', 'Tentang', 'Hasil perjalanan dinas mengikuti rapat koordinasi keamanan informasi di Banjarmasin')] },
      {
        judul: 'A. Pendahuluan',
        medan: [
          area('umum', '1. Umum atau latar belakang', 'Pemerintah provinsi menyelenggarakan rapat koordinasi keamanan informasi untuk menyamakan langkah penanganan insiden siber di lingkungan pemerintah daerah.', { baris: 3, bantuan: BANTU_ISI }),
          area('dasar', '2. Landasan hukum (satu baris satu dasar)', 'Surat Tugas Kepala Dinas Komunikasi dan Informatika Nomor 047/ST/Diskominfo/XII/2026.', { baris: 2 }),
          area('maksud', '3. Maksud dan tujuan', 'Mengikuti rapat koordinasi dan memperoleh informasi terbaru mengenai penanganan insiden keamanan informasi.', { baris: 2 }),
        ],
      },
      {
        judul: 'B. Kegiatan yang dilaksanakan',
        medan: [
          tgl('mulai', 'Berangkat', 3), tgl('selesai', 'Kembali', 4),
          teks('tempat', 'Tempat', 'Banjarmasin'),
          kartuPegawai('pelaksana', CONTOH_PEGAWAI, 'Pelaksana'),
          area('kegiatan', 'Uraian kegiatan', '1. Hari pertama: pembukaan dan paparan narasumber tentang tren ancaman siber.\n2. Hari kedua: diskusi kelompok dan penyusunan rencana tindak lanjut.', { baris: 4, bantuan: BANTU_ISI }),
        ],
      },
      {
        judul: 'C sampai E. Hasil dan penutup',
        medan: [
          area('hasil', 'C. Hasil yang dicapai', '1. Setiap daerah diminta menetapkan tim tanggap insiden siber.\n2. Laporan insiden disampaikan paling lambat 1x24 jam sejak insiden diketahui.', { baris: 4, bantuan: BANTU_ISI }),
          area('saran', 'D. Kesimpulan dan saran', 'Perlu segera disusun keputusan pembentukan tim tanggap insiden siber di tingkat kabupaten.', { baris: 3 }),
          area('penutup', 'E. Penutup', 'Demikian laporan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.', { baris: 2 }),
        ],
      },
      {
        judul: 'Tempat, tanggal, dan penanda tangan',
        medan: [
          teks('kota', 'Dibuat di', 'Sukamaju'), tgl('tanggal', 'Pada tanggal', 5),
          pilih('penanda', 'Yang menandatangani', [['semua', 'Semua pelaksana'], ['pertama', 'Pelaksana pertama saja']], 'semua'),
          { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan pelaksana pertama (opsional)' },
          centang('mengetahui', 'Tambah kolom "Mengetahui" untuk atasan', true),
          area('pej_jabatan', 'Jabatan yang mengetahui', 'Kepala Dinas Komunikasi dan Informatika', { baris: 2, tampil: (v) => v.mengetahui }),
          teks('pej_nama', 'Nama yang mengetahui', 'Hendra Wijaya, S.Sos., M.Si.', { tampil: (v) => v.mengetahui }),
          teks('pej_pangkat', 'Pangkat/golongan (opsional)', 'Pembina Tingkat I (IV/b)', { tampil: (v) => v.mengetahui }),
          teks('pej_nip', 'NIP (opsional)', '', { tampil: (v) => v.mengetahui }),
        ],
      },
    ],
    susun(v, g) {
      const pelaksana = pegawaiTerisi(v.pelaksana), dasar = butir(v.dasar);
      const SUB = MASUK * 2;
      let waktuTeks = TITIK;
      if (v.mulai) {
        const n = jumlahHari(v.mulai, v.selesai || v.mulai);
        waktuTeks = n <= 1 ? hariTanggal(v.mulai) : rentangTanggal(v.mulai, v.selesai) + ', selama ' + angkaKurung(n) + ' hari';
      }
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null,
        { j: 'p', isi: [{ t: 'LAPORAN', b: true }], rata: 'c', s: 1, kw: true },
        { j: 'p', isi: 'TENTANG', rata: 'c', kw: true },
        { j: 'p', isi: [{ t: isi(v.tentang).toUpperCase(), b: true }], rata: 'c', kw: true }, J(),
        subJudul('HURUF', 0, 'Pendahuluan'),
        subJudul('angka', 0, 'Umum/latar belakang', MASUK, false), ...isiAtau(v.umum, SUB), J(0.4),
        subJudul('angka', 1, 'Landasan hukum', MASUK, false),
        dasar.length > 1 ? { j: 'daftar', gaya: 'huruf', butir: dasar, kiri: SUB, gant: MASUK } : P(isi(dasar[0]), { kiri: SUB }), J(0.4),
        subJudul('angka', 2, 'Maksud dan tujuan', MASUK, false), ...isiAtau(v.maksud, SUB), J(0.6),
        subJudul('HURUF', 1, 'Kegiatan yang dilaksanakan'),
        { j: 'kv', kiri: MASUK, baris: [['Waktu', waktuTeks], ['Tempat', isi(v.tempat)], ['Pelaksana', { butir: pelaksana.length ? pelaksana.map((p) => String(p.nama || '').trim() + (ada(p.jabatan) ? ', ' + p.jabatan.trim() : '')) : [TITIK] }]] },
        ...(ada(v.kegiatan) ? [J(0.4), ...isiBebas(v.kegiatan, { kiri: MASUK })] : []), J(0.6),
        subJudul('HURUF', 2, 'Hasil yang dicapai'), ...isiAtau(v.hasil, MASUK), J(0.6),
        subJudul('HURUF', 3, 'Kesimpulan dan Saran'), ...isiAtau(v.saran, MASUK), J(0.6),
        subJudul('HURUF', 4, 'Penutup'), ...isiAtau(v.penutup, MASUK), J(),
      ];
      const dibuat = [{ j: 'kv', kiri: 8.5, baris: [['Dibuat di', isi(v.kota, '..........')], ['Pada tanggal', tanggal(v.tanggal) || '....................']] }, J(0.5)];
      const kolomPelaksana = (p, i) => ({ atas: [], nama: p.nama, garis: true, bawah: [p.pangkat, nip(p.nip)], gambar: i === 0 ? g.ttd || null : null });
      const penanda = v.penanda === 'pertama' ? pelaksana.slice(0, 1) : pelaksana.slice();
      if (!penanda.length) penanda.push({});
      if (penanda.length === 1) blok.push({ j: 'grup', blok: [...dibuat, { j: 'ttd', kolom: [{ ...kolomPelaksana(penanda[0], 0), atas: ['Yang melaporkan,'] }] }] });
      else {
        const barisTtd = [];
        for (let i = 0; i < penanda.length; i += 2) barisTtd.push({ j: 'ttd', kolom: penanda.slice(i, i + 2).map((p, k) => kolomPelaksana(p, i + k)), posisi: 'tengah' });
        // tempat, tanggal, dan baris tanda tangan pertama tidak boleh terpisah halaman
        blok.push({ j: 'grup', blok: [...dibuat, { j: 'p', isi: 'Yang melaporkan,', rata: 'c' }, barisTtd[0]] }, ...barisTtd.slice(1).flatMap((x) => [J(0.5), x]));
      }
      if (v.mengetahui) blok.push(J(), { j: 'ttd', posisi: 'tengah', kolom: [kolomPejabat(v, {}, ['Mengetahui,'])] });
      return { judul: 'Laporan perjalanan dinas' + (ada(v.tempat) ? ' ke ' + v.tempat.trim() : ''), blok };
    },
  },

  'notula-rapat': {
    nama: 'Notula rapat',
    margin: MARGIN_DINAS, marginTanpaKop: MARGIN_DINAS_POLOS, tampilan: TAMPILAN_DINAS,
    kelompok: [
      grupKopDinas(),
      {
        judul: 'Rapat',
        medan: [
          teks('rapat', 'Sidang/rapat', 'Rapat persiapan bimbingan teknis keamanan informasi'),
          tgl('hari', 'Hari/tanggal', 0),
          teks('undangan', 'Surat undangan (opsional)', 'Nomor 048/UND/Diskominfo/XII/2026'),
          teks('waktu', 'Waktu sidang/rapat', '09.00 sampai 11.30 WITA'),
          teks('tempat', 'Tempat (opsional)', 'Ruang Rapat Dinas Komunikasi dan Informatika'),
          area('acara', 'Acara (satu baris satu acara)', 'Pembahasan materi dan narasumber\nPembagian tugas panitia', { baris: 3 }),
        ],
      },
      { judul: 'Pimpinan sidang/rapat', medan: [teks('ketua', 'Ketua', 'Rina Kartika, S.Kom., M.T.'), teks('sekretaris', 'Sekretaris', 'Dimas Pratama, S.T.'), teks('pencatat', 'Pencatat', 'Siti Rahmah, A.Md.'), teks('pencatat_nip', 'NIP pencatat (opsional)', '')] },
      { judul: 'Peserta', medan: [area('peserta', 'Peserta sidang/rapat (satu baris satu nama atau unsur)', 'Kepala Seksi Persandian\nKepala Seksi Keamanan Informasi\nPranata Komputer Bidang Persandian dan Keamanan Informasi\nPerwakilan Sekretariat', { baris: 5, bantuan: 'Bila peserta banyak, cukup tulis: Daftar hadir terlampir.' })] },
      {
        judul: 'Kegiatan sidang/rapat',
        medan: [
          area('pembukaan', 'Kata pembukaan', 'Ketua rapat membuka rapat dan menyampaikan rencana bimbingan teknis bagi operator perangkat daerah pada Januari 2027.', { baris: 3, bantuan: BANTU_ISI }),
          area('pembahasan', 'Pembahasan', '1. Materi meliputi pengamanan akun, rekayasa sosial, dan pelaporan insiden.\n2. Narasumber berasal dari internal Dinas dan instansi pembina persandian.\n3. Undangan dikirim paling lambat dua minggu sebelum kegiatan.', { baris: 5 }),
          area('keputusan', 'Keputusan atau kesimpulan', 'a. Bimbingan teknis dilaksanakan Kamis, 21 Januari 2027.\nb. Sekretaris rapat menyiapkan konsep undangan dan daftar hadir.', { baris: 3 }),
        ],
      },
      {
        judul: 'Penanda tangan',
        medan: [
          area('pej_jabatan', 'Jabatan pimpinan sidang/rapat', 'Kepala Bidang Persandian dan Keamanan Informasi', { baris: 2 }),
          teks('pej_nama', 'Nama', 'Rina Kartika, S.Kom., M.T.'),
          teks('pej_pangkat', 'Pangkat/golongan (opsional)', 'Penata Tingkat I (III/d)'),
          teks('pej_nip', 'NIP (opsional)', ''),
          centang('ttd_pencatat', 'Tambah tanda tangan pencatat', true),
          { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan pimpinan rapat (opsional)' },
        ],
      },
    ],
    susun(v, g) {
      const acara = butir(v.acara), peserta = butir(v.peserta);
      const r1 = [['Sidang/Rapat', isi(v.rapat)], ['Hari/Tanggal', hariTanggal(v.hari) || TITIK]];
      if (ada(v.undangan)) r1.push(['Surat Undangan', v.undangan.trim()]);
      r1.push(['Waktu Sidang/Rapat', isi(v.waktu)]);
      if (ada(v.tempat)) r1.push(['Tempat', v.tempat.trim()]);
      r1.push(['Acara', { butir: acara.length ? acara : [TITIK] }]);
      const r2 = [['Pimpinan Sidang/Rapat', '', { tanpaPemisah: true }], ['Ketua', isi(v.ketua), { inden: MASUK }], ['Sekretaris', isi(v.sekretaris), { inden: MASUK }], ['Pencatat', isi(v.pencatat), { inden: MASUK }]];
      const r3 = [['Peserta Sidang/Rapat', { butir: peserta.length ? peserta : [TITIK] }]];
      const acuan = [...r1, ...r2, ...r3];
      const kegiatan = [['Kata pembukaan', v.pembukaan], ['Pembahasan', v.pembahasan], ['Keputusan atau kesimpulan', v.keputusan]].filter(([, x]) => ada(x));
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null, ...judulDinas('NOTULA'), J(),
        { j: 'kv', baris: r1, acuan }, J(0.4), { j: 'kv', baris: r2, acuan }, J(0.4), { j: 'kv', baris: r3, acuan }, J(0.6),
        { j: 'p', isi: 'Kegiatan Sidang/Rapat:', kw: true }, J(0.3)];
      if (!kegiatan.length) blok.push(P(TITIK, { kiri: MASUK }));
      kegiatan.forEach(([judul, x], i) => { blok.push(subJudul('angka', i, judul, 0), ...isiBebas(x, { kiri: MASUK }), J(0.4)); });
      blok.push(J(0.3), {
        j: 'ttd', kolom: [
          v.ttd_pencatat ? { atas: ['Pencatat,'], nama: v.pencatat, garis: true, bawah: [nip(v.pencatat_nip)] } : null,
          { atas: ['Pimpinan Sidang/Rapat', ...barisJabatan(v.pej_jabatan, '..............................,')], nama: v.pej_nama, garis: true, bawah: [v.pej_pangkat, nip(v.pej_nip)], gambar: g.ttd || null },
        ],
      });
      return { judul: 'Notula' + (ada(v.rapat) ? ' - ' + tanpaTitik(v.rapat) : ''), blok };
    },
  },

  'daftar-hadir': {
    nama: 'Daftar hadir',
    banyakHalaman: true,
    margin: { atas: 1.5, kanan: 2, bawah: 1.8, kiri: 2.5 }, marginTanpaKop: { atas: 2, kanan: 2, bawah: 1.8, kiri: 2.5 },
    tampilan: { huruf: 'sans', ukuran: 11, spasi: 1 },
    kelompok: [
      grupKopDinas(),
      {
        judul: 'Kegiatan',
        medan: [
          teks('judul', 'Judul', 'DAFTAR HADIR'),
          teks('kegiatan', 'Kegiatan', 'Bimbingan Teknis Keamanan Informasi bagi Operator Perangkat Daerah'),
          tgl('hari', 'Hari/tanggal', 7, { kerja: true }),
          teks('waktu', 'Waktu', '08.30 WITA sampai selesai'),
          teks('tempat', 'Tempat', 'Aula Dinas Komunikasi dan Informatika'),
        ],
      },
      {
        judul: 'Peserta',
        medan: [
          pilih('kol2', 'Kolom kedua', [['Jabatan', 'Jabatan'], ['NIP', 'NIP'], ['NIP/Jabatan', 'NIP/Jabatan'], ['Pangkat/Gol.', 'Pangkat/golongan'], ['Nomor HP', 'Nomor HP']], 'Jabatan'),
          pilih('kol3', 'Kolom ketiga', [['Instansi', 'Instansi'], ['Unit Kerja', 'Unit kerja'], ['Alamat', 'Alamat'], ['', 'Tanpa kolom ketiga']], 'Instansi'),
          area('peserta', 'Nama peserta (opsional)', 'Ahmad Fauzi | Pranata Komputer | Dinas Pendidikan\nDewi Lestari | Pranata Humas | Bagian Protokol dan Komunikasi Pimpinan\nMuhammad Rizki | Pengelola Layanan Operasional | Dinas Kesehatan', { baris: 5, bantuan: 'Satu baris satu peserta. Pisahkan kolom dengan tanda | atau tempel langsung dari Excel. Kosongkan bila daftar diisi tangan.' }),
          pilih('kosong', 'Baris kosong tambahan', [0, 5, 10, 15, 20, 25, 30, 40, 50].map((n) => [String(n), n + ' baris']), '12'),
          pilih('tinggi', 'Tinggi baris', [['0.8', 'Rapat (0,8 cm)'], ['1', 'Sedang (1 cm)'], ['1.2', 'Longgar (1,2 cm)']], '1'),
        ],
      },
      {
        judul: 'Penanda tangan (opsional)',
        medan: [
          centang('mengetahui', 'Tambah tanda tangan di akhir daftar', true),
          teks('kota', 'Kota', 'Sukamaju', { tampil: (v) => v.mengetahui }),
          area('pej_jabatan', 'Jabatan', 'Pejabat Pelaksana Teknis Kegiatan', { baris: 2, tampil: (v) => v.mengetahui }),
          teks('pej_nama', 'Nama', 'Rina Kartika, S.Kom., M.T.', { tampil: (v) => v.mengetahui }),
          teks('pej_nip', 'NIP (opsional)', '', { tampil: (v) => v.mengetahui }),
        ],
      },
    ],
    susun(v, g) {
      const peserta = String(v.peserta || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\s*\|\s*|\t+/).map((x) => x.trim()));
      const k3 = ada(v.kol3);
      const kolom = [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: 'Nama', lebar: k3 ? 28 : 38, rata: 'l' }, { judul: isi(v.kol2, 'Jabatan'), lebar: k3 ? 22 : 31, rata: 'l' }];
      if (k3) kolom.push({ judul: v.kol3, lebar: 21, rata: 'l' });
      kolom.push({ judul: 'Tanda Tangan', lebar: k3 ? 22 : 24, rata: 'l', zigzag: true });
      const n = Math.min(300, peserta.length + (Number(v.kosong) || 0)) || 10;
      const baris2 = [];
      for (let i = 0; i < n; i++) {
        const p = peserta[i] || [];
        const r = [String(i + 1), p[0] || '', p[1] || ''];
        if (k3) r.push(p[2] || '');
        r.push((i + 1) + '.');
        baris2.push(r);
      }
      const blok = [kopDinas(v, g), v.kop ? J(0.6) : null, ...judulDinas(isi(v.judul, 'DAFTAR HADIR').toUpperCase()), J(0.6),
        { j: 'kv', baris: [['Kegiatan', isi(v.kegiatan)], ['Hari/tanggal', hariTanggal(v.hari) || TITIK], ['Waktu', isi(v.waktu)], ['Tempat', isi(v.tempat)]] }, J(0.6),
        { j: 'tabel', kolom, baris: baris2, ulangJudul: true, tinggi: Number(v.tinggi) || 1, tengah: true }];
      if (v.mengetahui) {
        blok.push(J(), { j: 'ttd', kolom: [{ atas: [isi(v.kota, '..........') + ', ' + (tanggal(v.hari) || '....................'), ...barisJabatan(v.pej_jabatan, '..............................,')], nama: v.pej_nama, garis: true, bawah: [nip(v.pej_nip)] }] });
      }
      return { judul: 'Daftar hadir' + (ada(v.kegiatan) ? ' - ' + tanpaTitik(v.kegiatan) : ''), blok };
    },
  },

  'formulir-cuti': {
    nama: 'Formulir permintaan dan pemberian cuti',
    margin: { atas: 1.2, kanan: 1.5, bawah: 1.2, kiri: 2 },
    tampilan: { huruf: 'sans', ukuran: 10, spasi: 1 },
    kelompok: [
      {
        judul: 'Tempat, tanggal, dan tujuan',
        medan: [teks('kota', 'Kota', 'Sukamaju'), tgl('tanggal', 'Tanggal formulir', 0), teks('kepada', 'Kepada Yth.', 'Kepala Dinas Komunikasi dan Informatika'), teks('di', 'di', 'Sukamaju')],
      },
      {
        judul: 'I. Data pegawai',
        medan: [
          teks('nama', 'Nama', 'Dimas Pratama, S.T.'),
          teks('nip', 'NIP', '', { inputmode: 'numeric' }),
          teks('jabatan', 'Jabatan', 'Pranata Komputer Ahli Pertama'),
          teks('masa_kerja', 'Masa kerja', '', { bantuan: 'Kosongkan untuk dihitung dari NIP (bulan dan tahun TMT CPNS).' }),
          teks('unit', 'Unit kerja', 'Bidang Persandian dan Keamanan Informasi, Dinas Komunikasi dan Informatika'),
        ],
      },
      {
        judul: 'II sampai IV. Cuti yang diambil',
        medan: [
          pilih('jenis', 'Jenis cuti', JENIS_CUTI.map(([k, l]) => [k, l.charAt(0) + l.slice(1).toLowerCase()]), 'tahunan'),
          area('alasan', 'Alasan cuti', 'Menghadiri pernikahan saudara di luar kota'),
          tgl('mulai', 'Mulai tanggal', 14, { kerja: true }),
          tgl('selesai', 'Sampai dengan', 16, { kerja: true }),
          pilih('hitung', 'Hari kerja kantor', [['5', 'Senin sampai Jumat'], ['6', 'Senin sampai Sabtu']], '5'),
          teks('lama', 'Lama cuti (opsional)', '', { bantuan: 'Kosongkan agar dihitung otomatis. Cuti tahunan dan alasan penting dihitung dalam hari kerja tanpa libur nasional dan cuti bersama.' }),
        ],
      },
      {
        judul: 'V. Catatan cuti (biasanya diisi bagian kepegawaian)',
        medan: [
          teks('n2', 'Sisa cuti tahunan N-2', ''), teks('ket_n2', 'Keterangan N-2 (opsional)', ''),
          teks('n1', 'Sisa cuti tahunan N-1', ''), teks('ket_n1', 'Keterangan N-1 (opsional)', ''),
          teks('n', 'Sisa cuti tahunan N (tahun berjalan)', ''), teks('ket_n', 'Keterangan N (opsional)', ''),
        ],
      },
      { judul: 'VI. Alamat selama cuti', medan: [area('alamat', 'Alamat selama menjalankan cuti', 'Jalan Kenanga Nomor 25, RT 005 RW 002, Banjarmasin', { baris: 2 }), teks('telp', 'Telepon', '')] },
      {
        judul: 'VII. Atasan langsung',
        medan: [
          teks('atasan_jabatan', 'Jabatan (opsional)', 'Kepala Bidang Persandian dan Keamanan Informasi'), teks('atasan_nama', 'Nama', 'Rina Kartika, S.Kom., M.T.'), teks('atasan_nip', 'NIP', ''),
          pilih('atasan_putusan', 'Pertimbangan', [['', 'Kosong, diisi tangan'], ['0', 'Disetujui'], ['1', 'Perubahan'], ['2', 'Ditangguhkan'], ['3', 'Tidak disetujui']], ''),
        ],
      },
      {
        judul: 'VIII. Pejabat yang berwenang memberikan cuti',
        medan: [
          teks('pejabat_jabatan', 'Jabatan (opsional)', 'Kepala Dinas Komunikasi dan Informatika'), teks('pejabat_nama', 'Nama', 'Hendra Wijaya, S.Sos., M.Si.'), teks('pejabat_nip', 'NIP', ''),
          pilih('pejabat_putusan', 'Keputusan', [['', 'Kosong, diisi tangan'], ['0', 'Disetujui'], ['1', 'Perubahan'], ['2', 'Ditangguhkan'], ['3', 'Tidak disetujui']], ''),
        ],
      },
      grupTtd('Tanda tangan pemohon'),
    ],
    susun(v, g) {
      const c = (w, x, o = {}) => ({ w, isi: x == null ? '' : String(x).trim(), ...o });
      const judulBag = (t) => ({ sel: [{ w: 100, isi: t, b: true }], kw: true });
      const ji = JENIS_CUTI.findIndex(([k]) => k === v.jenis);
      const kotak = (i) => (i === ji ? { w: 10, centang: true } : c(10, ''));
      const putusan = (p) => [0, 1, 2, 3].map((i) => (p !== '' && p != null && Number(p) === i ? { w: 25, centang: true } : c(25, '')));
      const kepala4 = () => ['DISETUJUI', 'PERUBAHAN****', 'DITANGGUHKAN****', 'TIDAK DISETUJUI****'].map((t) => c(25, t, { rata: 'c' }));
      const nipAtau = (x) => nip(x) || 'NIP ..............................';
      const orang = (nama, nomor, atas, gambar) => ({ atas, nama: ada(nama) ? nama : '', kurung: !ada(nama), bawah: [nipAtau(nomor)], gambar: gambar || null });
      const masa = ada(v.masa_kerja) ? v.masa_kerja.trim() : masaKerjaNip(v.nip, v.tanggal);
      const lama = lamaCuti(v);
      const baris3 = [
        judulBag('I. DATA PEGAWAI'),
        { sel: [c(15, 'Nama'), c(35, v.nama), c(15, 'NIP'), c(35, v.nip)] },
        { sel: [c(15, 'Jabatan'), c(35, v.jabatan), c(15, 'Masa Kerja'), c(35, masa)] },
        { sel: [c(15, 'Unit Kerja'), c(85, v.unit)] },
        judulBag('II. JENIS CUTI YANG DIAMBIL**'),
        { sel: [c(40, '1. ' + JENIS_CUTI[0][1]), kotak(0), c(40, '2. ' + JENIS_CUTI[1][1]), kotak(1)] },
        { sel: [c(40, '3. ' + JENIS_CUTI[2][1]), kotak(2), c(40, '4. ' + JENIS_CUTI[3][1]), kotak(3)] },
        { sel: [c(40, '5. ' + JENIS_CUTI[4][1]), kotak(4), c(40, '6. ' + JENIS_CUTI[5][1]), kotak(5)] },
        judulBag('III. ALASAN CUTI'),
        { sel: [c(100, v.alasan)] },
        judulBag('IV. LAMANYA CUTI'),
        { sel: [c(10, 'Selama'), c(24, lama || '....... (hari/bulan/tahun)*'), c(15, 'mulai tanggal'), c(21, tanggal(v.mulai)), c(7, 's/d', { rata: 'c' }), c(23, tanggal(v.selesai))] },
        judulBag('V. CATATAN CUTI***'),
        { sel: [c(46, '1. CUTI TAHUNAN'), c(46, '2. CUTI BESAR'), c(8, '')] },
        { sel: [c(11, 'Tahun', { rata: 'c' }), c(11, 'Sisa', { rata: 'c' }), c(24, 'Keterangan', { rata: 'c' }), c(46, '3. CUTI SAKIT'), c(8, '')] },
        { sel: [c(11, 'N-2', { rata: 'c' }), c(11, v.n2, { rata: 'c' }), c(24, v.ket_n2), c(46, '4. CUTI MELAHIRKAN'), c(8, '')] },
        { sel: [c(11, 'N-1', { rata: 'c' }), c(11, v.n1, { rata: 'c' }), c(24, v.ket_n1), c(46, '5. CUTI KARENA ALASAN PENTING'), c(8, '')] },
        { sel: [c(11, 'N', { rata: 'c' }), c(11, v.n, { rata: 'c' }), c(24, v.ket_n), c(46, '6. CUTI DI LUAR TANGGUNGAN NEGARA'), c(8, '')] },
        judulBag('VI. ALAMAT SELAMA MENJALANKAN CUTI'),
        { sel: [c(50, v.alamat, { vm: 'mulai' }), c(15, 'TELP'), c(35, v.telp)] },
        { sel: [c(50, '', { vm: 'lanjut' }), { w: 50, ttd: orang(v.nama, v.nip, ['Hormat saya,'], g.ttd) }] },
        judulBag('VII. PERTIMBANGAN ATASAN LANGSUNG**'),
        { sel: kepala4(), kw: true },
        { sel: putusan(v.atasan_putusan), tinggi: 0.55, kw: true },
        { sel: [c(50, ''), { w: 50, ttd: orang(v.atasan_nama, v.atasan_nip, barisJabatan(v.atasan_jabatan)) }] },
        judulBag('VIII. KEPUTUSAN PEJABAT YANG BERWENANG MEMBERIKAN CUTI**'),
        { sel: kepala4(), kw: true },
        { sel: putusan(v.pejabat_putusan), tinggi: 0.55, kw: true },
        { sel: [c(50, ''), { w: 50, ttd: orang(v.pejabat_nama, v.pejabat_nip, barisJabatan(v.pejabat_jabatan)) }] },
      ];
      const acuan = ['****', 'N-2'];
      const blok = [
        { j: 'p', isi: baris(tempatTanggal(v), 'Kepada', 'Yth. ' + isi(v.kepada), 'di ' + isi(v.di, '....................')), kiri: 9.5, rata: 'l' }, J(0.5),
        { j: 'p', isi: [{ t: 'FORMULIR PERMINTAAN DAN PEMBERIAN CUTI', b: true }], rata: 'c', s: 1, kw: true }, J(0.4),
        { j: 'kisi', baris: baris3, padY: 1.5, ruangTtd: 38 }, J(0.3),
        { j: 'p', isi: 'Catatan:', s: -2, kw: true },
        { j: 'kv', s: -2, pemisah: '', kiri: 0.3, acuan, baris: [['*', 'Coret yang tidak perlu'], ['**', 'Pilih salah satu dengan memberi tanda centang (√)'], ['***', 'Diisi oleh pejabat yang menangani bidang kepegawaian sebelum PNS mengajukan cuti'], ['****', 'Diberi tanda centang dan alasannya']] },
        { j: 'kv', s: -2, pemisah: '=', kiri: 0.3, acuan, baris: [['N', 'Cuti tahun berjalan'], ['N-1', 'Sisa cuti 1 (satu) tahun sebelumnya'], ['N-2', 'Sisa cuti 2 (dua) tahun sebelumnya']] },
      ];
      return { judul: 'Formulir cuti' + (ada(v.nama) ? ' - ' + v.nama.trim() : ''), blok };
    },
  },
};

function uangPolos(n) {
  const neg = n < 0;
  n = Math.abs(n);
  const b = Math.floor(n + 1e-9), s = Math.round((n - b) * 100);
  return (neg ? '-' : '') + ribuan(b) + (s ? ',' + String(s).padStart(2, '0') : '');
}

// pembantu untuk templat-janji.js dan templat-lain.js
export { teks, area, tgl, pilih, centang, uang, cepat, grupTempat, grupTtd, grupKop, grupTujuan, pakaiKop, TITIK, ada, isi, tanpaTitik, kecilAwal, baris, tempatTanggal, P, J, judulSurat, KIRI, tujuan, tujuanBebas, kop, butir, tanpaSapaan, uangPolos, MARGIN, MARGIN_KOP, MARGIN_RAPAT, nip, ttdOrganisasi, grupPenandaTangan, isiBebas };

export const BAWAAN_TAMPILAN = { kertas: 'A4', huruf: 'serif', ukuran: 12, spasi: 1.15 };
export function marginTemplat(t, v, tm) {
  if (typeof t.margin === 'function') return t.margin(v, tm || BAWAAN_TAMPILAN);
  if (t.marginTanpaKop && !v.kop) return t.marginTanpaKop;
  return t.margin === MARGIN_KOP && !v.kop ? MARGIN : t.margin || MARGIN;
}
