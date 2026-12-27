"""Isi halaman surat kantor, sekolah, warga, dan organisasi (templat di assets/js/templat-lain.js)."""

KERJA = [
    ("surat-peringatan/", "surat-peringatan", "Surat peringatan (SP1, SP2, SP3)", "Untuk karyawan, siswa, atau anggota"),
    ("surat-rekomendasi/", "rekomendasi", "Surat rekomendasi", "Beasiswa dan kerja, Indonesia atau Inggris"),
    ("surat-perintah-lembur/", "lembur", "Surat perintah lembur", "Lama lembur dihitung otomatis"),
]
KANTOR = [
    ("surat-keputusan/", "keputusan", "Surat keputusan (SK)", "Panitia, pengurus, dan pengangkatan"),
    ("berita-acara/", "berita-acara", "Berita acara", "Rapat, kejadian, ujian, dan pemusnahan"),
    ("surat-edaran/", "edaran", "Surat edaran dan pemberitahuan", "Untuk orang tua, karyawan, atau warga"),
    ("surat-balasan/", "balasan", "Surat balasan", "Magang, penelitian, dan permohonan"),
    ("surat-pengantar/", "pengantar-berkas", "Surat pengantar berkas", "Tabel kiriman dan kolom penerima"),
]
SEKOLAH = [
    ("surat-permohonan-magang/", "permohonan-magang", "Surat permohonan magang dan PKL", "Perorangan, kelompok, atau dari sekolah"),
    ("surat-izin-penelitian/", "izin-penelitian", "Surat izin penelitian", "Skripsi, tesis, dan tugas akhir"),
    ("surat-panggilan-orang-tua/", "panggilan-ortu", "Surat panggilan orang tua", "Dengan potongan balasan"),
    ("surat-pindah-sekolah/", "pindah-sekolah", "Surat pindah sekolah", "Permohonan dan keterangan pindah"),
    ("surat-dispensasi/", "dispensasi", "Surat dispensasi", "Lomba, kegiatan, dan tugas luar"),
]
WARGA = [
    ("surat-pengantar-rt/", "pengantar-rt", "Surat pengantar RT", "KTP, KK, SKCK, nikah, dan pindah"),
    ("surat-keterangan-usaha/", "keterangan-usaha", "Surat keterangan usaha (SKU)", "Dari kelurahan, desa, atau RT"),
    ("surat-keterangan-penghasilan/", "penghasilan", "Surat keterangan penghasilan", "Orang tua untuk beasiswa, atau slip kantor"),
    ("surat-izin-keramaian/", "izin-keramaian", "Surat izin keramaian", "Hajatan, konser warga, dan turnamen"),
]
SOMASI = [("surat-somasi/", "somasi", "Surat somasi", "Tagih utang, sewa, atau pesanan")]
TERIMA = [("tanda-terima/", "tanda-terima", "Tanda terima", "Dokumen dan barang, dua per halaman")]
BARU = [x[1] for x in KERJA + KANTOR + SEKOLAH + WARGA + SOMASI + TERIMA]


def _ul(*xs):
    return "<ul>\n" + "\n".join(f"<li>{x}</li>" for x in xs) + "\n</ul>"


def _ol(*xs):
    return "<ol>\n" + "\n".join(f"<li>{x}</li>" for x in xs) + "\n</ol>"


def halaman(templat_halaman, faq):
    """Daftar halaman untuk TEMPLAT_HAL."""
    def isi(*bagian, tanya):
        html = "".join(f"\n<section><h2>{j}</h2>{x}</section>" for j, x in bagian) + f"\n<section><h2>Pertanyaan umum</h2>{faq(tanya)}</section>"
        return lambda akar: html.replace("{akar}", akar)

    H = []

    def t(slug, tid, judul, desk, h1, lede, *bagian, tanya, wa=False):
        H.append(templat_halaman(slug, tid, judul + " | Suratku", desk, h1, lede, isi(*bagian, tanya=tanya), wa=wa))

    # ------------------------------------------------------------ kerja
    t("surat-peringatan/", "surat-peringatan", "Contoh Surat Peringatan SP1, SP2, SP3 (Word, PDF)",
      "Buat surat peringatan kerja SP1, SP2, atau SP3 untuk karyawan, juga surat peringatan siswa. Masa berlaku dihitung otomatis. Unduh Word atau PDF, gratis.",
      "Surat peringatan", "Pilih SP1, SP2, atau SP3, lalu tulis pelanggaran dan perbaikan yang diminta. Kalimat tindak lanjut dan tanggal akhirnya menyesuaikan sendiri.",
      ("Isi surat peringatan yang jelas", _ul("Nama, jabatan, dan nomor karyawan.", "Pelanggaran beserta tanggalnya. Tulis kejadiannya, bukan penilaian tentang orangnya.", "Aturan yang dilanggar, misalnya pasal di peraturan perusahaan.", "Perbaikan yang diminta dan masa berlakunya.", "Tindakan berikutnya bila pelanggaran terulang.")),
      ("Sebelum memberikan surat", _ol("Panggil orangnya dan dengarkan penjelasannya lebih dulu.", "Kumpulkan bukti, misalnya catatan kehadiran.", "Sampaikan surat secara tertutup, jangan di depan rekan kerja.", "Minta tanda tangan penerima dan simpan satu salinan.")),
      tanya=[("SP1 langsung ke SP3, boleh?", "Umumnya peringatan diberikan berurutan. Untuk pelanggaran berat, sebagian peraturan perusahaan mengatur peringatan pertama dan terakhir sekaligus. Ikuti peraturan perusahaan atau perjanjian kerja bersama di tempatmu."),
             ("Berapa lama surat peringatan berlaku?", "Umumnya enam bulan, kecuali peraturan perusahaan menentukan lain. Pilih lamanya di formulir, tanggal akhirnya dihitung sendiri."),
             ("Bagaimana kalau karyawan menolak menandatangani?", "Tulis keterangan bahwa surat sudah dibacakan dan yang bersangkutan menolak menandatangani, lalu mintakan tanda tangan saksi. Suratnya tetap bisa disimpan sebagai arsip."),
             ("Bisa untuk siswa?", "Bisa. Pakai contoh \"Peringatan untuk siswa\", sebutannya berubah menjadi kelas dan NIS, dan ada kolom orang tua.")])

    t("surat-rekomendasi/", "rekomendasi", "Contoh Surat Rekomendasi Beasiswa dan Kerja (ID, EN)",
      "Buat surat rekomendasi beasiswa, kuliah, atau kerja dalam bahasa Indonesia maupun Inggris (recommendation letter). Tinggal isi, unduh Word atau PDF gratis.",
      "Surat rekomendasi", "Untuk guru, dosen, atau atasan. Tersedia versi bahasa Indonesia dan bahasa Inggris, lengkap dengan contoh yang bisa langsung diganti.",
      ("Rekomendasi yang meyakinkan", _ul("Jelaskan sejak kapan dan dalam hubungan apa kamu mengenalnya.", "Beri dua atau tiga contoh nyata dengan angka, misalnya nilai, jumlah anggota tim, atau hasil proyek.", "Sebut tujuan suratnya: nama beasiswa, program studi, atau posisi.", "Cantumkan kontak supaya penerima surat bisa bertanya.")),
      ("Kalau kamu yang meminta rekomendasi", "<p>Mintalah paling lambat dua minggu sebelum batas waktu. Kirim juga daftar riwayat hidup, nama program yang dituju, dan dua atau tiga pencapaian yang ingin disebut. Kamu bisa menyiapkan konsepnya di sini, lalu pemberi rekomendasi memeriksa, mengubah, dan menandatanganinya.</p>"),
      tanya=[("Siapa yang sebaiknya memberi rekomendasi?", "Orang yang benar-benar mengenal pekerjaanmu: guru mata pelajaran, wali kelas, dosen pembimbing, atau atasan langsung. Jabatan tinggi kurang berarti bila ia tidak mengenalmu."),
             ("Apa beda surat rekomendasi dan surat keterangan kerja?", 'Surat keterangan kerja hanya menyebut masa kerja dan jabatan. Surat rekomendasi memuat penilaian. Untuk yang pertama, pakai <a href="{akar}surat-keterangan/">surat keterangan</a>.'),
             ("Bagaimana membuat versi bahasa Inggris?", "Pilih contoh \"Recommendation letter\". Judul, salam, dan penutupnya berbahasa Inggris, lalu ganti isinya."),
             ("Berapa panjangnya?", "Satu halaman sudah cukup untuk beasiswa maupun lamaran kerja.")])

    t("surat-perintah-lembur/", "lembur", "Contoh Surat Perintah Lembur (SPL) Karyawan Word, PDF",
      "Buat surat perintah lembur dengan daftar karyawan dan kolom tanda tangan persetujuan. Lama lembur dihitung otomatis dari jamnya. Unduh Word atau PDF gratis.",
      "Surat perintah lembur", "Isi tanggal, jam, pekerjaan, dan daftar karyawan. Lamanya dihitung otomatis, dan setiap karyawan mendapat kolom tanda tangan setuju.",
      ("Kenapa perlu surat", "<p>Surat perintah lembur menjadi bukti bahwa lembur memang diminta perusahaan dan disetujui karyawan. Bagian penggajian memakainya sebagai dasar menghitung upah lembur.</p>"),
      ("Hitung upahnya", '<p>Setelah lembur selesai, hitung upah tiap karyawan dengan <a href="https://urusanku.id/hitungku/kalkulator-lembur.html">kalkulator lembur</a>. Upah hari kerja, hari libur, dan jam pertama berbeda perhitungannya.</p>'),
      tanya=[("Boleh menolak lembur?", "Lembur memerlukan persetujuan pekerja, karena itu surat ini menyediakan kolom tanda tangan untuk setiap orang."),
             ("Satu surat untuk beberapa orang?", "Bisa. Tulis satu nama per baris, atau tempel dua kolom dari Excel."),
             ("Lembur melewati tengah malam?", "Isi jam selesai apa adanya, misalnya 22.00 sampai 02.00. Lamanya tetap terhitung empat jam.")])

    # ------------------------------------------------------------ kantor dan organisasi
    t("surat-keputusan/", "keputusan", "Contoh Surat Keputusan (SK) Panitia dan Pengurus Word",
      "Buat SK panitia, pengurus, atau pengangkatan karyawan: Menimbang, Mengingat, Memutuskan, sampai lampiran susunan nama. Unduh Word atau PDF, gratis.",
      "Surat keputusan (SK)", "Isi pertimbangan, dasar, putusan, dan daftar nama. Susunan Menimbang, Mengingat, Memutuskan, KESATU, KEDUA, sampai lampirannya dibuat otomatis.",
      ("Bagian surat keputusan", _ul("<strong>Menimbang</strong>: alasan keputusan diperlukan, diawali kata \"bahwa\".", "<strong>Mengingat</strong>: aturan yang menjadi dasar, misalnya undang-undang, AD/ART, atau program kerja.", "<strong>Memperhatikan</strong>: hasil rapat atau surat yang ikut dipertimbangkan, boleh kosong.", "<strong>Memutuskan</strong>: isi keputusan, ditulis KESATU, KEDUA, dan seterusnya.", "<strong>Lampiran</strong>: susunan nama dan jabatannya.")),
      ("Untuk instansi pemerintah", "<p>Kementerian dan pemerintah daerah punya pedoman tata naskah dinas sendiri, termasuk ukuran huruf, lambang, dan penomoran. Pakai halaman ini untuk menyusun isinya, lalu cocokkan dengan pedoman di instansimu.</p>"),
      tanya=[("Kata \"bahwa\" harus ditulis?", "Tidak perlu. Kata itu ditambahkan sendiri pada setiap pertimbangan, begitu juga tanda titik koma di akhir baris."),
             ("Daftar namanya panjang?", "Tempel langsung dari Excel, dua kolom: nama dan jabatan. Bila lebih dari satu halaman, judul tabelnya diulang."),
             ("Bisa tanpa lampiran?", "Bisa. Matikan pilihan lampiran, misalnya untuk SK pengangkatan satu orang."),
             ("Apa beda SK dan surat tugas?", 'SK menetapkan sesuatu, misalnya susunan panitia. <a href="{akar}surat-tugas/">Surat tugas</a> memerintahkan orang tertentu mengerjakan sesuatu pada waktu tertentu.')])

    t("berita-acara/", "berita-acara", "Contoh Berita Acara Rapat, Kejadian, dan Ujian (Word)",
      "Buat berita acara rapat, kejadian, pelaksanaan ujian, pemeriksaan, atau pemusnahan barang. Hari dan tanggal otomatis, tanda tangan banyak orang. Word, PDF.",
      "Berita acara", "Pilih jenisnya, tulis apa yang terjadi, lalu isi siapa saja yang menandatangani. Hari, tanggal, dan kalimat pembukanya disusun otomatis.",
      ("Yang harus ada", _ul("Hari, tanggal, jam, dan tempat.", "Apa yang dilakukan atau terjadi, ditulis apa adanya.", "Hasil, keputusan, atau kerugian.", "Tanda tangan orang yang hadir atau menyaksikan.")),
      ("Serah terima barang?", '<p>Untuk menyerahkan barang, pekerjaan, atau jabatan, pakai <a href="{akar}berita-acara-serah-terima/">berita acara serah terima</a> yang mempunyai pihak pertama dan pihak kedua. Untuk mencatat jalannya rapat secara lengkap, pakai <a href="{akar}notula-rapat/">notula rapat</a>.</p>'),
      tanya=[("Berapa orang yang bisa menandatangani?", "Sebanyak yang diperlukan. Tulis satu orang per baris, kolom tanda tangannya mengikuti."),
             ("Kapan berita acara dibuat?", "Sebaiknya pada hari yang sama, selagi semua orang masih ingat rinciannya."),
             ("Berita acara kehilangan?", 'Untuk mengurus dokumen yang hilang, mintalah surat keterangan hilang di kantor polisi. Berita acara dari kantor hanya melengkapi. Langkahnya ada di <a href="https://urusanku.id/dokumen/surat-kehilangan/">panduan surat kehilangan</a>.')])

    t("surat-edaran/", "edaran", "Contoh Surat Edaran dan Pemberitahuan (Word, PDF)",
      "Buat surat edaran sekolah, perusahaan, atau RT, juga pemberitahuan dan pengumuman. Tersedia contoh libur sekolah dan kerja bakti. Unduh Word atau PDF gratis.",
      "Surat edaran dan pemberitahuan", "Untuk mengabarkan libur, perubahan jadwal, iuran, atau aturan baru kepada banyak orang sekaligus.",
      ("Supaya dibaca sampai selesai", _ul("Satu edaran untuk satu urusan.", "Tulis tanggal lengkap dengan harinya, dan jam dengan zona waktunya.", "Taruh hal yang harus dilakukan pembaca di poin pertama.", "Sebutkan siapa yang bisa dihubungi bila ada pertanyaan.")),
      ("Kirim lewat WhatsApp", "<p>Tombol <strong>Salin teks</strong> dan <strong>Kirim lewat WhatsApp</strong> mengubah edaran menjadi teks biasa untuk grup orang tua, karyawan, atau warga. PDF-nya bisa dilampirkan setelah itu.</p>"),
      tanya=[("Apa beda edaran, pemberitahuan, dan pengumuman?", "Surat edaran biasanya berisi arahan untuk orang di dalam organisasi. Pemberitahuan mengabarkan sesuatu kepada orang tertentu, dan pengumuman ditujukan kepada umum."),
             ("Harus memakai nomor surat?", "Untuk sekolah dan perusahaan sebaiknya ya, supaya mudah diarsipkan. Untuk RT, nomor boleh dikosongkan."),
             ("Ada contoh untuk libur Lebaran?", "Pakai contoh yang ada, lalu ganti tanggal dan judulnya. Tanggal liburnya bisa dilihat di <a href=\"{akar}kalender-2027/\">kalender 2027</a>.")], wa=True)

    t("surat-balasan/", "balasan", "Contoh Surat Balasan Magang, PKL, dan Penelitian (Word)",
      "Buat surat balasan permohonan magang, PKL, izin penelitian, kunjungan, atau peminjaman tempat, diterima maupun ditolak dengan sopan. Unduh Word atau PDF.",
      "Surat balasan", "Untuk perusahaan, sekolah, atau kantor yang menjawab permohonan. Pilih diterima atau belum bisa diterima, kalimatnya menyesuaikan.",
      ("Isi surat balasan", _ul("Nomor, tanggal, dan hal surat yang dijawab.", "Jawaban yang tegas: diterima atau belum bisa.", "Bila diterima: nama, waktu, tempat, dan ketentuannya.", "Bila belum bisa: alasan singkat dan ucapan terima kasih.")),
      ("Untuk mahasiswa dan siswa", '<p>Kampus sering meminta surat balasan sebagai syarat memulai magang atau penelitian. Bila tempat magang belum punya formatnya, kamu bisa mengirimkan halaman ini kepada mereka. Surat permohonannya ada di <a href="{akar}surat-permohonan-magang/">permohonan magang</a> dan <a href="{akar}surat-izin-penelitian/">izin penelitian</a>.</p>'),
      tanya=[("Siapa yang menandatangani?", "Pimpinan atau orang yang ditunjuk di tempat magang, misalnya manajer personalia atau kepala sekolah. Beri stempel bila ada."),
             ("Berapa lama sebaiknya dibalas?", "Kalau bisa dalam satu minggu, karena jadwal kampus dan sekolah bergantung pada jawabannya."),
             ("Bisa menyebut beberapa nama?", "Bisa. Tulis satu nama per baris dengan NIM atau kelasnya, dan tabelnya dibuat sendiri.")])

    t("surat-pengantar/", "pengantar-berkas", "Contoh Surat Pengantar Berkas dan Dokumen (Word, PDF)",
      "Buat surat pengantar untuk mengirim berkas, laporan, atau barang: tabel jenis kiriman, banyaknya, keterangan, dan kolom penerima. Unduh Word atau PDF gratis.",
      "Surat pengantar berkas", "Selembar surat yang menyertai kiriman dokumen atau barang, lengkap dengan tabel isi dan kolom tanda terima.",
      ("Cara memakainya", _ol("Tulis semua yang dikirim di tabel, satu baris satu jenis.", "Cetak dua lembar dan tanda tangani.", "Minta penerima menandatangani lembar kedua dan membawanya kembali sebagai bukti.")),
      ("Mencari surat pengantar RT?", '<p>Untuk mengurus KTP, KK, atau SKCK, yang diperlukan adalah <a href="{akar}surat-pengantar-rt/">surat pengantar RT</a>. Untuk pengantar lamaran kerja, pakai <a href="https://urusanku.id/cvku/surat-lamaran/">pembuat surat lamaran</a>.</p>'),
      tanya=[("Apa beda surat pengantar dan tanda terima?", 'Surat pengantar memakai kop dan nomor surat, dikirim bersama berkas ke instansi lain. <a href="{akar}tanda-terima/">Tanda terima</a> lebih sederhana dan dicetak dua per halaman.'),
             ("Kolom keterangan diisi apa?", "Misalnya \"asli\", \"salinan\", atau \"untuk ditandatangani dan dikembalikan\".")])

    # ------------------------------------------------------------ sekolah dan kampus
    t("surat-permohonan-magang/", "permohonan-magang", "Contoh Surat Permohonan Magang dan PKL (Word, PDF)",
      "Buat surat permohonan magang, PKL, atau kerja praktik, perorangan maupun kelompok, dari mahasiswa, siswa SMK, kampus, atau sekolah. Unduh Word atau PDF.",
      "Surat permohonan magang dan PKL", "Isi tujuan, nama peserta, dan tanggalnya. Satu orang ditulis sebagai data diri, beberapa orang otomatis menjadi tabel.",
      ("Lampiran yang biasa diminta", _ul("Surat pengantar dari kampus atau sekolah.", 'Daftar riwayat hidup. Buat di <a href="https://urusanku.id/cvku/buat-cv/">pembuat CV</a>.', "Transkrip nilai atau rapor.", 'Proposal kegiatan, bila diminta. Susun di <a href="https://urusanku.id/alatku/proposal-kegiatan.html">pembuat proposal</a>.')),
      ("Kapan mengirimnya", "<p>Kirim paling lambat satu sampai dua bulan sebelum mulai. Sebut tanggal mulai dan selesai dengan jelas, dan hubungi lagi dengan sopan bila belum ada jawaban setelah satu minggu.</p>"),
      tanya=[("Boleh dikirim lewat email?", "Boleh. Unduh PDF-nya, gabungkan dengan lampiran, lalu tulis isi singkat di badan email. Beri nama berkas yang jelas, misalnya Permohonan Magang Nabila Putri."),
             ("Harus memakai kop kampus?", "Surat yang dibuat sendiri tidak memakai kop. Kop dipakai bila suratnya dikeluarkan kampus atau sekolah dan ditandatangani pejabatnya."),
             ("Apa beda magang, PKL, dan kerja praktik?", "PKL biasanya untuk siswa SMK, kerja praktik untuk mahasiswa teknik, dan magang istilah yang lebih umum. Pilih sebutannya di formulir.")], wa=True)

    t("surat-izin-penelitian/", "izin-penelitian", "Contoh Surat Izin Penelitian Skripsi ke Sekolah, Kantor",
      "Buat surat permohonan izin penelitian untuk skripsi, tesis, atau tugas akhir ke sekolah, kantor, atau desa. Lengkap dengan data yang diambil. Word dan PDF.",
      "Surat permohonan izin penelitian", "Untuk mahasiswa yang akan mengambil data di sekolah, kantor, atau desa. Isi judul, waktu, dan data yang diperlukan.",
      ("Supaya izinnya cepat keluar", _ul("Tulis data apa saja yang diambil dan dari siapa.", "Sebut lama penelitian dengan tanggal mulai dan selesai.", "Jelaskan bahwa identitas responden dirahasiakan.", "Lampirkan proposal, kuesioner, dan surat pengantar kampus.")),
      ("Bila lokasinya instansi pemerintah", "<p>Sebagian daerah meminta surat rekomendasi penelitian dari Kesbangpol atau dinas terkait sebelum kantor yang dituju memberi izin. Tanyakan dulu syaratnya supaya tidak bolak-balik.</p>"),
      tanya=[("Perlu tanda tangan dosen pembimbing?", "Sebaiknya ada bila surat dibuat sendiri. Isi nama pembimbing, kolomnya muncul otomatis."),
             ("Surat resmi kampus sudah ada, masih perlu ini?", "Surat kampus sudah cukup di banyak tempat. Surat pribadi berguna sebagai perkenalan atau bila kampus belum mengeluarkan suratnya."),
             ("Perlu surat balasan?", 'Kampus biasanya memintanya sebagai bukti izin. Tempat penelitian bisa membuatnya di <a href="{akar}surat-balasan/">surat balasan</a>.')], wa=True)

    t("surat-panggilan-orang-tua/", "panggilan-ortu", "Contoh Surat Panggilan Orang Tua Siswa (Word, PDF)",
      "Buat surat panggilan orang tua siswa dari sekolah atau guru BK, lengkap dengan waktu, tempat, keperluan, dan potongan balasan. Unduh Word atau PDF gratis.",
      "Surat panggilan orang tua", "Undang orang tua atau wali untuk membicarakan kehadiran, belajar, atau tata tertib. Bagian bawahnya bisa dipotong dan dikembalikan ke sekolah.",
      ("Tulis dengan sopan", _ul("Sebut keperluannya secara umum. Rinciannya dibicarakan saat bertemu.", "Jangan menulis tuduhan di surat, karena siswa yang membawanya pulang.", "Beri pilihan waktu lain bila orang tua bekerja.", "Tulis nama guru yang akan ditemui.")),
      ("Panggilan pertama, kedua, dan ketiga", "<p>Pakai nomor urut hanya bila panggilan sebelumnya tidak dijawab. Untuk panggilan berikutnya, hubungi juga lewat telepon supaya orang tua benar-benar menerima kabarnya.</p>"),
      tanya=[("Suratnya cukup satu halaman?", "Ya, termasuk potongan balasannya. Pilihan potongan bisa dimatikan bila tidak diperlukan."),
             ("Bisa dikirim lewat WhatsApp?", "Bisa. Tombol WhatsApp mengubah surat menjadi teks, tetapi untuk urusan resmi tetap serahkan suratnya."),
             ("Siapa yang menandatangani?", "Kepala sekolah, wakil kepala bidang kesiswaan, atau wali kelas, sesuai kebiasaan di sekolahmu.")], wa=True)

    t("surat-pindah-sekolah/", "pindah-sekolah", "Contoh Surat Pindah Sekolah SD, SMP, SMA (Word, PDF)",
      "Buat surat permohonan pindah sekolah dari orang tua, atau surat keterangan pindah dari sekolah lengkap dengan isian sekolah penerima. Unduh Word atau PDF.",
      "Surat pindah sekolah", "Pilih yang membuat: orang tua yang memohon pindah, atau sekolah yang mengeluarkan surat keterangan pindah.",
      ("Langkah pindah sekolah", _ol("Pastikan sekolah tujuan bersedia menerima dan masih ada tempat.", "Serahkan surat permohonan pindah ke sekolah asal.", "Ambil surat keterangan pindah dan rapor.", "Sekolah asal mengeluarkan data siswa di Dapodik supaya sekolah baru bisa mendaftarkannya.", "Serahkan semua berkas ke sekolah tujuan.")),
      ("Berkas yang biasa diminta", _ul("Rapor asli dan salinannya.", "Surat keterangan pindah dari sekolah asal.", "Surat pernyataan diterima dari sekolah tujuan, bila diminta.", "Kartu keluarga dan akta kelahiran.", "Pengantar dinas pendidikan untuk pindah antar-kabupaten atau antar-provinsi, sesuai aturan daerah.")),
      tanya=[("Kapan waktu yang baik untuk pindah?", "Awal semester, supaya nilai rapornya tidak terputus. Pindah di tengah semester tetap bisa bila sekolah tujuan menerima."),
             ("Apa itu NISN?", "Nomor Induk Siswa Nasional. Nomor ini tetap sama walaupun siswa pindah sekolah, dan tertulis di rapor."),
             ("Pindah dari sekolah swasta ke negeri?", "Bisa bila ada tempat dan syaratnya terpenuhi. Setiap daerah mengaturnya berbeda, jadi tanyakan ke sekolah tujuan lebih dulu.")])

    t("surat-dispensasi/", "dispensasi", "Contoh Surat Dispensasi Sekolah, Kuliah, dan Kerja",
      "Buat surat dispensasi siswa untuk lomba atau kegiatan, juga untuk mahasiswa dan karyawan. Daftar nama otomatis menjadi tabel. Unduh Word atau PDF, gratis.",
      "Surat dispensasi", "Mintakan izin tidak mengikuti pelajaran, kuliah, atau pekerjaan karena mengikuti kegiatan resmi.",
      ("Isi yang diperlukan", _ul("Nama dan kelas semua yang diberi dispensasi.", "Kegiatan, tempat, hari, dan jamnya.", "Jam pelajaran atau jam kerja yang ditinggalkan.", "Permohonan tugas atau ulangan susulan.")),
      ("Bukan untuk izin pribadi", '<p>Bila tidak masuk karena sakit atau urusan keluarga, pakai <a href="{akar}surat-izin-sekolah/">surat izin sekolah</a> atau <a href="{akar}surat-izin-tidak-masuk-kerja/">surat izin tidak masuk kerja</a>.</p>'),
      tanya=[("Siapa yang mengeluarkan surat dispensasi?", "Kepala sekolah atau wakil bidang kesiswaan untuk siswa, ketua program studi untuk mahasiswa, dan penyelenggara kegiatan untuk karyawan."),
             ("Bisa untuk banyak siswa?", "Bisa. Tempel daftar nama dan kelas dari Excel, tabelnya dibuat otomatis.")])

    # ------------------------------------------------------------ warga
    t("surat-pengantar-rt/", "pengantar-rt", "Contoh Surat Pengantar RT RW untuk KTP, KK, SKCK (Word)",
      "Buat surat pengantar RT RW untuk KTP, KK, SKCK, nikah, SKTM, domisili, atau pindah. Tinggal isi data warga, lalu cetak. Unduh Word atau PDF, gratis.",
      "Surat pengantar RT", "Untuk ketua RT yang melayani warga, atau warga yang menyiapkan suratnya lebih dulu. Pilih keperluannya, isi datanya, lalu mintakan tanda tangan.",
      ("Untuk ketua RT", _ul("Simpan halaman ini di HP. Kop, nomor, dan namamu tersimpan, jadi untuk warga berikutnya cukup mengganti datanya.", "Periksa data warga dengan KTP atau KK aslinya.", 'Catat nomor surat di <a href="https://urusanku.id/alatku/agenda-surat.html">buku agenda surat</a>.')),
      ("Untuk warga", '<p>Isi datamu, cetak, lalu bawa ke ketua RT dan ketua RW untuk ditandatangani dan distempel. Syarat lengkap tiap urusan ada di <a href="https://urusanku.id/dokumen/">panduan mengurus dokumen</a>. Surat tanpa tanda tangan pengurus tidak berlaku.</p>'),
      tanya=[("Apakah KTP dan KK masih perlu pengantar RT?", "Untuk banyak layanan Dukcapil pengantar RT tidak lagi diminta, tetapi kebiasaan di tiap daerah berbeda. Tanyakan ke kelurahan atau kantor Dukcapil sebelum mengurusnya."),
             ("Berapa lama berlaku?", "Tidak ada aturan yang sama untuk semua daerah. Bila kelurahan memintanya, tulis masa berlaku di formulir, misalnya 30 hari."),
             ("Ada biayanya?", "Tergantung kesepakatan warga setempat. Layanan di kelurahan umumnya tidak dipungut biaya.")], wa=True)

    t("surat-keterangan-usaha/", "keterangan-usaha", "Contoh Surat Keterangan Usaha (SKU) Desa dan Kelurahan",
      "Buat surat keterangan usaha dari desa, kelurahan, atau RT untuk pengajuan kredit bank, bantuan usaha, atau beasiswa anak. Unduh Word atau PDF, gratis.",
      "Surat keterangan usaha (SKU)", "Untuk perangkat desa, kelurahan, atau RT yang menerangkan usaha warganya. Pemilik usaha juga bisa menyiapkan isinya lebih dulu.",
      ("Data yang dicantumkan", _ul("Nama, NIK, dan alamat pemilik.", "Nama usaha, jenis, dan alamatnya.", "Tahun mulai berusaha. Bank biasanya melihat lamanya.", "Keperluan surat dan masa berlakunya.")),
      ("Cara mengurusnya", '<p>Bawa KTP, KK, foto usaha, dan pengantar RT ke kantor desa atau kelurahan. Langkah lengkapnya ada di <a href="https://urusanku.id/dokumen/sku/">panduan mengurus SKU</a>. Untuk jangka panjang, buat juga <a href="https://urusanku.id/dokumen/nib/">NIB</a>, karena berlaku di seluruh Indonesia.</p>'),
      tanya=[("Bisa saya buat dan tanda tangani sendiri?", 'Tidak. Surat ini berlaku setelah ditandatangani dan distempel pejabat desa, kelurahan, atau RT. Kalau diminta pernyataan sendiri, pakai <a href="{akar}surat-pernyataan/">surat pernyataan</a>.'),
             ("Berapa lama SKU berlaku?", "Umumnya tiga sampai enam bulan, sesuai yang tertulis di surat."),
             ("Usaha rumahan tanpa nama?", "Tulis jenis usahanya saja, misalnya \"Jahit pakaian\" atau \"Warung makan\", dan isi nama usaha dengan nama pemilik.")])

    t("surat-keterangan-penghasilan/", "penghasilan", "Contoh Surat Keterangan Penghasilan Orang Tua (Word)",
      "Buat surat keterangan atau pernyataan penghasilan orang tua untuk beasiswa, KIP Kuliah, dan UKT, atau keterangan gaji dari kantor. Unduh Word atau PDF gratis.",
      "Surat keterangan penghasilan", "Pilih pernyataan dari orang tua atau keterangan dari kantor, desa, atau kelurahan. Penghasilan ayah dan ibu dijumlahkan dan ditulis terbilang otomatis.",
      ("Pilih yang sesuai", _ul("<strong>Pernyataan orang tua</strong>: untuk pedagang, petani, buruh harian, dan pekerjaan tanpa slip gaji. Ditandatangani orang tua, biasanya bermeterai, dan diketahui RT atau kelurahan.", "<strong>Keterangan dari kantor</strong>: untuk karyawan, ditandatangani bagian personalia. Bisa dilengkapi slip gaji.", "<strong>Keterangan dari desa atau kelurahan</strong>: bila pihak yang meminta mensyaratkannya.")),
      ("Penghasilan yang tidak tetap", "<p>Jumlahkan penghasilan tiga sampai enam bulan terakhir, lalu bagi dengan jumlah bulannya. Tulis angka yang sebenarnya, karena pemberi beasiswa bisa meminta bukti atau datang meninjau.</p>"),
      tanya=[("Perlu meterai?", 'Untuk surat pernyataan biasanya diminta. Aturan lengkapnya ada di <a href="{akar}meterai/">kapan surat perlu meterai</a>.'),
             ("Ibu tidak bekerja, tetap ditulis?", "Tulis namanya dan kosongkan penghasilannya. Surat akan menyebut \"Tidak ada\"."),
             ("Bagaimana dengan slip gaji?", 'Kalau perusahaan belum membuatnya, pakai <a href="{akar}slip-gaji/">pembuat slip gaji</a>.')])

    t("surat-izin-keramaian/", "izin-keramaian", "Contoh Surat Izin Keramaian Hajatan ke Polsek (Word)",
      "Buat surat permohonan izin keramaian untuk hajatan, resepsi, konser warga, atau turnamen, lengkap dengan persetujuan RT, RW, dan lurah. Word dan PDF gratis.",
      "Surat permohonan izin keramaian", "Untuk resepsi, khitanan, turnamen, atau hiburan warga. Isi acara, jam, dan perkiraan tamu, lalu mintakan tanda tangan RT, RW, dan lurah.",
      ("Berkas yang biasa dilampirkan", _ul("Fotokopi KTP dan KK penanggung jawab.", "Surat pengantar RT, RW, dan kelurahan atau desa.", "Susunan acara dan daftar pengisi hiburan.", "Izin pemilik tempat, bila acaranya di lahan orang lain.")),
      ("Kapan mengajukannya", '<p>Ajukan paling lambat satu sampai dua minggu sebelum acara. Untuk acara besar atau yang menutup jalan, tanyakan lebih awal karena izinnya bisa sampai ke tingkat Polres. Surat pengantarnya bisa dibuat di <a href="{akar}surat-pengantar-rt/">surat pengantar RT</a>.</p>'),
      tanya=[("Hajatan kecil perlu izin?", "Untuk acara keluarga tanpa hiburan yang mengundang banyak orang, pemberitahuan ke RT biasanya cukup. Bila memakai panggung, pengeras suara besar, atau menutup jalan, urus izinnya."),
             ("Ditujukan ke Polsek atau Polres?", "Acara tingkat kelurahan umumnya ke Polsek. Acara besar atau lintas kecamatan ke Polres. Tanyakan ke Polsek terdekat."),
             ("Undangannya sudah ada?", 'Buat undangan digital dan cetak di <a href="https://urusanku.id/undangan/">undangan online</a>.')])

    # ------------------------------------------------------------ somasi dan tanda terima
    t("surat-somasi/", "somasi", "Contoh Surat Somasi Utang, Sewa, dan Wanprestasi (Word)",
      "Buat surat somasi pertama, kedua, atau ketiga untuk utang, sewa menunggak, pesanan tidak dikirim, atau pekerjaan terbengkalai. Batas waktu otomatis. Gratis.",
      "Surat somasi", "Teguran tertulis kepada pihak yang belum memenuhi janji. Pilih perkaranya, isi jumlah dan batas waktunya, tanggalnya dihitung otomatis.",
      ("Isi somasi yang baik", _ul("Perjanjian yang menjadi dasar dan tanggalnya.", "Kewajiban yang belum dipenuhi, dengan jumlah yang jelas.", "Batas waktu yang masuk akal.", "Cara membayar atau menghubungimu.", "Langkah berikutnya bila tidak ditanggapi.")),
      ("Tetap pada pokok perkara", "<p>Tulis fakta dan tuntutan saja. Jangan mengancam, menghina, atau menyebarkan urusan utang seseorang ke tetangga dan media sosial, karena hal itu bisa menjadi perkara baru untukmu.</p>"),
      ("Cara mengirim", _ol("Cetak dua lembar dan tanda tangani.", "Serahkan langsung dengan tanda terima, atau kirim lewat pos tercatat.", "Simpan bukti pengirimannya bersama salinan surat.", "Tunggu sampai batas waktu berakhir sebelum mengirim yang berikutnya.")),
      tanya=[("Harus lewat pengacara?", "Tidak. Kamu boleh menulis dan mengirimnya sendiri. Untuk perkara bernilai besar atau rumit, mintalah advokat memeriksanya."),
             ("Berapa kali somasi dikirim?", "Kebiasaannya tiga kali. Satu somasi yang jelas pun sudah menunjukkan bahwa pihak lain sudah ditegur."),
             ("Dasar hukumnya apa?", "Pasal 1238 KUHPerdata, yang mengatur kapan seseorang dinyatakan lalai memenuhi perikatan."),
             ("Setelah somasi tidak dijawab?", 'Pilihannya mediasi atau gugatan ke pengadilan. Bila sudah ada kesepakatan baru, tuangkan ke <a href="{akar}surat-perjanjian-utang-piutang/">perjanjian utang piutang</a> dengan jadwal cicilan.')])

    t("tanda-terima/", "tanda-terima", "Contoh Tanda Terima Dokumen dan Barang (Word, PDF)",
      "Buat tanda terima dokumen, barang, paket, atau uang, dua atau tiga lembar per halaman untuk penyerah dan penerima. Tinggal isi, unduh Word atau PDF gratis.",
      "Tanda terima", "Bukti sederhana bahwa dokumen, barang, atau uang sudah diterima. Satu halaman berisi dua lembar, satu untuk masing-masing pihak.",
      ("Yang perlu ditulis", _ul("Nama barang atau dokumen, jumlah, dan keadaannya.", "Nomor seri untuk laptop, HP, atau mesin.", "Tanggal penyerahan.", "Nama terang dan tanda tangan kedua pihak.")),
      ("Kapan memakai yang lain", '<p>Untuk pembayaran dengan terbilang dan meterai, pakai <a href="{akar}kuitansi/">kuitansi</a>. Untuk serah terima resmi yang memakai nomor dan kop surat, pakai <a href="{akar}berita-acara-serah-terima/">berita acara serah terima</a>. Untuk mengirim barang dagangan, pakai <a href="{akar}surat-jalan/">surat jalan</a>.</p>'),
      tanya=[("Bisa dicetak kosong untuk ditulis tangan?", "Bisa. Tekan \"Kosongkan isian\", lalu cetak. Bagian yang kosong tampil sebagai titik-titik."),
             ("Bisa dicetak di kertas F4?", "Bisa. Ganti ukuran kertas di bagian Kertas dan huruf."),
             ("Berlaku sebagai bukti?", "Ya, selama ada tanggal, rincian, dan tanda tangan kedua pihak.")])

    return H
