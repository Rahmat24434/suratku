"""Isi halaman surat perjanjian, serah terima, dan dokumen usaha (templat di assets/js/templat-janji.js)."""

PERJANJIAN = [
    ("surat-perjanjian-sewa-rumah/", "perjanjian-sewa", "Perjanjian sewa rumah", "Rumah, kos, ruko, atau kios"),
    ("surat-perjanjian-utang-piutang/", "perjanjian-utang", "Perjanjian utang piutang", "Dengan tabel jadwal cicilan"),
    ("surat-jual-beli-tanah/", "jual-beli-tanah", "Jual beli tanah", "Batas tanah, harga, dan saksi"),
    ("surat-jual-beli-motor/", "jual-beli-kendaraan", "Jual beli motor atau mobil", "Nomor rangka sampai jam serah terima"),
    ("surat-perjanjian-kerja-sama/", "perjanjian-kerja-sama", "Perjanjian kerja sama", "Modal, tugas, dan bagi hasil"),
    ("surat-perjanjian-damai/", "perjanjian-damai", "Perjanjian damai", "Kecelakaan dan perselisihan"),
    ("surat-pernyataan-ahli-waris/", "ahli-waris", "Pernyataan ahli waris", "Untuk bank, tanah, dan asuransi"),
    ("surat-izin-orang-tua/", "izin-orang-tua", "Surat izin orang tua", "Studi wisata, PKL, atau bekerja"),
    ("pakta-integritas/", "pakta-integritas", "Pakta integritas", "Pegawai dan panitia"),
]
USAHA = [
    ("penawaran-harga/", "penawaran-harga", "Surat penawaran harga", "Tabel harga, PPN, dan syarat"),
    ("purchase-order/", "purchase-order", "Purchase order (PO)", "Pesanan resmi ke pemasok"),
    ("surat-jalan/", "surat-jalan", "Surat jalan", "Pengiriman barang, siap rangkap"),
    ("berita-acara-serah-terima/", "serah-terima", "Berita acara serah terima", "Barang, pekerjaan, atau kunci"),
    ("slip-gaji/", "slip-gaji", "Slip gaji", "Gaji bersih dihitung otomatis"),
]
BARU = [x[1] for x in PERJANJIAN + USAHA]

METERAI = ("Perlu meterai?", "Surat perjanjian termasuk dokumen yang dikenai bea meterai Rp10.000 menurut UU 10/2020. Cukup satu meterai untuk tiap lembar asli. Perjanjian tanpa meterai tidak otomatis batal, tetapi meterainya perlu dilunasi kemudian bila surat dipakai sebagai bukti di pengadilan.")
NOTARIS = ("Harus lewat notaris?", "Tidak wajib. Perjanjian yang dibuat dan ditandatangani sendiri tetap mengikat kedua pihak selama memenuhi syarat sah perjanjian. Untuk nilai yang besar, akta notaris memberi pembuktian yang lebih kuat.")
BUKAN = "<p>Contoh ini membantu menyusun kesepakatan yang umum. Untuk perkara yang nilainya besar atau rumit, mintalah notaris atau advokat memeriksanya.</p>"


def _ul(*xs):
    return "<ul>\n" + "\n".join(f"<li>{x}</li>" for x in xs) + "\n</ul>"


def halaman(templat_halaman, faq):
    """Daftar halaman untuk TEMPLAT_HAL."""
    def isi(*bagian, tanya):
        html = "".join(f"\n<section><h2>{j}</h2>{x}</section>" for j, x in bagian) + f"\n<section><h2>Pertanyaan umum</h2>{faq(tanya)}</section>"
        return lambda akar: html.replace("{akar}", akar)

    H = []

    def t(slug, tid, judul, desk, h1, lede, *bagian, tanya, wa=False):
        H.append(templat_halaman(slug, tid, judul + " | Suratku", desk, h1, lede, isi(*bagian, tanya=tanya), wa=wa))

    t("surat-perjanjian-sewa-rumah/", "perjanjian-sewa", "Surat Perjanjian Sewa Rumah: Word dan PDF, Tinggal Isi",
      "Buat surat perjanjian sewa rumah, kontrakan, kos, ruko, atau kios. Tanggal berakhir dan total sewa dihitung otomatis. Unduh Word atau PDF, gratis.",
      "Surat perjanjian sewa rumah", "Isi data pemilik, penyewa, dan harganya. Tanggal berakhir, total sewa, dan terbilang dihitung otomatis, lalu unduh sebagai Word atau PDF.",
      ("Bicarakan ini sebelum tanda tangan", _ul("Harga, cara membayar, dan ke rekening siapa.", "Uang jaminan: berapa, kapan dikembalikan, dan boleh dipotong untuk apa.", "Siapa yang membayar listrik, air, sampah, dan iuran RT.", "Kerusakan mana yang ditanggung penyewa dan mana yang ditanggung pemilik.", "Berapa hari sebelumnya harus memberi tahu bila ingin berhenti.")),
      ("Saat serah terima kunci", '<p>Foto keadaan rumah dan catat angka meteran listrik serta air. Catatannya bisa dibuat dengan <a href="{akar}berita-acara-serah-terima/">berita acara serah terima</a>, pilih contoh "Kunci dan rumah sewa". Setiap pembayaran sebaiknya disertai <a href="{akar}kuitansi/">kuitansi</a>.</p>' + BUKAN),
      tanya=[METERAI, NOTARIS, ("Rumah dijual saat masih disewa, bagaimana?", "Pasal 1576 KUHPerdata menyebutkan jual beli tidak memutuskan sewa yang sudah dibuat, kecuali diperjanjikan lain. Penyewa tetap boleh menempati rumah sampai masa sewanya habis."), ("Pajak sewa ditanggung siapa?", "Penghasilan dari sewa tanah atau bangunan dikenai PPh final 10%, dan itu pajak pemilik. Bila penyewanya perusahaan atau instansi, pajaknya dipotong saat membayar.")])

    t("surat-perjanjian-utang-piutang/", "perjanjian-utang", "Surat Perjanjian Utang Piutang di Atas Meterai (Word, PDF)",
      "Buat surat perjanjian utang piutang di atas meterai, dicicil atau sekaligus, dengan jaminan atau tanpa jaminan. Jadwal cicilan dibuat otomatis. Unduh Word atau PDF.",
      "Surat perjanjian utang piutang", "Isi jumlah pinjaman dan berapa kali dicicil. Besar cicilan, tanggal jatuh tempo, dan tabel sisa utangnya dibuat otomatis.",
      ("Yang membuat surat utang kuat", _ul("Nama sesuai KTP, NIK, dan alamat kedua pihak.", "Jumlah ditulis dengan angka dan huruf.", "Tanggal uang diserahkan. Transfer bank lebih mudah dibuktikan daripada tunai.", "Tanggal atau jadwal pengembalian yang jelas.", "Tanda tangan peminjam mengenai meterai, dan dua orang saksi.")),
      ("Kalau peminjam terlambat", "<p>Ingatkan lewat pesan, lalu kirim surat peringatan. Kalau tetap tidak dibayar, sengketa dengan nilai sampai Rp500 juta bisa diajukan lewat gugatan sederhana di pengadilan negeri, yang prosesnya lebih singkat.</p>" + BUKAN),
      tanya=[METERAI, ("Bisakah orang dipenjara karena tidak membayar utang?", "Tidak mampu membayar utang adalah urusan perdata. Pasal 19 ayat (2) UU 39/1999 melarang pidana penjara hanya karena seseorang tidak mampu memenuhi perjanjian utang piutang. Lain halnya bila sejak awal ada tipu muslihat, karena itu bisa masuk penipuan."), ("Boleh mengambil barang jaminan secara paksa?", "Tidak. Jaminan dijual atas persetujuan kedua pihak atau putusan pengadilan. Mengambil barang secara paksa bisa berbalik menjadi masalah pidana."), NOTARIS])

    t("surat-jual-beli-tanah/", "jual-beli-tanah", "Surat Jual Beli Tanah Sederhana Bermeterai (Word, PDF)",
      "Buat surat jual beli tanah, sawah, kebun, atau rumah: batas-batas tanah, harga, uang muka, saksi, dan kepala desa. Tinggal isi, unduh Word atau PDF gratis.",
      "Surat jual beli tanah", "Untuk mencatat kesepakatan jual beli tanah, sawah, kebun, atau rumah sebelum ke PPAT. Lengkap dengan batas tanah, persetujuan pasangan, saksi, dan kepala desa.",
      ("Surat ini belum cukup untuk balik nama", '<p>Peralihan hak atas tanah hanya bisa didaftarkan ke kantor pertanahan dengan akta yang dibuat Pejabat Pembuat Akta Tanah (PPAT), sesuai Pasal 37 PP 24/1997. Surat di atas kertas biasa mencatat kesepakatan kedua pihak, jadi segera lanjutkan ke PPAT. Biayanya bisa dihitung di <a href="https://urusanku.id/hitungku/kalkulator-biaya-beli-rumah.html">kalkulator biaya beli rumah</a>.</p>'),
      ("Periksa dulu sebelum membayar", _ul("Cocokkan sertifikat dengan KTP penjual, lalu minta pengecekan ke kantor pertanahan lewat PPAT.", "Tanah harta bersama perlu persetujuan suami atau istri penjual.", "Tanah warisan perlu tanda tangan semua ahli waris.", "Datangi lokasinya, cocokkan batasnya dengan tetangga sebelah.", "Lihat bukti lunas PBB beberapa tahun terakhir.") + BUKAN),
      tanya=[("Tanahnya belum bersertifikat, bagaimana?", "Sebutkan bukti yang ada, misalnya girik, letter C, atau surat keterangan tanah, dan sertakan kepala desa atau lurah sebagai pihak yang mengetahui. Setelah itu tanah bisa didaftarkan pertama kali ke kantor pertanahan."), ("Berapa pajaknya?", "Penjual membayar PPh 2,5% dari nilai pengalihan. Pembeli membayar BPHTB paling tinggi 5% setelah dikurangi nilai tidak kena pajak yang ditetapkan daerah."), METERAI, ("Berapa orang saksinya?", "Umumnya dua orang dewasa yang mengenal kedua pihak. Tetangga yang tanahnya berbatasan adalah saksi yang baik.")])

    t("surat-jual-beli-motor/", "jual-beli-kendaraan", "Surat Jual Beli Motor dan Mobil Bekas (Word, PDF)",
      "Buat surat jual beli motor atau mobil bekas: nomor rangka, BPKB, jam penyerahan, dan tanggung jawab tilang elektronik. Tinggal isi, unduh Word atau PDF gratis.",
      "Surat jual beli motor atau mobil", "Lengkap dengan data STNK, jam penyerahan, dan batas balik nama, supaya penjual tidak menanggung tilang setelah kendaraan berpindah tangan.",
      ("Untuk penjual", _ul("Tulis jam penyerahan. Tilang elektronik dikirim ke alamat pemilik di STNK.", "Simpan foto STNK, BPKB, dan KTP pembeli.", "Laporkan penjualan ke Samsat supaya data kendaraan atas namamu diblokir dan tidak kena pajak progresif.")),
      ("Untuk pembeli", _ul("Cocokkan nomor rangka dan mesin di kendaraan dengan STNK dan BPKB.", "Pastikan BPKB ada di tangan penjual dan tidak sedang dijaminkan.", 'Cek tunggakan pajaknya, lalu hitung di <a href="https://urusanku.id/hitungku/kalkulator-pajak-kendaraan.html">kalkulator pajak kendaraan</a>.', "Ajukan balik nama secepatnya.")),
      tanya=[("Kuitansi saja cukup?", "Untuk balik nama, Samsat biasanya meminta kuitansi jual beli bermeterai. Surat jual beli melengkapinya dengan kesepakatan soal keadaan kendaraan, waktu penyerahan, dan tanggung jawab tilang."), ("STNK bukan atas nama penjual, bagaimana?", "Tulis nama di STNK apa adanya, lalu minta penjual menyertakan kuitansi pembelian sebelumnya. Pastikan KTP pemilik di STNK bisa dipinjam untuk membayar pajak sebelum balik nama."), METERAI])

    t("surat-perjanjian-kerja-sama/", "perjanjian-kerja-sama", "Surat Perjanjian Kerja Sama Usaha dan Bagi Hasil (Word)",
      "Buat surat perjanjian kerja sama usaha: modal, tugas, bagi hasil, kerugian, dan cara mengakhiri. Ada contoh warung dan ternak. Unduh Word atau PDF gratis.",
      "Surat perjanjian kerja sama usaha", "Tulis modal, tugas, dan persentase bagi hasil masing-masing. Cocok untuk usaha dengan teman, investor kecil, sampai bagi hasil ternak.",
      ("Hal yang sering jadi masalah belakangan", _ul("Keuntungan dihitung dari mana. Sebutkan \"keuntungan bersih\" dan siapa yang mencatat pembukuan.", "Apakah pengelola mendapat gaji selain bagi hasil.", "Siapa yang menanggung bila rugi.", "Barang usaha milik siapa saat kerja sama berakhir.", "Boleh atau tidaknya membuka usaha serupa sendiri.")),
      ("Pembukuannya", '<p>Bagi hasil hanya bisa adil bila catatannya rapi. Pakai <a href="https://urusanku.id/alatku/kasir-gratis.html">kasir gratis</a> untuk penjualan dan <a href="https://urusanku.id/alatku/jurnal-umum.html">jurnal umum</a> untuk laba rugi bulanan.</p>' + BUKAN),
      tanya=[("Apa bedanya dengan MoU?", "MoU biasanya mencatat niat untuk bekerja sama, sedangkan perjanjian memuat kewajiban yang bisa ditagih: modal, tugas, pembagian, dan cara mengakhirinya."), ("Berapa persen bagi hasil yang wajar?", "Tidak ada aturan bakunya. Pembagian 60:40 atau 50:50 sering dipakai, tergantung siapa yang menyediakan modal dan siapa yang bekerja setiap hari."), METERAI, NOTARIS])

    t("surat-perjanjian-damai/", "perjanjian-damai", "Surat Perjanjian Damai Kecelakaan dan Perselisihan (Word)",
      "Buat surat perjanjian damai untuk kecelakaan lalu lintas atau perselisihan: kronologi, kesepakatan, santunan, saksi, dan meterai. Unduh Word atau PDF gratis.",
      "Surat perjanjian damai", "Untuk menyelesaikan kecelakaan ringan atau perselisihan secara kekeluargaan. Tulis kejadiannya, pilih kesepakatannya, lalu tanda tangani bersama saksi.",
      ("Tulis dengan jelas", _ul("Kapan, di mana, dan apa yang terjadi, tanpa menyalahkan berlebihan.", "Siapa menanggung apa, sampai kapan, dan buktinya apa. Contohnya \"biaya berobat berdasarkan kuitansi rumah sakit\".", "Uang yang diserahkan, jumlahnya dengan angka dan huruf.", "Dua saksi yang mengetahui kejadian, bila ada.")),
      ("Yang tidak bisa selesai dengan surat damai", "<p>Kecelakaan yang menyebabkan luka berat atau korban meninggal tetap diproses polisi. Kekerasan seksual tidak boleh diselesaikan di luar pengadilan (UU 12/2022), jadi jangan mau bila diminta menandatangani surat damai untuk itu. Korban bisa menghubungi SAPA 129 atau WhatsApp 08111-129-129.</p>"),
      tanya=[("Apakah polisi harus tahu?", "Untuk kecelakaan yang sudah ditangani polisi, serahkan salinan surat damai kepada petugas yang menanganinya. Surat ini menjadi bahan pertimbangan, dan keputusannya tetap ada pada petugas."), ("Bolehkah dibatalkan?", "Kesepakatan yang dibuat tanpa paksaan mengikat kedua pihak. Bila salah satu pihak tidak menjalankannya, pihak lain bisa menuntut pelaksanaannya."), METERAI])

    t("surat-pernyataan-ahli-waris/", "ahli-waris", "Surat Pernyataan Ahli Waris untuk Bank dan Tanah (Word)",
      "Buat surat pernyataan ahli waris dengan tabel ahli waris, saksi, lurah, dan camat. Untuk mengurus tabungan, tanah, atau asuransi. Unduh Word atau PDF gratis.",
      "Surat pernyataan ahli waris", "Daftar ahli waris jadi tabel, dan setiap orang mendapat kolom tanda tangan. Bisa ditambah saksi, lurah atau kepala desa, dan camat.",
      ("Berkas yang biasanya diminta", _ul("Akta kematian atau surat keterangan kematian.", "KTP dan kartu keluarga semua ahli waris.", "Buku nikah, bila suami atau istri ikut menjadi ahli waris.", "Akta kelahiran anak.")),
      ("Tanyakan syaratnya lebih dulu", '<p>Bank, kantor pertanahan, dan perusahaan asuransi punya syarat sendiri. Ada yang cukup dengan surat pernyataan yang diketahui lurah dan camat, ada yang meminta akta notaris atau penetapan pengadilan. Pembagian menurut hukum Islam bisa dihitung di <a href="https://urusanku.id/hitungku/kalkulator-warisan-islam.html">kalkulator warisan</a>.</p>'),
      tanya=[("Siapa saja yang harus ditulis?", "Semua ahli waris tanpa kecuali, termasuk yang tinggal jauh. Melewatkan seseorang bisa membatalkan urusan dan menimbulkan sengketa."), ("Ada ahli waris yang masih anak-anak?", "Tulis namanya di tabel. Tanda tangannya diwakili orang tua atau wali. Untuk menjual harta milik anak, umumnya diperlukan penetapan pengadilan."), ("Meterainya berapa?", "Cukup satu meterai Rp10.000 pada tanda tangan salah satu ahli waris, kecuali instansi yang dituju meminta lain.")])

    t("surat-izin-orang-tua/", "izin-orang-tua", "Surat Izin Orang Tua: Kegiatan Sekolah, PKL, dan Kerja",
      "Buat surat izin orang tua untuk studi wisata, PKL, kemah pramuka, lomba, atau bekerja. Tinggal pilih kegiatannya, unduh Word atau PDF, gratis tanpa daftar.",
      "Surat izin orang tua", "Pilih kegiatannya, isi nama anak dan tanggalnya, lalu tanda tangani. Bisa untuk studi wisata, PKL, kemah, lomba, atau melamar kerja.",
      ("Yang sebaiknya disebut", _ul("Nama dan hubungan orang tua atau wali.", "Nama anak, kelas, dan sekolahnya.", "Kegiatan, tempat, dan tanggalnya.", "Nomor telepon yang bisa dihubungi selama kegiatan.", "Keadaan khusus, misalnya alergi atau obat yang harus diminum, langsung kepada pendamping.")),
      tanya=[("Perlu meterai?", "Untuk kegiatan sekolah biasanya tidak. Sebagian perusahaan memintanya untuk pelamar kerja, jadi nyalakan pilihan meterai bila diminta."), ("Boleh ditandatangani wali?", "Boleh, pilih hubungan \"Wali\". Kakak atau paman yang mengasuh anak bisa menandatangani sebagai wali."), ("Bisa ditandatangani dari jauh?", "Bisa. Gambar tanda tangan di layar HP, unduh PDF-nya, lalu kirim lewat WhatsApp bila sekolah menerimanya.")], wa=True)

    t("pakta-integritas/", "pakta-integritas", "Contoh Pakta Integritas Pegawai dan Panitia (Word, PDF)",
      "Buat pakta integritas untuk pegawai, pengadaan, atau panitia pemilihan. Poinnya bisa diubah, dengan meterai dan kolom atasan. Unduh Word atau PDF gratis.",
      "Pakta integritas", "Isi jabatan dan instansi, sesuaikan poinnya, lalu cetak. Tersedia contoh untuk pegawai dan panitia pemilihan.",
      ("Isi yang umum", _ul("Tidak melakukan korupsi, kolusi, dan nepotisme.", "Tidak meminta atau menerima pemberian yang berhubungan dengan jabatan.", "Jujur, terbuka, dan bertanggung jawab.", "Menghindari benturan kepentingan.", "Bersedia menerima sanksi bila melanggar.")),
      ("Ikuti format instansi bila ada", "<p>Banyak instansi sudah punya format sendiri, misalnya untuk pengadaan barang dan jasa atau pelantikan. Bila formatnya sudah ditentukan, pakai susunan dan kalimat dari instansimu, lalu gunakan halaman ini untuk mengetik dan merapikannya.</p>"),
      tanya=[("Pakta atau fakta integritas?", "Yang benar \"pakta\", artinya perjanjian. \"Fakta\" berarti kenyataan, jadi \"fakta integritas\" keliru."), ("Siapa yang menandatangani?", "Orang yang membuat pernyataan. Atasan atau ketua panitia bisa ikut menandatangani sebagai saksi."), ("Perlu meterai?", "Tergantung permintaan instansi. Pilihannya bisa dimatikan di formulir.")])

    t("berita-acara-serah-terima/", "serah-terima", "Berita Acara Serah Terima Barang dan Pekerjaan (Word)",
      "Buat berita acara serah terima (BAST) barang, pekerjaan, kunci rumah, uang, jabatan, atau dokumen, lengkap dengan tabel dan tanda tangan. Unduh Word atau PDF gratis.",
      "Berita acara serah terima", "Pilih apa yang diserahkan, isi tabelnya, lalu tanda tangani berdua. Judul dan kalimatnya menyesuaikan sendiri untuk barang, pekerjaan, atau jabatan.",
      ("Isi berita acara yang lengkap", _ul("Hari, tanggal, dan tempat serah terima.", "Nama dan jabatan yang menyerahkan serta yang menerima.", "Daftar barang dengan jumlah, nomor seri, dan keadaannya.", "Dasar serah terima, misalnya nomor kontrak.", "Tanda tangan kedua pihak, dan atasan bila perlu.")),
      tanya=[("Apa bedanya dengan surat jalan?", 'Surat jalan menyertai barang di perjalanan. Berita acara menyatakan barang sudah diperiksa dan tanggung jawabnya berpindah. Untuk pengiriman, buat <a href="../surat-jalan/">surat jalan</a>.'), ("Perlu meterai?", "Umumnya tidak, karena isinya mencatat kejadian. Tambahkan bila kontrak atau instansimu memintanya."), ("Barangnya banyak, bagaimana?", "Tambah baris sebanyak yang diperlukan. Judul tabel diulang di setiap halaman.")])

    t("penawaran-harga/", "penawaran-harga", "Surat Penawaran Harga Barang dan Jasa: Contoh Word, PDF",
      "Buat surat penawaran harga barang atau jasa dengan kop, tabel harga, potongan, PPN, dan syarat. Total dihitung otomatis. Unduh Word atau PDF, gratis tanpa daftar.",
      "Surat penawaran harga", "Isi barang atau jasa beserta harganya. Total, PPN, dan terbilang dihitung otomatis, lengkap dengan kop surat dan masa berlaku penawaran.",
      ("Supaya penawaran cepat dijawab", _ul("Tulis spesifikasi yang jelas: bahan, ukuran, jumlah.", "Cantumkan masa berlaku harga.", "Sebutkan lama pengerjaan dan cara pembayaran.", "Jelaskan apa yang sudah termasuk, misalnya ongkos kirim atau pajak.", "Beri satu nama dan nomor yang bisa dihubungi.")),
      ("Urutan dokumen jual beli", '<p>Penawaran harga, lalu pembeli mengirim <a href="{akar}purchase-order/">purchase order</a>, barang dikirim dengan <a href="{akar}surat-jalan/">surat jalan</a>, ditagih dengan <a href="{akar}invoice/">invoice</a>, dan dibayar dengan <a href="{akar}kuitansi/">kuitansi</a>.</p>'),
      tanya=[("Berapa lama masa berlaku yang wajar?", "Umumnya 7 sampai 30 hari. Untuk barang yang harganya cepat berubah, buat lebih pendek."), ("Kapan PPN dicantumkan?", "Hanya bila usahamu sudah dikukuhkan sebagai Pengusaha Kena Pajak. Bila belum, pilih tanpa PPN.")])

    t("purchase-order/", "purchase-order", "Purchase Order (PO): Contoh dan Buat Online, Word dan PDF",
      "Buat purchase order atau surat pesanan barang: pemasok, alamat kirim, tabel harga, PPN, dan ketentuan. Total dan terbilang otomatis. Unduh Word atau PDF gratis.",
      "Purchase order (PO)", "Surat pesanan resmi dari pembeli ke pemasok. Isi barang dan harganya, total serta terbilang dihitung otomatis.",
      ("Apa itu purchase order?", '<p>Purchase order adalah surat pesanan dari pembeli yang menyatakan barang, jumlah, harga, dan waktu kirim yang disetujui. Setelah pemasok menerimanya, PO menjadi pegangan kedua pihak bila ada barang yang kurang atau berbeda.</p>'),
      ("Bedanya PO dan invoice", '<p>PO dibuat pembeli sebelum barang dikirim. <a href="{akar}invoice/">Invoice</a> dibuat penjual untuk menagih pembayaran. Nomor PO sebaiknya ditulis di invoice dan surat jalan supaya mudah dicocokkan.</p>'),
      tanya=[("Apakah PO sama dengan surat pesanan?", "Ya. Purchase order adalah istilah Inggris untuk surat pesanan barang."), ("Apakah PO mengikat?", "PO yang sudah disetujui pemasok menunjukkan kesepakatan jual beli. Karena itu, minta pemasok menandatangani atau membalas bahwa pesanan diterima."), ("Bagaimana memberi nomor PO?", "Pakai urutan yang tidak berulang, misalnya PO/2026/12/045: tahun, bulan, lalu nomor urut.")])

    t("surat-jalan/", "surat-jalan", "Surat Jalan Barang: Contoh dan Buat Online (Word, PDF)",
      "Buat surat jalan pengiriman barang: tujuan, kendaraan, sopir, daftar barang, dan tiga tanda tangan. Bisa dua lembar per halaman. Unduh Word atau PDF gratis.",
      "Surat jalan", "Isi tujuan, kendaraan, dan barangnya, lalu cetak. Ada kolom tanda tangan penerima, sopir, dan pengirim.",
      ("Siapa memegang yang mana", _ul("Lembar asli kembali ke pengirim setelah ditandatangani penerima.", "Salinan pertama untuk penerima barang.", "Salinan kedua untuk sopir atau gudang.")),
      ("Periksa sebelum tanda tangan", "<p>Penerima menghitung barang dan mencatat yang kurang atau rusak langsung di surat jalan sebelum menandatanganinya. Catatan itu yang dipakai saat menagih atau meminta ganti.</p>"),
      tanya=[("Apakah harga perlu ditulis?", "Tidak perlu. Surat jalan hanya memuat jumlah barang. Harganya ada di invoice atau nota."), ("Apa bedanya dengan delivery order?", "Dalam jual beli sehari-hari keduanya sering dipakai untuk hal yang sama, yaitu dokumen pengantar barang."), ("Bisa cetak dua lembar di satu kertas?", "Bisa bila barangnya sedikit. Pilih 2 lembar di bagian Cetak.")])

    t("slip-gaji/", "slip-gaji", "Slip Gaji Karyawan: Buat Online, Unduh PDF dan Word",
      "Buat slip gaji karyawan online: gaji pokok, tunjangan, lembur, potongan BPJS, dan gaji bersih dihitung otomatis dengan terbilang. Unduh PDF atau Word gratis.",
      "Slip gaji karyawan", "Tulis pendapatan dan potongannya, satu per baris. Gaji bersih dan terbilang dihitung otomatis, siap dicetak atau dikirim sebagai PDF.",
      ("Potongan yang umum", '<ul><li>BPJS Kesehatan 1%, Jaminan Hari Tua 2%, dan Jaminan Pensiun 1% dari upah, sesuai batasnya.</li><li>PPh 21, bila gajinya kena pajak.</li><li>Cicilan pinjaman atau koperasi, atas persetujuan karyawan.</li></ul><p>Angkanya bisa dihitung dulu di <a href="https://urusanku.id/hitungku/kalkulator-gaji-bersih.html">kalkulator gaji bersih</a>.</p>'),
      ("Untuk banyak karyawan", '<p>Kalau karyawannya puluhan, <a href="https://urusanku.id/alatku/template-slip-gaji.html">template slip gaji Excel</a> lebih cepat karena datanya diisi dalam satu tabel.</p>'),
      tanya=[("Apakah perusahaan wajib memberi slip gaji?", "Ya. Peraturan Pemerintah tentang Pengupahan mewajibkan pengusaha memberikan bukti pembayaran upah yang memuat rinciannya."), ("Apakah slip gaji harus dicap?", "Tidak ada aturan umum yang mewajibkannya. Bank atau kedutaan kadang meminta tanda tangan dan cap perusahaan."), ("Bisakah membuat slip gaji untuk diri sendiri?", "Pemilik usaha boleh mencatat gaji yang ia bayarkan kepada dirinya. Membuat slip atas nama perusahaan lain untuk mengajukan pinjaman adalah pemalsuan surat.")])
    return H
