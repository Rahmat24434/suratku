// Templat Suratku bagian kedua: surat perjanjian, serah terima, dan dokumen usaha.
// Dimuat hanya di halamannya sendiri, sebelum app.js, lalu menambahkan diri ke TEMPLAT.
import {
  TEMPLAT, teks, area, tgl, pilih, centang, uang, cepat, grupTempat, grupTtd, grupKop, TITIK, ada, isi, tanpaTitik, kecilAwal, tempatTanggal,
  P, J, judulSurat, KIRI, kop, butir, tanpaSapaan, uangPolos, bacaRincian, MARGIN_KOP, MARGIN_RAPAT,
} from './templat.js?v=857dc0b157';
import { tanggal, hariTanggal, angkaKurung, terbilangRupiah, rupiah, bacaUang } from './angka.js?v=d1a9417f25';
import { keIso } from './libur.js?v=8d843a4e4e';

// ---------------------------------------------------------------- pembantu
const ISI_NIK = { ph: '16 angka sesuai KTP' };
const grupPihak = (p, judul, c, tambahan = []) => ({
  judul,
  medan: [teks(p + '_nama', 'Nama lengkap', c.nama), teks(p + '_nik', 'NIK', '', ISI_NIK), teks(p + '_pekerjaan', 'Pekerjaan atau jabatan', c.pekerjaan), area(p + '_alamat', 'Alamat', c.alamat, { baris: 2 }), teks(p + '_hp', 'Nomor telepon (opsional)', ''), ...tambahan],
});
const dataPihak = (v, p) => [['Nama', isi(v[p + '_nama'])], ['NIK', isi(v[p + '_nik'])], ['Pekerjaan', isi(v[p + '_pekerjaan'])], ['Alamat', isi(v[p + '_alamat'])]].concat(ada(v[p + '_hp']) ? [['Telepon', v[p + '_hp'].trim()]] : []);
const blokPihak = (v, p, sebutan, peran) => [
  { j: 'kv', baris: dataPihak(v, p), kiri: KIRI },
  P(['dalam perjanjian ini bertindak sebagai ' + peran + ', selanjutnya disebut ', { t: sebutan, b: true }, '.']), J(0.6),
];
const grupSaksi = (a = 'Ahmad Fauzi', b = 'Dewi Lestari') => ({ judul: 'Saksi', medan: [teks('saksi1', 'Saksi pertama (opsional)', a), teks('saksi2', 'Saksi kedua (opsional)', b)] });
const grupMeterai = (bantuan) => ({ judul: 'Meterai dan tanda tangan', medan: [centang('meterai', 'Tampilkan tempat meterai', true, { bantuan: bantuan || 'Cukup satu meterai Rp10.000 untuk tiap lembar asli. Tanda tangan mengenai sebagian meterai.' }), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan Pihak Pertama (opsional)' }] });
const saksiTtd = (v) => {
  const s = [v.saksi1, v.saksi2].filter(ada);
  if (!s.length) return [];
  return [J(), { j: 'grup', blok: [{ j: 'p', isi: 'Saksi-saksi', rata: 'c', kw: true }, { j: 'ttd', kolom: s.map((n, i) => ({ atas: [s.length > 1 ? 'Saksi ' + (i + 1) + ',' : 'Saksi,'], nama: n, tebal: false })) }] }];
};
const berTitik = (x) => (typeof x === 'string' && /[^.:;!?)]$/.test(x.trim()) ? x.trim() + '.' : x);
// daftar [judul, isi] menjadi pasal bernomor; isi kosong dilewati, isi lebih dari satu menjadi daftar
function pasal(daftar) {
  const out = [];
  let n = 0;
  for (const [judul, x] of daftar) {
    const b = (Array.isArray(x) ? x : [x]).filter((y) => y != null && y !== false && (typeof y !== 'string' || ada(y)));
    if (!b.length) continue;
    n++;
    out.push({ j: 'p', isi: [{ t: 'Pasal ' + n + '\n' + judul, b: true }], rata: 'c', kw: true, utuh: true });
    out.push(b.length > 1 ? { j: 'daftar', gaya: 'angka', butir: b.map(berTitik), rata: 'j' } : P(berTitik(b[0])), J(0.6));
  }
  return out;
}
// pasal terakhir dan tanda tangan tidak boleh terpisah halaman
function pasalTtd(daftar, ttd) {
  const akhir = pasal(daftar), awal = pasal(daftar.slice(0, -1));
  return [...awal, { j: 'grup', blok: [...akhir.slice(awal.length), ttd] }];
}
const pembuka = (v) => P('Pada hari ini, ' + (hariTanggal(v.tanggal) || '....................') + ', bertempat di ' + isi(v.kota, '....................') + ', kami yang bertanda tangan di bawah ini:');
const penutupJanji = (v, benda = 'Perjanjian ini') => {
  const saksi = [v.saksi1, v.saksi2].filter(ada).length;
  return benda + ' dibuat dalam rangkap 2 (dua) yang isinya sama, masing-masing bermeterai cukup dan mempunyai kekuatan hukum yang sama, ditandatangani kedua pihak' + (saksi ? ' di hadapan saksi' : '') + ' dalam keadaan sadar dan tanpa paksaan dari pihak mana pun.';
};
// cukup satu meterai untuk tiap lembar asli; di = pihak yang tanda tangannya mengenai meterai
const ttdDua = (v, g, { satu = 'Pihak Pertama,', dua = 'Pihak Kedua,', di = 1 } = {}) => ({ j: 'ttd', posisi: 'tengah', kolom: [{ atas: [satu], nama: v.p1_nama, meterai: !!v.meterai && di === 1, gambar: g.ttd }, { atas: [dua], nama: v.p2_nama, meterai: !!v.meterai && di === 2 }] });
const SELISIH = 'Bila timbul perselisihan, kedua pihak sepakat menyelesaikannya lebih dahulu secara musyawarah. Bila tidak tercapai mufakat, kedua pihak sepakat menempuh jalur hukum melalui Pengadilan Negeri yang wilayah hukumnya meliputi ';
const duit = (x) => { const n = bacaUang(x); return n == null ? 'Rp....................' : rupiah(n) + ' (' + terbilangRupiah(n, 'kecil').toLowerCase() + ')'; };
const jml = (x) => { const n = parseInt(String(x == null ? '' : x).replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : 0; };
// tambah bulan tanpa lompat bulan: 31 Januari + 1 bulan = 28 Februari
export function tambahBulan(iso, n, geser = 0) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number), akhir = new Date(y, m - 1 + n + 1, 0).getDate();
  return keIso(new Date(y, m - 1 + n, Math.min(d, akhir) + geser, 12));
}
const MARGIN_PADAT = { atas: 2, bawah: 1.8, kiri: 2.5, kanan: 2.2 };
const ALAMAT1 = 'Jl. Merdeka No. 10, RT 003 RW 001, Banjarmasin', ALAMAT2 = 'Jl. Kenanga No. 25, RT 005 RW 002, Banjarmasin';
const kolomBarang = (isian, tanpaHarga) => ({ id: 'barang', jenis: 'barang', tanpaHarga, ...isian });
const TABEL_KET = (v, judul = ['Nama barang', 'Jumlah', 'Keadaan atau keterangan']) => {
  const r = (v.barang || []).filter((x) => ada(x.nama));
  return { j: 'tabel', ulangJudul: true, kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: judul[0], lebar: 45, rata: 'l' }, { judul: judul[1], lebar: 16, rata: 'c' }, { judul: judul[2], lebar: 32, rata: 'l' }], baris: r.length ? r.map((x, i) => [String(i + 1), x.nama, [x.qty, x.satuan].filter(ada).join(' '), x.harga || '']) : [['', '', '', '']] };
};
function tabelHarga(v, o = {}) {
  let sub = 0;
  const rows = (v.barang || []).filter((r) => ada(r.nama) || ada(r.harga)).map((r, i) => {
    const q = bacaUang(r.qty), h = bacaUang(r.harga), j = q != null && h != null ? Math.round(q * h * 100) / 100 : null;
    if (j != null) sub += j;
    return [String(i + 1), String(r.nama || ''), q != null ? String(q).replace('.', ',') + (ada(r.satuan) ? ' ' + r.satuan.trim() : '') : '', h != null ? uangPolos(h) : '', j != null ? uangPolos(j) : ''];
  });
  const diskon = bacaUang(v.diskon) || 0, biaya = bacaUang(v.biaya) || 0, dasar = Math.max(0, sub - diskon + biaya), ppn = v.ppn === 'ya' ? Math.floor(dasar * 11 / 12 * 0.12 + 1e-6) : 0, total = dasar + ppn, kaki = [];
  if (diskon || biaya || ppn) kaki.push(['Jumlah', uangPolos(sub)]);
  if (diskon) kaki.push(['Potongan', '-' + uangPolos(diskon)]);
  if (biaya) kaki.push([o.biaya || 'Biaya lain', uangPolos(biaya)]);
  if (ppn) kaki.push(['PPN (12% x 11/12)', uangPolos(ppn)]);
  kaki.push(['Total', uangPolos(total)]);
  return { total, blok: { j: 'tabel', ulangJudul: true, kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: o.nama || 'Barang atau jasa', lebar: 41, rata: 'l' }, { judul: 'Banyak', lebar: 15, rata: 'c' }, { judul: 'Harga (Rp)', lebar: 18, rata: 'r' }, { judul: 'Jumlah (Rp)', lebar: 19, rata: 'r' }], baris: rows.length ? rows : [['', '', '', '', '']], kaki } };
}
const PPN = pilih('ppn', 'PPN', [['tidak', 'Tanpa PPN'], ['ya', 'Tambahkan PPN (12% dari 11/12 harga)']], 'tidak', { bantuan: 'Hanya Pengusaha Kena Pajak yang boleh memungut PPN.' });

const BARU = {
  // ================================================================ perjanjian
  'perjanjian-sewa': {
    nama: 'Surat perjanjian sewa rumah',
    banyakHalaman: true,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      {
        judul: 'Yang disewakan',
        medan: [
          pilih('objek', 'Jenis', [['rumah', 'Rumah'], ['rumah kontrakan', 'Rumah kontrakan'], ['kamar kos', 'Kamar kos'], ['ruko', 'Ruko'], ['kios', 'Kios'], ['tanah', 'Tanah'], ['bangunan', 'Bangunan lain']], 'rumah'),
          area('objek_alamat', 'Alamat', 'Jl. Mawar No. 7, RT 002 RW 004, Banjarmasin', { baris: 2 }),
          area('objek_isi', 'Isi dan fasilitas (opsional)', 'dua kamar tidur, satu kamar mandi, dapur, listrik 1.300 VA, dan air PDAM', { baris: 2 }),
          teks('objek_bukti', 'Bukti kepemilikan (opsional)', '', { ph: 'Contoh: Sertifikat Hak Milik No. 1234' }),
        ],
      },
      grupPihak('p1', 'Pihak Pertama (pemilik)', { nama: 'Hendra Wijaya', pekerjaan: 'Wiraswasta', alamat: ALAMAT1 }),
      grupPihak('p2', 'Pihak Kedua (penyewa)', { nama: 'Rizky Ananda', pekerjaan: 'Karyawan swasta', alamat: ALAMAT2 }),
      {
        judul: 'Lama dan harga sewa',
        medan: [
          teks('lama', 'Lama sewa', '1', {}), pilih('satuan', 'Satuan', [['tahun', 'Tahun'], ['bulan', 'Bulan']], 'tahun'), tgl('mulai', 'Mulai tanggal', 7),
          uang('harga', 'Harga sewa', '15000000'), pilih('per', 'Harga itu untuk', [['tahun', 'Setahun'], ['bulan', 'Sebulan'], ['semua', 'Seluruh masa sewa']], 'tahun'),
          pilih('bayar', 'Cara membayar', [['muka', 'Lunas di muka'], ['bulan', 'Setiap bulan'], ['dua', 'Dua kali: setengah di muka, setengah di pertengahan masa sewa']], 'muka'),
          teks('tgl_bayar', 'Dibayar paling lambat tanggal', '5', { tampil: (v) => v.bayar === 'bulan' }),
          teks('rekening', 'Dibayar ke (opsional)', '', { ph: 'Contoh: Bank Contoh, 000-000-0000 atas nama Hendra Wijaya' }),
          uang('jaminan', 'Uang jaminan atau deposit (opsional)', '1000000'),
        ],
      },
      {
        judul: 'Ketentuan',
        medan: [
          pilih('listrik', 'Listrik, air, dan iuran warga', [['penyewa', 'Ditanggung penyewa'], ['pemilik', 'Sudah termasuk harga sewa']], 'penyewa'),
          teks('berhenti', 'Pemberitahuan bila ingin berhenti atau memperpanjang (hari)', '30', {}),
          area('lain', 'Ketentuan tambahan (opsional, satu baris satu ketentuan)', 'Pihak Kedua melaporkan diri kepada ketua RT paling lambat 3 (tiga) hari setelah menempati rumah.', { baris: 2 }),
        ],
      },
      grupSaksi(), grupTempat(), grupMeterai(),
    ],
    contohLain: [
      { nama: 'Kamar kos bulanan', nilai: { objek: 'kamar kos', objek_alamat: 'Kos Melati kamar 5, Jl. Pendidikan No. 12, Banjarmasin', objek_isi: 'satu tempat tidur, satu lemari, satu meja belajar, dan kamar mandi dalam', lama: '6', satuan: 'bulan', harga: '850000', per: 'bulan', bayar: 'bulan', tgl_bayar: '5', jaminan: '500000', listrik: 'pemilik', berhenti: '14', lain: 'Tamu menginap harus seizin Pihak Pertama.' } },
      { nama: 'Kios atau ruko', nilai: { objek: 'ruko', objek_alamat: 'Jl. Ahmad Yani Km 5 No. 21, Banjarmasin', objek_isi: 'dua lantai, luas bangunan 80 meter persegi, listrik 2.200 VA', lama: '2', satuan: 'tahun', harga: '35000000', per: 'tahun', bayar: 'dua', jaminan: '3000000', listrik: 'penyewa', berhenti: '60', lain: 'Ruko hanya dipakai untuk usaha yang sah dan tidak menyimpan bahan yang mudah meledak.' } },
    ],
    susun(v, g) {
      const ob = v.objek || 'rumah', n = jml(v.lama), bln = v.satuan === 'tahun' ? n * 12 : n, akhir = v.mulai && bln ? tambahBulan(v.mulai, bln, -1) : '';
      const h = bacaUang(v.harga), total = h == null ? null : v.per === 'semua' ? h : v.per === 'bulan' ? h * bln : h * bln / 12;
      const perTeks = { bulan: ' untuk setiap bulan', tahun: ' untuk setiap tahun', semua: ' untuk seluruh masa sewa' }[v.per] || '';
      const cara = v.bayar === 'bulan' ? 'Pembayaran dilakukan setiap bulan, paling lambat tanggal ' + isi(v.tgl_bayar, '....') + ' bulan berjalan' : v.bayar === 'dua'
        ? 'Pembayaran dilakukan dua kali, yaitu setengah pada saat perjanjian ini ditandatangani dan setengah lagi paling lambat tanggal ' + (bln > 1 && v.mulai ? tanggal(tambahBulan(v.mulai, Math.floor(bln / 2))) : '....................')
        : 'Pembayaran dilakukan sekaligus di muka pada saat perjanjian ini ditandatangani';
      return {
        judul: 'Perjanjian sewa ' + ob + (ada(v.p2_nama) ? ' - ' + v.p2_nama.trim() : ''),
        blok: [
          judulSurat('SURAT PERJANJIAN SEWA ' + ob.toUpperCase()), J(), pembuka(v),
          ...blokPihak(v, 'p1', 'Pihak Pertama', 'pemilik'), ...blokPihak(v, 'p2', 'Pihak Kedua', 'penyewa'),
          P('Kedua pihak sepakat mengadakan perjanjian sewa-menyewa dengan ketentuan sebagai berikut.'), J(0.6),
          ...pasalTtd([
            ['Objek sewa', ['Pihak Pertama menyewakan kepada Pihak Kedua sebuah ' + ob + ' yang terletak di ' + isi(tanpaTitik(v.objek_alamat)) + (ada(v.objek_isi) ? ', terdiri atas ' + tanpaTitik(kecilAwal(v.objek_isi)) : '') + '.',
              ada(v.objek_bukti) ? 'Pihak Pertama menjamin bahwa ' + ob + ' tersebut adalah miliknya yang sah berdasarkan ' + tanpaTitik(v.objek_bukti) + ' dan tidak sedang dalam sengketa.' : 'Pihak Pertama menjamin bahwa ' + ob + ' tersebut adalah miliknya yang sah, berhak disewakan, dan tidak sedang dalam sengketa.']],
            ['Jangka waktu', 'Sewa berlaku selama ' + (n ? angkaKurung(n) : '....') + ' ' + (v.satuan || 'tahun') + ', terhitung mulai tanggal ' + (tanggal(v.mulai) || '....................') + ' sampai dengan tanggal ' + (akhir ? tanggal(akhir) : '....................') + '.'],
            ['Harga sewa dan pembayaran', ['Harga sewa disepakati sebesar ' + duit(v.harga) + perTeks + (total != null && v.per !== 'semua' && Math.abs(total - h) > 1 && bln ? ', sehingga seluruhnya berjumlah ' + duit(String(Math.round(total))) : '') + '.', cara + (ada(v.rekening) ? ', ke ' + tanpaTitik(v.rekening) : '') + '. Untuk setiap pembayaran, Pihak Pertama memberikan tanda terima.']],
            ['Uang jaminan', bacaUang(v.jaminan) ? 'Pihak Kedua menyerahkan uang jaminan sebesar ' + duit(v.jaminan) + '. Uang jaminan dikembalikan paling lambat 7 (tujuh) hari setelah sewa berakhir, dikurangi biaya perbaikan kerusakan atau tunggakan yang menjadi tanggungan Pihak Kedua.' : ''],
            ['Listrik, air, dan iuran', v.listrik === 'pemilik' ? 'Biaya listrik, air, dan iuran lingkungan selama masa sewa sudah termasuk dalam harga sewa.' : 'Biaya listrik, air, dan iuran lingkungan selama masa sewa menjadi tanggungan Pihak Kedua. Tunggakan sebelum masa sewa menjadi tanggungan Pihak Pertama.'],
            ['Pemeliharaan dan perbaikan', ['Pihak Kedua merawat ' + ob + ' beserta fasilitasnya dan memperbaiki kerusakan kecil akibat pemakaian sehari-hari.', 'Kerusakan berat pada bangunan yang bukan karena kelalaian Pihak Kedua, misalnya atap bocor atau dinding retak, menjadi tanggungan Pihak Pertama.', 'Perubahan bangunan hanya boleh dilakukan dengan persetujuan tertulis Pihak Pertama.']],
            ['Larangan', 'Pihak Kedua dilarang memindahkan hak sewa atau menyewakan kembali ' + ob + ' kepada orang lain tanpa persetujuan tertulis Pihak Pertama, dan dilarang memakainya untuk kegiatan yang melanggar hukum.'],
            ['Berakhirnya sewa', ['Pihak yang ingin memperpanjang atau mengakhiri sewa memberi tahu pihak lainnya paling lambat ' + (jml(v.berhenti) ? angkaKurung(jml(v.berhenti)) : '....') + ' hari sebelumnya.', 'Bila Pihak Kedua berhenti sebelum masa sewa selesai atas kemauannya sendiri, uang sewa yang sudah dibayar tidak dikembalikan, kecuali disepakati lain. Bila Pihak Pertama yang menghentikan tanpa kesalahan Pihak Kedua, Pihak Pertama mengembalikan uang sewa untuk sisa masa sewa.', 'Saat sewa berakhir, Pihak Kedua menyerahkan ' + ob + ' dalam keadaan kosong, bersih, dan terawat.']],
            ['Ketentuan tambahan', butir(v.lain)],
            ['Penyelesaian perselisihan', SELISIH + 'lokasi ' + ob + '.'],
            ['Penutup', penutupJanji(v)],
          ], ttdDua(v, g)), ...saksiTtd(v),
        ],
      };
    },
  },

  'perjanjian-utang': {
    nama: 'Surat perjanjian utang piutang',
    banyakHalaman: true,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      grupPihak('p1', 'Pihak Pertama (pemberi pinjaman)', { nama: 'Nurhayati', pekerjaan: 'Pedagang', alamat: ALAMAT1 }),
      grupPihak('p2', 'Pihak Kedua (peminjam)', { nama: 'Budi Santoso', pekerjaan: 'Karyawan swasta', alamat: ALAMAT2 }),
      {
        judul: 'Pinjaman',
        medan: [
          uang('jumlah', 'Jumlah pinjaman', '12000000'), pilih('serah', 'Uang diserahkan secara', [['tunai', 'Tunai'], ['transfer', 'Transfer bank']], 'transfer'), tgl('serah_tgl', 'Tanggal uang diserahkan', 0),
          teks('guna', 'Keperluan (opsional)', 'biaya renovasi rumah'),
          pilih('cara', 'Cara mengembalikan', [['cicil', 'Dicicil setiap bulan'], ['lunas', 'Sekaligus']], 'cicil'),
          teks('kali', 'Berapa kali cicilan', '12', { tampil: (v) => v.cara === 'cicil' }), tgl('cicil_mulai', 'Cicilan pertama tanggal', 30, { tampil: (v) => v.cara === 'cicil' }),
          tgl('tempo', 'Paling lambat dikembalikan', 180, { tampil: (v) => v.cara !== 'cicil' }),
          centang('jadwal', 'Lampirkan tabel jadwal cicilan', true, { tampil: (v) => v.cara === 'cicil' }),
          uang('tambahan', 'Imbalan atau bunga seluruhnya (opsional)', '', { bantuan: 'Kosongkan bila pinjaman tanpa bunga.' }),
        ],
      },
      {
        judul: 'Jaminan dan keterlambatan',
        medan: [
          area('jaminan', 'Barang jaminan (opsional)', '', { baris: 2, ph: 'Contoh: satu unit sepeda motor Honda Beat tahun 2022, nomor polisi DA 1234 XX, beserta BPKB' }),
          teks('tenggang', 'Batas keterlambatan sebelum ditagih penuh (hari)', '30', {}),
        ],
      },
      grupSaksi(), grupTempat(), grupMeterai('Cukup satu meterai Rp10.000 untuk tiap lembar asli, dikenai tanda tangan peminjam.'),
    ],
    contohLain: [{ nama: 'Dikembalikan sekaligus, dengan jaminan', nilai: { jumlah: '25000000', guna: 'tambahan modal usaha', cara: 'lunas', jaminan: 'satu unit sepeda motor Honda Beat tahun 2022, nomor polisi DA 1234 XX, beserta BPKB atas nama Budi Santoso', tenggang: '14' } }],
    susun(v, g) {
      const pokok = bacaUang(v.jumlah), tambah = bacaUang(v.tambahan) || 0, total = pokok == null ? null : pokok + tambah, n = jml(v.kali), cicil = v.cara === 'cicil' && n > 0 && total != null, pokokCicil = cicil ? Math.floor(total / n) : 0;
      const jadwal = cicil ? Array.from({ length: n }, (_, i) => [String(i + 1), tanggal(tambahBulan(v.cicil_mulai, i)) || '....................', uangPolos(i === n - 1 ? total - pokokCicil * (n - 1) : pokokCicil), uangPolos(total - (i === n - 1 ? total : pokokCicil * (i + 1))), '']) : [];
      const blok = [
        judulSurat('SURAT PERJANJIAN UTANG PIUTANG'), J(), pembuka(v),
        ...blokPihak(v, 'p1', 'Pihak Pertama', 'pemberi pinjaman'), ...blokPihak(v, 'p2', 'Pihak Kedua', 'penerima pinjaman'),
        P('Kedua pihak sepakat mengadakan perjanjian utang piutang dengan ketentuan sebagai berikut.'), J(0.6),
        ...pasalTtd([
          ['Jumlah pinjaman', ['Pihak Pertama meminjamkan uang kepada Pihak Kedua sebesar ' + duit(v.jumlah) + (ada(v.guna) ? ' untuk ' + tanpaTitik(v.guna) : '') + '.', 'Uang tersebut ' + (v.serah === 'tunai' ? 'diserahkan secara tunai' : 'dikirim melalui transfer bank') + ' pada tanggal ' + (tanggal(v.serah_tgl) || '....................') + ' dan telah diterima Pihak Kedua. Surat ini berlaku juga sebagai tanda terima uang.']],
          ['Imbalan', tambah ? 'Kedua pihak menyepakati imbalan sebesar ' + duit(String(tambah)) + ' untuk seluruh masa pinjaman, sehingga jumlah yang dikembalikan seluruhnya ' + duit(String(total)) + '.' : 'Pinjaman ini tidak dikenai bunga.'],
          ['Pengembalian', v.cara === 'cicil'
            ? ['Pihak Kedua mengembalikan pinjaman dengan cara mencicil sebanyak ' + (n ? angkaKurung(n) : '....') + ' kali, masing-masing ' + (cicil ? duit(String(pokokCicil)) : 'Rp....................') + ', dimulai pada tanggal ' + (tanggal(v.cicil_mulai) || '....................') + ' dan seterusnya setiap bulan' + (cicil && total - pokokCicil * (n - 1) !== pokokCicil ? '. Cicilan terakhir disesuaikan dengan sisa pinjaman' : '') + '.', 'Pihak Kedua boleh melunasi lebih cepat tanpa biaya tambahan.']
            : ['Pihak Kedua mengembalikan seluruh pinjaman paling lambat tanggal ' + (tanggal(v.tempo) || '....................') + '.', 'Pihak Kedua boleh melunasi lebih cepat tanpa biaya tambahan.']],
          ['Jaminan', ada(v.jaminan) ? ['Sebagai jaminan, Pihak Kedua menyerahkan ' + tanpaTitik(v.jaminan) + '.', 'Jaminan dikembalikan kepada Pihak Kedua segera setelah pinjaman lunas. Selama pinjaman berjalan, Pihak Pertama menyimpannya dengan baik dan tidak menjual atau menjaminkannya kepada orang lain.', 'Penjualan jaminan untuk melunasi pinjaman hanya dilakukan atas persetujuan kedua pihak atau berdasarkan putusan pengadilan.'] : ''],
          ['Keterlambatan', 'Bila Pihak Kedua terlambat membayar lebih dari ' + (jml(v.tenggang) ? angkaKurung(jml(v.tenggang)) : '....') + ' hari sejak tanggal jatuh tempo, Pihak Pertama memberi peringatan tertulis dan berhak menagih seluruh sisa pinjaman sekaligus. Kedua pihak dapat menyepakati jadwal baru secara tertulis.'],
          ['Bila salah satu pihak meninggal dunia', 'Hak dan kewajiban dalam perjanjian ini beralih kepada ahli warisnya sesuai ketentuan yang berlaku.'],
          ['Penyelesaian perselisihan', SELISIH + 'tempat tinggal Pihak Kedua.'],
          ['Penutup', penutupJanji(v)],
        ], ttdDua(v, g, { di: 2 })), ...saksiTtd(v),
      ];
      if (cicil && v.jadwal && n <= 120) blok.push(J(1.5), { j: 'p', isi: [{ t: 'LAMPIRAN: JADWAL CICILAN', b: true }], rata: 'c', kw: true }, J(0.4), { j: 'tabel', ulangJudul: true, s: -1, kolom: [{ judul: 'Ke', lebar: 9, rata: 'c' }, { judul: 'Jatuh tempo', lebar: 28, rata: 'l' }, { judul: 'Cicilan (Rp)', lebar: 20, rata: 'r' }, { judul: 'Sisa (Rp)', lebar: 20, rata: 'r' }, { judul: 'Paraf', lebar: 23, rata: 'c' }], baris: jadwal });
      return { judul: 'Perjanjian utang piutang' + (ada(v.p2_nama) ? ' - ' + v.p2_nama.trim() : ''), blok };
    },
  },

  'jual-beli-tanah': {
    nama: 'Surat jual beli tanah',
    banyakHalaman: true,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      {
        judul: 'Tanah yang dijual',
        medan: [
          pilih('objek', 'Yang dijual', [['tanah', 'Tanah'], ['tanah dan bangunan', 'Tanah dan rumah atau bangunan'], ['tanah sawah', 'Sawah'], ['tanah kebun', 'Kebun']], 'tanah'),
          area('lokasi', 'Letak', 'Desa Sukamaju, Kecamatan Contoh, Kabupaten Contoh', { baris: 2 }), teks('luas', 'Luas (meter persegi)', '300', {}),
          teks('bukti', 'Bukti hak', 'Sertifikat Hak Milik Nomor 01234 atas nama Hendra Wijaya', { bantuan: 'Sertifikat, girik, letter C, atau surat keterangan tanah.' }),
          teks('utara', 'Batas utara', 'tanah milik Ahmad Fauzi'), teks('timur', 'Batas timur', 'jalan desa'), teks('selatan', 'Batas selatan', 'tanah milik Siti Aminah'), teks('barat', 'Batas barat', 'saluran air'),
        ],
      },
      grupPihak('p1', 'Pihak Pertama (penjual)', { nama: 'Hendra Wijaya', pekerjaan: 'Petani', alamat: ALAMAT1 }, [teks('pasangan', 'Suami atau istri yang menyetujui (opsional)', 'Siti Rahmah', { bantuan: 'Tanah yang diperoleh selama perkawinan umumnya harta bersama, jadi pasangan ikut menyetujui.' })]),
      grupPihak('p2', 'Pihak Kedua (pembeli)', { nama: 'Rizky Ananda', pekerjaan: 'Wiraswasta', alamat: ALAMAT2 }),
      {
        judul: 'Harga dan pembayaran',
        medan: [
          uang('harga', 'Harga', '150000000'), pilih('bayar', 'Cara membayar', [['lunas', 'Lunas'], ['dp', 'Uang muka, lalu pelunasan']], 'lunas'),
          uang('dp', 'Uang muka', '50000000', { tampil: (v) => v.bayar === 'dp' }), tgl('lunas_tgl', 'Pelunasan paling lambat', 30, { tampil: (v) => v.bayar === 'dp' }),
          pilih('biaya', 'Biaya pembuatan akta dan balik nama', [['pembeli', 'Ditanggung pembeli'], ['bersama', 'Ditanggung berdua, sama besar'], ['penjual', 'Ditanggung penjual']], 'pembeli'),
          tgl('ppat', 'Akta jual beli dibuat paling lambat', 60),
        ],
      },
      grupSaksi(), { judul: 'Mengetahui', medan: [teks('kades', 'Nama kepala desa atau lurah (opsional)', ''), teks('kades_jabatan', 'Jabatan', 'Kepala Desa Sukamaju')] }, grupTempat(), grupMeterai('Dibubuhi meterai Rp10.000. Surat ini bukan pengganti akta jual beli dari PPAT.'),
    ],
    susun(v, g) {
      const ob = v.objek || 'tanah', h = bacaUang(v.harga), dp = bacaUang(v.dp) || 0;
      const blok = [
        judulSurat('SURAT PERJANJIAN JUAL BELI ' + ob.toUpperCase()), J(), pembuka(v),
        ...blokPihak(v, 'p1', 'Pihak Pertama', 'penjual'), ...blokPihak(v, 'p2', 'Pihak Kedua', 'pembeli'),
        P('Kedua pihak sepakat mengadakan jual beli dengan ketentuan sebagai berikut.'), J(0.6),
        ...pasalTtd([
          ['Objek jual beli', ['Pihak Pertama menjual kepada Pihak Kedua sebidang ' + ob + ' seluas ' + isi(v.luas, '........') + ' meter persegi yang terletak di ' + isi(tanpaTitik(v.lokasi)) + ', dengan bukti hak ' + isi(tanpaTitik(v.bukti)) + '.', 'Batas-batasnya: sebelah utara ' + isi(v.utara, '....................') + ', sebelah timur ' + isi(v.timur, '....................') + ', sebelah selatan ' + isi(v.selatan, '....................') + ', dan sebelah barat ' + isi(v.barat, '....................') + '.']],
          ['Harga dan pembayaran', ['Harga disepakati sebesar ' + duit(v.harga) + '.', v.bayar === 'dp' ? 'Pihak Kedua membayar uang muka sebesar ' + duit(v.dp) + ' saat surat ini ditandatangani. Sisanya sebesar ' + (h != null ? duit(String(Math.max(0, h - dp))) : 'Rp....................') + ' dilunasi paling lambat tanggal ' + (tanggal(v.lunas_tgl) || '....................') + '.' : 'Pihak Kedua telah membayar lunas saat surat ini ditandatangani. Surat ini berlaku juga sebagai tanda terima pembayaran.']],
          ['Jaminan penjual', ['Pihak Pertama menjamin bahwa ' + ob + ' tersebut benar miliknya yang sah, tidak dalam sengketa, tidak disita, tidak dijaminkan, dan belum dijual kepada orang lain.', ada(v.pasangan) ? 'Penjualan ini telah disetujui oleh ' + v.pasangan.trim() + ' selaku suami atau istri Pihak Pertama, yang ikut menandatangani surat ini.' : '', 'Bila di kemudian hari ada pihak lain yang menggugat hak atas ' + ob + ' tersebut, Pihak Pertama bertanggung jawab sepenuhnya.']],
          ['Akta jual beli dan balik nama', ['Kedua pihak akan membuat akta jual beli di hadapan Pejabat Pembuat Akta Tanah (PPAT) paling lambat tanggal ' + (tanggal(v.ppat) || '....................') + ', lalu mendaftarkan peralihan haknya ke kantor pertanahan.', 'Pajak penghasilan penjual menjadi tanggungan Pihak Pertama dan BPHTB menjadi tanggungan Pihak Kedua. Biaya akta dan balik nama ' + ({ pembeli: 'ditanggung Pihak Kedua', penjual: 'ditanggung Pihak Pertama', bersama: 'ditanggung kedua pihak sama besar' }[v.biaya] || 'ditanggung Pihak Kedua') + '.']],
          ['Penyerahan', 'Pihak Pertama menyerahkan ' + ob + ' beserta surat-suratnya kepada Pihak Kedua setelah harga dibayar lunas.'],
          ['Pembatalan', v.bayar === 'dp' ? 'Bila Pihak Kedua membatalkan pembelian tanpa alasan yang sah, uang muka menjadi hak Pihak Pertama. Bila Pihak Pertama yang membatalkan, uang muka dikembalikan seluruhnya ditambah jumlah yang sama sebagai ganti rugi.' : 'Bila jual beli batal karena kesalahan Pihak Pertama, seluruh uang yang sudah diterima dikembalikan kepada Pihak Kedua.'],
          ['Penyelesaian perselisihan', SELISIH + 'letak ' + ob + '.'],
          ['Penutup', penutupJanji(v)],
        ], ttdDua(v, g)),
      ];
      if (ada(v.pasangan)) blok.push(J(), { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Menyetujui,', 'suami atau istri Pihak Pertama,'], nama: v.pasangan }] });
      blok.push(...saksiTtd(v));
      if (ada(v.kades)) blok.push(J(), { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Mengetahui,', isi(v.kades_jabatan, 'Kepala Desa') + ','], nama: v.kades, garis: true }] });
      return { judul: 'Jual beli ' + ob + (ada(v.p2_nama) ? ' - ' + v.p2_nama.trim() : ''), blok };
    },
  },

  'jual-beli-kendaraan': {
    nama: 'Surat jual beli motor atau mobil',
    margin: MARGIN_PADAT,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      {
        judul: 'Kendaraan',
        medan: [
          pilih('jenis', 'Jenis', [['sepeda motor', 'Sepeda motor'], ['mobil', 'Mobil']], 'sepeda motor'), teks('merek', 'Merek dan tipe', 'Honda Beat Street'), teks('tahun', 'Tahun pembuatan', '2022'), teks('warna', 'Warna', 'Hitam'),
          teks('nopol', 'Nomor polisi', 'DA 1234 XX'), teks('rangka', 'Nomor rangka', '', { ph: 'Lihat STNK' }), teks('mesin', 'Nomor mesin', '', { ph: 'Lihat STNK' }), teks('bpkb', 'Nomor BPKB', ''), teks('stnk', 'STNK atas nama', 'Hendra Wijaya'),
          area('serta', 'Yang ikut diserahkan', 'STNK, BPKB, faktur, dan dua kunci', { baris: 2 }),
        ],
      },
      grupPihak('p1', 'Pihak Pertama (penjual)', { nama: 'Hendra Wijaya', pekerjaan: 'Karyawan swasta', alamat: ALAMAT1 }),
      grupPihak('p2', 'Pihak Kedua (pembeli)', { nama: 'Rizky Ananda', pekerjaan: 'Mahasiswa', alamat: ALAMAT2 }),
      { judul: 'Harga', medan: [uang('harga', 'Harga', '14500000'), pilih('bayar', 'Pembayaran', [['tunai', 'Lunas, tunai'], ['transfer', 'Lunas, transfer']], 'tunai'), teks('jam', 'Jam penyerahan', '10.00 WITA', { bantuan: 'Penting bila ada tilang elektronik pada hari yang sama.' }), teks('balik', 'Batas balik nama oleh pembeli (hari)', '30', {})] },
      grupSaksi(), grupTempat(), grupMeterai(),
    ],
    contohLain: [{ nama: 'Mobil', nilai: { jenis: 'mobil', merek: 'Toyota Avanza 1.3 G', tahun: '2018', warna: 'Putih', nopol: 'DA 1234 AB', serta: 'STNK, BPKB, faktur, buku servis, ban serep, dongkrak, dan dua kunci', harga: '135000000', bayar: 'transfer' } }],
    susun(v, g) {
      const k = v.jenis || 'sepeda motor';
      const data = [['Merek dan tipe', isi(v.merek)], ['Tahun pembuatan', isi(v.tahun)], ['Warna', isi(v.warna)], ['Nomor polisi', isi(v.nopol)], ['Nomor rangka', isi(v.rangka)], ['Nomor mesin', isi(v.mesin)], ['Nomor BPKB', isi(v.bpkb)], ['STNK atas nama', isi(v.stnk)]];
      return {
        judul: 'Jual beli ' + k + (ada(v.nopol) ? ' ' + v.nopol.trim() : ''),
        blok: [
          judulSurat('SURAT JUAL BELI ' + k.toUpperCase()), J(), pembuka(v),
          ...blokPihak(v, 'p1', 'Pihak Pertama', 'penjual'), ...blokPihak(v, 'p2', 'Pihak Kedua', 'pembeli'),
          P('Pihak Pertama menjual kepada Pihak Kedua satu unit ' + k + ' dengan data sebagai berikut:'), { j: 'kv', baris: data, kiri: KIRI }, J(0.6),
          P('Jual beli ini dilakukan dengan ketentuan:'),
          { j: 'daftar', gaya: 'angka', butir: [
            'Harga disepakati sebesar ' + duit(v.harga) + ' dan telah dibayar lunas secara ' + (v.bayar === 'transfer' ? 'transfer' : 'tunai') + '. Surat ini berlaku juga sebagai tanda terima pembayaran.',
            'Pihak Pertama menyerahkan kendaraan beserta ' + isi(tanpaTitik(kecilAwal(v.serta).replace(/^sTNK/, 'STNK').replace(/^bPKB/, 'BPKB'))) + ' pada tanggal ' + (tanggal(v.tanggal) || '....................') + (ada(v.jam) ? ' pukul ' + v.jam.trim() : '') + '.',
            'Pihak Pertama menjamin kendaraan tersebut miliknya yang sah, bukan hasil tindak pidana, tidak sedang dijaminkan atau dicicil, dan surat-suratnya asli.',
            'Pihak Kedua telah memeriksa dan mencoba kendaraan, serta menerimanya dalam keadaan seperti saat diserahkan.',
            'Sejak waktu penyerahan, pajak, tilang, dan segala akibat pemakaian kendaraan menjadi tanggung jawab Pihak Kedua. Pelanggaran atau tunggakan sebelum waktu penyerahan tetap menjadi tanggung jawab Pihak Pertama.',
            'Pihak Kedua mengurus balik nama paling lambat ' + (jml(v.balik) ? angkaKurung(jml(v.balik)) : '....') + ' hari setelah penyerahan. Pihak Pertama berhak melaporkan penjualan ke Samsat supaya data kendaraan atas namanya diblokir.',
          ] }, J(0.6),
          P('Demikian surat jual beli ini dibuat dalam rangkap 2 (dua) yang mempunyai kekuatan hukum yang sama, dan ditandatangani kedua pihak dalam keadaan sadar tanpa paksaan.'), J(),
          ttdDua(v, g, { satu: 'Penjual,', dua: 'Pembeli,' }), ...saksiTtd(v),
        ],
      };
    },
  },

  'perjanjian-kerja-sama': {
    nama: 'Surat perjanjian kerja sama usaha',
    banyakHalaman: true,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      { judul: 'Usaha', medan: [teks('nomor', 'Nomor surat (opsional)', ''), teks('usaha', 'Nama usaha atau kegiatan', 'Warung Kopi Pojok'), area('lingkup', 'Bentuk kerja sama', 'mendirikan dan mengelola warung kopi di Jl. Mawar No. 7, Banjarmasin', { baris: 2, bantuan: 'Lanjutan kalimat "Kedua pihak bekerja sama untuk".' }), tgl('mulai', 'Mulai tanggal', 7), teks('lama', 'Lama kerja sama (tahun)', '2', {})] },
      grupPihak('p1', 'Pihak Pertama', { nama: 'Hendra Wijaya', pekerjaan: 'Wiraswasta', alamat: ALAMAT1 }),
      grupPihak('p2', 'Pihak Kedua', { nama: 'Rizky Ananda', pekerjaan: 'Barista', alamat: ALAMAT2 }),
      {
        judul: 'Modal, tugas, dan bagi hasil',
        medan: [
          area('modal1', 'Modal atau setoran Pihak Pertama', 'uang tunai sebesar Rp40.000.000', { baris: 2 }), area('modal2', 'Modal atau setoran Pihak Kedua', 'mesin kopi, keahlian, dan tenaga untuk menjalankan usaha sehari-hari', { baris: 2 }),
          area('tugas1', 'Tugas Pihak Pertama (satu baris satu tugas)', 'Menyediakan modal sesuai perjanjian\nMemeriksa laporan keuangan setiap bulan', { baris: 2 }), area('tugas2', 'Tugas Pihak Kedua (satu baris satu tugas)', 'Mengelola usaha sehari-hari\nMencatat semua pemasukan dan pengeluaran\nMenyerahkan laporan keuangan paling lambat tanggal 5 setiap bulan', { baris: 3 }),
          teks('bagi1', 'Bagian keuntungan Pihak Pertama (%)', '60', {}), teks('bagi2', 'Bagian keuntungan Pihak Kedua (%)', '40', {}),
          pilih('kapan', 'Keuntungan dibagikan', [['setiap bulan', 'Setiap bulan'], ['setiap tiga bulan', 'Setiap tiga bulan'], ['setiap akhir tahun', 'Setiap akhir tahun']], 'setiap bulan'),
          pilih('rugi', 'Bila usaha rugi', [['modal', 'Kerugian uang ditanggung pemberi modal'], ['sama', 'Ditanggung berdua sesuai persentase bagi hasil']], 'sama'),
          teks('berhenti', 'Pemberitahuan bila ingin mengakhiri (hari)', '60', {}),
        ],
      },
      grupSaksi(), grupTempat(), grupMeterai(),
    ],
    contohLain: [
      { nama: 'Bagi hasil sawah atau ternak', nilai: { usaha: 'Penggemukan sapi', lingkup: 'memelihara dan menggemukkan 2 (dua) ekor sapi di kandang milik Pihak Kedua', lama: '1', modal1: '2 (dua) ekor sapi bakalan seharga Rp30.000.000', modal2: 'kandang, pakan hijauan, dan tenaga pemeliharaan', tugas1: 'Menyediakan sapi bakalan\nMenanggung biaya vaksin dan obat', tugas2: 'Memberi pakan dan membersihkan kandang setiap hari\nMemberi kabar bila sapi sakit', bagi1: '50', bagi2: '50', kapan: 'setiap akhir tahun', rugi: 'modal', berhenti: '30' } },
    ],
    susun(v, g) {
      const n = jml(v.lama), a = jml(v.bagi1), b = jml(v.bagi2), akhir = v.mulai && n ? tambahBulan(v.mulai, n * 12, -1) : '';
      return {
        judul: 'Perjanjian kerja sama' + (ada(v.usaha) ? ' - ' + v.usaha.trim() : ''),
        blok: [
          judulSurat('SURAT PERJANJIAN KERJA SAMA'), ada(v.nomor) ? { j: 'p', isi: 'Nomor: ' + v.nomor.trim(), rata: 'c' } : null, J(), pembuka(v),
          ...blokPihak(v, 'p1', 'Pihak Pertama', 'mitra usaha pertama'), ...blokPihak(v, 'p2', 'Pihak Kedua', 'mitra usaha kedua'),
          P('Kedua pihak sepakat mengadakan kerja sama dengan ketentuan sebagai berikut.'), J(0.6),
          ...pasalTtd([
            ['Bentuk kerja sama', 'Kedua pihak bekerja sama untuk ' + isi(tanpaTitik(kecilAwal(v.lingkup))) + (ada(v.usaha) ? ', dengan nama usaha ' + v.usaha.trim() : '') + '.'],
            ['Jangka waktu', 'Kerja sama berlaku selama ' + (n ? angkaKurung(n) : '....') + ' tahun, mulai tanggal ' + (tanggal(v.mulai) || '....................') + ' sampai dengan tanggal ' + (akhir ? tanggal(akhir) : '....................') + ', dan dapat diperpanjang atas kesepakatan tertulis kedua pihak.'],
            ['Modal', ['Pihak Pertama menyetorkan ' + isi(tanpaTitik(kecilAwal(v.modal1))) + '.', 'Pihak Kedua menyetorkan ' + isi(tanpaTitik(kecilAwal(v.modal2))) + '.', 'Penambahan modal hanya dilakukan atas persetujuan kedua pihak.']],
            ['Tugas Pihak Pertama', butir(v.tugas1)], ['Tugas Pihak Kedua', butir(v.tugas2)],
            ['Pembagian keuntungan', ['Keuntungan bersih, yaitu pemasukan dikurangi seluruh biaya usaha, dibagi ' + (a || '....') + '% untuk Pihak Pertama dan ' + (b || '....') + '% untuk Pihak Kedua.', 'Keuntungan dibagikan ' + (v.kapan || 'setiap bulan') + ' setelah laporan keuangan diperiksa bersama.']],
            ['Kerugian', v.rugi === 'modal' ? 'Kerugian uang ditanggung pihak yang menyetorkan modal uang, sedangkan pihak yang mengelola tidak menerima bagian atas tenaganya, kecuali kerugian itu timbul karena kesengajaan atau kelalaian pengelola.' : 'Kerugian usaha ditanggung kedua pihak sesuai persentase pembagian keuntungan, kecuali kerugian itu timbul karena kesengajaan atau kelalaian salah satu pihak.'],
            ['Berakhirnya kerja sama', ['Pihak yang ingin mengakhiri kerja sama lebih awal memberi tahu secara tertulis paling lambat ' + (jml(v.berhenti) ? angkaKurung(jml(v.berhenti)) : '....') + ' hari sebelumnya.', 'Saat kerja sama berakhir, kedua pihak menghitung harta dan utang usaha bersama-sama. Modal dikembalikan kepada penyetornya dari harta yang tersisa, dan kelebihannya dibagi sesuai persentase pembagian keuntungan.']],
            ['Keadaan memaksa', 'Kedua pihak tidak dianggap lalai bila kewajibannya tertunda karena bencana alam, kebakaran, kerusuhan, atau keadaan lain di luar kemampuannya, asalkan segera memberi tahu pihak lainnya.'],
            ['Penyelesaian perselisihan', SELISIH + 'tempat usaha.'],
            ['Penutup', penutupJanji(v)],
          ], ttdDua(v, g)), ...saksiTtd(v),
        ],
      };
    },
  },

  'perjanjian-damai': {
    nama: 'Surat perjanjian damai',
    kelompok: [
      { judul: 'Kejadian', medan: [pilih('perkara', 'Perkara', [['kecelakaan lalu lintas', 'Kecelakaan lalu lintas'], ['perselisihan', 'Perselisihan'], ['kerusakan barang', 'Kerusakan barang']], 'kecelakaan lalu lintas'), tgl('kejadian', 'Tanggal kejadian', -2), teks('jam', 'Jam (opsional)', '16.30 WITA'), teks('tempat', 'Tempat kejadian', 'Jl. Ahmad Yani Km 5, Banjarmasin'), area('uraian', 'Uraian singkat', 'sepeda motor Pihak Pertama bersenggolan dengan sepeda motor Pihak Kedua sehingga kedua kendaraan lecet dan Pihak Kedua mengalami luka ringan', { baris: 3 })] },
      grupPihak('p1', 'Pihak Pertama', { nama: 'Budi Santoso', pekerjaan: 'Karyawan swasta', alamat: ALAMAT1 }),
      grupPihak('p2', 'Pihak Kedua', { nama: 'Andi Saputra', pekerjaan: 'Mahasiswa', alamat: ALAMAT2 }),
      {
        judul: 'Isi kesepakatan',
        medan: [
          cepat('sepakat_cepat', 'Tambah kesepakatan umum', 'sepakat', [
            ['Biaya berobat', 'Pihak Pertama menanggung biaya pengobatan Pihak Kedua sampai sembuh berdasarkan kuitansi dari fasilitas kesehatan.'],
            ['Perbaikan kendaraan', 'Kerusakan kendaraan ditanggung oleh pemiliknya masing-masing.'],
            ['Saling memaafkan', 'Kedua pihak saling memaafkan dan tidak menyimpan dendam.'],
            ['Tidak mengulangi', 'Kedua pihak berjanji tidak mengulangi perbuatan yang sama.'],
            ['Tidak menuntut', 'Setelah kesepakatan ini dilaksanakan, kedua pihak tidak saling menuntut di kemudian hari.'],
          ], 'tambah'),
          area('sepakat', 'Kesepakatan (satu baris satu poin)', 'Pihak Pertama menanggung biaya pengobatan Pihak Kedua sampai sembuh berdasarkan kuitansi dari fasilitas kesehatan.\nKerusakan kendaraan ditanggung oleh pemiliknya masing-masing.\nKedua pihak saling memaafkan dan tidak menyimpan dendam.', { baris: 5 }),
          uang('santunan', 'Uang yang diserahkan sekarang (opsional)', ''),
        ],
      },
      grupSaksi(), { judul: 'Mengetahui', medan: [teks('tahu', 'Nama (opsional)', ''), teks('tahu_jabatan', 'Jabatan', 'Ketua RT 005')] }, grupTempat(), grupMeterai(),
    ],
    susun(v, g) {
      const s = butir(v.sepakat);
      if (bacaUang(v.santunan)) s.push('Pada saat surat ini ditandatangani, Pihak Pertama menyerahkan uang sebesar ' + duit(v.santunan) + ' dan telah diterima Pihak Kedua.');
      const blok = [
        judulSurat('SURAT PERJANJIAN DAMAI'), J(), pembuka(v),
        { j: 'kv', baris: dataPihak(v, 'p1'), kiri: KIRI }, P(['selanjutnya disebut ', { t: 'Pihak Pertama', b: true }, '.']), J(0.6),
        { j: 'kv', baris: dataPihak(v, 'p2'), kiri: KIRI }, P(['selanjutnya disebut ', { t: 'Pihak Kedua', b: true }, '.']), J(0.6),
        P('Sehubungan dengan ' + (v.perkara || 'perselisihan') + ' yang terjadi pada hari ' + (hariTanggal(v.kejadian) || '....................') + (ada(v.jam) ? ' sekitar pukul ' + v.jam.trim() : '') + ' di ' + isi(tanpaTitik(v.tempat)) + ', yaitu ' + isi(tanpaTitik(kecilAwal(v.uraian))) + ', kedua pihak sepakat menyelesaikannya secara kekeluargaan dengan ketentuan sebagai berikut:'),
        s.length ? { j: 'daftar', gaya: 'angka', butir: s, rata: 'j' } : P(TITIK), J(0.6),
        P('Demikian surat perjanjian damai ini dibuat dalam rangkap 2 (dua) yang mempunyai kekuatan hukum yang sama, dan ditandatangani kedua pihak dalam keadaan sadar tanpa paksaan dari pihak mana pun.'), J(),
        ttdDua(v, g), ...saksiTtd(v),
      ];
      if (ada(v.tahu)) blok.push(J(), { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Mengetahui,', isi(v.tahu_jabatan, '') + ','], nama: v.tahu, garis: true }] });
      return { judul: 'Surat perjanjian damai', blok };
    },
  },

  'ahli-waris': {
    nama: 'Surat pernyataan ahli waris',
    kelompok: [
      { judul: 'Almarhum atau almarhumah', medan: [teks('alm', 'Nama lengkap', 'H. Abdul Rahman'), pilih('alm_sebut', 'Sebutan', [['almarhum', 'Almarhum'], ['almarhumah', 'Almarhumah']], 'almarhum'), tgl('wafat', 'Tanggal wafat', -60), teks('wafat_di', 'Meninggal di', 'Banjarmasin'), area('alm_alamat', 'Alamat terakhir', ALAMAT1, { baris: 2 }), teks('akta', 'Nomor akta kematian (opsional)', '')] },
      { judul: 'Ahli waris', medan: [area('waris', 'Satu orang per baris: nama | hubungan | tempat, tanggal lahir', 'Hj. Siti Aminah | Istri | Banjarmasin, 4 Mei 1962\nHendra Wijaya | Anak kandung | Banjarmasin, 12 Januari 1985\nDewi Lestari | Anak kandung | Banjarmasin, 9 September 1990', { baris: 5 })] },
      { judul: 'Keperluan', medan: [teks('guna', 'Surat ini dipakai untuk', 'mengurus tabungan almarhum di bank', { bantuan: 'Contoh: mengurus balik nama sertifikat tanah, mencairkan tabungan, atau klaim asuransi.' }), teks('kuasa', 'Ahli waris yang ditunjuk mewakili (opsional)', '')] },
      grupSaksi(), { judul: 'Mengetahui', medan: [teks('lurah', 'Nama kepala desa atau lurah (opsional)', ''), teks('lurah_jabatan', 'Jabatan', 'Lurah Sukamaju'), teks('camat', 'Nama camat (opsional)', ''), teks('camat_jabatan', 'Jabatan', 'Camat Contoh')] }, grupTempat(), { judul: 'Meterai', medan: [centang('meterai', 'Tampilkan tempat meterai pada ahli waris pertama', true)] },
    ],
    susun(v) {
      const w = String(v.waris || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((x) => ada(x[0]));
      const alm = (v.alm_sebut || 'almarhum') + ' ' + isi(v.alm);
      const blok = [
        judulSurat('SURAT PERNYATAAN AHLI WARIS'), J(),
        P('Kami yang bertanda tangan di bawah ini, para ahli waris dari ' + alm + ', menyatakan dengan sesungguhnya bahwa:'),
        { j: 'daftar', gaya: 'angka', rata: 'j', butir: [
          'Pada tanggal ' + (tanggal(v.wafat) || '....................') + ' telah meninggal dunia di ' + isi(v.wafat_di) + ', ' + isi(v.alm) + ', dengan alamat terakhir ' + isi(tanpaTitik(v.alm_alamat)) + (ada(v.akta) ? ', sesuai akta kematian nomor ' + v.akta.trim() : '') + '.',
          (v.alm_sebut === 'almarhumah' ? 'Almarhumah' : 'Almarhum') + ' meninggalkan ' + (w.length ? angkaKurung(w.length) : '....') + ' orang ahli waris sebagaimana tercantum dalam tabel di bawah ini, dan tidak ada ahli waris lain.',
        ] }, J(0.4),
        { j: 'tabel', ulangJudul: true, kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, { judul: 'Nama', lebar: 36, rata: 'l' }, { judul: 'Hubungan', lebar: 22, rata: 'l' }, { judul: 'Tempat, tanggal lahir', lebar: 35, rata: 'l' }], baris: w.length ? w.map((x, i) => [String(i + 1), x[0], x[1] || '', x[2] || '']) : [['', '', '', '']] }, J(0.6),
        ada(v.kuasa) ? P('Para ahli waris sepakat menunjuk ' + v.kuasa.trim() + ' untuk mewakili dan bertindak atas nama seluruh ahli waris dalam keperluan tersebut.') : null,
        P('Surat pernyataan ini kami buat untuk ' + isi(tanpaTitik(v.guna)) + '. Bila di kemudian hari ternyata pernyataan ini tidak benar atau ada ahli waris lain yang belum disebutkan, kami bersedia bertanggung jawab sesuai hukum yang berlaku.'), J(),
        { j: 'p', isi: tempatTanggal(v), rata: 'r', kw: true }, { j: 'p', isi: 'Para ahli waris,', rata: 'c', kw: true }, J(0.3),
      ];
      const orang = w.length ? w : [[TITIK]];
      for (let i = 0; i < orang.length; i += 2) blok.push({ j: 'ttd', posisi: 'tengah', kolom: orang.slice(i, i + 2).map((x, k) => ({ atas: [x[1] ? x[1] + ',' : ''], nama: x[0], meterai: !!v.meterai && i + k === 0 })) }, J(0.5));
      blok.push(...saksiTtd(v));
      const tahu = [[v.lurah, v.lurah_jabatan], [v.camat, v.camat_jabatan]].filter(([n]) => ada(n));
      if (tahu.length) blok.push(J(), { j: 'p', isi: 'Mengetahui,', rata: 'c', kw: true }, { j: 'ttd', posisi: 'tengah', kolom: tahu.map(([n, j]) => ({ atas: [isi(j, '') + ','], nama: n, garis: true })) });
      return { judul: 'Surat pernyataan ahli waris', blok };
    },
  },

  'izin-orang-tua': {
    nama: 'Surat izin orang tua',
    kelompok: [
      { judul: 'Orang tua atau wali', medan: [teks('ortu', 'Nama', 'Budi Santoso'), pilih('hubungan', 'Hubungan', [['ayah', 'Ayah'], ['ibu', 'Ibu'], ['wali', 'Wali']], 'ayah'), teks('ortu_kerja', 'Pekerjaan', 'Wiraswasta'), area('ortu_alamat', 'Alamat', ALAMAT2, { baris: 2 }), teks('ortu_hp', 'Nomor telepon (opsional)', '')] },
      { judul: 'Anak', medan: [teks('anak', 'Nama anak', 'Nabila Putri'), teks('anak_ttl', 'Tempat, tanggal lahir (opsional)', ''), teks('anak_kelas', 'Kelas dan sekolah, atau pekerjaan', 'Kelas XI, SMA Negeri 1 Contoh')] },
      {
        judul: 'Kegiatan',
        medan: [
          cepat('giat_cepat', 'Pilih contoh', 'giat', [['Studi wisata', 'mengikuti studi wisata ke Yogyakarta yang diadakan sekolah'], ['PKL atau magang', 'melaksanakan praktik kerja lapangan (PKL)'], ['Kemah pramuka', 'mengikuti perkemahan pramuka yang diadakan sekolah'], ['Bekerja', 'bekerja di perusahaan yang Bapak/Ibu pimpin'], ['Lomba', 'mengikuti lomba mewakili sekolah'], ['Kos atau merantau', 'tinggal di luar kota untuk melanjutkan pendidikan']]),
          area('giat', 'Diberi izin untuk', 'mengikuti studi wisata ke Yogyakarta yang diadakan sekolah', { baris: 2 }), tgl('mulai', 'Mulai tanggal', 14), tgl('selesai', 'Sampai tanggal', 17),
          centang('sehat', 'Nyatakan anak dalam keadaan sehat', true), centang('tanggung', 'Nyatakan orang tua ikut bertanggung jawab', true), centang('meterai', 'Tampilkan tempat meterai', false, { bantuan: 'Biasanya hanya diminta untuk melamar kerja.' }),
        ],
      },
      grupTempat(), grupTtd('Tanda tangan orang tua'),
    ],
    contohLain: [{ nama: 'Izin bekerja', nilai: { anak_kelas: 'Lulusan SMK Negeri 1 Contoh', giat: 'melamar dan bekerja di PT Sinar Harapan Mandiri, termasuk bila ditempatkan di luar kota', selesai: '', meterai: true } }],
    susun(v, g) {
      const h = { ayah: 'ayah', ibu: 'ibu', wali: 'wali' }[v.hubungan] || 'orang tua', tambah = [];
      if (v.sehat) tambah.push('Anak saya dalam keadaan sehat jasmani dan rohani.');
      if (v.tanggung) tambah.push('Saya bertanggung jawab atas sikap anak saya selama kegiatan berlangsung dan mendukung aturan yang ditetapkan penyelenggara.');
      return {
        judul: 'Surat izin orang tua' + (ada(v.anak) ? ' - ' + v.anak.trim() : ''),
        blok: [
          judulSurat('SURAT IZIN ORANG TUA'), J(), P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', kiri: KIRI, acuan: ['Tempat, tanggal lahir'], baris: [['Nama', isi(v.ortu)], ['Pekerjaan', isi(v.ortu_kerja)], ['Alamat', isi(v.ortu_alamat)]].concat(ada(v.ortu_hp) ? [['Telepon', v.ortu_hp.trim()]] : []) },
          J(0.4), P('adalah ' + h + ' dari:'),
          { j: 'kv', kiri: KIRI, acuan: ['Tempat, tanggal lahir'], baris: [['Nama', isi(v.anak)]].concat(ada(v.anak_ttl) ? [['Tempat, tanggal lahir', v.anak_ttl.trim()]] : [], [[/kelas|sekolah|sma|smk|smp|sd/i.test(v.anak_kelas || '') ? 'Kelas dan sekolah' : 'Keterangan', isi(v.anak_kelas)]]) },
          J(0.4), P('dengan ini memberikan izin kepada anak saya untuk ' + isi(tanpaTitik(kecilAwal(v.giat))) + (v.mulai ? (ada(v.selesai) && v.selesai !== v.mulai ? ' pada tanggal ' + tanggal(v.mulai) + ' sampai dengan ' + tanggal(v.selesai) : ada(v.selesai) ? ' pada tanggal ' + tanggal(v.mulai) : ' mulai tanggal ' + tanggal(v.mulai)) : '') + '.' + (tambah.length ? ' ' + tambah.join(' ') : '')), J(),
          P('Demikian surat izin ini saya buat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'), J(),
          { j: 'ttd', kolom: [{ atas: [tempatTanggal(v), (v.hubungan === 'wali' ? 'Wali' : 'Orang tua') + ','], nama: v.ortu, meterai: !!v.meterai, gambar: g.ttd }] },
        ],
      };
    },
  },

  'pakta-integritas': {
    nama: 'Pakta integritas',
    margin: MARGIN_KOP,
    kelompok: [
      { ...grupKop({ nama: 'PANITIA PEMILIHAN KETUA KARANG TARUNA', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin', aktif: false }) },
      { judul: 'Yang menyatakan', medan: [teks('nama', 'Nama', 'Rina Kartika'), teks('nomor_id', 'NIP, NIK, atau nomor anggota', ''), teks('jabatan', 'Jabatan', 'Staf Pengadaan'), teks('unit', 'Instansi atau organisasi', 'Dinas Contoh Kabupaten Contoh'), teks('rangka', 'Dalam rangka (opsional)', 'pelaksanaan kegiatan tahun anggaran 2027')] },
      { judul: 'Isi pernyataan', medan: [area('poin', 'Pernyataan (satu baris satu poin)', 'Tidak melakukan korupsi, kolusi, dan nepotisme.\nTidak meminta atau menerima pemberian, baik langsung maupun tidak langsung, yang berhubungan dengan jabatan saya.\nBersikap jujur, terbuka, objektif, dan bertanggung jawab dalam menjalankan tugas.\nMenghindari benturan kepentingan dalam menjalankan tugas.\nMelaporkan kepada pihak berwenang bila mengetahui adanya pelanggaran.', { baris: 7 }), centang('sanksi', 'Tambahkan kesediaan menerima sanksi', true), centang('meterai', 'Tampilkan tempat meterai', true)] },
      { judul: 'Menyaksikan', medan: [teks('saksi', 'Nama atasan atau saksi (opsional)', ''), teks('saksi_jabatan', 'Jabatan', 'Kepala Dinas')] },
      grupTempat(), grupTtd(),
    ],
    contohLain: [{ nama: 'Panitia atau organisasi', nilai: { kop: true, jabatan: 'Anggota panitia', unit: 'Panitia Pemilihan Ketua Karang Taruna', rangka: 'pemilihan ketua periode 2027 sampai 2030', poin: 'Bersikap netral dan tidak memihak calon mana pun.\nMenjaga kerahasiaan suara pemilih.\nMenghitung dan mengumumkan hasil pemilihan apa adanya.\nTidak menerima pemberian dari calon atau pendukungnya.' } }],
    susun(v, g) {
      const p = butir(v.poin), kolom = [{ atas: [tempatTanggal(v), 'Yang membuat pernyataan,'], nama: v.nama, meterai: !!v.meterai, garis: true, bawah: [ada(v.nomor_id) ? v.nomor_id.trim() : ''], gambar: g.ttd }];
      if (ada(v.saksi)) kolom.unshift({ atas: ['Menyaksikan,', isi(v.saksi_jabatan, '') + ','], nama: v.saksi, garis: true });
      return {
        judul: 'Pakta integritas' + (ada(v.nama) ? ' - ' + v.nama.trim() : ''),
        blok: [kop(v, g), v.kop ? J() : null, judulSurat('PAKTA INTEGRITAS'), J(), P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', kiri: KIRI, baris: [['Nama', isi(v.nama)], ['NIP/NIK', isi(v.nomor_id)], ['Jabatan', isi(v.jabatan)], ['Instansi', isi(v.unit)]] },
          P((ada(v.rangka) ? 'dalam rangka ' + tanpaTitik(v.rangka) + ', ' : '') + 'dengan ini menyatakan bahwa saya akan:'), p.length ? { j: 'daftar', gaya: 'angka', rata: 'j', butir: p.map((x) => kecilAwal(x)) } : P(TITIK), J(0.6),
          v.sanksi ? P('Bila saya melanggar hal-hal yang saya nyatakan dalam pakta integritas ini, saya bersedia menerima sanksi sesuai ketentuan peraturan perundang-undangan.') : null, J(0.6),
          P('Demikian pakta integritas ini saya buat dengan sebenarnya dan penuh tanggung jawab.'), J(), { j: 'ttd', kolom }],
      };
    },
  },

  // ================================================================ serah terima dan dokumen usaha
  'serah-terima': {
    nama: 'Berita acara serah terima',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'PT SINAR HARAPAN MANDIRI', sub: '', alamat: 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249', aktif: false }),
      { judul: 'Judul dan nomor', medan: [pilih('jenis', 'Yang diserahterimakan', [['barang', 'Barang'], ['pekerjaan', 'Hasil pekerjaan'], ['kunci rumah', 'Rumah atau kunci'], ['uang', 'Uang'], ['jabatan', 'Jabatan atau tugas'], ['dokumen', 'Dokumen']], 'barang'), teks('nomor', 'Nomor (opsional)', '021/BAST/XII/2026'), area('dasar', 'Dasar serah terima (opsional)', '', { baris: 2, ph: 'Contoh: Surat perjanjian nomor 12/SPK/XI/2026 tanggal 3 November 2026' })] },
      { judul: 'Pihak Pertama (yang menyerahkan)', medan: [teks('p1_nama', 'Nama', 'Rina Kartika'), teks('p1_jabatan', 'Jabatan', 'Staf Umum'), teks('p1_id', 'NIP, NIK, atau nomor pegawai (opsional)', ''), area('p1_alamat', 'Instansi atau alamat', 'PT Sinar Harapan Mandiri', { baris: 2 })] },
      { judul: 'Pihak Kedua (yang menerima)', medan: [teks('p2_nama', 'Nama', 'Dimas Pratama'), teks('p2_jabatan', 'Jabatan', 'Staf Pemasaran'), teks('p2_id', 'NIP, NIK, atau nomor pegawai (opsional)', ''), area('p2_alamat', 'Instansi atau alamat', 'PT Sinar Harapan Mandiri', { baris: 2 })] },
      {
        judul: 'Rincian',
        medan: [
          kolomBarang({ label: 'Daftar yang diserahkan', labelKolom: { nama: 'Nama barang atau uraian', harga: 'Keadaan', tambah: 'Tambah baris' }, contoh: [{ nama: 'Laptop Lenovo ThinkPad, nomor seri PF12345', qty: '1', satuan: 'unit', harga: 'Baik' }, { nama: 'Pengisi daya laptop', qty: '1', satuan: 'buah', harga: 'Baik' }, { nama: 'Tas laptop', qty: '1', satuan: 'buah', harga: 'Baru' }] }, true),
          area('catatan', 'Ketentuan atau catatan (opsional)', 'Sejak serah terima ini, barang menjadi tanggung jawab Pihak Kedua dan dikembalikan bila Pihak Kedua tidak lagi bekerja di perusahaan.', { baris: 3 }),
        ],
      },
      { judul: 'Mengetahui', medan: [teks('tahu', 'Nama (opsional)', ''), teks('tahu_jabatan', 'Jabatan', 'Manajer Umum')] }, grupTempat(), grupTtd('Tanda tangan yang menyerahkan'),
    ],
    contohLain: [
      { nama: 'Hasil pekerjaan', nilai: { jenis: 'pekerjaan', dasar: 'Surat perjanjian kerja nomor 12/SPK/XI/2026 tanggal 3 November 2026', p1_nama: 'Hendra Wijaya', p1_jabatan: 'Direktur', p1_alamat: 'CV Karya Bangun', p2_nama: 'Mulyadi', p2_jabatan: 'Ketua Panitia Pembangunan', p2_alamat: 'Panitia Pembangunan Balai Warga RW 002', barang: [{ nama: 'Pengecoran lantai balai warga', qty: '80', satuan: 'm2', harga: 'Selesai 100%' }, { nama: 'Pemasangan atap baja ringan', qty: '95', satuan: 'm2', harga: 'Selesai 100%' }], catatan: 'Pihak Pertama menjamin pemeliharaan hasil pekerjaan selama 90 hari sejak serah terima.' } },
      { nama: 'Kunci dan rumah sewa', nilai: { jenis: 'kunci rumah', dasar: '', p1_nama: 'Hendra Wijaya', p1_jabatan: 'Pemilik rumah', p1_alamat: ALAMAT1, p2_nama: 'Rizky Ananda', p2_jabatan: 'Penyewa', p2_alamat: ALAMAT2, barang: [{ nama: 'Kunci pintu depan', qty: '2', satuan: 'buah', harga: 'Baik' }, { nama: 'Kunci kamar', qty: '3', satuan: 'buah', harga: 'Baik' }, { nama: 'Meteran listrik, angka 004512', qty: '1', satuan: 'unit', harga: 'Berfungsi' }], catatan: 'Rumah diterima dalam keadaan bersih, dinding baru dicat, dan semua lampu menyala.' } },
    ],
    susun(v, g) {
      const jn = v.jenis || 'barang', d = (p) => [['Nama', isi(v[p + '_nama'])], ['Jabatan', isi(v[p + '_jabatan'])]].concat(ada(v[p + '_id']) ? [['NIP/NIK', v[p + '_id'].trim()]] : [], [['Alamat', isi(v[p + '_alamat'])]]), c = butir(v.catatan);
      const blok = [
        kop(v, g), v.kop ? J() : null, judulSurat('BERITA ACARA SERAH TERIMA ' + jn.toUpperCase()), ada(v.nomor) ? { j: 'p', isi: 'Nomor: ' + v.nomor.trim(), rata: 'c' } : null, J(),
        P('Pada hari ini, ' + (hariTanggal(v.tanggal) || '....................') + ', bertempat di ' + isi(v.kota, '....................') + ', kami yang bertanda tangan di bawah ini:'),
        { j: 'kv', baris: d('p1'), kiri: KIRI }, P(['selanjutnya disebut ', { t: 'Pihak Pertama', b: true }, ';']), J(0.4), { j: 'kv', baris: d('p2'), kiri: KIRI }, P(['selanjutnya disebut ', { t: 'Pihak Kedua', b: true }, '.']), J(0.6),
        P((ada(v.dasar) ? 'Berdasarkan ' + tanpaTitik(kecilAwal(v.dasar)) + ', ' : '') + 'Pihak Pertama menyerahkan kepada Pihak Kedua, dan Pihak Kedua menerima dari Pihak Pertama, ' + (jn === 'jabatan' ? 'jabatan beserta tugas dan kelengkapannya' : jn === 'pekerjaan' ? 'hasil pekerjaan' : jn) + ' dengan rincian sebagai berikut:'), J(0.4),
        TABEL_KET(v, jn === 'pekerjaan' ? ['Uraian pekerjaan', 'Volume', 'Keadaan'] : jn === 'uang' ? ['Uraian', 'Jumlah', 'Keterangan'] : jn === 'dokumen' ? ['Nama dokumen', 'Jumlah', 'Keterangan'] : jn === 'jabatan' ? ['Uraian', 'Jumlah', 'Keterangan'] : ['Nama barang', 'Jumlah', 'Keadaan']), J(0.6),
        c.length > 1 ? { j: 'daftar', gaya: 'angka', butir: c, rata: 'j' } : c.length ? P(tanpaTitik(c[0]) + '.') : null, J(0.6),
        P('Demikian berita acara serah terima ini dibuat dalam rangkap 2 (dua) untuk dipergunakan sebagaimana mestinya.'), J(),
        { j: 'ttd', kolom: [{ atas: ['Pihak Kedua,', 'Yang menerima,'], nama: v.p2_nama, garis: true }, { atas: ['Pihak Pertama,', 'Yang menyerahkan,'], nama: v.p1_nama, garis: true, gambar: g.ttd }] },
      ];
      if (ada(v.tahu)) blok.push(J(), { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Mengetahui,', isi(v.tahu_jabatan, '') + ','], nama: v.tahu, garis: true }] });
      return { judul: 'Serah terima ' + jn + (ada(v.nomor) ? ' ' + v.nomor.trim().replace(/[\/\\]/g, '-') : ''), blok };
    },
  },

  'penawaran-harga': {
    nama: 'Surat penawaran harga',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'CV BANUA KREATIF', sub: 'Percetakan dan Desain Grafis', alamat: 'Jl. Tanjung Selatan No. 17, Murung Pudak, Tabalong', kontak: 'WA 0812-3456-7890, halo@contoh.id' }),
      { judul: 'Nomor dan tujuan', medan: [teks('nomor', 'Nomor surat', '018/PNW/XII/2026'), teks('hal', 'Hal', 'Penawaran harga cetak'), teks('lampiran', 'Lampiran (opsional)', ''), area('kepada', 'Kepada Yth.', 'Ibu Rina Kartika\nBagian Pengadaan PT Sinar Harapan Mandiri\ndi tempat', { baris: 3 })] },
      { judul: 'Isi penawaran', medan: [area('pembuka', 'Paragraf pembuka', 'Menindaklanjuti permintaan Ibu mengenai kebutuhan cetak untuk tahun 2027, kami menyampaikan penawaran harga sebagai berikut.', { baris: 3 }), kolomBarang({ label: 'Barang atau jasa yang ditawarkan', labelKolom: { nama: 'Nama dan spesifikasi' }, contoh: [{ nama: 'Kalender dinding 6 lembar, art paper 150 gram', qty: '200', satuan: 'buah', harga: '18500' }, { nama: 'Buku agenda A5, sampul keras, 200 halaman', qty: '100', satuan: 'buah', harga: '42000' }] }), uang('diskon', 'Potongan harga (opsional)', ''), uang('biaya', 'Ongkos kirim atau biaya lain (opsional)', ''), PPN] },
      { judul: 'Syarat', medan: [area('syarat', 'Ketentuan (satu baris satu ketentuan)', 'Harga berlaku 14 hari sejak tanggal surat ini.\nUang muka 50% saat pemesanan, pelunasan sebelum barang dikirim.\nPengerjaan 10 hari kerja setelah desain disetujui.\nHarga sudah termasuk ongkos kirim dalam kota.', { baris: 5 }), area('penutup', 'Paragraf penutup', 'Demikian penawaran ini kami sampaikan. Bila ada yang ingin disesuaikan, kami siap membicarakannya. Atas perhatian dan kepercayaan Ibu, kami ucapkan terima kasih.', { baris: 3 })] },
      { judul: 'Penanda tangan', medan: [teks('pej_nama', 'Nama', 'Dewi Lestari'), teks('pej_jabatan', 'Jabatan', 'Pemilik')] }, grupTempat('Tanjung'), grupTtd(),
    ],
    contohLain: [{ nama: 'Penawaran jasa', nilai: { kop_nama: 'BERSIH KILAU', kop_sub: 'Jasa Kebersihan Rumah dan Kantor', nomor: '007/PNW/XII/2026', hal: 'Penawaran jasa kebersihan kantor', pembuka: 'Bersama surat ini kami menawarkan jasa kebersihan rutin untuk kantor yang Bapak/Ibu pimpin dengan rincian sebagai berikut.', barang: [{ nama: 'Petugas kebersihan, Senin sampai Jumat, pukul 07.00 sampai 15.00', qty: '2', satuan: 'orang/bulan', harga: '3600000' }, { nama: 'Bahan pembersih dan peralatan', qty: '1', satuan: 'bulan', harga: '650000' }], syarat: 'Harga berlaku 30 hari sejak tanggal surat ini.\nPembayaran paling lambat tanggal 5 setiap bulan.\nPetugas pengganti disediakan bila petugas berhalangan.' } }],
    susun(v, g) {
      const t = tabelHarga(v), s = butir(v.syarat);
      return {
        judul: 'Penawaran harga' + (ada(v.nomor) ? ' ' + v.nomor.trim().replace(/[\/\\]/g, '-') : ''), total: t.total,
        blok: [kop(v, g), v.kop ? J() : null, { j: 'kepala', baris: [['Nomor', v.nomor], ['Lampiran', v.lampiran], ['Hal', v.hal]].filter(([, x]) => ada(x)).map(([k, x]) => [k, x.trim()]), kanan: tempatTanggal(v) }, J(), { j: 'p', isi: 'Kepada Yth.\n' + isi(v.kepada, TITIK) }, J(), P('Dengan hormat,'), J(0.5), P(isi(v.pembuka)), J(0.5), t.blok, J(0.35), t.total > 0 ? { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(t.total, 'kalimat'), i: true }] } : null, J(0.5),
          s.length ? P('Ketentuan penawaran:') : null, s.length ? { j: 'daftar', gaya: 'angka', butir: s, rata: 'l' } : null, J(0.5), P(isi(v.penutup)), J(), { j: 'ttd', kolom: [{ atas: ['Hormat kami,'], nama: v.pej_nama, garis: true, bawah: [v.pej_jabatan], gambar: g.ttd }] }],
      };
    },
  },

  'surat-jalan': {
    nama: 'Surat jalan',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1 },
    kelompok: [
      { judul: 'Pengirim', medan: [teks('usaha', 'Nama usaha', 'TOKO BERKAH JAYA'), teks('usaha_alamat', 'Alamat', 'Jl. Veteran No. 88, Banjarmasin'), teks('usaha_kontak', 'Telepon (opsional)', ''), { id: 'logo', jenis: 'logo', label: 'Logo (opsional)' }] },
      { judul: 'Tujuan', medan: [teks('nomor', 'Nomor surat jalan', 'SJ-0127'), tgl('tanggal', 'Tanggal kirim', 0), teks('penerima', 'Dikirim kepada', 'CV Maju Bersama'), area('penerima_alamat', 'Alamat tujuan', 'Jl. Pelabuhan No. 4, Tanjung, Tabalong', { baris: 2 }), teks('penerima_hp', 'Telepon penerima (opsional)', ''), teks('po', 'Nomor pesanan atau invoice (opsional)', '')] },
      { judul: 'Kendaraan', medan: [teks('kendaraan', 'Jenis kendaraan', 'Pick up'), teks('nopol', 'Nomor polisi', 'DA 8123 TX'), teks('sopir', 'Nama sopir', 'Slamet')] },
      { judul: 'Barang', medan: [kolomBarang({ label: 'Barang yang dikirim', labelKolom: { harga: 'Keterangan' }, contoh: [{ nama: 'Semen 50 kg', qty: '40', satuan: 'sak', harga: '' }, { nama: 'Besi beton 10 mm', qty: '25', satuan: 'batang', harga: '' }, { nama: 'Paku 5 cm', qty: '10', satuan: 'kg', harga: '2 dus' }] }, true), area('catatan', 'Catatan (opsional)', 'Periksa jumlah dan keadaan barang sebelum menandatangani surat jalan ini.', { baris: 2 })] },
      { judul: 'Cetak', medan: [teks('kota', 'Kota', 'Banjarmasin'), teks('pengirim', 'Nama petugas pengirim', 'Rahman'), pilih('rangkap', 'Lembar per halaman', [['1', '1 lembar'], ['2', '2 lembar (asli dan salinan)']], '1')] }, grupTtd('Tanda tangan pengirim'),
    ],
    susun(v, g) {
      const satu = [
        { j: 'kop', logo: g.logo || null, baris: [{ t: v.usaha, ukuran: 'besar', b: true }, { t: v.usaha_alamat }, { t: v.usaha_kontak }] }, J(0.5), { j: 'p', isi: [{ t: 'SURAT JALAN', b: true }], rata: 'c', s: 3, kw: true }, J(0.4),
        { j: 'kepala', baris: [['Nomor', isi(v.nomor, '..........')], ['Kepada', isi(v.penerima)], ['Alamat', isi(v.penerima_alamat)]].concat(ada(v.penerima_hp) ? [['Telepon', v.penerima_hp.trim()]] : [], ada(v.po) ? [['Nomor pesanan', v.po.trim()]] : [], [['Kendaraan', [v.kendaraan, v.nopol].filter(ada).join(', ') || TITIK]]), kanan: tempatTanggal(v) }, J(0.5),
        P('Bersama ini kami kirimkan barang sebagai berikut:'), J(0.2), TABEL_KET(v, ['Nama barang', 'Banyak', 'Keterangan']), J(0.35),
        ada(v.catatan) ? { j: 'p', isi: 'Catatan: ' + v.catatan.trim(), s: -1 } : null, J(0.7),
        { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Penerima,'], nama: '', kurung: true, tebal: false }, { atas: ['Sopir,'], nama: v.sopir, kurung: true, tebal: false }, { atas: ['Pengirim,'], nama: v.pengirim, kurung: true, tebal: false, gambar: g.ttd }] },
      ];
      return { judul: 'Surat jalan' + (ada(v.nomor) ? ' ' + v.nomor.trim() : ''), blok: v.rangkap === '2' ? [...satu, { j: 'potong' }, ...satu] : satu };
    },
  },

  'purchase-order': {
    nama: 'Purchase order',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1, huruf: 'sans' },
    kelompok: [
      { judul: 'Pemesan', medan: [teks('usaha', 'Nama usaha pemesan', 'PT Sinar Harapan Mandiri'), teks('usaha_alamat', 'Alamat', 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249'), teks('usaha_kontak', 'Telepon, surel, atau NPWP (opsional)', ''), { id: 'logo', jenis: 'logo', label: 'Logo (opsional)' }] },
      { judul: 'Pemasok', medan: [teks('pemasok', 'Nama pemasok', 'CV Banua Kreatif'), area('pemasok_alamat', 'Alamat (opsional)', 'Jl. Tanjung Selatan No. 17, Murung Pudak, Tabalong', { baris: 2 }), teks('pemasok_up', 'Untuk perhatian (opsional)', 'Ibu Dewi Lestari')] },
      { judul: 'Pesanan', medan: [teks('nomor', 'Nomor PO', 'PO/2026/12/045'), tgl('tanggal', 'Tanggal', 0), teks('ref', 'Berdasarkan penawaran nomor (opsional)', '018/PNW/XII/2026'), tgl('kirim', 'Barang dikirim paling lambat', 14), area('kirim_ke', 'Alamat pengiriman', 'Gudang PT Sinar Harapan Mandiri, Jl. Ahmad Yani Km 5 No. 12, Banjarmasin', { baris: 2 }), kolomBarang({ label: 'Barang yang dipesan', contoh: [{ nama: 'Kalender dinding 6 lembar, art paper 150 gram', qty: '200', satuan: 'buah', harga: '18500' }, { nama: 'Buku agenda A5, sampul keras', qty: '100', satuan: 'buah', harga: '42000' }] }), uang('diskon', 'Potongan harga (opsional)', ''), uang('biaya', 'Ongkos kirim (opsional)', ''), PPN, area('syarat', 'Ketentuan (satu baris satu ketentuan)', 'Cantumkan nomor PO ini pada surat jalan dan invoice.\nBarang yang rusak atau tidak sesuai pesanan dikembalikan.\nPembayaran 30 hari setelah barang dan invoice diterima lengkap.', { baris: 4 })] },
      { judul: 'Penanda tangan', medan: [teks('kota', 'Kota', 'Banjarmasin'), teks('pej_nama', 'Nama', 'Hendra Wijaya'), teks('pej_jabatan', 'Jabatan', 'Manajer Pembelian'), centang('setuju', 'Tambah kolom tanda tangan pemasok', true)] }, grupTtd(),
    ],
    susun(v, g) {
      const t = tabelHarga(v, { biaya: 'Ongkos kirim' }), s = butir(v.syarat), pesan = { atas: [tempatTanggal(v), 'Pemesan,'], nama: v.pej_nama, garis: true, bawah: [v.pej_jabatan], gambar: g.ttd };
      return {
        judul: 'Purchase order' + (ada(v.nomor) ? ' ' + v.nomor.trim().replace(/[\/\\]/g, '-') : ''), total: t.total,
        blok: [{ j: 'kop', logo: g.logo || null, baris: [{ t: v.usaha, ukuran: 'besar', b: true }, { t: v.usaha_alamat }, { t: v.usaha_kontak }] }, J(0.8), { j: 'p', isi: [{ t: 'PURCHASE ORDER', b: true }], s: 6, kw: true }, J(0.4),
          { j: 'kepala', baris: [['Nomor PO', isi(v.nomor, '..........')], ['Tanggal', tanggal(v.tanggal) || '....................'], ['Dikirim paling lambat', [{ t: tanggal(v.kirim) || '....................', b: true }]]].concat(ada(v.ref) ? [['Penawaran nomor', v.ref.trim()]] : []) }, J(0.6),
          { j: 'p', isi: 'Pemasok:', kw: true }, { j: 'p', isi: [{ t: isi(v.pemasok), b: true }], kw: true }, ada(v.pemasok_alamat) ? { j: 'p', isi: v.pemasok_alamat.trim() } : null, ada(v.pemasok_up) ? { j: 'p', isi: 'u.p. ' + v.pemasok_up.trim() } : null, J(0.5),
          { j: 'p', isi: [{ t: 'Alamat pengiriman: ', b: true }, isi(v.kirim_ke)] }, J(0.6), t.blok, J(0.35), t.total > 0 ? { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(t.total, 'kalimat'), i: true }] } : null, J(0.6),
          s.length ? { j: 'p', isi: [{ t: 'Ketentuan', b: true }], kw: true } : null, s.length ? { j: 'daftar', gaya: 'angka', butir: s, rata: 'l' } : null, J(),
          { j: 'ttd', kolom: v.setuju ? [{ atas: ['Disetujui pemasok,'], nama: tanpaSapaan(v.pemasok_up) || TITIK, garis: true, bawah: [v.pemasok] }, pesan] : [pesan] }],
      };
    },
  },

  'slip-gaji': {
    nama: 'Slip gaji',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 11, spasi: 1, huruf: 'sans' },
    kelompok: [
      { judul: 'Perusahaan', medan: [teks('usaha', 'Nama usaha', 'PT Sinar Harapan Mandiri'), teks('usaha_alamat', 'Alamat', 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249'), { id: 'logo', jenis: 'logo', label: 'Logo (opsional)' }] },
      { judul: 'Karyawan', medan: [teks('nama', 'Nama', 'Rina Kartika'), teks('nik', 'Nomor karyawan (opsional)', '2022.0317'), teks('jabatan', 'Jabatan', 'Staf Administrasi'), teks('periode', 'Periode gaji', 'Desember 2026'), teks('hadir', 'Kehadiran (opsional)', '22 hari kerja'), teks('rekening', 'Dibayar ke (opsional)', 'Bank Contoh, 000-000-0000')] },
      { judul: 'Pendapatan', medan: [area('masuk', 'Satu baris satu pendapatan, "Nama: jumlah"', 'Gaji pokok: 4500000\nTunjangan makan: 550000\nTunjangan transportasi: 440000\nLembur 6 jam: 210000', { baris: 5 })] },
      { judul: 'Potongan', medan: [area('potong', 'Satu baris satu potongan, "Nama: jumlah"', 'BPJS Kesehatan (1%): 45000\nBPJS JHT (2%): 90000\nBPJS JP (1%): 45000\nCicilan koperasi: 200000', { baris: 5 })] },
      { judul: 'Penanda tangan', medan: [teks('kota', 'Kota', 'Banjarmasin'), tgl('tanggal', 'Tanggal', 0), teks('pej_nama', 'Nama', 'Hendra Wijaya'), teks('pej_jabatan', 'Jabatan', 'Manajer Personalia'), centang('terima', 'Tambah kolom tanda tangan karyawan', true), centang('rahasia', 'Beri tulisan "Rahasia"', true)] }, grupTtd(),
    ],
    susun(v, g) {
      const baca = (x) => bacaRincian(x).map(([k, n]) => [k, bacaUang(n) || 0]), m = baca(v.masuk), p = baca(v.potong), a = m.reduce((s, x) => s + x[1], 0), b = p.reduce((s, x) => s + x[1], 0), bersih = a - b, n = Math.max(m.length, p.length, 1);
      const rows = Array.from({ length: n }, (_, i) => [m[i] ? m[i][0] : '', m[i] ? uangPolos(m[i][1]) : '', p[i] ? p[i][0] : '', p[i] ? uangPolos(p[i][1]) : '']);
      rows.push([[{ t: 'Jumlah pendapatan', b: true }], [{ t: uangPolos(a), b: true }], [{ t: 'Jumlah potongan', b: true }], [{ t: uangPolos(b), b: true }]]);
      const kanan = { atas: [tempatTanggal(v), 'Dibayarkan oleh,'], nama: v.pej_nama, garis: true, bawah: [v.pej_jabatan], gambar: g.ttd };
      return {
        judul: 'Slip gaji' + (ada(v.nama) ? ' ' + v.nama.trim() : '') + (ada(v.periode) ? ' ' + v.periode.trim() : ''), total: bersih,
        blok: [{ j: 'kop', logo: g.logo || null, baris: [{ t: v.usaha, ukuran: 'besar', b: true }, { t: v.usaha_alamat }] }, J(0.6), { j: 'p', isi: [{ t: 'SLIP GAJI', b: true }], rata: 'c', s: 3, kw: true }, v.rahasia ? { j: 'p', isi: [{ t: 'Rahasia', i: true }], rata: 'c', s: -1 } : null, J(0.5),
          { j: 'kepala', baris: [['Nama', isi(v.nama)]].concat(ada(v.nik) ? [['Nomor karyawan', v.nik.trim()]] : [], [['Jabatan', isi(v.jabatan)], ['Periode', isi(v.periode)]], ada(v.hadir) ? [['Kehadiran', v.hadir.trim()]] : []) }, J(0.6),
          { j: 'tabel', kolom: [{ judul: 'Pendapatan', lebar: 32, rata: 'l' }, { judul: 'Jumlah (Rp)', lebar: 18, rata: 'r' }, { judul: 'Potongan', lebar: 32, rata: 'l' }, { judul: 'Jumlah (Rp)', lebar: 18, rata: 'r' }], baris: rows }, J(0.6),
          { j: 'p', isi: [{ t: 'Gaji bersih: ' + rupiah(Math.max(0, bersih)), b: true }], s: 3, kw: true }, bersih > 0 ? { j: 'p', isi: [{ t: 'Terbilang: ', b: true }, { t: terbilangRupiah(bersih, 'kalimat'), i: true }] } : null, ada(v.rekening) ? { j: 'p', isi: 'Dibayar ke: ' + v.rekening.trim() } : null, J(),
          { j: 'ttd', kolom: v.terima ? [{ atas: ['Penerima,'], nama: v.nama, tebal: false }, kanan] : [kanan] }],
      };
    },
  },
};

Object.assign(TEMPLAT, BARU);
export { BARU };
