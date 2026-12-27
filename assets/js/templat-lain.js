// Templat Suratku bagian ketiga: surat untuk kantor, sekolah, kampus, RT, dan organisasi.
// Dimuat hanya di halamannya sendiri, sebelum app.js, lalu menambahkan diri ke TEMPLAT.
import {
  TEMPLAT, teks, area, tgl, pilih, centang, uang, cepat, grupTempat, grupTtd, grupKop, TITIK, ada, isi, tanpaTitik, kecilAwal, tempatTanggal,
  P, J, judulSurat, KIRI, kop, tujuanBebas, butir, tanpaSapaan, MARGIN_KOP, MARGIN_RAPAT, nip,
} from './templat.js?v=857dc0b157';
import { tanggal, hariTanggal, rentangTanggal, angkaKurung, terbilangRupiah, rupiah, bacaUang } from './angka.js?v=d1a9417f25';
import { keIso } from './libur.js?v=8d843a4e4e';

// ---------------------------------------------------------------- pembantu
const ISI_NIK = { ph: '16 angka sesuai KTP' };
const ALAMAT1 = 'Jl. Merdeka No. 10, RT 003 RW 001, Banjarmasin', ALAMAT2 = 'Jl. Kenanga No. 25, RT 005 RW 002, Banjarmasin';
const KOP_PT = { nama: 'PT SINAR HARAPAN MANDIRI', sub: 'Distributor Alat Tulis dan Perlengkapan Kantor', alamat: 'Jl. Ahmad Yani Km 5 No. 12, Banjarmasin 70249' };
const KOP_SMA = { nama: 'SMA NEGERI 1 CONTOH', sub: '', alamat: 'Jl. Pendidikan No. 1, Banjarmasin', kontak: 'Telepon (0511) 123456' };
const KOP_RT = { nama: 'RUKUN TETANGGA 005 RUKUN WARGA 002', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin' };
const nilaiKop = (k, aktif = true) => ({ kop: aktif, kop_nama: k.nama, kop_sub: k.sub || '', kop_alamat: k.alamat || '', kop_kontak: k.kontak || '' });
const grupPejabat = (c = {}, judul = 'Penanda tangan') => ({
  judul,
  medan: [teks('pej_nama', 'Nama', c.nama), teks('pej_jabatan', 'Jabatan', c.jabatan), teks('pej_nip', 'NIP atau nomor pegawai (opsional)', ''), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan (opsional)' }],
});
const nomorPejabat = (x) => (ada(x) ? (/[a-z]/i.test(x) ? String(x).trim() : nip(x)) : '');
const kolomPejabat = (v, g, atas = []) => ({ atas: [...atas, isi(v.pej_jabatan, '....................') + ','], nama: v.pej_nama, garis: true, bawah: [nomorPejabat(v.pej_nip)], gambar: g.ttd });
const nomorTengah = (v) => (ada(v.nomor) ? { j: 'p', isi: 'Nomor: ' + v.nomor.trim(), rata: 'c' } : null);
const kepala = (v, hal) => ({ j: 'kepala', baris: [['Nomor', v.nomor], ['Lampiran', v.lampiran], ['Hal', hal || v.hal]].filter(([, x]) => ada(x)).map(([k, x]) => [k, String(x).trim()]), kanan: tempatTanggal(v) });
const medanTembusan = (contoh = '') => area('tembusan', 'Tembusan (opsional, satu baris satu penerima)', contoh, { baris: 2 });
const blokTembusan = (v) => { const t = butir(v.tembusan); return t.length ? [J(), { j: 'grup', blok: [P('Tembusan:'), { j: 'daftar', gaya: 'angka', butir: t, rata: 'l' }] }] : []; };
// satu poin ditulis sebagai kalimat, lebih dari satu menjadi daftar bernomor
const berTitik = (x) => (/[.:;!?]$/.test(String(x).trim()) ? String(x).trim() : String(x).trim() + '.');
const poin = (daftar, o = {}) => (daftar.length > 1 ? { j: 'daftar', gaya: 'angka', butir: daftar.map(berTitik), rata: 'j', kiri: o.kiri == null ? KIRI : o.kiri } : P(daftar.length ? berTitik(daftar[0]) : TITIK));
// "Nama | keterangan" per baris, atau tempelan dua kolom dari Excel
export function bacaOrang(t, n = 2) {
  return String(t || '').split('\n').map((l) => l.replace(/^\s*\d+[.)]\s+/, '')).filter(ada).map((l) => {
    const p = l.includes('\t') ? '\t' : l.includes('|') ? '|' : l.includes(';') ? ';' : '';
    let s;
    if (p) s = l.split(p);
    else { const i = l.lastIndexOf(','), kanan = i > 0 ? l.slice(i + 1) : ''; s = i > 0 && /\d|kelas/i.test(kanan) ? [l.slice(0, i), kanan] : [l]; }
    s = s.map((x) => x.trim());
    return [...s, ...Array(n).fill('')].slice(0, n);
  });
}
const BANTU_ORANG = 'Pisahkan dengan tanda |, atau tempel langsung dua kolom dari Excel.';
const tabelNomor = (kolom, baris, o = {}) => ({ j: 'tabel', ulangJudul: true, kolom: [{ judul: 'No.', lebar: 7, rata: 'c' }, ...kolom], baris: baris.length ? baris.map((r, i) => [String(i + 1), ...r]) : [['', ...kolom.map(() => '')]], ...o });
const barisBarang = (daftar) => (daftar || []).filter((x) => ada(x.nama)).map((x) => [String(x.nama).trim(), [x.qty, x.satuan].filter(ada).join(' '), x.harga || '']);
// tambah bulan tanpa lompat bulan: 31 Januari + 1 bulan = 28 Februari
function tambahBulan(iso, n, geser = 0) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number), akhir = new Date(y, m - 1 + n + 1, 0).getDate();
  return keIso(new Date(y, m - 1 + n, Math.min(d, akhir) + geser, 12));
}
function tambahHari(iso, n) { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return keIso(new Date(y, m - 1, d + n, 12)); }
const rentang = (a, b) => (!a ? 'tanggal ....................' : !b || a === b ? hariTanggal(a) : 'tanggal ' + rentangTanggal(a, b));
const BULAN_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const tanggalEn = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? Number(m[3]) + ' ' + BULAN_EN[m[2] - 1] + ' ' + m[1] : '....................'; };
const duit = (x) => { const n = bacaUang(x); return n == null ? 'Rp....................' : rupiah(n) + ' (' + terbilangRupiah(n).toLowerCase() + ')'; };
const jamMenit = (x) => { const m = /(\d{1,2})\s*[.:]\s*(\d{2})/.exec(String(x || '')) || /^\s*(\d{1,2})\s*$/.exec(String(x || '')); return m ? Number(m[1]) * 60 + Number(m[2] || 0) : null; };
const namaBerkas = (awal, ...sisa) => awal + sisa.filter(ada).map((x) => ' - ' + String(x).trim()).join('');
const PENUTUP = 'Atas perhatian dan kerja samanya, kami ucapkan terima kasih.';
const KE = { 1: ['Pertama', 'SP1'], 2: ['Kedua', 'SP2'], 3: ['Ketiga', 'SP3'] };
const DIKTUM = ['KESATU', 'KEDUA', 'KETIGA', 'KEEMPAT', 'KELIMA', 'KEENAM', 'KETUJUH', 'KEDELAPAN', 'KESEMBILAN', 'KESEPULUH', 'KESEBELAS', 'KEDUA BELAS', 'KETIGA BELAS', 'KEEMPAT BELAS', 'KELIMA BELAS'];
// kolom tanda tangan sebanyak yang ada, paling banyak tiga kolom sebaris
function barisTtd(kolom, per = 2) {
  const out = [];
  for (let i = 0; i < kolom.length; i += per) { if (i) out.push(J()); out.push({ j: 'ttd', posisi: 'tengah', kolom: kolom.slice(i, i + per) }); }
  return out;
}

const LAIN = {
  // ================================================================ kantor
  'surat-peringatan': {
    nama: 'Surat peringatan',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_PT),
      {
        judul: 'Jenis peringatan',
        medan: [
          pilih('pihak', 'Diberikan oleh', [['perusahaan', 'Perusahaan kepada karyawan'], ['sekolah', 'Sekolah kepada siswa'], ['organisasi', 'Organisasi kepada anggota']], 'perusahaan'),
          pilih('tingkat', 'Peringatan', [['1', 'Pertama (SP1)'], ['2', 'Kedua (SP2)'], ['3', 'Ketiga (SP3)']], '1'),
          teks('nomor', 'Nomor surat (opsional)', '012/SP1/HRD/XII/2026'),
        ],
      },
      { judul: 'Yang menerima peringatan', medan: [teks('nama', 'Nama', 'Dimas Pratama'), teks('nomor_id', 'Nomor karyawan, NIS, atau nomor anggota (opsional)', '2023.0142'), teks('jabatan', 'Jabatan atau kelas', 'Staf Gudang'), teks('bagian', 'Bagian (opsional)', 'Logistik')] },
      {
        judul: 'Pelanggaran',
        medan: [
          cepat('langgar_cepat', 'Tambah contoh pelanggaran', 'langgar', [
            ['Tidak masuk tanpa kabar', 'Tidak masuk tanpa keterangan pada tanggal ....................'],
            ['Sering terlambat', 'Datang terlambat sebanyak ..... kali dalam bulan ....................'],
            ['Meninggalkan tugas', 'Meninggalkan tempat pada jam kerja tanpa izin atasan.'],
            ['Lalai bekerja', 'Lalai menjalankan tugas sehingga menimbulkan kerugian berupa ....................'],
            ['Tidak memakai seragam', 'Tidak memakai seragam sesuai ketentuan.'],
          ], 'tambah'),
          area('langgar', 'Pelanggaran (satu baris satu pelanggaran)', 'Tidak masuk kerja tanpa keterangan pada tanggal 7, 8, dan 9 Desember 2026.\nTidak dapat dihubungi atasan selama tidak masuk kerja.', { baris: 4 }),
          teks('dasar', 'Aturan yang dilanggar (opsional)', 'Peraturan Perusahaan Pasal 21 tentang kehadiran karyawan'),
          teks('sebelum', 'Peringatan sebelumnya (opsional)', '', { tampil: (v) => v.tingkat !== '1', ph: 'Contoh: SP1 nomor 012/SP1/HRD/XII/2026' }),
        ],
      },
      {
        judul: 'Yang diminta',
        medan: [
          area('harap', 'Perbaikan yang diminta', 'hadir sesuai jadwal dan memberi kabar kepada atasan sebelum jam kerja bila berhalangan', { baris: 2, bantuan: 'Lanjutan kalimat "meminta Saudara untuk".' }),
          pilih('masa', 'Masa berlaku', [['6', '6 bulan'], ['3', '3 bulan'], ['1', '1 bulan'], ['0', 'Tidak disebutkan']], '6'),
          centang('terima', 'Tambah tanda tangan penerima', true, { bantuan: 'Tanda tangan ini bukti surat sudah diterima, bukan berarti setuju dengan isinya.' }),
          teks('ortu', 'Nama orang tua atau wali (opsional)', '', { tampil: (v) => v.pihak === 'sekolah' }),
        ],
      },
      grupTempat(),
      grupPejabat({ nama: 'Hendra Wijaya', jabatan: 'Manajer Personalia' }),
    ],
    contohLain: [
      { nama: 'SP2 untuk karyawan', nilai: { tingkat: '2', nomor: '019/SP2/HRD/XII/2026', sebelum: 'Surat Peringatan Pertama nomor 012/SP1/HRD/X/2026', langgar: 'Datang terlambat sebanyak 6 kali dalam bulan Desember 2026.\nMeninggalkan gudang pada jam kerja tanpa izin atasan pada tanggal 15 Desember 2026.' } },
      { nama: 'Peringatan untuk siswa', nilai: { ...nilaiKop(KOP_SMA), pihak: 'sekolah', nomor: '421/087/SMAN1/XII/2026', nama: 'Rizky Ananda', nomor_id: '11873', jabatan: 'XI IPS 2', bagian: '', langgar: 'Tidak masuk sekolah tanpa keterangan selama 5 hari dalam bulan Desember 2026.\nMeninggalkan kelas sebelum jam pelajaran selesai pada tanggal 14 Desember 2026.', dasar: 'tata tertib sekolah tentang kehadiran siswa', harap: 'hadir setiap hari sekolah dan membawa surat izin bila berhalangan', masa: '0', ortu: 'Budi Santoso', pej_nama: 'Dewi Lestari, S.Pd.', pej_jabatan: 'Wakil Kepala Sekolah Bidang Kesiswaan' } },
    ],
    susun(v, g) {
      const n = KE[v.tingkat] ? Number(v.tingkat) : 1, [ke, sp] = KE[n], sekolah = v.pihak === 'sekolah', kantor = !sekolah && v.pihak !== 'organisasi';
      const pihak = sekolah ? 'sekolah' : kantor ? 'perusahaan' : 'pengurus', sebut = sekolah ? 'siswa tersebut' : 'Saudara', langgar = butir(v.langgar), b = Number(v.masa) || 0;
      const akibat = n < 3 ? pihak + ' akan memberikan Surat Peringatan ' + KE[n + 1][0] + ' (' + KE[n + 1][1] + ')'
        : sekolah ? 'sekolah akan mengambil tindakan sesuai tata tertib yang berlaku' : kantor ? 'perusahaan akan mengambil tindakan sesuai peraturan yang berlaku, termasuk pemutusan hubungan kerja' : 'pengurus akan mengambil tindakan sesuai peraturan organisasi, termasuk pemberhentian sebagai anggota';
      const orang = [['Nama', isi(v.nama)]].concat(ada(v.nomor_id) ? [[sekolah ? 'NIS' : kantor ? 'Nomor karyawan' : 'Nomor anggota', v.nomor_id.trim()]] : [], [[sekolah ? 'Kelas' : 'Jabatan', isi(v.jabatan)]], ada(v.bagian) ? [['Bagian', v.bagian.trim()]] : []);
      const kolom = [kolomPejabat(v, g, [tempatTanggal(v)])];
      if (v.terima) kolom.unshift({ atas: ['Diterima oleh', (sekolah ? 'Siswa' : kantor ? 'Karyawan' : 'Anggota') + ','], nama: v.nama, tebal: true });
      const catat = [ada(v.dasar) ? 'Hal tersebut melanggar ' + tanpaTitik(kecilAwal(v.dasar)).replace(/^peraturan perusahaan/i, 'Peraturan Perusahaan') + '.' : '', n > 1 && ada(v.sebelum) ? 'Sebelumnya, ' + sebut + ' sudah menerima ' + tanpaTitik(v.sebelum) + '.' : ''].filter(Boolean).join(' ');
      return {
        judul: namaBerkas('Surat peringatan ' + sp, v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat('SURAT PERINGATAN ' + ke.toUpperCase() + ' (' + sp + ')'), nomorTengah(v), J(),
          P('Surat peringatan ini diberikan kepada:'), { j: 'kv', baris: orang, kiri: KIRI }, J(0.4),
          ...(langgar.length > 1 ? [P('Berdasarkan catatan kami, ' + sebut + ' telah melakukan pelanggaran sebagai berikut:'), poin(langgar)] : [P('Berdasarkan catatan kami, ' + sebut + ' telah melakukan pelanggaran berupa ' + isi(tanpaTitik(kecilAwal(langgar[0]))) + '.')]), J(0.4),
          catat ? P(catat) : null, catat ? J(0.4) : null,
          P('Sehubungan dengan hal tersebut, ' + pihak + ' memberikan Surat Peringatan ' + ke + ' (' + sp + ') dan meminta ' + sebut + ' untuk ' + isi(tanpaTitik(kecilAwal(v.harap))) + '.'), J(0.4),
          P((b && v.tanggal ? 'Surat peringatan ini berlaku selama ' + angkaKurung(b) + ' bulan, yaitu sampai dengan tanggal ' + tanggal(tambahBulan(v.tanggal, b, -1)) + '. Apabila dalam masa tersebut ' : 'Apabila ') + sebut + ' kembali melakukan pelanggaran, ' + akibat + '.'), J(0.4),
          P('Demikian surat peringatan ini disampaikan untuk diperhatikan dan dilaksanakan.'), J(),
          { j: 'ttd', kolom },
          ...(sekolah && ada(v.ortu) ? [J(), { j: 'ttd', posisi: 'tengah', kolom: [{ atas: ['Mengetahui', 'Orang tua atau wali,'], nama: v.ortu }] }] : []),
        ],
      };
    },
  },

  rekomendasi: {
    nama: 'Surat rekomendasi',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_SMA),
      { judul: 'Bahasa dan nomor', medan: [pilih('bahasa', 'Bahasa surat', [['id', 'Indonesia'], ['en', 'Inggris']], 'id', { bantuan: 'Untuk bahasa Inggris, pakai contoh "Recommendation letter" supaya isiannya ikut berganti.' }), teks('nomor', 'Nomor surat (opsional)', '')] },
      { judul: 'Yang memberi rekomendasi', medan: [teks('pej_nama', 'Nama', 'Dewi Lestari, S.Pd.'), teks('pej_jabatan', 'Jabatan', 'Wali Kelas XII IPA 1'), teks('instansi', 'Sekolah, kampus, atau perusahaan', 'SMA Negeri 1 Contoh'), teks('kontak', 'Nomor telepon atau email (opsional)', 'dewi.lestari@contoh.sch.id')] },
      { judul: 'Yang direkomendasikan', medan: [teks('nama', 'Nama', 'Nabila Putri'), teks('nomor_id', 'NIS, NIM, atau nomor karyawan (opsional)', ''), teks('status', 'Kedudukan', 'Siswa kelas XII IPA 1 SMA Negeri 1 Contoh')] },
      {
        judul: 'Isi rekomendasi',
        medan: [
          area('tujuan', 'Direkomendasikan untuk', 'menerima Beasiswa Prestasi Yayasan Contoh Tahun 2027', { baris: 2 }),
          area('kenal', 'Bagaimana kamu mengenalnya', 'Saya mengenal Nabila sejak Juli 2024 sebagai guru matematika dan wali kelasnya.', { baris: 2 }),
          cepat('nilai_cepat', 'Tambah contoh penilaian', 'nilai', [
            ['Prestasi belajar', 'Nilainya selalu berada di lima besar kelas selama empat semester.'],
            ['Tanggung jawab', 'Tugas yang diberikan kepadanya selalu selesai tepat waktu dan rapi.'],
            ['Kepemimpinan', 'Ia dipercaya memimpin organisasi dan mampu membagi tugas dengan baik.'],
            ['Kerja sama', 'Ia mudah bekerja sama dan dihormati oleh teman-temannya.'],
            ['Kejujuran', 'Selama saya mengenalnya, ia jujur dan dapat dipercaya.'],
          ], 'tambah'),
          area('nilai', 'Penilaian dan contohnya (satu baris satu kalimat)', 'Nilai rata-ratanya 91 dan ia meraih juara dua lomba karya ilmiah tingkat kabupaten tahun 2026.\nSebagai ketua OSIS, ia memimpin 24 pengurus dan menyelesaikan seluruh program kerja.\nIa juga membantu teman sekelasnya belajar setiap Jumat sore.', { baris: 5, bantuan: 'Contoh nyata lebih meyakinkan daripada pujian umum.' }),
        ],
      },
      grupTempat(), grupTtd('Tanda tangan pemberi rekomendasi'),
    ],
    contohLain: [
      { nama: 'Rekomendasi kerja dari atasan', nilai: { ...nilaiKop(KOP_PT), nomor: '051/REK/HRD/XII/2026', pej_nama: 'Hendra Wijaya', pej_jabatan: 'Manajer Keuangan', instansi: 'PT Sinar Harapan Mandiri', kontak: '0812 0000 0000', nama: 'Rina Kartika', status: 'Staf Administrasi, Maret 2022 sampai Desember 2026', tujuan: 'melanjutkan karier di bidang administrasi dan keuangan', kenal: 'Rina bekerja langsung di bawah bimbingan saya selama hampir lima tahun.', nilai: 'Ia menyusun laporan kas bulanan untuk tiga cabang dan tidak pernah terlambat.\nSaat pergantian sistem pembukuan tahun 2025, ia melatih enam rekan kerjanya.\nIa teliti, jujur, dan mudah bekerja sama.' } },
      { nama: 'Recommendation letter (bahasa Inggris)', nilai: { ...nilaiKop({ nama: 'CONTOH UNIVERSITY', sub: 'Faculty of Economics and Business', alamat: 'Jl. Pendidikan No. 1, Banjarmasin, Indonesia' }), bahasa: 'en', pej_nama: 'Dr. Hendra Wijaya', pej_jabatan: 'Senior Lecturer', instansi: 'Contoh University', kontak: 'hendra.wijaya@contoh.ac.id', nama: 'Nabila Putri', status: 'an undergraduate student in Business Administration at Contoh University', tujuan: 'the Master of Business Analytics programme and its scholarship', kenal: 'I have known Nabila since August 2023 as her lecturer in Statistics and as her thesis supervisor.', nilai: 'She ranked in the top five percent of her class and graduated with a GPA of 3.86.\nHer thesis on small shop sales forecasting used data from 42 shops that she collected herself.\nShe also led a student team of eight and kept the project on schedule.' } },
    ],
    susun(v, g) {
      const kalimat = butir(v.nilai).map(berTitik).join(' '), en = v.bahasa === 'en', nama = isi(tanpaSapaan(v.nama));
      const data = [[en ? 'Name' : 'Nama', isi(v.nama)]].concat(ada(v.nomor_id) ? [[en ? 'ID number' : 'Nomor induk', v.nomor_id.trim()]] : []);
      if (en) {
        return {
          judul: namaBerkas('Letter of recommendation', v.nama),
          blok: [
            kop(v, g), v.kop ? J() : null, judulSurat('LETTER OF RECOMMENDATION'), ada(v.nomor) ? { j: 'p', isi: 'No. ' + v.nomor.trim(), rata: 'c' } : null, J(),
            P(isi(v.kota, '..........') + ', ' + tanggalEn(v.tanggal)), J(), P('To whom it may concern,'), J(0.5),
            P('It is my pleasure to recommend ' + nama + (ada(v.status) ? ', ' + tanpaTitik(v.status) + ',' : '') + ' for ' + isi(tanpaTitik(v.tujuan)) + '.' + (ada(v.kenal) ? ' ' + berTitik(v.kenal) : '')), J(0.5),
            P(kalimat || TITIK), J(0.5),
            P('I am confident that ' + nama + ' will make good use of this opportunity, and I give this recommendation without reservation.' + (ada(v.kontak) ? ' Please contact me at ' + v.kontak.trim() + ' if you need further information.' : '')), J(),
            { j: 'ttd', posisi: 'kiri', kolom: [{ rata: 'l', atas: ['Yours sincerely,'], nama: v.pej_nama, bawah: [v.pej_jabatan, v.instansi], gambar: g.ttd }] },
          ],
        };
      }
      return {
        judul: namaBerkas('Surat rekomendasi', v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat('SURAT REKOMENDASI'), nomorTengah(v), J(),
          P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', kiri: KIRI, acuan: ['Nomor induk'], baris: [['Nama', isi(v.pej_nama)], ['Jabatan', isi(v.pej_jabatan)], ['Instansi', isi(v.instansi)]].concat(ada(v.kontak) ? [['Kontak', v.kontak.trim()]] : []) }, J(0.4),
          P('memberikan rekomendasi kepada:'), { j: 'kv', kiri: KIRI, acuan: ['Nomor induk'], baris: data.concat([['Kedudukan', isi(v.status)]]) }, J(0.4),
          P('untuk ' + isi(tanpaTitik(kecilAwal(v.tujuan))) + '.'), J(0.4),
          P([ada(v.kenal) ? berTitik(v.kenal) : '', kalimat].filter(Boolean).join(' ') || TITIK), J(0.4),
          P('Berdasarkan hal tersebut, saya yakin ' + nama + ' layak mendapat kesempatan ini dan akan menjalaninya dengan baik.' + (ada(v.kontak) ? ' Bila diperlukan keterangan lebih lanjut, saya dapat dihubungi melalui kontak di atas.' : '')), J(0.4),
          P('Demikian surat rekomendasi ini saya buat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'), J(),
          { j: 'ttd', kolom: [{ atas: [tempatTanggal(v), isi(v.pej_jabatan, '....................') + ','], nama: v.pej_nama, garis: true, gambar: g.ttd }] },
        ],
      };
    },
  },

  edaran: {
    nama: 'Surat edaran',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_SMA),
      { judul: 'Judul dan nomor', medan: [pilih('jenis', 'Jenis', [['SURAT EDARAN', 'Surat edaran'], ['PEMBERITAHUAN', 'Pemberitahuan'], ['PENGUMUMAN', 'Pengumuman']], 'SURAT EDARAN'), teks('nomor', 'Nomor surat (opsional)', '421/112/SMAN1/XII/2026'), area('tentang', 'Tentang', 'Libur Akhir Semester dan Hari Pertama Masuk Sekolah', { baris: 2 })] },
      { judul: 'Ditujukan kepada', medan: [area('kepada', 'Yth. (opsional)', 'Orang Tua/Wali Siswa\nSMA Negeri 1 Contoh', { baris: 3 })] },
      {
        judul: 'Isi',
        medan: [
          area('pembuka', 'Paragraf pembuka', 'Sehubungan dengan berakhirnya semester ganjil Tahun Ajaran 2026/2027, kami sampaikan hal-hal berikut:', { baris: 3 }),
          area('poin', 'Isi (satu baris satu poin)', 'Pembagian rapor dilaksanakan Jumat, 18 Desember 2026, pukul 08.00 sampai 11.00 WITA.\nLibur akhir semester berlangsung 21 Desember 2026 sampai 2 Januari 2027.\nSiswa masuk kembali pada Senin, 4 Januari 2027, pukul 07.15 WITA.\nSelama libur, orang tua dimohon mendampingi anak dan mengingatkan waktu belajar.', { baris: 6 }),
          area('penutup', 'Paragraf penutup', 'Demikian edaran ini kami sampaikan. ' + PENUTUP, { baris: 2 }),
        ],
      },
      grupTempat(),
      grupPejabat({ nama: 'Siti Rahmah, M.Pd.', jabatan: 'Kepala SMA Negeri 1 Contoh' }),
      { judul: 'Tembusan', medan: [medanTembusan()] },
    ],
    contohLain: [
      { nama: 'Edaran perusahaan', nilai: { ...nilaiKop(KOP_PT), nomor: '063/SE/DIR/XII/2026', tentang: 'Jadwal Kerja Akhir Tahun', kepada: 'Seluruh Karyawan\nPT Sinar Harapan Mandiri', pembuka: 'Menjelang akhir tahun 2026, jadwal kerja diatur sebagai berikut:', poin: 'Kantor tutup pada 31 Desember 2026 mulai pukul 12.00 WITA dan buka kembali pada 4 Januari 2027.\nBagian gudang tetap bekerja sesuai jadwal piket yang dibagikan kepala bagian.\nLaporan akhir tahun diserahkan paling lambat 30 Desember 2026.\nPastikan komputer, lampu, dan pendingin ruangan dimatikan sebelum pulang.', pej_nama: 'Hendra Wijaya', pej_jabatan: 'Direktur' } },
      { nama: 'Pemberitahuan warga dari RT', nilai: { ...nilaiKop(KOP_RT), jenis: 'PEMBERITAHUAN', nomor: '014/RT.005/XII/2026', tentang: 'Kerja Bakti dan Iuran Kebersihan', kepada: 'Bapak/Ibu Warga RT 005\ndi tempat', pembuka: 'Untuk menjaga kebersihan lingkungan menjelang musim hujan, kami memberitahukan hal-hal berikut:', poin: 'Kerja bakti dilaksanakan Minggu, 10 Januari 2027, mulai pukul 07.00 WITA.\nWarga membawa cangkul, sapu, atau alat kebersihan dari rumah.\nIuran kebersihan mulai Januari 2027 sebesar Rp20.000 per rumah setiap bulan.\nIuran diserahkan kepada bendahara RT paling lambat tanggal 10.', penutup: 'Atas perhatian dan partisipasi Bapak/Ibu, kami ucapkan terima kasih.', pej_nama: 'Mulyadi', pej_jabatan: 'Ketua RT 005' } },
    ],
    susun(v, g) {
      const p = butir(v.poin), jenis = isi(v.jenis, 'SURAT EDARAN');
      return {
        judul: namaBerkas(jenis.charAt(0) + jenis.slice(1).toLowerCase(), tanpaTitik(v.tentang).replace(/\s*\n\s*/g, ' ')),
        blok: [
          kop(v, g), v.kop ? J() : null, { j: 'p', isi: [{ t: jenis, b: true }], rata: 'c', s: 1, kw: true }, nomorTengah(v), J(0.4),
          { j: 'p', isi: 'TENTANG', rata: 'c', kw: true }, J(0.2), { j: 'p', isi: [{ t: isi(v.tentang).toUpperCase(), b: true }], rata: 'c' }, J(),
          ada(v.kepada) ? { j: 'p', isi: 'Yth. ' + v.kepada.trim() } : null, ada(v.kepada) ? J() : null,
          P(isi(v.pembuka)), J(0.3), poin(p, { kiri: 0 }), J(0.5), P(isi(v.penutup)), J(),
          { j: 'ttd', kolom: [kolomPejabat(v, g, [tempatTanggal(v)])] }, ...blokTembusan(v),
        ],
      };
    },
  },

  keputusan: {
    nama: 'Surat keputusan (SK)',
    margin: MARGIN_KOP,
    banyakHalaman: true,
    tampilan: { ukuran: 11 },
    kelompok: [
      grupKop(KOP_SMA),
      {
        judul: 'Judul keputusan',
        medan: [
          teks('penetap', 'Yang menetapkan', 'Kepala SMA Negeri 1 Contoh', { bantuan: 'Jabatan yang mengambil keputusan. Otomatis ditulis dengan huruf besar.' }),
          teks('nomor', 'Nomor', '421/125/SMAN1/2026'),
          area('tentang', 'Tentang', 'Panitia Penerimaan Peserta Didik Baru Tahun Ajaran 2027/2028', { baris: 2 }),
        ],
      },
      {
        judul: 'Pertimbangan dan dasar',
        medan: [
          area('menimbang', 'Menimbang (satu baris satu pertimbangan)', 'untuk melaksanakan penerimaan peserta didik baru Tahun Ajaran 2027/2028 secara tertib dan lancar, perlu dibentuk panitia\nnama-nama yang tercantum dalam lampiran dipandang mampu menjalankan tugas sebagai panitia', { baris: 4, bantuan: 'Kata "bahwa" ditambahkan sendiri.' }),
          centang('timbang_akhir', 'Tambahkan pertimbangan penutup', true, { bantuan: 'Berisi kalimat "perlu menetapkan keputusan tentang ...".' }),
          area('mengingat', 'Mengingat (satu baris satu dasar)', 'Program Kerja SMA Negeri 1 Contoh Tahun Ajaran 2026/2027\nHasil rapat dewan guru tanggal 12 Desember 2026', { baris: 3, bantuan: 'Tulis undang-undang, peraturan, AD/ART, atau hasil rapat yang menjadi dasar.' }),
          area('perhatikan', 'Memperhatikan (opsional)', '', { baris: 2 }),
        ],
      },
      { judul: 'Putusan', medan: [area('putusan', 'Isi putusan (satu baris menjadi KESATU, KEDUA, dan seterusnya)', 'Membentuk Panitia Penerimaan Peserta Didik Baru Tahun Ajaran 2027/2028 dengan susunan sebagaimana tercantum dalam lampiran keputusan ini.\nPanitia bertugas menyiapkan, melaksanakan, dan melaporkan kegiatan kepada Kepala Sekolah.\nBiaya kegiatan dibebankan pada anggaran sekolah.\nKeputusan ini berlaku sejak tanggal ditetapkan, dan akan diperbaiki bila terdapat kekeliruan.', { baris: 7 })] },
      {
        judul: 'Lampiran',
        medan: [
          centang('pakai_lampiran', 'Buat lampiran susunan nama', true),
          teks('lampiran_judul', 'Judul daftar', 'Susunan Panitia Penerimaan Peserta Didik Baru', { tampil: (v) => v.pakai_lampiran }),
          area('daftar', 'Daftar nama (satu baris: Nama | Jabatan)', 'Siti Rahmah, M.Pd. | Penanggung jawab\nDewi Lestari, S.Pd. | Ketua\nAhmad Fauzi, S.Kom. | Sekretaris\nRina Kartika, S.E. | Bendahara\nDimas Pratama, S.Pd. | Seksi pendaftaran\nNurhayati, S.Pd. | Seksi tes dan wawancara\nBudi Santoso | Seksi perlengkapan', { baris: 7, bantuan: BANTU_ORANG, tampil: (v) => v.pakai_lampiran }),
        ],
      },
      { ...grupTempat(), judul: 'Tempat dan tanggal ditetapkan' },
      grupPejabat({ nama: 'Siti Rahmah, M.Pd.', jabatan: 'Kepala SMA Negeri 1 Contoh' }),
      { judul: 'Tembusan', medan: [medanTembusan()] },
    ],
    contohLain: [
      { nama: 'SK pengurus organisasi', nilai: { ...nilaiKop({ nama: 'KARANG TARUNA BINA REMAJA', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin' }), penetap: 'Ketua Karang Taruna Bina Remaja', nomor: '003/SK/KT-BR/XII/2026', tentang: 'Susunan Pengurus Karang Taruna Bina Remaja Masa Bakti 2027-2030', menimbang: 'masa bakti pengurus periode 2023-2026 telah berakhir\nmusyawarah anggota telah memilih pengurus baru masa bakti 2027-2030', mengingat: 'Anggaran Dasar dan Anggaran Rumah Tangga Karang Taruna Bina Remaja\nHasil musyawarah anggota tanggal 20 Desember 2026', putusan: 'Mengesahkan susunan pengurus Karang Taruna Bina Remaja masa bakti 2027-2030 sebagaimana tercantum dalam lampiran keputusan ini.\nPengurus bertugas menjalankan program kerja dan mempertanggungjawabkannya kepada anggota.\nKeputusan ini berlaku sejak tanggal ditetapkan.', lampiran_judul: 'Susunan Pengurus Masa Bakti 2027-2030', daftar: 'Rizky Ananda | Ketua\nDewi Lestari | Wakil ketua\nNabila Putri | Sekretaris\nSiti Rahmah | Bendahara\nDimas Pratama | Bidang olahraga\nAhmad Fauzi | Bidang sosial', pej_nama: 'Rizky Ananda', pej_jabatan: 'Ketua' } },
      { nama: 'SK pengangkatan karyawan', nilai: { ...nilaiKop(KOP_PT), penetap: 'Direktur PT Sinar Harapan Mandiri', nomor: '018/SK/DIR/XII/2026', tentang: 'Pengangkatan Karyawan Tetap', menimbang: 'Saudara Dimas Pratama telah menyelesaikan masa percobaan dengan hasil baik\nperusahaan memerlukan tenaga tetap di bagian logistik', mengingat: 'Peraturan Perusahaan PT Sinar Harapan Mandiri\nHasil penilaian kerja tanggal 21 Desember 2026', putusan: 'Mengangkat Saudara Dimas Pratama sebagai karyawan tetap dengan jabatan Staf Gudang terhitung mulai 1 Januari 2027.\nKepada yang bersangkutan diberikan gaji dan fasilitas sesuai ketentuan perusahaan.\nKeputusan ini berlaku sejak tanggal ditetapkan, dan akan diperbaiki bila terdapat kekeliruan.', pakai_lampiran: false, pej_nama: 'Hendra Wijaya', pej_jabatan: 'Direktur', tembusan: 'Manajer Personalia\nYang bersangkutan' } },
    ],
    susun(v, g) {
      const penetap = isi(v.penetap, 'KEPALA ....................').trim(), tentang = isi(v.tentang).replace(/\s*\n\s*/g, ' '), acuan = ['Memperhatikan', ...DIKTUM.slice(0, butir(v.putusan).length)];
      const titikKoma = (x) => tanpaTitik(x).replace(/;$/, '') + ';';
      const timbang = butir(v.menimbang).map((x) => (/^bahwa\s/i.test(x) ? kecilAwal(titikKoma(x)) : 'bahwa ' + titikKoma(x)));
      if (v.timbang_akhir) {
        const h = timbang.map((_, i) => String.fromCharCode(97 + i));
        timbang.push('bahwa berdasarkan pertimbangan ' + (h.length ? 'sebagaimana dimaksud pada huruf ' + (h.length > 1 ? h.slice(0, -1).join(', huruf ') + ' dan huruf ' + h[h.length - 1] : h[0]) : 'tersebut') + ', perlu menetapkan Keputusan ' + penetap + ' tentang ' + tentang + ';');
      }
      const ingat = butir(v.mengingat).map(titikKoma), perhatikan = butir(v.perhatikan).map(titikKoma), putusan = butir(v.putusan), orang = bacaOrang(v.daftar);
      const ttd = () => ({ j: 'ttd', kolom: [{ atas: ['Ditetapkan di ' + isi(v.kota, '....................'), 'pada tanggal ' + (tanggal(v.tanggal) || '....................'), isi(v.pej_jabatan, penetap) + ','], nama: v.pej_nama, garis: true, bawah: [nomorPejabat(v.pej_nip)], gambar: g.ttd }] });
      const atas = [['Menimbang', { gaya: 'huruf', butir: timbang.length ? timbang : [TITIK], selaluNomor: timbang.length > 0 }], ['Mengingat', { gaya: 'angka', butir: ingat.length ? ingat : [TITIK], selaluNomor: ingat.length > 0 }]];
      if (perhatikan.length) atas.push(['Memperhatikan', { gaya: 'angka', butir: perhatikan, selaluNomor: true }]);
      const blok = [
        kop(v, g), v.kop ? J(0.8) : null,
        { j: 'p', isi: [{ t: 'KEPUTUSAN ' + penetap.toUpperCase(), b: true }], rata: 'c', kw: true }, { j: 'p', isi: 'NOMOR ' + isi(v.nomor, '....................'), rata: 'c', kw: true }, J(0.4),
        { j: 'p', isi: 'TENTANG', rata: 'c', kw: true }, J(0.4), { j: 'p', isi: [{ t: tentang.toUpperCase(), b: true }], rata: 'c' }, J(0.6),
        { j: 'p', isi: penetap.toUpperCase() + ',', rata: 'c' }, J(0.6),
        ...atas.flatMap((b, i) => [i ? J(0.35) : null, { j: 'kv', baris: [b], acuan }]), J(0.6),
        { j: 'p', isi: [{ t: 'MEMUTUSKAN:', b: true }], rata: 'c', kw: true }, J(0.4),
        ...[['Menetapkan', { isi: [{ t: 'KEPUTUSAN ' + penetap.toUpperCase() + ' TENTANG ' + tentang.toUpperCase() + '.', b: true }], rata: 'j' }], ...(putusan.length ? putusan : [TITIK]).map((x, i) => [DIKTUM[i] || 'KE-' + (i + 1), { isi: berTitik(x), rata: 'j' }])].flatMap((b, i) => [i ? J(0.25) : null, { j: 'kv', baris: [b], acuan }]), J(),
        ttd(), ...blokTembusan(v),
      ];
      if (v.pakai_lampiran) {
        blok.push({ j: 'putus' }, { j: 'kv', kiri: 6.5, baris: [['Lampiran', 'Keputusan ' + penetap], ['Nomor', isi(v.nomor, '....................')], ['Tanggal', tanggal(v.tanggal) || '....................'], ['Tentang', tentang]] }, J(1.4),
          { j: 'p', isi: [{ t: isi(v.lampiran_judul, 'DAFTAR NAMA').toUpperCase(), b: true }], rata: 'c', kw: true }, J(0.6),
          tabelNomor([{ judul: 'Nama', lebar: 50, rata: 'l' }, { judul: 'Jabatan', lebar: 43, rata: 'l' }], orang), J(), ttd());
      }
      return { judul: namaBerkas('Keputusan', tentang), blok };
    },
  },

  'pengantar-berkas': {
    nama: 'Surat pengantar',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_SMA),
      { judul: 'Nomor dan tujuan', medan: [teks('nomor', 'Nomor surat (opsional)', '421/130/SMAN1/XII/2026'), area('kepada', 'Kepada Yth.', 'Kepala Dinas Pendidikan Kabupaten Contoh\ndi tempat', { baris: 3 })] },
      {
        judul: 'Yang dikirim',
        medan: [
          { id: 'barang', jenis: 'barang', tanpaHarga: true, label: 'Daftar berkas atau barang', labelKolom: { nama: 'Jenis yang dikirim', qty: 'Banyak', harga: 'Keterangan', tambah: 'Tambah baris', baris: 'baris' }, contoh: [{ nama: 'Laporan kegiatan Pekan Literasi Sekolah tahun 2026', qty: '1', satuan: 'berkas', harga: 'Disampaikan dengan hormat untuk menjadi periksa dan bahan selanjutnya' }, { nama: 'Daftar hadir peserta', qty: '3', satuan: 'lembar', harga: '' }] },
          area('catatan', 'Catatan (opsional)', '', { baris: 2 }),
        ],
      },
      { judul: 'Tanda terima', medan: [centang('terima', 'Tambah kolom penerima', true, { bantuan: 'Lembar kedua ditandatangani penerima lalu dikembalikan sebagai bukti.' })] },
      grupTempat(),
      grupPejabat({ nama: 'Siti Rahmah, M.Pd.', jabatan: 'Kepala SMA Negeri 1 Contoh' }),
    ],
    contohLain: [
      { nama: 'Pengiriman dokumen perusahaan', nilai: { ...nilaiKop(KOP_PT), nomor: '071/SPB/XII/2026', kepada: 'Bagian Keuangan\nCV Karya Bangun\nJl. Merdeka No. 10, Banjarmasin', barang: [{ nama: 'Invoice nomor INV-088/XII/2026', qty: '1', satuan: 'lembar', harga: 'Asli' }, { nama: 'Surat jalan bertanda tangan', qty: '2', satuan: 'lembar', harga: 'Asli' }, { nama: 'Faktur pajak', qty: '1', satuan: 'lembar', harga: 'Salinan' }], catatan: 'Mohon menandatangani tanda terima dan mengirimkannya kembali kepada kami.', pej_nama: 'Rina Kartika', pej_jabatan: 'Staf Administrasi' } },
    ],
    susun(v, g) {
      const kolom = [kolomPejabat(v, g, ['Pengirim'])];
      if (v.terima) kolom.unshift({ atas: ['Diterima tanggal ....................', 'Penerima,'], nama: '', garis: false, bawah: [] });
      return {
        judul: 'Surat pengantar' + (ada(v.nomor) ? ' ' + v.nomor.trim().replace(/[\/\\]/g, '-') : ''),
        blok: [
          kop(v, g), v.kop ? J() : null, { j: 'p', isi: tempatTanggal(v), rata: 'r' }, J(0.4), tujuanBebas(v), J(),
          judulSurat('SURAT PENGANTAR'), nomorTengah(v), J(),
          tabelNomor([{ judul: 'Jenis yang dikirim', lebar: 43, rata: 'l' }, { judul: 'Banyaknya', lebar: 17, rata: 'c' }, { judul: 'Keterangan', lebar: 33, rata: 'l' }], barisBarang(v.barang)), J(0.6),
          ada(v.catatan) ? P(berTitik(v.catatan)) : null, J(), { j: 'ttd', kolom },
        ],
      };
    },
  },

  balasan: {
    nama: 'Surat balasan',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_PT),
      { judul: 'Nomor dan tujuan', medan: [teks('nomor', 'Nomor surat (opsional)', '058/SB/HRD/XII/2026'), teks('lampiran', 'Lampiran (opsional)', '-'), area('kepada', 'Kepada Yth.', 'Ketua Program Studi Administrasi Bisnis\nUniversitas Contoh\ndi tempat', { baris: 3 })] },
      {
        judul: 'Jawaban',
        medan: [
          pilih('jenis', 'Menjawab permohonan', [['magang', 'Magang atau PKL'], ['penelitian', 'Izin penelitian'], ['kunjungan', 'Kunjungan'], ['tempat', 'Peminjaman tempat atau barang'], ['lain', 'Permohonan lain']], 'magang'),
          pilih('jawab', 'Jawaban', [['ya', 'Diterima'], ['tidak', 'Belum bisa diterima']], 'ya'),
          teks('hal_lain', 'Permohonan tentang', 'kerja sama kegiatan bakti sosial', { tampil: (v) => v.jenis === 'lain' }),
        ],
      },
      { judul: 'Surat yang dijawab', medan: [teks('asal_nomor', 'Nomor surat (opsional)', '124/UN/FEB/XII/2026'), tgl('asal_tanggal', 'Tanggal surat', -7), teks('asal_hal', 'Hal', 'Permohonan magang')] },
      {
        judul: 'Rincian',
        medan: [
          area('orang', 'Nama (satu baris: Nama | NIM atau kelas)', 'Nabila Putri | 2210112345\nRizky Ananda | 2210112351', { baris: 3, bantuan: BANTU_ORANG, tampil: (v) => v.jenis !== 'tempat' && v.jenis !== 'lain' }),
          tgl('mulai', 'Mulai tanggal', 30, { tampil: (v) => v.jawab !== 'tidak' }), tgl('selesai', 'Sampai tanggal', 90, { tampil: (v) => v.jawab !== 'tidak' }),
          teks('tempat', 'Tempat atau bagian (opsional)', 'Bagian Administrasi dan Keuangan', { tampil: (v) => v.jawab !== 'tidak' }),
          area('syarat', 'Ketentuan (opsional, satu baris satu poin)', 'Membawa surat tugas dari kampus pada hari pertama.\nBerpakaian rapi dan mematuhi jam kerja perusahaan.\nMenjaga kerahasiaan data perusahaan.', { baris: 4, tampil: (v) => v.jawab !== 'tidak' }),
          area('alasan', 'Alasan belum bisa menerima', 'tempat magang untuk periode tersebut sudah penuh', { baris: 2, tampil: (v) => v.jawab === 'tidak' }),
        ],
      },
      grupTempat(),
      grupPejabat({ nama: 'Hendra Wijaya', jabatan: 'Manajer Personalia' }),
    ],
    contohLain: [
      { nama: 'Balasan izin penelitian dari sekolah', nilai: { ...nilaiKop(KOP_SMA), nomor: '421/133/SMAN1/XII/2026', jenis: 'penelitian', asal_hal: 'Permohonan izin penelitian', orang: 'Nabila Putri | 2210112345', tempat: 'SMA Negeri 1 Contoh', syarat: 'Menghubungi wakil kepala sekolah bidang kurikulum untuk mengatur jadwal.\nTidak mengganggu kegiatan belajar mengajar.\nMenyerahkan satu salinan hasil penelitian kepada sekolah.', pej_nama: 'Siti Rahmah, M.Pd.', pej_jabatan: 'Kepala SMA Negeri 1 Contoh' } },
      { nama: 'Belum bisa menerima magang', nilai: { jawab: 'tidak' } },
    ],
    susun(v, g) {
      const APA = { magang: 'permohonan magang', penelitian: 'permohonan izin penelitian', kunjungan: 'permohonan kunjungan', tempat: 'permohonan peminjaman', lain: 'permohonan ' + isi(tanpaTitik(kecilAwal(v.hal_lain))) };
      const apa = APA[v.jenis] || APA.lain, tolak = v.jawab === 'tidak', pakaiOrang = v.jenis !== 'tempat' && v.jenis !== 'lain', orang = pakaiOrang ? bacaOrang(v.orang) : [];
      const asal = 'Menjawab surat' + (ada(v.asal_nomor) ? ' nomor ' + v.asal_nomor.trim() : '') + (v.asal_tanggal ? ' tanggal ' + tanggal(v.asal_tanggal) : '') + (ada(v.asal_hal) ? ' hal ' + tanpaTitik(v.asal_hal) : '');
      const bagi = orang.some((o) => ada(o[1])), daftar = orang.length ? tabelNomor([{ judul: v.jenis === 'kunjungan' ? 'Rombongan' : 'Nama', lebar: 55, rata: 'l' }].concat(bagi ? [{ judul: { penelitian: 'NIM', kunjungan: 'Keterangan' }[v.jenis] || 'NIM, NIS, atau kelas', lebar: 38, rata: 'l' }] : []), orang.map((o) => (bagi ? o : [o[0]]))) : null;
      const waktu = v.mulai ? (v.selesai && v.selesai !== v.mulai ? ' pada tanggal ' + tanggal(v.mulai) + ' sampai dengan ' + tanggal(v.selesai) : ' pada ' + hariTanggal(v.mulai)) : '';
      const hasil = { magang: 'dapat menerima mahasiswa atau siswa berikut untuk melaksanakan magang', penelitian: 'memberikan izin kepada mahasiswa berikut untuk melaksanakan penelitian', kunjungan: 'bersedia menerima kunjungan rombongan', tempat: 'mengizinkan peminjaman yang dimohonkan', lain: 'dapat memenuhi permohonan tersebut' }[v.jenis] || 'dapat memenuhi permohonan tersebut';
      const dimana = ada(v.tempat) ? ' di ' + tanpaTitik(v.tempat) : '', syarat = butir(v.syarat);
      const tengah = tolak
        ? [P(asal + ', kami menyampaikan terima kasih atas kepercayaan yang diberikan. Dengan menyesal, kami belum dapat memenuhi ' + apa + ' tersebut karena ' + isi(tanpaTitik(kecilAwal(v.alasan))) + '.'), J(0.5), P('Kami berharap dapat bekerja sama pada kesempatan lain. ' + PENUTUP)]
        : [P(asal + ', dengan ini kami sampaikan bahwa kami ' + hasil + (daftar ? dimana + waktu + ':' : dimana + waktu + '.')), J(0.4), daftar, daftar ? J(0.5) : null,
          ...(syarat.length ? [P('Kami mohon ketentuan berikut diperhatikan:'), poin(syarat), J(0.5)] : []), P('Demikian surat balasan ini kami sampaikan. ' + PENUTUP)];
      return {
        judul: namaBerkas('Surat balasan ' + apa.replace(/^permohonan /, '')),
        blok: [kop(v, g), v.kop ? J() : null, kepala(v, 'Balasan ' + apa), J(), tujuanBebas(v), J(), P('Dengan hormat,'), J(0.5), ...tengah, J(), { j: 'ttd', kolom: [kolomPejabat(v, g, ['Hormat kami,'])] }],
      };
    },
  },

  lembur: {
    nama: 'Surat perintah lembur',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_PT),
      { judul: 'Nomor dan waktu', medan: [teks('nomor', 'Nomor surat (opsional)', '033/SPL/XII/2026'), tgl('hari', 'Tanggal lembur', 1), teks('jam_mulai', 'Mulai pukul', '17.30'), teks('jam_selesai', 'Sampai pukul', '20.30'), teks('istirahat', 'Istirahat (menit)', '0', { inputmode: 'numeric' })] },
      { judul: 'Pekerjaan', medan: [area('kerja', 'Pekerjaan yang diselesaikan', 'Menghitung stok akhir tahun di gudang utama', { baris: 2 }), area('alasan', 'Alasan lembur (opsional)', 'Data stok harus selesai sebelum tutup buku 31 Desember 2026', { baris: 2 })] },
      { judul: 'Karyawan', medan: [area('orang', 'Daftar karyawan (satu baris: Nama | Jabatan)', 'Dimas Pratama | Staf Gudang\nAhmad Fauzi | Staf Gudang\nNurhayati | Staf Administrasi', { baris: 5, bantuan: BANTU_ORANG })] },
      grupTempat(),
      grupPejabat({ nama: 'Budi Santoso', jabatan: 'Kepala Bagian Logistik' }, 'Yang memerintahkan'),
      { judul: 'Yang menyetujui', medan: [teks('tahu', 'Nama (opsional)', 'Hendra Wijaya'), teks('tahu_jabatan', 'Jabatan', 'Manajer Personalia')] },
    ],
    susun(v, g) {
      const a = jamMenit(v.jam_mulai), b = jamMenit(v.jam_selesai), istirahat = Number(String(v.istirahat || '').replace(/\D/g, '')) || 0;
      let lama = a != null && b != null ? (b > a ? b - a : b + 1440 - a) - istirahat : 0;
      if (lama < 0) lama = 0;
      const j = Math.floor(lama / 60), m = lama % 60, kata = [j ? angkaKurung(j) + ' jam' : '', m ? angkaKurung(m) + ' menit' : ''].filter(Boolean).join(' ');
      const kolom = [kolomPejabat(v, g, [tempatTanggal(v)])];
      if (ada(v.tahu)) kolom.unshift({ atas: ['Menyetujui,', isi(v.tahu_jabatan, '') + ','], nama: v.tahu, garis: true });
      return {
        judul: 'Surat perintah lembur' + (v.hari ? ' ' + tanggal(v.hari) : ''),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat('SURAT PERINTAH LEMBUR'), nomorTengah(v), J(),
          P('Karyawan yang namanya tercantum di bawah ini ditugaskan untuk bekerja lembur dengan rincian sebagai berikut:'),
          { j: 'kv', kiri: KIRI, baris: [['Hari, tanggal', hariTanggal(v.hari) || TITIK], ['Waktu', 'Pukul ' + isi(v.jam_mulai, '.....') + ' sampai ' + isi(v.jam_selesai, '.....')]].concat(kata ? [['Lama', kata + (istirahat ? ', sudah dikurangi istirahat ' + istirahat + ' menit' : '')]] : [], [['Pekerjaan', isi(tanpaTitik(v.kerja))]], ada(v.alasan) ? [['Alasan', tanpaTitik(v.alasan)]] : []) }, J(0.6),
          { ...tabelNomor([{ judul: 'Nama', lebar: 34, rata: 'l' }, { judul: 'Jabatan', lebar: 28, rata: 'l' }, { judul: 'Tanda tangan setuju', lebar: 31, rata: 'l', zigzag: true }], bacaOrang(v.orang).map(([n, k], i) => [n, k, String(i + 1) + '.'])), tinggi: 0.95, tengah: true }, J(0.6),
          P('Dengan menandatangani kolom di atas, karyawan menyatakan bersedia bekerja lembur. Upah lembur dibayarkan sesuai peraturan yang berlaku.'), J(), { j: 'ttd', kolom },
        ],
      };
    },
  },

  // ================================================================ sekolah dan kampus
  'panggilan-ortu': {
    nama: 'Surat panggilan orang tua',
    margin: MARGIN_KOP,
    tampilan: { ukuran: 11 },
    kelompok: [
      grupKop(KOP_SMA),
      { judul: 'Nomor dan hal', medan: [teks('nomor', 'Nomor surat (opsional)', '421/096/SMAN1/XII/2026'), teks('lampiran', 'Lampiran (opsional)', '-'), pilih('ke', 'Panggilan', [['', 'Tanpa nomor urut'], ['pertama', 'Pertama'], ['kedua', 'Kedua'], ['ketiga', 'Ketiga']], '')] },
      { judul: 'Siswa', medan: [teks('siswa', 'Nama siswa', 'Rizky Ananda'), teks('kelas', 'Kelas', 'XI IPS 2'), teks('ortu', 'Nama orang tua (opsional)', '')] },
      {
        judul: 'Pertemuan',
        medan: [
          tgl('hari', 'Hari dan tanggal', 7, { kerja: true }), teks('waktu', 'Waktu', '09.00 WITA'), teks('tempat', 'Tempat', 'Ruang Bimbingan Konseling'), teks('temui', 'Menemui', 'Ibu Dewi Lestari, S.Pd. (guru BK)'),
          cepat('perlu_cepat', 'Pilih contoh keperluan', 'perlu', [['Kehadiran', 'membicarakan kehadiran anak di sekolah'], ['Perkembangan belajar', 'membicarakan perkembangan belajar anak'], ['Tata tertib', 'membicarakan pelanggaran tata tertib sekolah'], ['Tunggakan biaya', 'membicarakan penyelesaian biaya sekolah'], ['Rencana studi', 'membicarakan rencana studi anak setelah lulus']]),
          area('perlu', 'Keperluan', 'membicarakan kehadiran dan perkembangan belajar anak', { baris: 2 }),
          centang('slip', 'Tambah potongan balasan', true, { bantuan: 'Diisi orang tua lalu dibawa kembali oleh siswa.' }),
        ],
      },
      grupTempat(),
      grupPejabat({ nama: 'Siti Rahmah, M.Pd.', jabatan: 'Kepala SMA Negeri 1 Contoh' }),
    ],
    susun(v, g) {
      const anak = isi(v.siswa), hal = 'Panggilan orang tua' + (ada(v.ke) ? ' (' + v.ke + ')' : '');
      const blok = [
        kop(v, g), v.kop ? J() : null, kepala(v, hal), J(),
        { j: 'p', isi: 'Kepada Yth.\n' + (ada(v.ortu) ? v.ortu.trim() + '\nOrang tua/wali dari ' : 'Bapak/Ibu orang tua/wali dari ') + anak + '\ndi tempat' }, J(),
        P('Dengan hormat,'), J(0.4), P('Kami mengharapkan kehadiran Bapak/Ibu sebagai orang tua atau wali dari:'),
        { j: 'kv', kiri: KIRI, acuan: ['Hari, tanggal'], baris: [['Nama', anak], ['Kelas', isi(v.kelas)]] }, J(0.4), P('untuk ' + isi(tanpaTitik(kecilAwal(v.perlu))) + ' pada:'),
        { j: 'kv', kiri: KIRI, acuan: ['Hari, tanggal'], baris: [['Hari, tanggal', hariTanggal(v.hari) || TITIK], ['Waktu', isi(v.waktu)], ['Tempat', isi(v.tempat)]].concat(ada(v.temui) ? [['Menemui', v.temui.trim()]] : []) }, J(0.4),
        P('Mengingat pentingnya pertemuan ini, kami berharap Bapak/Ibu dapat hadir tepat waktu. Bila berhalangan, mohon menghubungi sekolah untuk mengatur waktu lain.'), J(0.4), P('Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.'), J(),
        { j: 'ttd', kolom: [kolomPejabat(v, g)] },
      ];
      if (v.slip) {
        blok.push({ j: 'potong' }, { j: 'grup', blok: [
          P('Setelah membaca surat panggilan untuk siswa ' + anak + ', kelas ' + isi(v.kelas, '..........') + ', saya menyatakan akan hadir / tidak dapat hadir* pada ' + (hariTanggal(v.hari) || '....................') + '.'), J(0.3), P('Usulan waktu lain: ........................................................................'), J(0.3),
          { j: 'ttd', kolom: [{ atas: ['........................, ........................', 'Orang tua/wali,'], nama: ada(v.ortu) ? v.ortu : '', tebal: false }] }, { j: 'p', isi: '* Coret yang tidak perlu.', s: -2 }] });
      }
      return { judul: namaBerkas('Surat panggilan orang tua', v.siswa), blok };
    },
  },

  'pindah-sekolah': {
    nama: 'Surat pindah sekolah',
    margin: MARGIN_KOP,
    kelompok: [
      { judul: 'Jenis surat', medan: [pilih('jenis', 'Dibuat oleh', [['mohon', 'Orang tua (permohonan pindah)'], ['sekolah', 'Sekolah (surat keterangan pindah)']], 'mohon'), teks('nomor', 'Nomor surat', '421/140/SMPN1/XII/2026', { tampil: (v) => v.jenis === 'sekolah' })] },
      { ...grupKop({ nama: 'SMP NEGERI 1 CONTOH', sub: '', alamat: 'Jl. Pendidikan No. 5, Banjarmasin', aktif: false }) },
      { judul: 'Siswa', medan: [teks('siswa', 'Nama siswa', 'Rizky Ananda'), teks('nisn', 'NISN', ''), teks('ttl', 'Tempat, tanggal lahir', 'Banjarmasin, 9 Mei 2013'), teks('kelas', 'Kelas', 'VIII B')] },
      { judul: 'Orang tua atau wali', medan: [teks('ortu', 'Nama', 'Budi Santoso'), teks('ortu_kerja', 'Pekerjaan', 'Wiraswasta'), area('ortu_alamat', 'Alamat', ALAMAT2, { baris: 2 }), teks('ortu_hp', 'Nomor telepon (opsional)', '')] },
      {
        judul: 'Kepindahan',
        medan: [
          teks('asal', 'Sekolah asal', 'SMP Negeri 1 Contoh'), teks('tujuan_sekolah', 'Sekolah tujuan', 'SMP Negeri 3 Contoh Baru'),
          cepat('alasan_cepat', 'Pilih contoh alasan', 'alasan', [['Ikut orang tua', 'mengikuti orang tua yang pindah tugas'], ['Pindah rumah', 'keluarga pindah tempat tinggal'], ['Mendekati rumah', 'jarak sekolah terlalu jauh dari rumah'], ['Ikut saudara', 'tinggal bersama keluarga di kota tujuan']]),
          teks('alasan', 'Alasan', 'keluarga pindah tempat tinggal'), tgl('mulai', 'Pindah mulai tanggal', 8),
          teks('mohon_tanggal', 'Dasar surat permohonan orang tua (opsional)', 'tanggal 21 Desember 2026', { tampil: (v) => v.jenis === 'sekolah' }),
          centang('slip', 'Tambah isian untuk sekolah penerima', true, { tampil: (v) => v.jenis === 'sekolah', bantuan: 'Diisi sekolah tujuan setelah siswa diterima, lalu dikirim kembali.' }),
        ],
      },
      grupTempat(),
      { judul: 'Penanda tangan dari sekolah', medan: [teks('pej_nama', 'Nama kepala sekolah', 'Siti Rahmah, M.Pd.'), teks('pej_jabatan', 'Jabatan', 'Kepala SMP Negeri 1 Contoh'), teks('pej_nip', 'NIP (opsional)', '')] },
      grupTtd(),
    ],
    contohLain: [{ nama: 'Surat keterangan pindah dari sekolah', nilai: { jenis: 'sekolah', kop: true } }],
    susun(v, g) {
      const acuan = ['Tempat, tanggal lahir'], anak = [['Nama', isi(v.siswa)], ['NISN', isi(v.nisn)], ['Tempat, tanggal lahir', isi(v.ttl)], ['Kelas', isi(v.kelas)]], judul = namaBerkas(v.jenis === 'sekolah' ? 'Surat keterangan pindah sekolah' : 'Permohonan pindah sekolah', v.siswa);
      const ortu = [['Nama', isi(v.ortu)], ['Pekerjaan', isi(v.ortu_kerja)], ['Alamat', isi(v.ortu_alamat)]].concat(ada(v.ortu_hp) ? [['Telepon', v.ortu_hp.trim()]] : []), alasan = isi(tanpaTitik(kecilAwal(v.alasan)));
      if (v.jenis !== 'sekolah') {
        return {
          judul, blok: [
            { j: 'kepala', baris: [['Hal', 'Permohonan pindah sekolah']], kanan: tempatTanggal(v) }, J(), { j: 'p', isi: 'Kepada Yth.\nKepala ' + isi(v.asal).replace(/^kepala\s+/i, '') + '\ndi tempat' }, J(), P('Dengan hormat,'), J(0.4), P('Saya yang bertanda tangan di bawah ini:'),
            { j: 'kv', kiri: KIRI, acuan, baris: ortu }, J(0.4), P('orang tua atau wali dari siswa:'), { j: 'kv', kiri: KIRI, acuan, baris: anak }, J(0.4),
            P('mengajukan permohonan agar anak saya dapat pindah dari ' + isi(v.asal) + ' ke ' + isi(v.tujuan_sekolah) + (v.mulai ? ' mulai tanggal ' + tanggal(v.mulai) : '') + ' karena ' + alasan + '.'), J(0.4),
            P('Sehubungan dengan hal tersebut, saya mohon Bapak/Ibu berkenan memberikan surat keterangan pindah beserta berkas yang diperlukan. Atas bimbingan yang telah diberikan kepada anak saya dan atas bantuan Bapak/Ibu, saya ucapkan terima kasih.'), J(),
            { j: 'ttd', kolom: [{ atas: ['Hormat saya,', 'Orang tua/wali,'], nama: v.ortu, gambar: g.ttd }] }],
        };
      }
      const blok = [
        kop(v, g), v.kop ? J() : null, judulSurat('SURAT KETERANGAN PINDAH SEKOLAH'), nomorTengah(v), J(), P('Yang bertanda tangan di bawah ini, ' + isi(v.pej_jabatan) + ', menerangkan bahwa:'), { j: 'kv', kiri: KIRI, acuan, baris: anak }, J(0.4),
        P('sesuai dengan surat permohonan orang tua' + (ada(v.mohon_tanggal) ? ' ' + tanpaTitik(kecilAwal(v.mohon_tanggal)) : '') + ':'), { j: 'kv', kiri: KIRI, acuan, baris: ortu }, J(0.4),
        P('telah mengajukan pindah ke ' + isi(v.tujuan_sekolah) + (v.mulai ? ' terhitung mulai tanggal ' + tanggal(v.mulai) : '') + ' dengan alasan ' + alasan + '.'), J(0.4), P('Demikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.'), J(),
        { j: 'ttd', kolom: [{ atas: [tempatTanggal(v), isi(v.pej_jabatan, 'Kepala sekolah') + ','], nama: v.pej_nama, garis: true, bawah: [nomorPejabat(v.pej_nip)], gambar: g.ttd }] },
      ];
      if (v.slip) {
        blok.push({ j: 'potong' }, { j: 'grup', blok: [{ j: 'p', isi: 'Setelah siswa tersebut diterima, mohon isian di bawah ini dilengkapi dan dikirim kembali kepada kami.', s: -1 }, J(0.3),
          { j: 'kv', s: -1, acuan: ['Diterima pada tanggal'], baris: [['Nama sekolah', TITIK + TITIK], ['Diterima pada tanggal', TITIK], ['Di kelas', TITIK]] }, { j: 'ttd', kolom: [{ atas: ['........................, ........................', 'Kepala sekolah,'], nama: '', tebal: false }] }] });
      }
      return { judul, blok };
    },
  },

  'permohonan-magang': {
    nama: 'Surat permohonan magang',
    margin: MARGIN_KOP,
    kelompok: [
      { judul: 'Pengirim', medan: [pilih('dari', 'Surat dikirim oleh', [['sendiri', 'Mahasiswa atau siswa sendiri'], ['lembaga', 'Kampus atau sekolah']], 'sendiri'), pilih('sebut', 'Jenis kegiatan', [['magang', 'Magang'], ['Praktik Kerja Lapangan (PKL)', 'Praktik kerja lapangan (PKL)'], ['Kerja Praktik (KP)', 'Kerja praktik (KP)']], 'magang')] },
      { ...grupKop({ nama: 'UNIVERSITAS CONTOH', sub: 'FAKULTAS EKONOMI DAN BISNIS', alamat: 'Jl. Pendidikan No. 1, Banjarmasin', aktif: false }) },
      { judul: 'Nomor dan tujuan', medan: [teks('nomor', 'Nomor surat (opsional)', ''), teks('lampiran', 'Lampiran', '1 berkas'), area('kepada', 'Kepada Yth.', 'Pimpinan PT Sinar Harapan Mandiri\ndi tempat', { baris: 3 })] },
      {
        judul: 'Peserta',
        medan: [
          area('orang', 'Nama (satu baris: Nama | NIM atau NIS)', 'Nabila Putri | 2210112345', { baris: 3, bantuan: 'Satu orang ditulis sebagai data diri, lebih dari satu menjadi tabel. ' + BANTU_ORANG }),
          teks('prodi', 'Program studi, jurusan, atau kelas', 'Administrasi Bisnis, semester 7'), teks('kampus', 'Kampus atau sekolah', 'Universitas Contoh'), teks('hp', 'Nomor telepon yang bisa dihubungi', '0812 0000 0000'),
        ],
      },
      {
        judul: 'Rencana',
        medan: [
          tgl('mulai', 'Mulai tanggal', 40), tgl('selesai', 'Sampai tanggal', 130), teks('bidang', 'Bidang atau bagian yang diminati', 'administrasi dan keuangan'),
          area('tujuan_giat', 'Tujuan (opsional)', 'menerapkan ilmu yang dipelajari di kampus dan mengenal dunia kerja secara langsung', { baris: 2 }),
          area('berkas', 'Berkas yang dilampirkan (satu baris satu berkas)', 'Surat pengantar dari kampus\nDaftar riwayat hidup\nTranskrip nilai sementara', { baris: 4 }),
        ],
      },
      grupTempat(),
      { judul: 'Penanda tangan dari kampus atau sekolah', medan: [teks('pej_nama', 'Nama', 'Dr. Hendra Wijaya', { tampil: (v) => v.dari === 'lembaga' }), teks('pej_jabatan', 'Jabatan', 'Ketua Program Studi Administrasi Bisnis', { tampil: (v) => v.dari === 'lembaga' }), teks('pej_nip', 'NIP atau nomor pegawai (opsional)', '', { tampil: (v) => v.dari === 'lembaga' }), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan (opsional)' }] },
    ],
    contohLain: [
      { nama: 'PKL dari sekolah (SMK)', nilai: { ...nilaiKop({ nama: 'SMK NEGERI 1 CONTOH', alamat: 'Jl. Pendidikan No. 8, Banjarmasin' }), dari: 'lembaga', sebut: 'Praktik Kerja Lapangan (PKL)', nomor: '421/155/SMKN1/XII/2026', orang: 'Rizky Ananda | 12231\nNabila Putri | 12240\nAhmad Fauzi | 12198', prodi: 'Teknik Komputer dan Jaringan, kelas XI', kampus: 'SMK Negeri 1 Contoh', bidang: 'jaringan dan perawatan komputer', tujuan_giat: 'memberi siswa pengalaman kerja sesuai bidang keahliannya', berkas: 'Daftar nama siswa\nJadwal PKL', pej_nama: 'Siti Rahmah, M.Pd.', pej_jabatan: 'Kepala SMK Negeri 1 Contoh' } },
      { nama: 'Kerja praktik berkelompok', nilai: { sebut: 'Kerja Praktik (KP)', orang: 'Rizky Ananda | 2110511021\nDimas Pratama | 2110511034', prodi: 'Teknik Informatika, semester 7', bidang: 'pengembangan aplikasi' } },
    ],
    susun(v, g) {
      const orang = bacaOrang(v.orang), lembaga = v.dari === 'lembaga', ramai = orang.length > 1, giat = isi(v.sebut, 'magang'), kami = lembaga || ramai, siswa = /smk|sma|sekolah|smp/i.test(v.kampus || ''), sebutan = siswa ? 'siswa' : 'mahasiswa', nomorInduk = siswa ? 'NIS' : 'NIM';
      const waktu = v.mulai ? 'tanggal ' + tanggal(v.mulai) + (v.selesai && v.selesai !== v.mulai ? ' sampai dengan ' + tanggal(v.selesai) : '') : 'tanggal ....................', berkas = butir(v.berkas), aku = kami ? 'kami' : 'saya';
      const isiSurat = [];
      if (!ramai && !lembaga) {
        isiSurat.push(P('Saya yang bertanda tangan di bawah ini:'), { j: 'kv', kiri: KIRI, baris: [['Nama', isi((orang[0] || [])[0])], [nomorInduk, isi((orang[0] || [])[1])], [siswa ? 'Jurusan' : 'Program studi', isi(v.prodi)], [siswa ? 'Sekolah' : 'Kampus', isi(v.kampus)], ['Telepon', isi(v.hp)]] }, J(0.4),
          P('mengajukan permohonan untuk melaksanakan ' + giat + ' di tempat yang Bapak/Ibu pimpin pada ' + waktu + (ada(v.bidang) ? ', di bidang ' + tanpaTitik(kecilAwal(v.bidang)) : '') + '.' + (ada(v.tujuan_giat) ? ' Kegiatan ini bertujuan untuk ' + tanpaTitik(kecilAwal(v.tujuan_giat)) + '.' : '')));
      } else {
        isiSurat.push(P('Sehubungan dengan kegiatan ' + giat + ' bagi ' + sebutan + ' ' + isi(v.kampus) + ', kami mengajukan permohonan agar ' + sebutan + ' berikut dapat melaksanakannya di tempat yang Bapak/Ibu pimpin:'), J(0.4),
          tabelNomor([{ judul: 'Nama', lebar: 55, rata: 'l' }, { judul: nomorInduk, lebar: 38, rata: 'l' }], orang), J(0.4), { j: 'kv', kiri: KIRI, baris: [[siswa ? 'Jurusan' : 'Program studi', isi(v.prodi)], ['Waktu', waktu.charAt(0).toUpperCase() + waktu.slice(1)]].concat(ada(v.bidang) ? [['Bidang', tanpaTitik(v.bidang)]] : [], ada(v.hp) ? [['Telepon', v.hp.trim()]] : []) });
        if (ada(v.tujuan_giat)) isiSurat.push(J(0.4), P('Kegiatan ini bertujuan untuk ' + tanpaTitik(kecilAwal(v.tujuan_giat)) + '.'));
      }
      isiSurat.push(J(0.4));
      if (berkas.length) isiSurat.push(P('Sebagai bahan pertimbangan, ' + aku + ' lampirkan:'), poin(berkas), J(0.4));
      isiSurat.push(P('Besar harapan ' + aku + ' Bapak/Ibu berkenan menerima permohonan ini. Atas perhatian dan kesempatan yang diberikan, ' + aku + ' ucapkan terima kasih.'), J());
      const tanda = lembaga ? { j: 'ttd', kolom: [kolomPejabat(v, g, ['Hormat kami,'])] } : ramai ? { j: 'ttd', kolom: [{ atas: ['Hormat kami,', 'Perwakilan peserta,'], nama: orang[0][0], gambar: g.ttd }] } : { j: 'ttd', kolom: [{ atas: ['Hormat saya,'], nama: (orang[0] || [])[0], gambar: g.ttd }] };
      return { judul: namaBerkas('Permohonan ' + giat.replace(/\s*\(.*\)/, '').toLowerCase(), orang.length === 1 ? orang[0][0] : v.kampus), blok: [kop(v, g), v.kop ? J() : null, kepala(v, 'Permohonan ' + giat), J(), tujuanBebas(v), J(), P('Dengan hormat,'), J(0.4), ...isiSurat, tanda] };
    },
  },

  'izin-penelitian': {
    nama: 'Surat permohonan izin penelitian',
    margin: MARGIN_KOP,
    kelompok: [
      { judul: 'Peneliti', medan: [teks('nama', 'Nama', 'Nabila Putri'), teks('nim', 'NIM', '2210112345'), teks('prodi', 'Program studi', 'Pendidikan Matematika'), teks('kampus', 'Kampus', 'Universitas Contoh'), teks('hp', 'Nomor telepon', '0812 0000 0000')] },
      { ...grupKop({ nama: 'UNIVERSITAS CONTOH', sub: 'FAKULTAS KEGURUAN DAN ILMU PENDIDIKAN', alamat: 'Jl. Pendidikan No. 1, Banjarmasin', aktif: false }) },
      { judul: 'Nomor dan tujuan', medan: [teks('nomor', 'Nomor surat (opsional)', ''), teks('lampiran', 'Lampiran', '1 berkas'), area('kepada', 'Kepada Yth.', 'Kepala SMP Negeri 1 Contoh\ndi tempat', { baris: 3 })] },
      {
        judul: 'Penelitian',
        medan: [
          area('penelitian', 'Judul penelitian', 'Pengaruh Permainan Papan terhadap Hasil Belajar Matematika Siswa Kelas VIII', { baris: 2 }), pilih('untuk', 'Untuk menyusun', [['skripsi', 'Skripsi'], ['tesis', 'Tesis'], ['tugas akhir', 'Tugas akhir'], ['karya tulis ilmiah', 'Karya tulis ilmiah'], ['tugas kuliah', 'Tugas kuliah']], 'skripsi'),
          teks('lokasi', 'Tempat penelitian', 'SMP Negeri 1 Contoh'), tgl('mulai', 'Mulai tanggal', 14), tgl('selesai', 'Sampai tanggal', 44),
          area('data', 'Data yang diambil (satu baris satu poin)', 'Nilai matematika siswa kelas VIII semester ganjil.\nAngket kepada 60 siswa.\nWawancara dengan dua guru matematika.', { baris: 4 }), centang('rahasia', 'Tambahkan janji menjaga kerahasiaan data', true),
          teks('pembimbing', 'Dosen pembimbing (opsional)', 'Dr. Hendra Wijaya', { bantuan: 'Bila diisi, kolom tanda tangan pembimbing ikut dibuat.' }),
        ],
      },
      grupTempat(), grupTtd('Tanda tangan peneliti'),
    ],
    contohLain: [{ nama: 'Penelitian di kantor atau perusahaan', nilai: { prodi: 'Administrasi Bisnis', kepada: 'Pimpinan PT Sinar Harapan Mandiri\ndi tempat', penelitian: 'Pengaruh Pelatihan Kerja terhadap Kinerja Karyawan', lokasi: 'PT Sinar Harapan Mandiri', data: 'Angket kepada 40 karyawan.\nWawancara dengan manajer personalia.\nStruktur organisasi dan jumlah karyawan.' } }],
    susun(v, g) {
      const data = butir(v.data), kolom = [{ atas: ['Hormat saya,', 'Peneliti,'], nama: v.nama, bawah: [ada(v.nim) ? 'NIM ' + v.nim.trim() : ''], gambar: g.ttd }];
      if (ada(v.pembimbing)) kolom.unshift({ atas: ['Mengetahui,', 'Dosen pembimbing,'], nama: v.pembimbing });
      return {
        judul: namaBerkas('Permohonan izin penelitian', v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, kepala(v, 'Permohonan izin penelitian'), J(), tujuanBebas(v), J(), P('Dengan hormat,'), J(0.4), P('Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', kiri: KIRI, baris: [['Nama', isi(v.nama)], ['NIM', isi(v.nim)], ['Program studi', isi(v.prodi)], ['Kampus', isi(v.kampus)], ['Telepon', isi(v.hp)]] }, J(0.4),
          P(['memohon izin melaksanakan penelitian untuk menyusun ' + isi(v.untuk, 'skripsi') + ' berjudul "', { t: isi(tanpaTitik(v.penelitian)).replace(/\s*\n\s*/g, ' '), b: true }, '" di ' + isi(v.lokasi) + ' pada ' + rentang(v.mulai, v.selesai) + '.']), J(0.4),
          ...(data.length ? [P('Data yang saya perlukan adalah:'), poin(data), J(0.4)] : []),
          v.rahasia ? P('Data tersebut hanya digunakan untuk keperluan penelitian. Nama dan identitas responden akan dirahasiakan, dan hasil penelitian akan saya serahkan bila diperlukan.') : null, v.rahasia ? J(0.4) : null,
          P('Atas izin dan bantuan Bapak/Ibu, saya ucapkan terima kasih.'), J(), { j: 'ttd', kolom },
        ],
      };
    },
  },

  dispensasi: {
    nama: 'Surat dispensasi',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_SMA),
      { judul: 'Nomor dan tujuan', medan: [pilih('untuk', 'Dispensasi untuk', [['siswa', 'Siswa'], ['mahasiswa', 'Mahasiswa'], ['karyawan', 'Karyawan'], ['anggota', 'Anggota organisasi']], 'siswa'), teks('nomor', 'Nomor surat (opsional)', '421/118/SMAN1/XII/2026'), teks('lampiran', 'Lampiran (opsional)', '-'), area('kepada', 'Kepada Yth.', 'Bapak/Ibu Guru Mata Pelajaran\nSMA Negeri 1 Contoh', { baris: 3 })] },
      { judul: 'Yang diberi dispensasi', medan: [area('orang', 'Daftar nama (satu baris: Nama | Kelas)', 'Nabila Putri | XII IPA 1\nRizky Ananda | XI IPS 2\nAhmad Fauzi | XI IPA 3', { baris: 4, bantuan: BANTU_ORANG })] },
      { judul: 'Kegiatan', medan: [area('giat', 'Kegiatan yang diikuti', 'mengikuti Lomba Cerdas Cermat tingkat kabupaten', { baris: 2 }), tgl('mulai', 'Mulai tanggal', 6, { kerja: true }), tgl('selesai', 'Sampai tanggal', 6, { kerja: true }), teks('waktu', 'Waktu', 'jam pelajaran ke-1 sampai ke-6'), teks('tempat', 'Tempat', 'Aula Dinas Pendidikan Kabupaten Contoh'), centang('susulan', 'Mohon diberi tugas atau ulangan susulan', true, { tampil: (v) => v.untuk === 'siswa' || v.untuk === 'mahasiswa' })] },
      grupTempat(),
      grupPejabat({ nama: 'Siti Rahmah, M.Pd.', jabatan: 'Kepala SMA Negeri 1 Contoh' }),
    ],
    contohLain: [{ nama: 'Dispensasi karyawan', nilai: { ...nilaiKop({ nama: 'KARANG TARUNA BINA REMAJA', sub: 'KELURAHAN SUKAMAJU', alamat: 'Sekretariat: Jl. Kenanga No. 3, Banjarmasin' }), untuk: 'karyawan', nomor: '021/KT-BR/XII/2026', kepada: 'Manajer Personalia\nPT Sinar Harapan Mandiri', orang: 'Dimas Pratama | Staf Gudang', giat: 'menjadi panitia kejuaraan bola voli antar-kelurahan', waktu: '08.00 sampai 16.00 WITA', tempat: 'Lapangan Kelurahan Sukamaju', pej_nama: 'Rizky Ananda', pej_jabatan: 'Ketua' } }],
    susun(v, g) {
      const orang = bacaOrang(v.orang), sebut = isi(v.untuk, 'siswa'), belajar = sebut === 'siswa' || sebut === 'mahasiswa', kolom2 = { siswa: 'Kelas', mahasiswa: 'NIM atau kelas', karyawan: 'Jabatan', anggota: 'Jabatan' }[sebut] || 'Keterangan';
      return {
        judul: namaBerkas('Surat dispensasi', orang.length === 1 ? orang[0][0] : ''),
        blok: [
          kop(v, g), v.kop ? J() : null, kepala(v, 'Permohonan dispensasi ' + sebut), J(), tujuanBebas(v), J(), P('Dengan hormat,'), J(0.4),
          P('Sehubungan dengan kegiatan yang akan dilaksanakan pada:'), { j: 'kv', kiri: KIRI, acuan: ['Hari, tanggal'], baris: [['Hari, tanggal', v.mulai && v.selesai && v.mulai !== v.selesai ? rentangTanggal(v.mulai, v.selesai) : hariTanggal(v.mulai) || TITIK], ['Waktu', isi(v.waktu)], ['Tempat', isi(v.tempat)]] }, J(0.4),
          P('kami mohon dispensasi bagi ' + sebut + ' berikut untuk ' + isi(tanpaTitik(kecilAwal(v.giat))) + ':'), J(0.4), tabelNomor([{ judul: 'Nama', lebar: 55, rata: 'l' }, { judul: kolom2, lebar: 38, rata: 'l' }], orang), J(0.5),
          belajar && v.susulan ? P('Kami juga mohon kesediaan Bapak/Ibu memberikan tugas atau ulangan susulan bila diperlukan.') : null, belajar && v.susulan ? J(0.4) : null,
          P(PENUTUP), J(), { j: 'ttd', kolom: [kolomPejabat(v, g, ['Hormat kami,'])] },
        ],
      };
    },
  },

  // ================================================================ warga
  'pengantar-rt': {
    nama: 'Surat pengantar RT',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop(KOP_RT),
      { judul: 'Nomor', medan: [teks('nomor', 'Nomor surat', '018/RT.005/XII/2026')] },
      {
        judul: 'Data warga',
        medan: [
          teks('nama', 'Nama lengkap', 'Ahmad Fauzi'), teks('nik', 'NIK', '', ISI_NIK), teks('kk', 'Nomor KK (opsional)', ''), teks('ttl', 'Tempat, tanggal lahir', 'Banjarmasin, 2 Mei 1990'), pilih('jk', 'Jenis kelamin', [['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], 'Laki-laki'),
          teks('agama', 'Agama (opsional)', ''), pilih('kawin', 'Status perkawinan', [['Belum kawin', 'Belum kawin'], ['Kawin', 'Kawin'], ['Cerai hidup', 'Cerai hidup'], ['Cerai mati', 'Cerai mati']], 'Kawin'), teks('pekerjaan', 'Pekerjaan', 'Karyawan swasta'), area('alamat', 'Alamat', 'Jl. Kenanga No. 25, RT 005 RW 002, Kelurahan Sukamaju', { baris: 2 }),
        ],
      },
      {
        judul: 'Keperluan',
        medan: [
          cepat('perlu_cepat', 'Pilih keperluan', 'perlu', [['KTP elektronik', 'pengurusan KTP elektronik'], ['Kartu keluarga', 'pengurusan kartu keluarga'], ['SKCK', 'pengurusan SKCK'], ['Surat keterangan usaha', 'pengurusan surat keterangan usaha'], ['SKTM', 'pengurusan surat keterangan tidak mampu'], ['Pengantar nikah', 'pengurusan surat pengantar nikah'], ['Domisili', 'pengurusan surat keterangan domisili'], ['Pindah', 'pengurusan surat pindah'], ['Akta kelahiran', 'pengurusan akta kelahiran anak'], ['Akta kematian', 'pengurusan akta kematian'], ['Izin keramaian', 'pengurusan izin keramaian']]),
          area('perlu', 'Keperluan', 'pengurusan SKCK', { baris: 2 }), teks('tujuan_kantor', 'Ditujukan ke (opsional)', 'Kantor Kelurahan Sukamaju'), teks('berlaku', 'Berlaku sampai (opsional)', '', { ph: 'Contoh: 30 hari sejak tanggal surat' }), centang('baik', 'Nyatakan warga berkelakuan baik', false, { bantuan: 'Kadang diminta untuk SKCK atau melamar kerja.' }),
        ],
      },
      grupTempat(),
      { judul: 'Pengurus', medan: [teks('pej_jabatan', 'Jabatan', 'Ketua RT 005'), teks('pej_nama', 'Nama', 'Mulyadi'), teks('rw_jabatan', 'Yang mengetahui (opsional)', 'Ketua RW 002'), teks('rw_nama', 'Nama', 'Budi Santoso'), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan ketua RT (opsional)' }] },
    ],
    susun(v, g) {
      const kolom = [{ atas: [tempatTanggal(v), isi(v.pej_jabatan, 'Ketua RT') + ','], nama: v.pej_nama, gambar: g.ttd }];
      if (ada(v.rw_jabatan)) kolom.unshift({ atas: ['Mengetahui', v.rw_jabatan.trim() + ','], nama: v.rw_nama });
      return {
        judul: namaBerkas('Surat pengantar RT', v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat('SURAT PENGANTAR'), nomorTengah(v), J(), P('Yang bertanda tangan di bawah ini, ' + isi(v.pej_jabatan, 'Ketua RT') + ', menerangkan bahwa:'),
          { j: 'kv', kiri: KIRI, baris: [['Nama', isi(v.nama)], ['NIK', isi(v.nik)]].concat(ada(v.kk) ? [['Nomor KK', v.kk.trim()]] : [], [['Tempat, tanggal lahir', isi(v.ttl)], ['Jenis kelamin', isi(v.jk)]], ada(v.agama) ? [['Agama', v.agama.trim()]] : [], [['Status perkawinan', isi(v.kawin)], ['Pekerjaan', isi(v.pekerjaan)], ['Alamat', isi(v.alamat)]]) }, J(0.4),
          P('adalah benar warga kami' + (v.baik ? ' dan sepanjang pengetahuan kami berkelakuan baik' : '') + '. Surat pengantar ini diberikan untuk keperluan ' + isi(tanpaTitik(kecilAwal(v.perlu))) + (ada(v.tujuan_kantor) ? ' di ' + tanpaTitik(v.tujuan_kantor) : '') + '.' + (ada(v.berlaku) ? ' Surat ini berlaku ' + tanpaTitik(kecilAwal(v.berlaku)) + '.' : '')), J(0.4),
          P('Demikian surat pengantar ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'), J(), { j: 'ttd', kolom },
        ],
      };
    },
  },

  'keterangan-usaha': {
    nama: 'Surat keterangan usaha',
    margin: MARGIN_KOP,
    kelompok: [
      grupKop({ nama: 'PEMERINTAH KABUPATEN CONTOH', sub: 'KECAMATAN CONTOH, KELURAHAN SUKAMAJU', alamat: 'Jl. Merdeka No. 1, Sukamaju' }),
      { judul: 'Nomor dan pejabat', medan: [teks('nomor', 'Nomor surat', '503/214/KEL-SKM/XII/2026'), teks('pej_nama', 'Nama yang menerangkan', 'Hj. Nurhayati, S.Sos.'), teks('pej_jabatan', 'Jabatan', 'Lurah Sukamaju'), teks('pej_nip', 'NIP (opsional)', '')] },
      { judul: 'Pemilik usaha', medan: [teks('nama', 'Nama lengkap', 'Siti Rahmah'), teks('nik', 'NIK', '', ISI_NIK), teks('ttl', 'Tempat, tanggal lahir', 'Banjarmasin, 17 Maret 1988'), area('alamat', 'Alamat', ALAMAT2, { baris: 2 })] },
      { judul: 'Usaha', medan: [teks('usaha', 'Nama usaha', 'Warung Siti'), teks('jenis_usaha', 'Jenis usaha', 'Warung sembako dan makanan ringan'), area('usaha_alamat', 'Alamat usaha', 'Jl. Kenanga No. 25, RT 005 RW 002', { baris: 2 }), teks('sejak', 'Berdiri sejak', 'tahun 2021'), teks('pekerja', 'Jumlah pekerja (opsional)', '2 orang'), uang('omzet', 'Perkiraan omzet sebulan (opsional)', '')] },
      { judul: 'Keperluan', medan: [cepat('perlu_cepat', 'Pilih keperluan', 'perlu', [['Kredit bank', 'pengajuan kredit usaha di bank'], ['Bantuan usaha', 'pengajuan bantuan modal usaha'], ['Rekening usaha', 'pembukaan rekening usaha'], ['Beasiswa anak', 'pengajuan beasiswa anak']]), area('perlu', 'Keperluan', 'pengajuan kredit usaha di bank', { baris: 2 }), pilih('masa', 'Masa berlaku', [['0', 'Tidak disebutkan'], ['3', '3 bulan'], ['6', '6 bulan']], '6')] },
      grupTempat('Sukamaju'), grupTtd('Tanda tangan pejabat', 'Surat ini sah setelah ditandatangani dan distempel pejabat yang berwenang.'),
    ],
    contohLain: [{ nama: 'Dari ketua RT', nilai: { ...nilaiKop(KOP_RT), nomor: '019/RT.005/XII/2026', pej_nama: 'Mulyadi', pej_jabatan: 'Ketua RT 005', kota: 'Banjarmasin' } }],
    susun(v, g) {
      const b = Number(v.masa) || 0, omzet = bacaUang(v.omzet), acuan = ['Tempat, tanggal lahir'];
      return {
        judul: namaBerkas('Surat keterangan usaha', v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat('SURAT KETERANGAN USAHA'), nomorTengah(v), J(), P('Yang bertanda tangan di bawah ini, ' + isi(v.pej_jabatan) + ', menerangkan bahwa:'),
          { j: 'kv', kiri: KIRI, acuan, baris: [['Nama', isi(v.nama)], ['NIK', isi(v.nik)], ['Tempat, tanggal lahir', isi(v.ttl)], ['Alamat', isi(v.alamat)]] }, J(0.4), P('benar memiliki usaha yang masih berjalan dengan keterangan sebagai berikut:'),
          { j: 'kv', kiri: KIRI, acuan, baris: [['Nama usaha', isi(v.usaha)], ['Jenis usaha', isi(v.jenis_usaha)], ['Alamat usaha', isi(v.usaha_alamat)], ['Berdiri sejak', isi(v.sejak)]].concat(ada(v.pekerja) ? [['Jumlah pekerja', v.pekerja.trim()]] : [], omzet ? [['Perkiraan omzet', rupiah(omzet) + ' per bulan']] : []) }, J(0.4),
          P('Surat keterangan ini diberikan untuk ' + isi(tanpaTitik(kecilAwal(v.perlu))) + (b && v.tanggal ? ' dan berlaku selama ' + angkaKurung(b) + ' bulan, sampai dengan tanggal ' + tanggal(tambahBulan(v.tanggal, b, -1)) : '') + '.'), J(0.4),
          P('Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'), J(),
          { j: 'ttd', kolom: [{ atas: ['Yang bersangkutan,'], nama: v.nama }, { atas: [tempatTanggal(v), isi(v.pej_jabatan, '....................') + ','], nama: v.pej_nama, garis: true, bawah: [nomorPejabat(v.pej_nip)], gambar: g.ttd }] },
        ],
      };
    },
  },

  penghasilan: {
    nama: 'Surat keterangan penghasilan',
    margin: MARGIN_KOP,
    kelompok: [
      { judul: 'Jenis surat', medan: [pilih('jenis', 'Dibuat oleh', [['ortu', 'Orang tua (pernyataan penghasilan)'], ['pejabat', 'Kantor, desa, atau kelurahan (keterangan)']], 'ortu'), teks('nomor', 'Nomor surat', '474/231/KEL-SKM/XII/2026', { tampil: (v) => v.jenis === 'pejabat' })] },
      { ...grupKop({ nama: 'PEMERINTAH KABUPATEN CONTOH', sub: 'KECAMATAN CONTOH, KELURAHAN SUKAMAJU', alamat: 'Jl. Merdeka No. 1, Sukamaju', aktif: false }) },
      { judul: 'Orang tua', medan: [teks('nama', 'Nama', 'Budi Santoso'), teks('nik', 'NIK', '', ISI_NIK), teks('pekerjaan', 'Pekerjaan', 'Pedagang'), area('alamat', 'Alamat', ALAMAT2, { baris: 2 })] },
      { judul: 'Penghasilan', medan: [uang('gaji', 'Penghasilan sebulan', '2500000'), teks('nama2', 'Nama pasangan (opsional)', 'Nurhayati'), teks('pekerjaan2', 'Pekerjaan pasangan', 'Ibu rumah tangga', { tampil: (v) => ada(v.nama2) }), uang('gaji2', 'Penghasilan pasangan sebulan', '', { tampil: (v) => ada(v.nama2) }), teks('tanggung', 'Jumlah tanggungan (opsional)', '4 orang')] },
      { judul: 'Anak', medan: [teks('anak', 'Nama anak (opsional)', 'Rizky Ananda'), teks('anak_nomor', 'NIM, NIS, atau nomor pendaftaran (opsional)', '', { tampil: (v) => ada(v.anak) }), teks('anak_sekolah', 'Sekolah atau kampus', 'Universitas Contoh', { tampil: (v) => ada(v.anak) })] },
      { judul: 'Keperluan', medan: [cepat('perlu_cepat', 'Pilih keperluan', 'perlu', [['Beasiswa', 'pengajuan beasiswa'], ['KIP Kuliah', 'pendaftaran KIP Kuliah'], ['UKT', 'pengajuan keringanan uang kuliah tunggal (UKT)'], ['Sekolah', 'pendaftaran sekolah'], ['Kredit', 'pengajuan kredit']]), area('perlu', 'Keperluan', 'pengajuan beasiswa', { baris: 2 }), centang('meterai', 'Tampilkan tempat meterai', true, { tampil: (v) => v.jenis !== 'pejabat' }), teks('tahu_jabatan', 'Yang mengetahui (opsional)', 'Ketua RT 005', { tampil: (v) => v.jenis !== 'pejabat' }), teks('tahu', 'Nama yang mengetahui', 'Mulyadi', { tampil: (v) => v.jenis !== 'pejabat' && ada(v.tahu_jabatan) })] },
      grupTempat(),
      { judul: 'Pejabat', medan: [teks('pej_nama', 'Nama pejabat', 'Hj. Nurhayati, S.Sos.', { tampil: (v) => v.jenis === 'pejabat' }), teks('pej_jabatan', 'Jabatan', 'Lurah Sukamaju', { tampil: (v) => v.jenis === 'pejabat' }), teks('pej_nip', 'NIP (opsional)', '', { tampil: (v) => v.jenis === 'pejabat' }), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan (opsional)' }] },
    ],
    contohLain: [
      { nama: 'Keterangan dari kelurahan', nilai: { jenis: 'pejabat', kop: true } },
      { nama: 'Keterangan gaji dari perusahaan', nilai: { jenis: 'pejabat', ...nilaiKop(KOP_PT), nomor: '066/SKP/HRD/XII/2026', nama: 'Rina Kartika', pekerjaan: 'Staf Administrasi PT Sinar Harapan Mandiri', alamat: ALAMAT1, gaji: '4500000', nama2: '', tanggung: '', anak: '', perlu: 'pengajuan kredit pemilikan rumah', pej_nama: 'Hendra Wijaya', pej_jabatan: 'Manajer Personalia' } },
    ],
    susun(v, g) {
      const pejabat = v.jenis === 'pejabat', n1 = bacaUang(v.gaji), n2 = ada(v.nama2) ? bacaUang(v.gaji2) : null, acuan = ['Penghasilan pasangan'], jumlah = (n1 || 0) + (n2 || 0), aku = pejabat ? 'yang bersangkutan' : 'saya';
      const orang = [['Nama', isi(v.nama)], ['NIK', isi(v.nik)], ['Pekerjaan', isi(v.pekerjaan)], ['Alamat', isi(v.alamat)]];
      const hasil = [['Penghasilan', n1 == null ? 'Rp....................' : duit(v.gaji)]];
      if (ada(v.nama2)) hasil.push(['Nama pasangan', v.nama2.trim() + (ada(v.pekerjaan2) ? ', ' + kecilAwal(v.pekerjaan2.trim()) : '')], ['Penghasilan pasangan', n2 ? duit(v.gaji2) : 'Tidak ada']);
      if (n1 != null && n2) hasil.push(['Jumlah', [{ t: rupiah(jumlah) + ' (' + terbilangRupiah(jumlah).toLowerCase() + ')', b: true }]]);
      if (ada(v.tanggung)) hasil.push(['Tanggungan', v.tanggung.trim()]);
      const anak = ada(v.anak) ? [P((pejabat ? 'Yang bersangkutan' : 'Saya') + ' adalah orang tua dari:'), { j: 'kv', kiri: KIRI, acuan, baris: [['Nama anak', v.anak.trim()]].concat(ada(v.anak_nomor) ? [['Nomor induk', v.anak_nomor.trim()]] : [], [['Sekolah atau kampus', isi(v.anak_sekolah)]]) }, J(0.4)] : [];
      const judul = pejabat ? 'SURAT KETERANGAN PENGHASILAN' : ada(v.anak) ? 'SURAT PERNYATAAN PENGHASILAN ORANG TUA' : 'SURAT PERNYATAAN PENGHASILAN';
      const kolom = pejabat ? [{ atas: [tempatTanggal(v), isi(v.pej_jabatan, '....................') + ','], nama: v.pej_nama, garis: true, bawah: [nomorPejabat(v.pej_nip)], gambar: g.ttd }] : [{ atas: [tempatTanggal(v), 'Yang membuat pernyataan,'], nama: v.nama, meterai: !!v.meterai, gambar: g.ttd }];
      if (!pejabat && ada(v.tahu_jabatan)) kolom.unshift({ atas: ['Mengetahui', v.tahu_jabatan.trim() + ','], nama: v.tahu });
      return {
        judul: namaBerkas(judul.charAt(0) + judul.slice(1).toLowerCase(), v.nama),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat(judul), pejabat ? nomorTengah(v) : null, J(), P(pejabat ? 'Yang bertanda tangan di bawah ini, ' + isi(v.pej_jabatan) + ', menerangkan bahwa:' : 'Saya yang bertanda tangan di bawah ini:'),
          { j: 'kv', kiri: KIRI, acuan, baris: orang }, J(0.4), ...anak, P((pejabat ? 'Penghasilan ' + aku : 'Dengan ini saya menyatakan bahwa penghasilan keluarga kami') + ' rata-rata setiap bulan adalah:'), { j: 'kv', kiri: KIRI, acuan, baris: hasil }, J(0.4),
          P((pejabat ? 'Surat keterangan ini diberikan untuk ' : 'Surat pernyataan ini saya buat untuk ') + isi(tanpaTitik(kecilAwal(v.perlu))) + '.' + (pejabat ? '' : ' Apabila di kemudian hari pernyataan ini terbukti tidak benar, saya bersedia menerima sanksi sesuai ketentuan yang berlaku.')), J(0.4),
          P(pejabat ? 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.' : 'Demikian surat pernyataan ini saya buat dengan sebenar-benarnya.'), J(), { j: 'ttd', kolom },
        ],
      };
    },
  },

  'izin-keramaian': {
    nama: 'Surat permohonan izin keramaian',
    tampilan: { ukuran: 11 },
    kelompok: [
      { judul: 'Ditujukan kepada', medan: [area('kepada', 'Kepada Yth.', 'Kapolsek Sukamaju\ndi tempat', { baris: 3 }), teks('lampiran', 'Lampiran', '1 berkas')] },
      { judul: 'Pemohon', medan: [teks('nama', 'Nama', 'Budi Santoso'), teks('nik', 'NIK', '', ISI_NIK), teks('pekerjaan', 'Pekerjaan', 'Wiraswasta'), area('alamat', 'Alamat', ALAMAT2, { baris: 2 }), teks('hp', 'Nomor telepon', '0812 0000 0000')] },
      {
        judul: 'Acara',
        medan: [
          cepat('acara_cepat', 'Pilih contoh acara', 'acara', [['Resepsi pernikahan', 'resepsi pernikahan anak'], ['Khitanan', 'syukuran khitanan anak'], ['Hiburan rakyat', 'pentas hiburan rakyat dan lomba warga'], ['Pengajian akbar', 'pengajian akbar'], ['Turnamen', 'turnamen bola voli antar-kelurahan'], ['Bazar', 'bazar dan pasar malam']]),
          teks('acara', 'Acara', 'resepsi pernikahan anak'), tgl('mulai', 'Mulai tanggal', 21), tgl('selesai', 'Sampai tanggal', 21), teks('waktu', 'Waktu', '09.00 sampai 22.00 WITA'), area('tempat', 'Tempat', 'Halaman rumah, Jl. Kenanga No. 25, RT 005 RW 002', { baris: 2 }), teks('hiburan', 'Hiburan (opsional)', 'Organ tunggal'), teks('tamu', 'Perkiraan tamu', '300 orang'),
          area('janji', 'Kesanggupan (satu baris satu poin)', 'Menjaga ketertiban, keamanan, dan kebersihan selama acara.\nMengakhiri acara dan hiburan sesuai waktu yang diizinkan.\nMengatur parkir supaya tidak mengganggu lalu lintas.\nTidak menyediakan minuman keras dan perjudian.', { baris: 5 }),
        ],
      },
      { judul: 'Yang mengetahui', medan: [area('tahu', 'Satu baris: Jabatan | Nama', 'Ketua RT 005 | Mulyadi\nKetua RW 002 | Ahmad Fauzi\nLurah Sukamaju | Hj. Nurhayati, S.Sos.', { baris: 3, bantuan: 'Kosongkan bila tidak diperlukan.' })] },
      grupTempat(), grupTtd('Tanda tangan pemohon'),
    ],
    susun(v, g) {
      const janji = butir(v.janji), tahu = bacaOrang(v.tahu), acuan = ['Perkiraan tamu'];
      const blok = [
        kepala(v, 'Permohonan izin keramaian'), J(), tujuanBebas(v), J(), P('Dengan hormat,'), J(0.4), P('Saya yang bertanda tangan di bawah ini:'), { j: 'kv', kiri: KIRI, acuan, baris: [['Nama', isi(v.nama)], ['NIK', isi(v.nik)], ['Pekerjaan', isi(v.pekerjaan)], ['Alamat', isi(v.alamat)], ['Telepon', isi(v.hp)]] }, J(0.4),
        P('mengajukan permohonan izin keramaian untuk ' + isi(tanpaTitik(kecilAwal(v.acara))) + ' yang akan dilaksanakan pada:'),
        { j: 'kv', kiri: KIRI, acuan, baris: [['Hari, tanggal', v.mulai && v.selesai && v.mulai !== v.selesai ? rentangTanggal(v.mulai, v.selesai) : hariTanggal(v.mulai) || TITIK], ['Waktu', isi(v.waktu)], ['Tempat', isi(v.tempat)]].concat(ada(v.hiburan) ? [['Hiburan', v.hiburan.trim()]] : [], [['Perkiraan tamu', isi(v.tamu)]]) }, J(0.4),
        ...(janji.length ? [P('Selama acara berlangsung, saya sanggup:'), poin(janji.map((x) => (janji.length > 1 ? kecilAwal(x) : x))), J(0.4)] : []), P('Atas perhatian dan izin yang diberikan, saya ucapkan terima kasih.'), J(), { j: 'ttd', kolom: [{ atas: ['Hormat saya,', 'Pemohon,'], nama: v.nama, gambar: g.ttd }] },
      ];
      if (tahu.length) blok.push(J(0.6), { j: 'grup', blok: [{ j: 'p', isi: 'Mengetahui,', rata: 'c' }, ...barisTtd(tahu.map(([jab, nama]) => ({ atas: [jab + ','], nama })), tahu.length > 3 ? 2 : 3)] });
      return { judul: namaBerkas('Permohonan izin keramaian', v.nama), blok };
    },
  },

  // ================================================================ umum
  'berita-acara': {
    nama: 'Berita acara',
    margin: MARGIN_KOP,
    contohUtama: { id: 'rapat', nama: 'Musyawarah warga' },
    kelompok: [
      grupKop(KOP_RT),
      {
        judul: 'Jenis dan nomor',
        medan: [
          pilih('jenis', 'Berita acara', [['rapat', 'Rapat atau musyawarah'], ['kegiatan', 'Pelaksanaan kegiatan'], ['kejadian', 'Kejadian'], ['periksa', 'Pemeriksaan barang'], ['musnah', 'Pemusnahan barang atau dokumen']], 'rapat'),
          teks('judul_lain', 'Judul (opsional)', 'BERITA ACARA MUSYAWARAH WARGA', { bantuan: 'Kosongkan supaya judulnya mengikuti jenis.' }), teks('nomor', 'Nomor (opsional)', '009/BA/RT.005/XII/2026'),
        ],
      },
      { judul: 'Waktu dan tempat', medan: [tgl('hari', 'Tanggal', 0), teks('jam', 'Pukul', '19.30 WITA'), teks('lokasi', 'Tempat', 'Balai Warga RT 005')] },
      {
        judul: 'Isi',
        medan: [
          area('uraian', 'Yang dilakukan atau terjadi', 'musyawarah warga RT 005 tentang iuran kebersihan dan jadwal ronda tahun 2027', { baris: 3, bantuan: 'Lanjutan kalimat "telah dilaksanakan" atau "telah terjadi".' }), teks('hadir', 'Yang hadir (opsional)', '32 warga dari 40 undangan', { tampil: (v) => v.jenis === 'rapat' || v.jenis === 'kegiatan' }),
          area('hasil', 'Hasil atau rincian (satu baris satu poin)', 'Iuran kebersihan ditetapkan Rp20.000 per rumah setiap bulan mulai Januari 2027.\nJadwal ronda dibagi menjadi tujuh kelompok dan ditempel di pos ronda.\nBendahara melaporkan keuangan setiap tiga bulan.', { baris: 5 }),
          centang('pakai_tabel', 'Tambah tabel barang', false), { id: 'barang', jenis: 'barang', tanpaHarga: true, label: 'Daftar barang', labelKolom: { nama: 'Nama barang', qty: 'Jumlah', harga: 'Keadaan', tambah: 'Tambah baris' }, contoh: [{ nama: '', qty: '', satuan: '', harga: '' }], tampil: (v) => v.pakai_tabel },
        ],
      },
      { judul: 'Penanda tangan', medan: [area('orang', 'Satu baris: Jabatan | Nama', 'Ketua RT 005 | Mulyadi\nNotulis | Siti Rahmah\nWakil warga | Ahmad Fauzi\nWakil warga | Dewi Lestari', { baris: 4 }), teks('kota', 'Kota', 'Banjarmasin'), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan orang pertama (opsional)' }] },
    ],
    contohLain: [
      { id: 'kejadian', nama: 'Kejadian di gudang', nilai: { ...nilaiKop(KOP_PT), jenis: 'kejadian', judul_lain: '', nomor: '014/BA/XII/2026', jam: '14.15 WITA', lokasi: 'gudang utama PT Sinar Harapan Mandiri', uraian: 'kebocoran atap yang membasahi sebagian barang di rak B', hadir: '', hasil: 'Air masuk melalui sambungan atap setelah hujan lebat selama satu jam.\nBarang yang terkena air dipindahkan ke ruang kering pukul 14.40 WITA.\nTukang dipanggil untuk memperbaiki atap pada hari yang sama.', pakai_tabel: true, barang: [{ nama: 'Kertas HVS A4', qty: '12', satuan: 'rim', harga: 'Basah, tidak bisa dipakai' }, { nama: 'Map karton', qty: '40', satuan: 'buah', harga: 'Basah sebagian' }], orang: 'Kepala gudang | Budi Santoso\nSaksi | Dimas Pratama' } },
      { id: 'musnah', nama: 'Pemusnahan barang', nilai: { ...nilaiKop(KOP_PT), jenis: 'musnah', judul_lain: '', nomor: '015/BA/XII/2026', jam: '10.00 WITA', lokasi: 'halaman gudang utama', uraian: 'pemusnahan barang rusak dan kedaluwarsa dengan cara dibakar dan dipotong', hadir: '', hasil: 'Barang dimusnahkan sampai tidak dapat dipakai lagi.\nSisa pemusnahan dibuang ke tempat pembuangan akhir.', pakai_tabel: true, barang: [{ nama: 'Tinta printer', qty: '18', satuan: 'botol', harga: 'Kedaluwarsa' }, { nama: 'Spidol papan tulis', qty: '60', satuan: 'buah', harga: 'Kering' }], orang: 'Kepala gudang | Budi Santoso\nBagian keuangan | Rina Kartika\nSaksi | Dimas Pratama' } },
      { id: 'ujian', nama: 'Pelaksanaan ujian', nilai: { ...nilaiKop(KOP_SMA), jenis: 'kegiatan', judul_lain: 'BERITA ACARA PELAKSANAAN UJIAN', nomor: '', jam: '07.30 sampai 09.30 WITA', lokasi: 'Ruang 05', uraian: 'ujian akhir semester mata pelajaran Matematika kelas XI IPA 1', hadir: '34 siswa dari 36 siswa terdaftar', hasil: 'Dua siswa tidak hadir, yaitu nomor peserta 011 dan 027.\nUjian berjalan tertib tanpa gangguan.\nLembar jawaban diserahkan kepada panitia dalam keadaan tersegel.', orang: 'Pengawas 1 | Dewi Lestari, S.Pd.\nPengawas 2 | Ahmad Fauzi, S.Kom.' } },
    ],
    susun(v, g) {
      const JUDUL = { rapat: 'BERITA ACARA RAPAT', kegiatan: 'BERITA ACARA PELAKSANAAN KEGIATAN', kejadian: 'BERITA ACARA KEJADIAN', periksa: 'BERITA ACARA PEMERIKSAAN BARANG', musnah: 'BERITA ACARA PEMUSNAHAN BARANG' }, judul = ada(v.judul_lain) ? v.judul_lain.trim().toUpperCase() : JUDUL[v.jenis] || 'BERITA ACARA';
      const hasil = butir(v.hasil), orang = bacaOrang(v.orang), barang = barisBarang(v.barang), pukul = ada(v.jam) ? ', pukul ' + v.jam.trim().replace(/^pukul\s+/i, '') : '';
      const kata = v.jenis === 'kejadian' ? 'telah terjadi' : 'telah dilaksanakan', uraian = isi(tanpaTitik(kecilAwal(v.uraian)));
      const awal = { rapat: 'Musyawarah tersebut menghasilkan keputusan sebagai berikut:', kegiatan: 'Hal-hal yang perlu dicatat selama kegiatan:', kejadian: 'Keterangan mengenai kejadian tersebut:', periksa: 'Hasil pemeriksaan:', musnah: 'Keterangan pelaksanaan:' }[v.jenis] || 'Hasilnya sebagai berikut:';
      const kolom = (orang.length ? orang : [['', '']]).map(([jab, nama], i) => ({ atas: [isi(jab, '....................') + ','], nama, gambar: i === 0 ? g.ttd : null }));
      return {
        judul: judul.charAt(0) + judul.slice(1).toLowerCase() + (v.hari ? ' ' + tanggal(v.hari) : ''),
        blok: [
          kop(v, g), v.kop ? J() : null, judulSurat(judul), nomorTengah(v), J(),
          P('Pada hari ini, ' + (hariTanggal(v.hari) || '....................') + pukul + ', bertempat di ' + isi(tanpaTitik(v.lokasi)) + ', ' + kata + ' ' + uraian + '.' + (ada(v.hadir) && (v.jenis === 'rapat' || v.jenis === 'kegiatan') ? ' Hadir ' + tanpaTitik(v.hadir) + '.' : '')), J(0.4),
          ...(v.pakai_tabel ? [P(v.jenis === 'musnah' ? 'Barang yang dimusnahkan:' : 'Barang yang dimaksud:'), J(0.3), tabelNomor([{ judul: 'Nama barang', lebar: 45, rata: 'l' }, { judul: 'Jumlah', lebar: 16, rata: 'c' }, { judul: 'Keadaan', lebar: 32, rata: 'l' }], barang), J(0.5)] : []),
          P(awal), hasil.length > 1 ? poin(hasil) : P(hasil.length ? berTitik(hasil[0]) : TITIK, { kiri: KIRI }), J(0.4),
          P('Demikian berita acara ini dibuat dengan sebenarnya dan ditandatangani bersama untuk dipergunakan sebagaimana mestinya.'), J(),
          { j: 'p', isi: isi(v.kota, '..........') + ', ' + (tanggal(v.hari) || '....................'), rata: 'r', kw: true }, J(0.3), ...barisTtd(kolom, kolom.length === 3 ? 3 : 2),
        ],
      };
    },
  },

  somasi: {
    nama: 'Surat somasi',
    kelompok: [
      { judul: 'Jenis', medan: [pilih('tingkat', 'Somasi', [['1', 'Pertama'], ['2', 'Kedua'], ['3', 'Ketiga (terakhir)']], '1'), teks('nomor', 'Nomor surat (opsional)', ''), teks('sebelum', 'Somasi sebelumnya', '', { tampil: (v) => v.tingkat !== '1', ph: 'Contoh: tanggal 10 Desember 2026' })] },
      { judul: 'Pengirim', medan: [teks('nama', 'Nama', 'Hendra Wijaya'), area('alamat', 'Alamat', ALAMAT1, { baris: 2 }), teks('hp', 'Nomor telepon', '0812 0000 0000')] },
      { judul: 'Penerima', medan: [teks('kpd_nama', 'Nama', 'Dimas Pratama'), area('kpd_alamat', 'Alamat', ALAMAT2, { baris: 2 })] },
      {
        judul: 'Perkara',
        medan: [
          cepat('perkara_cepat', 'Pilih contoh perkara', 'perkara', [
            ['Utang belum dibayar', 'Pada tanggal 1 Juni 2026 Saudara meminjam uang sebesar Rp10.000.000 kepada saya berdasarkan surat perjanjian utang piutang, dan berjanji melunasinya paling lambat tanggal 1 Desember 2026.', { hal: 'pembayaran utang', minta: 'melunasi sisa utang' }],
            ['Sewa menunggak', 'Saudara menyewa rumah saya di Jl. Mawar No. 7 berdasarkan surat perjanjian sewa tanggal 1 Maret 2026. Uang sewa bulan Oktober sampai Desember 2026 belum dibayar.', { hal: 'pembayaran uang sewa', minta: 'membayar tunggakan sewa' }],
            ['Pesanan tidak dikirim', 'Pada tanggal 5 November 2026 saya memesan dan membayar lunas 20 kursi kepada Saudara. Barang dijanjikan tiba paling lambat 20 November 2026, tetapi sampai hari ini belum saya terima.', { hal: 'pengiriman barang pesanan', minta: 'mengirim barang pesanan atau mengembalikan uang saya' }],
            ['Pekerjaan tidak selesai', 'Pada tanggal 1 Agustus 2026 Saudara menyanggupi renovasi dapur rumah saya dan sudah menerima uang muka. Pekerjaan dijanjikan selesai pada 1 Oktober 2026, tetapi sampai hari ini berhenti.', { hal: 'penyelesaian pekerjaan', minta: 'menyelesaikan pekerjaan atau mengembalikan uang muka' }],
          ]),
          teks('hal', 'Hal', 'pembayaran utang'), area('perkara', 'Duduk perkara', 'Pada tanggal 1 Juni 2026 Saudara meminjam uang sebesar Rp10.000.000 kepada saya berdasarkan surat perjanjian utang piutang, dan berjanji melunasinya paling lambat tanggal 1 Desember 2026.', { baris: 5 }), area('usaha_lalu', 'Upaya yang sudah dilakukan (opsional)', 'Saya sudah mengingatkan Saudara melalui pesan pada 5 dan 15 Desember 2026, tetapi belum ada penyelesaian.', { baris: 3 }),
        ],
      },
      { judul: 'Tuntutan', medan: [teks('minta', 'Yang diminta', 'melunasi sisa utang'), uang('jumlah', 'Jumlah uang (opsional)', '7500000'), pilih('tenggat', 'Batas waktu', [['7', '7 hari sejak tanggal surat'], ['3', '3 hari sejak tanggal surat'], ['14', '14 hari sejak tanggal surat'], ['30', '30 hari sejak tanggal surat']], '7'), teks('rekening', 'Rekening pembayaran (opsional)', '', { ph: 'Contoh: Bank Contoh 1234567890 atas nama Hendra Wijaya' }), centang('musyawarah', 'Tawarkan pertemuan untuk musyawarah', true)] },
      grupTempat(), grupTtd('Tanda tangan pengirim'),
    ],
    susun(v, g) {
      const n = KE[v.tingkat] ? Number(v.tingkat) : 1, ke = KE[n][0], hari = Number(v.tenggat) || 7, batas = v.tanggal ? tanggal(tambahHari(v.tanggal, hari)) : '....................', uangnya = bacaUang(v.jumlah);
      return {
        judul: namaBerkas('Somasi ' + ke.toLowerCase(), v.kpd_nama),
        blok: [
          { j: 'kepala', baris: [['Nomor', v.nomor], ['Hal', 'Somasi ' + ke.toLowerCase() + (ada(v.hal) ? ' tentang ' + tanpaTitik(kecilAwal(v.hal)) : '')]].filter(([, x]) => ada(x)), kanan: tempatTanggal(v) }, J(), { j: 'p', isi: 'Kepada Yth.\n' + isi(v.kpd_nama) + '\n' + isi(v.kpd_alamat) }, J(), P('Dengan hormat,'), J(0.4),
          P('Saya yang bertanda tangan di bawah ini:'), { j: 'kv', kiri: KIRI, baris: [['Nama', isi(v.nama)], ['Alamat', isi(v.alamat)], ['Telepon', isi(v.hp)]] }, J(0.4), P('dengan ini menyampaikan somasi ' + (n === 3 ? 'ketiga dan terakhir' : ke.toLowerCase()) + ' kepada Saudara mengenai hal berikut.'), J(0.4),
          P(berTitik(isi(v.perkara))), J(0.4), ada(v.usaha_lalu) || (n > 1 && ada(v.sebelum)) ? P([ada(v.usaha_lalu) ? berTitik(v.usaha_lalu) : '', n > 1 && ada(v.sebelum) ? 'Saya juga sudah mengirim somasi ' + (n === 2 ? 'pertama' : 'sebelumnya') + ' ' + tanpaTitik(kecilAwal(v.sebelum)) + '.' : ''].filter(Boolean).join(' ')) : null, ada(v.usaha_lalu) || (n > 1 && ada(v.sebelum)) ? J(0.4) : null,
          P('Oleh karena itu, saya meminta Saudara ' + isi(tanpaTitik(kecilAwal(v.minta))) + (uangnya ? ' sebesar ' + duit(v.jumlah) : '') + ' paling lambat ' + angkaKurung(hari) + ' hari sejak tanggal surat ini, yaitu tanggal ' + batas + '.' + (ada(v.rekening) ? ' Pembayaran dapat dilakukan melalui ' + tanpaTitik(v.rekening) + '.' : '')), J(0.4),
          v.musyawarah ? P('Saya tetap membuka kesempatan bermusyawarah. Bila Saudara memerlukan penjelasan atau ingin membicarakan cara penyelesaiannya, silakan menghubungi saya sebelum batas waktu tersebut.') : null, v.musyawarah ? J(0.4) : null,
          P('Apabila sampai batas waktu tersebut Saudara tidak memenuhi kewajiban atau memberi tanggapan, saya akan ' + (n < 3 ? 'mengirim somasi berikutnya dan menempuh jalur hukum' : 'menempuh jalur hukum') + ' sesuai peraturan yang berlaku.'), J(0.4), P('Demikian surat ini saya sampaikan. Atas perhatian Saudara, saya ucapkan terima kasih.'), J(), { j: 'ttd', kolom: [{ atas: ['Hormat saya,'], nama: v.nama, gambar: g.ttd }] },
        ],
      };
    },
  },

  'tanda-terima': {
    nama: 'Tanda terima',
    margin: MARGIN_RAPAT,
    tampilan: { ukuran: 10, spasi: 1 },
    kelompok: [
      { judul: 'Jenis dan nomor', medan: [pilih('jenis', 'Yang diserahkan', [['dokumen', 'Dokumen'], ['barang', 'Barang'], ['uang', 'Uang'], ['paket', 'Paket atau kiriman']], 'dokumen'), teks('nomor', 'Nomor (opsional)', 'TT-024/XII/2026'), pilih('rangkap', 'Banyak per halaman', [['2', 'Dua (untuk penyerah dan penerima)'], ['1', 'Satu'], ['3', 'Tiga']], '2')] },
      { judul: 'Pihak', medan: [teks('dari', 'Diterima dari', 'Rina Kartika, PT Sinar Harapan Mandiri'), teks('untuk', 'Diterima oleh', 'Dimas Pratama, CV Karya Bangun'), teks('perihal', 'Untuk keperluan (opsional)', 'Berkas penagihan bulan Desember 2026')] },
      { judul: 'Rincian', medan: [{ id: 'barang', jenis: 'barang', tanpaHarga: true, label: 'Daftar yang diterima', labelKolom: { nama: 'Nama dokumen atau barang', qty: 'Jumlah', harga: 'Keterangan', tambah: 'Tambah baris', baris: 'baris' }, contoh: [{ nama: 'Invoice INV-088/XII/2026', qty: '1', satuan: 'lembar', harga: 'Asli' }, { nama: 'Surat jalan', qty: '2', satuan: 'lembar', harga: 'Asli' }, { nama: 'Faktur pajak', qty: '1', satuan: 'lembar', harga: 'Salinan' }] }, teks('catatan', 'Catatan (opsional)', '')] },
      { judul: 'Tanda tangan', medan: [teks('nama1', 'Nama yang menyerahkan', 'Rina Kartika'), teks('nama2', 'Nama yang menerima', 'Dimas Pratama'), teks('kota', 'Kota', 'Banjarmasin'), tgl('tanggal', 'Tanggal', 0), { id: 'ttd', jenis: 'ttd', label: 'Tanda tangan yang menyerahkan (opsional)' }] },
    ],
    contohLain: [
      { nama: 'Barang untuk diperbaiki', nilai: { jenis: 'barang', nomor: 'SV-051/XII/2026', dari: 'Budi Santoso, 0812 0000 0000', untuk: 'Servis Komputer Sukamaju', perihal: 'Perbaikan laptop tidak mau menyala', barang: [{ nama: 'Laptop 14 inci, nomor seri PF12345', qty: '1', satuan: 'unit', harga: 'Layar tergores' }, { nama: 'Pengisi daya', qty: '1', satuan: 'buah', harga: 'Baik' }], catatan: 'Barang diambil dengan menunjukkan tanda terima ini.', nama1: 'Budi Santoso', nama2: 'Ahmad Fauzi' } },
      { nama: 'Uang titipan', nilai: { jenis: 'uang', nomor: '', dari: 'Siti Rahmah', untuk: 'Nurhayati, bendahara RT 005', perihal: 'Iuran kebersihan Januari 2027', barang: [{ nama: 'Iuran 12 rumah di Gang Melati', qty: '12', satuan: 'rumah', harga: 'Rp240.000' }], nama1: 'Siti Rahmah', nama2: 'Nurhayati' } },
    ],
    susun(v, g) {
      const n = Math.min(3, Math.max(1, Number(v.rangkap) || 2)), jenis = { dokumen: 'DOKUMEN', barang: 'BARANG', uang: 'UANG', paket: 'PAKET' }[v.jenis] || '';
      const kepalaTabel = v.jenis === 'dokumen' ? 'Nama dokumen' : v.jenis === 'uang' ? 'Uraian' : 'Nama barang', kaki = v.jenis === 'uang' ? 'Nilai' : 'Keterangan';
      const lembar = () => ({ j: 'grup', blok: [
        { j: 'p', isi: [{ t: 'TANDA TERIMA ' + jenis, b: true }], rata: 'c', s: 3 }, ada(v.nomor) ? nomorTengah(v) : null, J(0.6),
        { j: 'kv', baris: [['Diterima dari', isi(v.dari)], ['Diterima oleh', isi(v.untuk)]].concat(ada(v.perihal) ? [['Keperluan', v.perihal.trim()]] : []) }, J(0.5),
        tabelNomor([{ judul: kepalaTabel, lebar: 50, rata: 'l' }, { judul: 'Jumlah', lebar: 17, rata: 'c' }, { judul: kaki, lebar: 26, rata: 'l' }], barisBarang(v.barang)), J(0.5), ada(v.catatan) ? P('Catatan: ' + berTitik(v.catatan)) : null, ada(v.catatan) ? J(0.4) : null,
        { j: 'ttd', kolom: [{ atas: ['Yang menyerahkan,'], nama: v.nama1, gambar: g.ttd }, { atas: [tempatTanggal(v), 'Yang menerima,'], nama: v.nama2 }] }] });
      const blok = [];
      for (let i = 0; i < n; i++) { if (i) blok.push({ j: 'potong' }); blok.push(lembar()); }
      return { judul: 'Tanda terima' + (ada(v.nomor) ? ' ' + v.nomor.trim().replace(/[\/\\]/g, '-') : ''), blok };
    },
  },
};

Object.assign(TEMPLAT, LAIN);
export { LAIN };
