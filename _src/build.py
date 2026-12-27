#!/usr/bin/env python3
"""Membangun situs statis Suratku (GitHub Pages: urusanku.id/suratku/).

Jalankan dari akar repo:  python3 _src/build.py
Bila hanya beberapa halaman yang akan diunggah, sebutkan alamatnya: python3 _src/build.py nota-dinas/ kuitansi/
Halaman lain dibiarkan, begitu juga tanggalnya di sitemap.xml.
Halaman dibuat dari daftar HALAMAN di bawah; aset diberi nomor versi dari isi berkasnya.
"""
import hashlib, html, json, os, re, datetime, subprocess, sys

sys.dont_write_bytecode = True
import janji
import lain

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITUS = "https://urusanku.id/suratku/"
SAWERIA = "https://saweria.co/raditsalju"
HARI_INI = datetime.date.today().isoformat()

SAUDARA = [
    ("https://urusanku.id/pangkatku/", "Pangkatku", "Angka kredit, SKP, rencana aksi, dan latihan uji kompetensi"),
    ("https://urusanku.id/bendaharaku/", "Bendaharaku", "Pajak belanja, honorarium, dan perjalanan dinas"),
    ("https://urusanku.id/cvku/", "CVku", "Buat CV ATS dan surat lamaran kerja"),
    ("https://urusanku.id/pasfotoku/", "PasFotoku", "Ganti latar pas foto merah atau biru"),
    ("https://urusanku.id/alatku/", "Alatku", "Kompres PDF dan foto, ubah ukuran gambar"),
    ("https://urusanku.id/hitungku/", "Hitungku", "Kalkulator gaji, PPh 21, dan THR"),
    ("https://urusanku.id/siapcpns/", "SiapCPNS", "Latihan soal dan simulasi CAT"),
    ("https://urusanku.id/psikotesku/", "Psikotesku", "Latihan psikotes Kraepelin dan Pauli"),
    ("https://urusanku.id/tanahku/", "Tanahku", "Hitung luas tanah dan satuan daerah"),
]

# sumber hukum yang dikutip di halaman
UU_METERAI = "https://jdih.setkab.go.id/PUUdoc/176264/UU_Nomor_10_Tahun_2020.pdf"
DJP_METERAI = "https://pajak.go.id/id/bea-meterai"
PP35 = "https://peraturan.go.id/files3/pp-no-35-tahun-2021_asli.pdf"
PERMENDAGRI1 = "https://peraturan.go.id/files/bn144-2023.pdf"
PERMENDAGRI18 = "https://peraturan.bpk.go.id/Download/370041/Permendagri%20No.%2018%20Tahun%202024.pdf"
BKN24 = "https://peraturan.bpk.go.id/Details/140909/peraturan-bkn-no-24-tahun-2017"
BKN7 = "https://peraturan.go.id/files/bn842-2021.pdf"
BKN7PPPK = "https://peraturan.bpk.go.id/Download/220053/Peraturan%20BKN%20No%207%20Tahun%202022.pdf"
PP11 = "https://peraturan.bpk.go.id/Details/5831/pp-no-11-tahun-2017"
PP17 = "https://peraturan.bpk.go.id/Details/134462/pp-no-17-tahun-2020"
SKB2027 = "https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027"
KEPPRES42 = "https://setneg.go.id/baca/index/inilah_keppres_42_2025_tentang_cuti_bersama_tahun_2026_untuk_asn"


def baca(p, mode="r"):
    with open(os.path.join(AKAR, p), mode) as f:
        return f.read()


def tulis(p, isi):
    full = os.path.join(AKAR, p)
    os.makedirs(os.path.dirname(full) or AKAR, exist_ok=True)
    with open(full, "wb" if isinstance(isi, bytes) else "w", encoding=None if isinstance(isi, bytes) else "utf-8") as f:
        f.write(isi)


def sidik_isi(b):
    return hashlib.sha1(b if isinstance(b, bytes) else b.encode()).hexdigest()[:10]


# ---------------------------------------------------------------- versi modul (urut sesuai ketergantungan)
URUT = ["metrik", "angka", "libur", "mesin", "templat", "templat-janji", "templat-lain", "docx", "app", "beranda", "halaman-terbilang", "kalkulator-cuti", "kalender"]
V = {}
for nama in URUT:
    p = f"assets/js/{nama}.js"
    isi = baca(p)
    isi = re.sub(r"from '\./([\w-]+)\.js(\?v=[0-9a-f]+)?'", lambda m: f"from './{m.group(1)}.js?v={V[m.group(1)]}'", isi)
    tulis(p, isi)
    V[nama] = sidik_isi(isi)
V["css"] = sidik_isi(baca("assets/css/style.css"))
V["font"] = sidik_isi(b"".join(baca(f"assets/fonts/dok/{k}.ttf", "rb") for k in ("sr", "sb", "si", "ar", "ab", "ai")))
VERSI_SITUS = sidik_isi(json.dumps(V, sort_keys=True))

# ---------------------------------------------------------------- terbilang (sama dengan angka.js) untuk tabel contoh
SAT = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"]


def terbilang(n):
    if n < 12:
        return SAT[n]
    if n < 20:
        return terbilang(n - 10) + " belas"
    if n < 100:
        return terbilang(n // 10) + " puluh" + (" " + terbilang(n % 10) if n % 10 else "")
    if n < 200:
        return "seratus" + (" " + terbilang(n - 100) if n > 100 else "")
    if n < 1000:
        return terbilang(n // 100) + " ratus" + (" " + terbilang(n % 100) if n % 100 else "")
    if n < 2000:
        return "seribu" + (" " + terbilang(n - 1000) if n > 1000 else "")
    if n < 10**6:
        return terbilang(n // 1000) + " ribu" + (" " + terbilang(n % 1000) if n % 1000 else "")
    for b, nama in ((10**12, "triliun"), (10**9, "miliar"), (10**6, "juta")):
        if n >= b:
            return terbilang(n // b) + " " + nama + (" " + terbilang(n % b) if n % b else "")


def ribuan(n):
    return f"{n:,}".replace(",", ".")


# ---------------------------------------------------------------- potongan HTML
LOGO = ('<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M3 1h17l7 7v24a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="#fff" stroke="#233A8E" stroke-width="2"/>'
        '<path d="M20 1v7h7" fill="none" stroke="#233A8E" stroke-width="2" stroke-linejoin="round"/>'
        '<path d="M7 13h12M7 18h14M7 23h8" stroke="#233A8E" stroke-width="2" stroke-linecap="round"/>'
        '<circle cx="21.5" cy="26.5" r="4.3" fill="none" stroke="#6B3FA0" stroke-width="1.8"/></svg>')

NAV = [("", "Semua surat"), ("surat-perjanjian-sewa-rumah/", "Perjanjian"), ("nota-dinas/", "Naskah dinas"), ("kalkulator-cuti-asn/", "Cuti ASN"), ("kuitansi/", "Kuitansi")]

# slug, id templat, nama di daftar, keterangan singkat
DAFTAR = {
    "Izin dan pekerjaan": [
        ("surat-izin-tidak-masuk-kerja/", "izin-kerja", "Surat izin tidak masuk kerja", "Sakit atau keperluan keluarga"),
        ("surat-izin-sekolah/", "izin-sekolah", "Surat izin sekolah", "Dari orang tua untuk wali kelas"),
        ("surat-permohonan-cuti/", "cuti", "Surat permohonan cuti", "Lama cuti dihitung otomatis"),
        ("surat-pengunduran-diri/", "resign", "Surat pengunduran diri", "Resign dengan sopan"),
        *lain.KERJA,
    ],
    "Urusan pribadi dan organisasi": [
        ("surat-kuasa/", "kuasa", "Surat kuasa", "Ambil ijazah, BPKB, atau paket"),
        ("surat-pernyataan/", "pernyataan", "Surat pernyataan", "Untuk lamaran kerja dan berkas"),
        ("surat-keterangan/", "keterangan", "Surat keterangan", "Kerja, domisili dari RT, dan lainnya"),
        ("surat-permohonan/", "permohonan", "Surat permohonan", "Izin tempat, magang, bantuan"),
        ("surat-undangan/", "undangan", "Surat undangan", "Rapat warga dan acara organisasi"),
    ],
    "Warga, RT, dan desa": lain.WARGA,
    "Kantor, sekolah, dan organisasi": lain.KANTOR,
    "Perjanjian dan pernyataan": janji.PERJANJIAN + lain.SOMASI,
    "Sekolah, kuliah, dan undangan": [
        ("cover-makalah/", "cover-makalah", "Cover makalah", "Makalah kuliah, sekolah, dan laporan"),
        *lain.SEKOLAH,
        ("label-undangan/", "label-undangan", "Label undangan 103 dan 121", "Tempel daftar nama, langsung siap cetak"),
    ],
    "Naskah dinas dan cuti ASN": [
        ("nota-dinas/", "nota-dinas", "Nota dinas", "Kepala naskah sesuai Permendagri 1/2023"),
        ("telaahan-staf/", "telaahan-staf", "Telaahan staf", "Persoalan sampai saran, enam bagian"),
        ("surat-tugas/", "surat-tugas", "Surat tugas", "Dasar, pegawai yang ditugaskan, dan tugas"),
        ("laporan-perjalanan-dinas/", "laporan-perjalanan-dinas", "Laporan perjalanan dinas", "Untuk kelengkapan SPJ perjalanan dinas"),
        ("notula-rapat/", "notula-rapat", "Notula rapat", "Pimpinan, peserta, dan hasil rapat"),
        ("daftar-hadir/", "daftar-hadir", "Daftar hadir", "Kolom tanda tangan berselang-seling"),
        ("formulir-cuti-asn/", "formulir-cuti", "Formulir cuti ASN", "Format Peraturan BKN 24/2017"),
        ("kalkulator-cuti-asn/", None, "Kalkulator cuti ASN", "Hari kerja, libur, dan sisa cuti"),
        ("kalender-2027/", None, "Kalender 2027", "Libur nasional dan cuti bersama, siap cetak"),
    ],
    "Perencanaan kegiatan": [
        ("kerangka-acuan-kerja/", "kak", "Kerangka acuan kerja (KAK/TOR)", "Latar belakang sampai biaya, dengan RAB"),
        ("rencana-anggaran-biaya/", "rab", "Rencana anggaran biaya (RAB)", "Volume x harga, kelompok, dan terbilang"),
    ],
    "Uang dan usaha": [
        ("kuitansi/", "kuitansi", "Kuitansi", "Terbilang dan meterai otomatis"),
        ("nota/", "nota", "Nota penjualan", "Total dan terbilang dihitung sendiri"),
        ("invoice/", "invoice", "Invoice atau surat tagihan", "Jatuh tempo, PPN, dan rekening tujuan"),
        *janji.USAHA,
        *lain.TERIMA,
        ("terbilang/", None, "Terbilang rupiah", "Angka jadi tulisan, siap disalin"),
    ],
}


# kata lain yang sering dipakai orang, untuk kolom "Cari surat" di beranda
KATA_CARI = {
    "surat-izin-tidak-masuk-kerja/": "sakit absen kantor", "surat-izin-sekolah/": "sakit absen siswa anak guru", "surat-pengunduran-diri/": "resign berhenti mundur keluar kerja", "surat-permohonan-cuti/": "melahirkan tahunan libur",
    "surat-peringatan/": "sp teguran karyawan siswa", "surat-rekomendasi/": "recommendation letter referensi lpdp", "surat-perintah-lembur/": "spl overtime", "surat-kuasa/": "wakil mewakilkan bpkb ijazah",
    "surat-pernyataan/": "bermaterai meterai belum menikah", "surat-keterangan/": "domisili kerja paklaring aktif", "surat-permohonan/": "izin bantuan proposal", "surat-undangan/": "rapat acara", "surat-pengantar-rt/": "rw kelurahan ktp kk skck nikah sktm domisili",
    "surat-keterangan-usaha/": "sku kur bank warung umkm", "surat-keterangan-penghasilan/": "gaji orang tua kip beasiswa ukt", "surat-izin-keramaian/": "hajatan polsek polisi pesta konser", "surat-keputusan/": "sk panitia pengurus pengangkatan", "berita-acara/": "rapat ujian kejadian pemusnahan ba",
    "surat-edaran/": "pengumuman pemberitahuan libur", "surat-balasan/": "jawaban magang pkl penelitian", "surat-pengantar/": "dokumen kiriman laporan", "surat-somasi/": "teguran tagih utang wanprestasi", "surat-perjanjian-utang-piutang/": "hutang pinjaman pinjam uang",
    "surat-perjanjian-sewa-rumah/": "kontrak kontrakan kos ruko", "surat-jual-beli-motor/": "mobil kendaraan", "surat-permohonan-magang/": "pkl kerja praktik prakerin", "surat-izin-penelitian/": "skripsi observasi riset", "surat-panggilan-orang-tua/": "wali siswa bk",
    "surat-pindah-sekolah/": "mutasi siswa", "surat-dispensasi/": "lomba izin siswa", "tanda-terima/": "bukti serah barang dokumen", "berita-acara-serah-terima/": "bast", "kuitansi/": "kwitansi bukti bayar", "slip-gaji/": "struk upah", "invoice/": "tagihan faktur", "kerangka-acuan-kerja/": "kak tor proposal",
    "surat-pernyataan-ahli-waris/": "warisan meninggal", "pakta-integritas/": "fakta integritas", "surat-tugas/": "spt perintah tugas dinas",
}


def daftar_isi(akar, kelompok=None, kecuali=None, cari=False):
    out = []
    for judul, isi in DAFTAR.items():
        if kelompok and judul not in kelompok:
            continue
        li = "".join(f'<li{(" data-kata=" + chr(34) + KATA_CARI[s] + chr(34)) if cari and s in KATA_CARI else ""}><a href="{akar}{s}"><span class="nama">{n}</span><span class="titik" aria-hidden="true"></span><span class="ket">{k}</span></a></li>'
                     for s, _, n, k in isi if s != kecuali)
        out.append(f'<div><h3>{judul}</h3><ul class="daftar-isi">{li}</ul></div>')
    return '<div class="kolom-isi">' + "".join(out) + "</div>"


def saudara_html():
    return '<div class="saudara">' + "".join(f'<a href="{u}" target="_blank" rel="noopener"><strong>{n}</strong><span>{d}</span></a>' for u, n, d in SAUDARA) + "</div>"


def faq(daftar):
    return '<dl class="faq">' + "".join(f"<dt>{q}</dt><dd>{a}</dd>" for q, a in daftar) + "</dl>"


def sumber(daftar):
    return '<p class="bantu">Sumber: ' + "; ".join(f'<a href="{u}" target="_blank" rel="noopener">{t}</a>' for t, u in daftar) + ".</p>"


def editor(h1, lede, wa=True):
    tombol_wa = '<button type="button" class="tombol" id="kirim-wa">Kirim lewat WhatsApp</button>' if wa else ""
    return f"""
<section class="editor" aria-labelledby="judul">
  <div class="editor-kepala">
    <h1 id="judul">{h1}</h1>
    <p class="lede">{lede}</p>
  </div>
  <form class="formulir" id="formulir" novalidate aria-label="Isian surat"><noscript><p class="catatan">Editor surat memerlukan JavaScript. Aktifkan JavaScript di peramban lalu muat ulang halaman ini.</p></noscript></form>
  <div class="panggung" id="panggung">
    <div class="map"><div class="map-isi" id="pratinjau" aria-label="Pratinjau surat"></div></div>
    <p class="info-pratinjau" id="info-pratinjau"></p>
    <div class="aksi">
      <button type="button" class="tombol tombol-utama" id="unduh-pdf">Unduh PDF</button>
      <button type="button" class="tombol" id="unduh-word">Unduh Word</button>
      <button type="button" class="tombol" id="cetak">Cetak</button>
      <button type="button" class="tombol" id="salin">Salin teks</button>
      {tombol_wa}
    </div>
    <p class="status" id="status" role="status" aria-live="polite"></p>
    <aside class="dukung" id="dukung" hidden>
      <p>Suratku gratis dan tanpa iklan. Kalau alat ini membantu, dukung lewat Saweria supaya tetap bisa dipakai semua orang.</p>
      <a class="tombol tombol-kecil" href="{SAWERIA}" target="_blank" rel="noopener">Dukung di Saweria</a>
    </aside>
  </div>
</section>
<div class="bilah-bawah"><a class="tombol" href="#panggung">Lihat pratinjau</a><button type="button" class="tombol tombol-utama" id="unduh-pdf-bawah">Unduh PDF</button></div>
<dialog class="dialog" id="dialog-ttd" aria-labelledby="judul-ttd">
  <h2 id="judul-ttd">Gambar tanda tangan</h2>
  <p>Tanda tangani kotak di bawah dengan jari atau tetikus. Garis putus-putus hanya panduan dan tidak ikut tercetak.</p>
  <canvas class="papan" id="papan" aria-label="Kotak untuk menggambar tanda tangan"></canvas>
  <div class="deret">
    <div class="tinta-pilih" role="radiogroup" aria-label="Warna tinta">
      <label><input type="radio" name="tinta" value="#1D2F7A" checked> Biru</label>
      <label><input type="radio" name="tinta" value="#16181D"> Hitam</label>
    </div>
    <div class="deret">
      <button type="button" class="tombol tombol-kecil" id="papan-hapus">Ulangi</button>
      <button type="button" class="tombol tombol-kecil" id="papan-batal">Batal</button>
      <button type="button" class="tombol tombol-kecil tombol-utama" id="papan-pakai">Pakai tanda tangan</button>
    </div>
  </div>
</dialog>
<div id="area-cetak" aria-hidden="true"></div>"""


def lainnya(akar, slug):
    return f'<section><h2>Surat lainnya</h2>{daftar_isi(akar, kecuali=slug)}</section>'


# ---------------------------------------------------------------- halaman templat
def templat_halaman(slug, tid, judul, desk, h1, lede, isi, wa=True):
    def fn(akar):
        return {"slug": slug, "judul": judul, "desk": desk, "jenis": "alat", "templat": tid, "skrip": "app",
                "alat": editor(h1, lede, wa), "isi": isi(akar) + lainnya(akar, slug)}
    fn.__name__ = "h_" + tid.replace("-", "_")
    return fn


def isi_izin_kerja(akar):
    return f"""
<section><h2>Yang perlu ada di surat izin kerja</h2>
<ul>
<li>Tanggal surat dan hal surat, supaya mudah diarsipkan bagian personalia.</li>
<li>Nama dan jabatan atasan atau bagian personalia yang dituju.</li>
<li>Nama, jabatan, dan bagianmu. Nomor induk karyawan membantu di kantor yang besar.</li>
<li>Tanggal tidak masuk beserta alasannya. Untuk lebih dari satu hari, tulis rentang tanggalnya.</li>
<li>Penutup dan tanda tangan.</li>
</ul></section>
<section><h2>Cara menyampaikan izin</h2>
<p>Kabari atasan sebelum jam masuk, misalnya lewat telepon atau pesan, lalu serahkan surat resminya sesuai aturan kantor. Tombol <strong>Salin teks</strong> dan <strong>Kirim lewat WhatsApp</strong> membuat versi teks dari surat yang sama, jadi kamu tidak perlu mengetik ulang.</p>
<p>Banyak perusahaan meminta surat keterangan dokter untuk izin sakit, terutama bila lebih dari satu hari. Cek peraturan perusahaan atau tanyakan ke bagian personalia.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah surat izin kerja perlu meterai?", "Umumnya tidak. Surat izin berisi pemberitahuan, bukan perjanjian atau pernyataan. Ikuti aturan kantormu bila ada ketentuan lain."),
        ("Bolehkah surat izin dikirim dalam bentuk PDF?", "Boleh bila kantor menerima surat elektronik. Gambar tanda tanganmu dengan tombol <em>Gambar tanda tangan</em>, unduh PDF, lalu kirim lewat surel atau WhatsApp."),
        ("Bagaimana kalau izinnya beberapa hari?", "Isi tanggal mulai dan tanggal selesai. Kalimat di surat otomatis berubah menjadi, misalnya, selama 2 (dua) hari, yaitu pada tanggal 15 sampai 16."),
    ])}</section>"""


def isi_izin_sekolah(akar):
    return f"""
<section><h2>Isi surat izin sekolah</h2>
<ul>
<li>Tempat dan tanggal surat.</li>
<li>Nama wali kelas atau sebutan "Bapak/Ibu Wali Kelas" beserta nama sekolah.</li>
<li>Nama siswa, kelas, dan NIS bila sekolah memintanya.</li>
<li>Tanggal tidak masuk dan alasannya.</li>
<li>Tanda tangan dan nama orang tua atau wali.</li>
</ul>
<p>Surat bisa dicetak lalu dititipkan ke teman sekelas, atau difoto dan dikirim ke wali kelas bila sekolah menerima izin lewat pesan. Aturan surat dokter untuk izin sakit berbeda di tiap sekolah, jadi ikuti ketentuan sekolah anakmu.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah surat izin sekolah harus tulisan tangan?", "Tidak harus. Sebagian sekolah lebih suka tulisan tangan orang tua; bila begitu, pratinjau di atas bisa dipakai sebagai contoh untuk disalin."),
        ("Bisakah dipakai untuk izin beberapa hari?", "Bisa. Isi tanggal mulai dan tanggal selesai, kalimatnya akan menyebut jumlah hari dan rentang tanggal."),
    ])}</section>"""


def isi_kuasa(akar):
    return f"""
<section><h2>Bagian-bagian surat kuasa</h2>
<ul>
<li>Identitas pemberi kuasa sesuai KTP: nama, NIK, pekerjaan, dan alamat.</li>
<li>Identitas penerima kuasa dengan rincian yang sama.</li>
<li>Urusan yang dikuasakan, ditulis spesifik. Contoh: mengambil ijazah asli atas nama pemberi kuasa.</li>
<li>Masa berlaku kuasa.</li>
<li>Tanda tangan kedua pihak, dengan meterai di atas nama pemberi kuasa bila diperlukan.</li>
</ul>
<p>Siapkan juga fotokopi KTP pemberi dan penerima kuasa, karena hampir semua loket pelayanan memintanya.</p></section>
<section><h2>Kapan surat kuasa perlu meterai</h2>
<p>Bea meterai dikenakan antara lain atas dokumen yang menerangkan kejadian yang bersifat perdata dan dokumen yang dipakai sebagai alat bukti di pengadilan (Pasal 3 UU Nomor 10 Tahun 2020). Karena itu banyak instansi meminta surat kuasa bermeterai Rp10.000. Bila ragu, tanyakan ke tempat urusan sebelum mencetak. Penjelasan lengkapnya ada di halaman <a href="{akar}meterai/">kapan surat perlu meterai</a>.</p>
{sumber([("UU Nomor 10 Tahun 2020 tentang Bea Meterai", UU_METERAI)])}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apa beda surat kuasa umum dan surat kuasa khusus?", "Surat kuasa khusus menyebut urusan tertentu, misalnya mengambil BPKB atas nama pemberi kuasa. Untuk urusan di loket pelayanan, bentuk khusus inilah yang biasanya diterima."),
        ("NIK belum diisi, kenapa tampil titik-titik?", "Bagian yang kosong sengaja ditampilkan sebagai titik-titik supaya bisa diisi dengan tangan setelah dicetak."),
    ])}</section>"""


def isi_pernyataan(akar):
    return f"""
<section><h2>Kapan surat pernyataan dipakai</h2>
<p>Surat pernyataan sering diminta untuk melamar kerja, mendaftar beasiswa, atau melengkapi berkas administrasi. Isinya pengakuan dari diri sendiri, misalnya bahwa dokumen yang dilampirkan asli, bahwa kamu bersedia ditempatkan di mana saja, atau bahwa kamu belum menikah.</p>
<p>Tulis satu pernyataan per baris. Bila ada lebih dari satu, Suratku menjadikannya daftar bernomor.</p></section>
<section><h2>Meterai pada surat pernyataan</h2>
<p>Surat pernyataan disebut dalam Pasal 3 ayat (2) UU Nomor 10 Tahun 2020 sebagai salah satu dokumen yang dikenai bea meterai, dengan tarif Rp10.000. Bila pihak yang meminta surat mensyaratkan meterai, tempel meterai di kotak yang disediakan lalu tanda tangani.</p>
{sumber([("UU Nomor 10 Tahun 2020 tentang Bea Meterai", UU_METERAI), ("Direktorat Jenderal Pajak: Bea Meterai", DJP_METERAI)])}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bolehkah kalimat sanksi dihapus?", "Boleh. Matikan pilihan <em>Tambahkan kalimat kesediaan menerima sanksi</em> bila pihak penerima tidak memintanya."),
        ("Pernyataan apa saja yang tersedia?", "Dokumen benar dan asli, bersedia ditempatkan, belum menikah, tidak terikat kerja, dan sanggup mematuhi peraturan. Kamu juga bisa menulis pernyataan sendiri."),
    ])}</section>"""


def isi_resign(akar):
    return f"""
<section><h2>Kapan surat resign diserahkan</h2>
<p>Pasal 36 huruf i PP Nomor 35 Tahun 2021 menyebut syarat pengunduran diri atas kemauan sendiri: permohonan diajukan secara tertulis paling lambat 30 hari sebelum tanggal mulai pengunduran diri, tidak terikat ikatan dinas, dan tetap melaksanakan kewajiban sampai tanggal tersebut. Perjanjian kerja atau peraturan perusahaan bisa mengatur lebih rinci, jadi periksa juga.</p>
{sumber([("PP Nomor 35 Tahun 2021", PP35)])}</section>
<section><h2>Agar surat resign tetap sopan</h2>
<ul>
<li>Sampaikan dulu secara langsung kepada atasan sebelum menyerahkan surat.</li>
<li>Alasan boleh ditulis singkat atau tidak ditulis sama sekali.</li>
<li>Ucapkan terima kasih dan tawarkan bantuan serah terima pekerjaan.</li>
<li>Minta tanda terima atau simpan salinan surat yang sudah diserahkan.</li>
</ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Perlukah alasan resign ditulis?", "Tidak wajib. Kosongkan isian alasan, maka kalimat alasannya hilang dari surat."),
        ("Surat resign juga butuh CV baru?", f"Kalau sedang menyiapkan lamaran berikutnya, CV ATS bisa dibuat di <a href=\"https://urusanku.id/cvku/\" target=\"_blank\" rel=\"noopener\">CVku</a>."),
    ])}</section>"""


def isi_cuti(akar):
    return f"""
<section><h2>Hak cuti tahunan</h2>
<p>UU Ketenagakerjaan, sebagaimana diubah oleh UU Cipta Kerja, mewajibkan pengusaha memberi cuti tahunan paling sedikit 12 hari kerja setelah pekerja bekerja 12 bulan secara terus-menerus. Cara mengambilnya diatur dalam perjanjian kerja, peraturan perusahaan, atau perjanjian kerja bersama.</p></section>
<section><h2>Menghitung lama cuti</h2>
<p>Suratku menghitung hari Senin sampai Jumat di antara tanggal mulai dan tanggal selesai, lalu menuliskannya lengkap dengan terbilang, misalnya 3 (tiga) hari kerja. Bila kantormu masuk hari Sabtu, pilih hitungan Senin sampai Sabtu. Hari libur nasional tidak dikurangi otomatis, jadi periksa lagi angkanya bila cutimu melewati tanggal merah.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah ada kolom tanda tangan atasan?", "Bisa. Centang <em>Tambah kolom persetujuan atasan</em>, maka kolom Menyetujui muncul di sebelah kiri tanda tanganmu."),
        ("Apakah templat ini untuk ASN?", f"Templat ini untuk karyawan swasta dan organisasi. PNS memakai <a href=\"{akar}formulir-cuti-asn/\">formulir permintaan dan pemberian cuti</a> sesuai Peraturan BKN 24/2017, dan lama cutinya bisa dihitung di <a href=\"{akar}kalkulator-cuti-asn/\">kalkulator cuti ASN</a>."),
    ])}</section>"""


def isi_keterangan(akar):
    return f"""
<section><h2>Siapa yang membuat surat keterangan</h2>
<p>Surat keterangan dibuat oleh pihak yang berwenang menerangkan sesuatu: perusahaan untuk keterangan kerja, pengurus RT atau RW untuk keterangan domisili, atau organisasi untuk keterangan keanggotaan. Surat hanya sah bila ditandatangani pejabat atau pengurus yang berwenang, biasanya dengan cap instansi.</p>
<p>Gunakan tombol <strong>Contoh: Keterangan domisili dari RT</strong> di atas formulir untuk memuat contoh dari pengurus RT.</p></section>
<section><h2>Format nomor surat</h2>
<p>Format yang umum: nomor urut/kode surat/bulan dalam angka Romawi/tahun, misalnya <strong>045/SK-HRD/XII/2026</strong>. Pakai format yang sudah berlaku di instansimu.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah surat keterangan perlu meterai?", f"Surat keterangan termasuk dokumen yang disebut dalam Pasal 3 ayat (2) UU Nomor 10 Tahun 2020. Pihak yang meminta surat biasanya menyebutkan apakah perlu meterai, jadi ikuti persyaratan itu. Baca juga <a href=\"{akar}meterai/\">kapan surat perlu meterai</a>."),
        ("Data yang diterangkan bisa diubah labelnya?", "Bisa. Setiap baris ditulis dengan pola <em>Label: isi</em>, misalnya <em>Jenis kelamin: Perempuan</em>. Tambah atau hapus baris sesuai kebutuhan."),
    ])}</section>"""


def isi_permohonan(akar):
    return f"""
<section><h2>Susunan surat permohonan</h2>
<ol>
<li>Kop surat untuk organisasi, lalu nomor, lampiran, dan hal.</li>
<li>Tempat dan tanggal surat.</li>
<li>Pihak yang dituju.</li>
<li>Salam pembuka dan paragraf yang menjelaskan maksud permohonan.</li>
<li>Rincian, misalnya waktu, tempat, atau jumlah.</li>
<li>Paragraf penutup dan tanda tangan.</li>
</ol>
<p>Untuk surat pribadi seperti permohonan magang, matikan kop surat dan kosongkan nomor surat. Contoh siap pakainya ada di tombol <strong>Contoh: Permohonan magang</strong> di atas formulir.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Siapa yang menandatangani surat organisasi?", "Biasanya ketua dan sekretaris. Bila perlu, tambahkan kolom Mengetahui untuk pembina, kepala desa, atau ketua RT."),
        ("Bagaimana menulis rincian?", "Satu baris satu rincian dengan pola <em>Label: isi</em>, misalnya <em>Waktu: 07.00 sampai 12.00 WITA</em>."),
    ])}</section>"""


def isi_undangan(akar):
    return f"""
<section><h2>Isi surat undangan</h2>
<ul>
<li>Hari dan tanggal. Pilih tanggalnya, nama hari ditulis otomatis.</li>
<li>Waktu dengan zona waktu: WIB, WITA, atau WIT.</li>
<li>Tempat yang lengkap dan mudah dicari.</li>
<li>Susunan acara. Satu baris satu acara, nomornya dibuat otomatis.</li>
</ul>
<p>Kirim undangan beberapa hari sebelum acara supaya penerima bisa mengatur waktu. Untuk warga yang aktif di grup WhatsApp, kirim juga versi teksnya lewat tombol <strong>Kirim lewat WhatsApp</strong>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah dipakai untuk undangan pernikahan?", "Templat ini dirancang untuk undangan rapat dan acara organisasi. Undangan pernikahan biasanya memakai desain kartu, bukan format surat."),
        ("Bagaimana kalau ada yang ikut mengetahui?", "Centang <em>Tambah kolom Mengetahui</em> di bagian penanda tangan, misalnya untuk ketua RW."),
    ])}</section>"""


def isi_kuitansi(akar):
    return f"""
<section><h2>Kapan kuitansi perlu meterai</h2>
<p>Dokumen yang menyebutkan penerimaan uang dengan nilai lebih dari Rp5.000.000 dikenai bea meterai Rp10.000 (Pasal 3 ayat (2) huruf g UU Nomor 10 Tahun 2020). Untuk dokumen yang dibuat sepihak seperti kuitansi, bea meterai terutang oleh pihak yang menerima dokumen (Pasal 9). Suratku menampilkan kotak meterai secara otomatis bila jumlahnya melewati Rp5 juta.</p>
{sumber([("UU Nomor 10 Tahun 2020 tentang Bea Meterai", UU_METERAI), ("Direktorat Jenderal Pajak: Bea Meterai", DJP_METERAI)])}</section>
<section><h2>Mengisi kuitansi dengan benar</h2>
<ul>
<li>Beri nomor kuitansi yang berurutan agar mudah dicocokkan dengan catatan keuangan.</li>
<li>Tulis nama pembayar lengkap.</li>
<li>Terbilang diapit tanda # supaya sulit ditambah, misalnya # Lima Juta Rupiah #.</li>
<li>Tulis keterangan pembayaran yang spesifik, misalnya bulan sewa atau nomor kios.</li>
<li>Cetak dua kuitansi per halaman: satu untuk pembayar, satu untuk arsipmu.</li>
</ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah jumlah ditulis 5,5 juta?", "Bisa. Kolom jumlah membaca 5500000, 5.500.000, atau 5,5 juta, lalu menulis terbilangnya."),
        ("Bagaimana menulis terbilang yang benar?", f"Lihat aturannya di halaman <a href=\"{akar}terbilang/\">terbilang rupiah</a>, lengkap dengan alat untuk menyalin terbilang."),
    ])}</section>"""


def isi_nota(akar):
    return f"""
<section><h2>Nota, kuitansi, dan faktur</h2>
<p>Nota mencatat barang yang dibeli: nama barang, banyak, harga, dan total. Kuitansi membuktikan bahwa sejumlah uang sudah diterima, dan bisa dibuat di <a href="{akar}kuitansi/">halaman kuitansi</a>. Faktur dipakai untuk penjualan dengan pembayaran belakangan, sedangkan faktur pajak punya aturan tersendiri dari Direktorat Jenderal Pajak.</p></section>
<section><h2>Tips mengisi nota</h2>
<ul>
<li>Tulis banyak barang dengan angka dan satuannya terpisah, misalnya 5 dan rim.</li>
<li>Harga boleh ditulis 52000 atau 52.000.</li>
<li>Isi uang muka bila pembeli membayar sebagian; nota akan menampilkan sisa pembayaran.</li>
<li>Logo toko bisa ditambahkan di bagian Toko atau usaha.</li>
</ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah dicetak di printer kasir?", "Nota ini untuk kertas biasa: A4, F4, Letter, atau A5. Printer kasir 58 atau 80 mm memerlukan desain struk yang berbeda."),
        ("Apakah total dihitung otomatis?", "Ya. Jumlah per barang, total, potongan, biaya lain, dan terbilang dihitung otomatis saat kamu mengetik."),
    ])}</section>"""


def isi_invoice(akar):
    return f"""
<section><h2>Isi invoice yang lengkap</h2>
<ul>
<li>Nama usaha, alamat, dan kontak yang bisa dihubungi.</li>
<li>Nama pelanggan yang ditagih, kalau perlu dengan nama bagian keuangannya.</li>
<li>Nomor invoice yang berurutan, tanggal, dan jatuh tempo.</li>
<li>Uraian barang atau jasa, banyak, harga satuan, dan jumlah.</li>
<li>Total yang harus dibayar serta rekening tujuannya.</li>
</ul></section>
<section><h2>Cara membuat nomor invoice</h2>
<p>Yang penting berurutan dan tidak ada nomor kembar. Pola yang umum: <strong>INV/2026/12/001</strong>, yaitu tahun, bulan, lalu nomor urut. Kalau pelanggan membatalkan pesanan, nomor lamanya tetap dicatat sebagai batal, jangan dipakai lagi untuk tagihan lain.</p></section>
<section><h2>Tentang PPN di invoice</h2>
<p>PPN hanya boleh dipungut oleh Pengusaha Kena Pajak. Sejak 2025 tarifnya 12%, tetapi untuk barang dan jasa selain barang mewah dasar pengenaannya 11/12 dari harga jual. Hasilnya sama dengan 11% dari harga. Invoice ini tidak menggantikan faktur pajak, yang tetap dibuat lewat Coretax.</p>
<p>Belum PKP? Pilih <strong>Tanpa PPN</strong>. Untuk bendahara pemerintah yang memungut pajak, hitungannya ada di <a href="https://urusanku.id/bendaharaku/">Bendaharaku</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apa bedanya invoice, nota, dan kuitansi?", f'Invoice dikirim sebelum dibayar, isinya permintaan pembayaran. <a href="{akar}nota/">Nota</a> diberikan saat barang dibeli. <a href="{akar}kuitansi/">Kuitansi</a> dibuat sesudah uangnya diterima, sebagai bukti bayar.'),
        ("Invoice perlu meterai?", f'Tagihannya sendiri umumnya tidak. Meterai Rp10.000 dipakai pada dokumen yang menyatakan penerimaan uang di atas Rp5 juta, misalnya kuitansi. Penjelasannya ada di <a href="{akar}meterai/">halaman meterai</a>.'),
        ("Bisa dipakai pekerja lepas tanpa badan usaha?", "Bisa. Isi nama lengkapmu di Nama usaha, lalu nomor WhatsApp atau surel di kontak."),
        ("Bagaimana menagih sisa pembayaran?", "Isi uang yang sudah diterima di Sudah dibayar. Invoice akan menampilkan sisa tagihan, dan terbilangnya mengikuti sisa itu."),
    ])}</section>"""


def isi_cover_makalah(akar):
    return f"""
<section><h2>Yang harus ada di cover makalah</h2>
<ul>
<li>Judul makalah, ditulis paling atas.</li>
<li>Keterangan tugas: mata kuliah atau mata pelajaran, dan nama dosen atau gurunya.</li>
<li>Logo kampus atau sekolah di tengah.</li>
<li>Nama penyusun beserta NIM, NIS, atau kelas.</li>
<li>Program studi, fakultas, nama kampus atau sekolah, kota, dan tahun.</li>
</ul></section>
<section><h2>Ukuran yang umum dipakai</h2>
<p>Kertas A4, huruf Times New Roman 12 pt, judul sedikit lebih besar dan tebal, semuanya rata tengah. Batas kiri 4 cm supaya ada tempat untuk jilid, sisanya 3 cm. Bagian ini sudah diatur di sini. Kalau kampusmu punya buku pedoman, ikuti pedomannya, lalu sesuaikan di Word.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Dari mana mengambil logo kampus?", "Dari situs resmi kampus atau sekolahmu, biasanya di menu Tentang atau Unduhan. Pilih gambar yang besar supaya tidak pecah saat dicetak."),
        ("Bagaimana menyambungnya dengan isi makalah?", 'Unduh Word, lalu lanjutkan menulis di halaman berikutnya. Atau gabungkan dua PDF lewat <a href="https://urusanku.id/alatku/gabung-pdf.html">Gabung PDF</a>.'),
        ("Jarak antarbagiannya otomatis?", "Ya. Sisa ruang dibagi rata supaya satu halaman terisi penuh, berapa pun jumlah anggota kelompoknya."),
        ("Bisa untuk laporan atau proposal?", "Bisa. Ubah Jenis tulisan menjadi laporan praktikum, laporan magang, atau proposal, dan sesuaikan keterangannya."),
    ])}</section>"""


def isi_label_undangan(akar):
    return f"""
<section><h2>Supaya cetakannya pas di label</h2>
<ol>
<li>Nyalakan <strong>Cetak garis tepi</strong>, lalu cetak satu lembar di kertas HVS biasa.</li>
<li>Tempelkan hasilnya di belakang lembar label dan terawang ke arah lampu.</li>
<li>Kalau garisnya meleset, isi <strong>Geser ke kanan</strong> atau <strong>Geser ke bawah</strong> dalam milimeter.</li>
<li>Sesudah pas, matikan garis tepinya dan cetak di kertas label.</li>
</ol>
<p>Di jendela cetak, pilih skala <strong>100%</strong> atau <strong>Ukuran sebenarnya</strong>, bukan <em>Sesuaikan dengan halaman</em>. Itu penyebab paling sering tulisan makin ke bawah makin meleset.</p></section>
<section><h2>Ukuran label yang umum</h2>
<table><thead><tr><th>Nomor</th><th>Ukuran satu label</th><th>Isi per lembar</th></tr></thead><tbody>
<tr><td>103</td><td>64 x 32 mm</td><td>12 label, 3 x 4</td></tr>
<tr><td>121</td><td>75 x 38 mm</td><td>10 label, 2 x 5</td></tr>
</tbody></table>
<p>Ukuran lembar dan jarak antarlabel bisa berbeda beberapa milimeter antarmerek. Ukur dengan penggaris, dan kalau selisihnya banyak pakai pilihan <strong>Atur ukuran sendiri</strong>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Daftar namanya ada di Excel, bagaimana memasukkannya?", "Pilih kolom namanya di Excel, salin, lalu tempel di kotak Nama penerima. Kalau kolom keduanya berisi alamat, salin dua kolom sekaligus."),
        ("Bisa dicetak tanpa kertas label khusus?", "Bisa. Pilih Kertas biasa atau stiker A4/F4, nyalakan garis tepi, lalu gunting. Satu lembar A4 memuat 27 label."),
        ("Sebagian label di lembar pertama sudah terpakai", "Isi Mulai dari label ke- dengan nomor label kosong pertama. Hitungnya dari kiri ke kanan, lalu ke bawah."),
        ("Nama tamunya disimpan di server?", "Tidak. Daftarnya hanya ada di browser perangkat ini."),
    ])}</section>"""


SUMBER_PERMENDAGRI = [("Permendagri Nomor 1 Tahun 2023 tentang Tata Naskah Dinas di Lingkungan Pemerintah Daerah", PERMENDAGRI1)]
CATATAN_DINAS = ('<p class="catatan">Susunan di Suratku mengikuti contoh dalam lampiran Permendagri 1/2023. Kepala daerah menetapkan tata naskah dinas di daerahnya sendiri, '
                 'jadi jenis huruf, ukuran kertas, penomoran, dan kode klasifikasi arsip ikuti peraturan kepala daerah dan kebiasaan di instansimu.</p>')


def contoh_nota_dinas():
    """Contoh diambil dari templat editor (assets/js/templat.js), supaya teks di artikel sama dengan isi editor."""
    kode = (f"import {{ TEMPLAT }} from '{os.path.join(AKAR, 'assets/js/templat.js')}';"
            "const T = TEMPLAT['nota-dinas'], dasar = {};"
            "for (const g of T.kelompok) for (const m of g.medan) if (typeof m.contoh === 'string') dasar[m.id] = m.contoh;"
            "console.log(JSON.stringify([T.contohUtama, ...T.contohLain].map((c) => ({ id: c.id, nama: c.nama, ...dasar, ...(c.nilai || {}) }))));")
    return json.loads(subprocess.run(["node", "--input-type=module", "-e", kode], capture_output=True, text=True, check=True).stdout)


# tanggal naskah hanya untuk contoh di artikel; di editor tanggalnya mengikuti hari ini
TANGGAL_ND = {"persetujuan-kegiatan": "28 Desember 2026", "undangan-rapat": "4 Januari 2027", "penyampaian-laporan": "25 Januari 2027",
              "permintaan-data": "6 Januari 2027", "permohonan-barang": "11 Januari 2027", "usulan-surat-tugas": "18 Januari 2027"}


def naskah_nota_dinas(c, buka=False):
    aman = html.escape
    kepala = [("Yth.", c["kepada"]), ("Dari", c["dari"])] + ([("Tembusan", c["tembusan"])] if c["tembusan"] else []) + [
        ("Tanggal", TANGGAL_ND[c["id"]]), ("Nomor", c["nomor"]), ("Sifat", c["sifat"]), ("Lampiran", c["lampiran"]), ("Hal", c["hal"])]
    badan, butir = "", []
    for b in c["isi"].split("\n") + [""]:
        m = re.match(r"^\d+\.\s+(.*)$", b)
        if m:
            butir.append(f"<li>{aman(m.group(1))}</li>")
            continue
        if butir:
            badan, butir = badan + "<ol>" + "".join(butir) + "</ol>", []
        if b:
            badan += f"<p>{aman(b)}</p>"
    return f"""<details class="contoh-naskah"{" open" if buka else ""}><summary>Contoh nota dinas {aman(c["nama"][0].lower() + c["nama"][1:])}</summary>
<div class="naskah"><p class="naskah-judul">NOTA DINAS</p>
<table>{"".join(f"<tr><th scope='row'>{k}</th><td>{aman(v)}</td></tr>" for k, v in kepala)}</table>
{badan}
<p class="naskah-ttd">{aman(c["pej_jabatan"])},<span>{aman(c["pej_nama"])}</span>{aman(c["pej_pangkat"])}<br>NIP ....................</p></div>
<button type="button" class="tombol tombol-kecil" data-contoh="{c["id"]}">Pakai contoh ini di editor</button></details>"""


def isi_nota_dinas(akar):
    contoh = "".join(naskah_nota_dinas(c, k == 0) for k, c in enumerate(contoh_nota_dinas()))
    return f"""
<section><h2 id="contoh">Enam contoh isi nota dinas</h2>
<p>Nama, nomor, dan tanggal di bawah ini hanya contoh. Tekan <em>Pakai contoh ini di editor</em> untuk mengubahnya, lalu unduh sebagai Word atau PDF.</p>
{contoh}</section>
<section><h2>Susunan nota dinas</h2>
<ol>
<li>Kop naskah dinas perangkat daerah, lalu judul NOTA DINAS.</li>
<li>Kepala nota dinas: Yth., Dari, Tembusan, Tanggal, Nomor, Sifat, Lampiran, dan Hal.</li>
<li>Isi: alasan, rincian yang diusulkan, dan penutup singkat.</li>
<li>Kaki: nama jabatan, tanda tangan, nama, pangkat atau golongan, dan NIP.</li>
</ol>
<p>Tempat dan tanggal tidak ditulis lagi di atas tanda tangan karena tanggal sudah tercantum di kepala nota dinas.</p>
{CATATAN_DINAS}
{sumber(SUMBER_PERMENDAGRI)}</section>
<section><h2>Kalimat yang lazim dipakai</h2>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Bagian</th><th>Contoh kalimat</th></tr></thead><tbody>
<tr><td>Pembuka, ada surat sebelumnya</td><td>Menindaklanjuti surat Kepala Dinas ... Nomor ... tanggal ... tentang ..., dengan hormat kami sampaikan hal-hal sebagai berikut:</td></tr>
<tr><td>Pembuka, usulan baru</td><td>Dalam rangka ..., kami merencanakan ... dengan rincian sebagai berikut:</td></tr>
<tr><td>Permohonan</td><td>Sehubungan dengan hal tersebut, kami mohon persetujuan Bapak/Ibu atas ...</td></tr>
<tr><td>Penutup untuk atasan</td><td>Demikian disampaikan, atas perhatian dan arahan Bapak/Ibu diucapkan terima kasih.</td></tr>
<tr><td>Penutup untuk rekan atau bawahan</td><td>Atas perhatian dan kerja sama Saudara diucapkan terima kasih.</td></tr>
</tbody></table></div></section>
<section><h2>Kapan memakai nota dinas</h2>
<p>Nota dinas adalah naskah dinas korespondensi internal. Permendagri 1/2023 menyebutnya sarana komunikasi kedinasan antarpejabat, dari atasan kepada bawahan, atau dari bawahan kepada atasan.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Naskah</th><th>Dipakai untuk</th></tr></thead><tbody>
<tr><td>Nota dinas</td><td>Menyampaikan laporan, permohonan, atau pemberitahuan di dalam instansi.</td></tr>
<tr><td>Surat dinas</td><td>Berkirim surat ke luar instansi. Contohnya <a href="{akar}surat-undangan/">surat undangan</a> dan <a href="{akar}surat-permohonan/">surat permohonan</a>.</td></tr>
<tr><td><a href="{akar}telaahan-staf/">Telaahan staf</a></td><td>Mengkaji sebuah persoalan sampai saran tindakan untuk pimpinan.</td></tr>
<tr><td><a href="{akar}surat-tugas/">Surat tugas</a></td><td>Menugaskan pegawai, misalnya setelah usulannya disetujui lewat nota dinas.</td></tr>
</tbody></table></div></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bagaimana menulis penandatanganan atas nama?", "Tulis dua baris di isian Jabatan, misalnya <em>a.n. Kepala Dinas</em> lalu <em>Sekretaris</em>. Baris terakhir otomatis diberi koma."),
        ("Apakah format nota dinas daerah berubah karena Permendagri 18/2024?", f'Tidak. <a href="{PERMENDAGRI18}" target="_blank" rel="noopener">Permendagri 18/2024</a> mengatur naskah dinas di lingkungan Kementerian Dalam Negeri sendiri. Pemerintah daerah tetap mengacu pada Permendagri 1/2023 dan peraturan kepala daerahnya.'),
        ("Bagaimana menulis nomor nota dinas?", "Ikuti format penomoran dan kode klasifikasi arsip di instansimu. Nomor di contoh, misalnya <em>003/ND/Diskominfo/I/2027</em>, hanya menunjukkan letaknya."),
        ("Bagaimana kalau nota dinas ditujukan ke beberapa pejabat?", "Tulis <em>Para Kepala Bidang</em> di isian Yth. bila penerimanya setingkat, seperti pada contoh permintaan data."),
        ("Bisakah isi nota dinas memuat daftar bernomor?", "Bisa. Awali baris dengan 1., 2., dan seterusnya, atau a., b., c. untuk rincian di bawahnya. Suratku menyusunnya menjadi daftar dengan inden yang rapi."),
        ("Apakah bisa diunduh sebagai Word?", "Bisa. Tombol Unduh Word menghasilkan berkas .docx dengan susunan yang sama, sehingga mudah disunting atau diunggah ke aplikasi tata naskah dinas elektronik."),
    ])}</section>"""


def isi_telaahan_staf(akar):
    return f"""
<section><h2>Enam bagian telaahan staf</h2>
<dl class="faq">
<dt>I. Persoalan</dt><dd>Rumusan singkat masalah yang perlu diputuskan pimpinan.</dd>
<dt>II. Praanggapan</dt><dd>Dugaan yang beralasan tentang keadaan yang akan terjadi, sebagai pijakan analisis.</dd>
<dt>III. Fakta-fakta yang mempengaruhi</dt><dd>Data dan keadaan nyata yang berkaitan dengan persoalan. Tulis sebagai daftar bernomor supaya mudah dibaca.</dd>
<dt>IV. Analisis</dt><dd>Pembahasan fakta, pilihan tindakan, serta untung ruginya.</dd>
<dt>V. Kesimpulan</dt><dd>Intisari analisis dalam satu atau dua kalimat.</dd>
<dt>VI. Saran</dt><dd>Tindakan yang diusulkan untuk disetujui pimpinan.</dd>
</dl>
{CATATAN_DINAS}
{sumber(SUMBER_PERMENDAGRI)}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apa beda telaahan staf dan nota dinas?", f"Telaahan staf berisi kajian sebuah persoalan sampai saran tindakan, sedangkan <a href=\"{akar}nota-dinas/\">nota dinas</a> dipakai untuk komunikasi kedinasan sehari-hari seperti permohonan atau laporan singkat."),
        ("Berapa panjang telaahan staf yang baik?", "Usahakan satu sampai dua halaman. Pimpinan perlu membaca persoalan dan saran dengan cepat; rincian data bisa dijadikan lampiran."),
    ])}</section>"""


def isi_surat_tugas(akar):
    return f"""
<section><h2>Isi surat tugas</h2>
<p>Dalam contoh Permendagri 1/2023, surat tugas memuat <strong>Dasar</strong>, kata <strong>MEMERINTAHKAN</strong>, <strong>Kepada</strong> berisi nama, pangkat atau golongan, NIP, dan jabatan pegawai, lalu <strong>Untuk</strong> berisi tugas yang harus dilaksanakan. Surat perintah memakai susunan serupa dengan bagian Menimbang dan kata Memberi Perintah.</p>
<p>Tambahkan pegawai sebanyak yang ditugaskan. Bila lebih dari satu orang, nama-nama itu diberi nomor otomatis.</p>
{CATATAN_DINAS}
{sumber(SUMBER_PERMENDAGRI)}</section>
<section><h2>Untuk perjalanan dinas</h2>
<p>Surat tugas perjalanan dinas biasanya dilengkapi Surat Perjalanan Dinas (SPD), bukti pengeluaran, dan <a href="{akar}laporan-perjalanan-dinas/">laporan hasil perjalanan dinas</a>. Daftar kelengkapan pastinya ikuti petunjuk bendahara dan peraturan kepala daerah tentang perjalanan dinas.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Surat tugas atau surat perintah tugas?", "Keduanya bisa dipilih di isian Jenis naskah. Pakai istilah yang berlaku di instansimu."),
        ("Bagaimana kalau pejabatnya kepala daerah?", "Kosongkan isian NIP dan pangkat. Baris NIP tidak dicetak bila kosong."),
    ])}</section>"""


def isi_laporan(akar):
    return f"""
<section><h2>Susunan laporan</h2>
<p>Laporan dalam Permendagri 1/2023 terdiri atas:</p>
<ol type="A">
<li>Pendahuluan: umum atau latar belakang, landasan hukum, serta maksud dan tujuan.</li>
<li>Kegiatan yang dilaksanakan.</li>
<li>Hasil yang dicapai.</li>
<li>Kesimpulan dan saran.</li>
<li>Penutup.</li>
</ol>
<p>Laporan diakhiri dengan tempat dan tanggal pembuatan, lalu tanda tangan. Suratku menambahkan waktu, tempat, dan nama pelaksana di bagian kegiatan supaya laporan langsung bisa dipakai untuk SPJ perjalanan dinas.</p>
{CATATAN_DINAS}
{sumber(SUMBER_PERMENDAGRI)}</section>
<section><h2>Tips menulis hasil perjalanan dinas</h2>
<ul>
<li>Tulis hasil yang bisa ditindaklanjuti, bukan hanya jadwal acara.</li>
<li>Pakai daftar bernomor untuk poin hasil dan saran.</li>
<li>Bila semua pelaksana ikut menandatangani, pilih <em>Semua pelaksana</em>; tanda tangan disusun dua kolom.</li>
<li>Kuitansi biaya perjalanan bisa dibuat di <a href="{akar}kuitansi/">halaman kuitansi</a>.</li>
</ul></section>"""


def isi_notula(akar):
    return f"""
<section><h2>Isi notula</h2>
<p>Notula mencatat jalannya sidang atau rapat. Contoh dalam Permendagri 1/2023 memuat:</p>
<ul>
<li>Sidang/rapat, hari dan tanggal, surat undangan, waktu, dan acara.</li>
<li>Pimpinan sidang/rapat: ketua, sekretaris, dan pencatat.</li>
<li>Peserta sidang/rapat.</li>
<li>Kegiatan sidang/rapat, disesuaikan dengan jalannya rapat. Suratku membaginya menjadi kata pembukaan, pembahasan, dan keputusan.</li>
<li>Tanda tangan pimpinan sidang/rapat.</li>
</ul>
<p>Bila pesertanya banyak, tulis <em>Daftar hadir terlampir</em> dan lampirkan <a href="{akar}daftar-hadir/">daftar hadir</a>.</p>
{CATATAN_DINAS}
{sumber(SUMBER_PERMENDAGRI)}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Notula atau notulen?", "Permendagri 1/2023 memakai istilah notula, jadi Suratku memakai istilah yang sama."),
        ("Apakah pencatat ikut tanda tangan?", "Contoh Permendagri hanya mencantumkan tanda tangan pimpinan rapat. Banyak instansi juga meminta tanda tangan pencatat, jadi Suratku menyediakannya sebagai pilihan."),
    ])}</section>"""


def isi_daftar_hadir(akar):
    return f"""
<section><h2>Daftar hadir yang siap ditandatangani</h2>
<ul>
<li>Kolom tanda tangan dibuat berselang-seling, kiri dan kanan, supaya tanda tangan peserta tidak bertumpuk.</li>
<li>Judul tabel diulang di setiap halaman bila pesertanya banyak.</li>
<li>Nama peserta bisa ditempel langsung dari Excel. Kolom yang terpisah tab akan masuk ke kolom yang sesuai.</li>
<li>Tambahkan baris kosong untuk peserta yang datang tanpa tercatat.</li>
</ul></section>
<section><h2>Untuk SPJ kegiatan</h2>
<p>Daftar hadir sering diminta sebagai bukti kehadiran pada SPJ honorarium narasumber dan makan minum rapat. Pajak honorarium dan pajak belanja makan minumnya bisa dihitung di <a href="https://urusanku.id/bendaharaku/" target="_blank" rel="noopener">Bendaharaku</a>, dan kuitansinya dibuat di <a href="{akar}kuitansi/">halaman kuitansi</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah tanpa kop surat?", "Bisa. Matikan <em>Pakai kop naskah dinas</em> untuk daftar hadir acara RT, organisasi, atau kegiatan pribadi."),
        ("Berapa baris yang muat satu halaman?", "Dengan tinggi baris 1 cm di kertas A4, sekitar 18 sampai 20 baris di halaman pertama. Pilih tinggi baris 0,8 cm agar lebih banyak, atau kertas F4."),
    ])}</section>"""


def isi_kak(akar):
    return f"""
<section><h2>Susunan kerangka acuan kerja</h2>
<p>KAK atau TOR menjelaskan mengapa sebuah kegiatan perlu dilaksanakan, siapa penerima manfaatnya, bagaimana keluarannya dicapai, kapan, dan berapa biayanya. Susunan yang dipakai di sini mengikuti format yang lazim untuk kegiatan instansi pemerintah:</p>
<ol><li>Identitas: perangkat daerah, program, kegiatan, sub kegiatan, keluaran, indikator, target, lokasi, dan sumber dana.</li>
<li>Latar belakang: dasar hukum dan gambaran umum.</li>
<li>Maksud dan tujuan (opsional) dan penerima manfaat.</li>
<li>Strategi pencapaian keluaran: metode pelaksanaan serta tahapan dan waktu pelaksanaan.</li>
<li>Kurun waktu pencapaian keluaran.</li>
<li>Biaya yang diperlukan, dengan rincian anggaran biaya di dalam KAK atau sebagai lampiran.</li>
<li>Penutup dan tanda tangan penyusun, misalnya PPTK, serta pejabat yang mengetahui.</li></ol>
<p>Banyak instansi menetapkan format KAK sendiri. Matikan bagian yang tidak dipakai dengan mengosongkannya, dan sesuaikan judul serta urutannya dengan pedoman di kantor Anda.</p></section>
<section><h2>Menulis rincian biaya</h2>
<ul><li>Baris tanpa volume dan harga menjadi judul kelompok, misalnya <em>Belanja makanan dan minuman rapat</em> atau kode rekening. Jumlah tiap kelompok dihitung otomatis.</li>
<li>Volume boleh ditulis seperti <em>40 orang x 2 hari</em>; angkanya dikalikan menjadi 80.</li>
<li>Jumlah biaya dan terbilang di bagian biaya terisi sendiri. Isi pagu anggaran bila angkanya berbeda dari jumlah rincian.</li>
<li>Untuk honorarium narasumber dan belanja makan minum, potongan pajaknya bisa dihitung di <a href="https://urusanku.id/bendaharaku/honorarium/" target="_blank" rel="noopener">Bendaharaku</a>. Uang harian dan penginapan perjalanan dinas dihitung di <a href="https://urusanku.id/bendaharaku/perjalanan-dinas/" target="_blank" rel="noopener">kalkulator perjalanan dinas</a>.</li></ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apa beda KAK dan RAB?", f"KAK menjelaskan kegiatan secara utuh, sedangkan RAB hanya rincian biayanya. Bila hanya perlu tabel biaya, pakai <a href=\"{akar}rencana-anggaran-biaya/\">rencana anggaran biaya</a>."),
        ("Apakah nomenklatur program dan kegiatan boleh diketik bebas?", "Sebaiknya disalin persis dari DPA atau aplikasi perencanaan seperti SIPD, karena nomenklatur program, kegiatan, dan sub kegiatan pemerintah daerah sudah baku."),
        ("Bisakah rincian biaya dipindah ke lampiran?", "Bisa. Pilih <em>Sebagai lampiran di halaman baru</em> pada bagian biaya; tabelnya pindah ke halaman tersendiri dan kalimat biaya menyebut rincian terlampir."),
    ])}</section>"""


def isi_rab(akar):
    return f"""
<section><h2>Isi rencana anggaran biaya</h2>
<ul><li>Uraian belanja, volume, satuan, harga satuan, dan jumlah per baris.</li>
<li>Judul kelompok untuk tiap jenis belanja, lengkap dengan jumlahnya.</li>
<li>Jumlah keseluruhan dan terbilang.</li>
<li>Tanda tangan penyusun dan pejabat yang mengetahui.</li></ul>
<p>Satuan yang umum dipakai antara lain OK (orang kali), OH (orang hari), OJ (orang jam), OB (orang bulan), paket, dan eksemplar. RAB yang sama bisa dimasukkan ke <a href="{akar}kerangka-acuan-kerja/">kerangka acuan kerja</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bagaimana menulis volume seperti 40 orang x 2 hari?", "Tulis apa adanya di kolom volume. Semua angkanya dikalikan, jadi 40 orang x 2 hari dihitung 80, dan teks aslinya tetap tampil di tabel."),
        ("Apakah harga satuan harus mengikuti standar harga?", "Ya. Harga satuan belanja pemerintah mengikuti standar harga satuan di daerah Anda atau standar biaya masukan untuk instansi pusat. Tarif perjalanan dinas per provinsi ada di <a href=\"https://urusanku.id/bendaharaku/perjalanan-dinas/\" target=\"_blank\" rel=\"noopener\">Bendaharaku</a>."),
    ])}</section>"""


def isi_formulir_cuti(akar):
    return f"""
<section><h2>Mengikuti contoh formulir BKN</h2>
<p>Formulir ini mengikuti contoh Anak Lampiran I.b Peraturan BKN Nomor 24 Tahun 2017 tentang Tata Cara Pemberian Cuti PNS: data pegawai, jenis cuti, alasan, lamanya cuti, catatan cuti, alamat selama cuti, pertimbangan atasan langsung, dan keputusan pejabat yang berwenang memberikan cuti.</p>
<p>Lama cuti dihitung otomatis. Cuti tahunan dan cuti karena alasan penting dihitung dalam hari kerja, tanpa Sabtu, Minggu, libur nasional, dan cuti bersama. Hitung dulu di <a href="{akar}kalkulator-cuti-asn/">kalkulator cuti ASN</a> bila ingin melihat tanggal masuk kembali dan sisa cuti.</p>
<p>Bagian V (catatan cuti) diisi pejabat yang menangani kepegawaian sebelum PNS mengajukan cuti, jadi boleh dibiarkan kosong. Masa kerja dihitung dari NIP bila isiannya dikosongkan.</p></section>
<section><h2>Jenis cuti PNS</h2>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Jenis cuti</th><th>Lama</th><th>Syarat utama</th></tr></thead><tbody>
<tr><td>Cuti tahunan</td><td>12 hari kerja per tahun. Sisa yang tidak dipakai dapat dibawa ke tahun berikutnya, sehingga paling banyak 18 atau 24 hari kerja.</td><td>Telah bekerja paling sedikit 1 tahun terus-menerus.</td></tr>
<tr><td>Cuti besar</td><td>Paling lama 3 bulan.</td><td>Telah bekerja paling singkat 5 tahun terus-menerus. Tidak berhak atas cuti tahunan pada tahun yang sama.</td></tr>
<tr><td>Cuti sakit</td><td>Sesuai keterangan dokter.</td><td>Diajukan dengan surat keterangan dokter.</td></tr>
<tr><td>Cuti melahirkan</td><td>3 bulan.</td><td>Untuk kelahiran anak pertama sampai ketiga. Anak keempat dan seterusnya memakai cuti besar.</td></tr>
<tr><td>Cuti karena alasan penting</td><td>Paling lama 1 bulan.</td><td>Misalnya keluarga sakit keras atau meninggal dunia, melangsungkan perkawinan, atau mendampingi istri melahirkan.</td></tr>
<tr><td>Cuti di luar tanggungan negara</td><td>Paling lama 3 tahun.</td><td>Telah bekerja paling singkat 5 tahun terus-menerus, karena alasan pribadi yang mendesak.</td></tr>
</tbody></table></div>
{sumber([("Peraturan BKN Nomor 24 Tahun 2017 tentang Tata Cara Pemberian Cuti PNS", BKN24), ("Peraturan BKN Nomor 7 Tahun 2021 tentang Perubahan atas Peraturan BKN 24/2017", BKN7), ("PP Nomor 11 Tahun 2017 tentang Manajemen PNS", PP11)])}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah PPPK memakai formulir yang sama?", "Banyak instansi memakai format serupa untuk PPPK. Ikuti ketentuan dan aplikasi cuti yang berlaku di instansimu."),
        ("Instansi saya sudah memakai aplikasi cuti. Apakah formulir ini masih perlu?", "Formulir cetak tetap berguna bila instansimu meminta lampiran bertanda tangan atau aplikasinya sedang tidak bisa dipakai."),
        ("Bagaimana memberi tanda centang?", "Jenis cuti dicentang otomatis sesuai pilihan. Pertimbangan atasan dan keputusan pejabat biasanya diisi tangan, tetapi bisa juga dipilih di formulir."),
    ])}</section>"""


def libur_dari_js():
    teks = baca("assets/js/libur.js")
    return re.findall(r"\{ t: '(\d{4}-\d{2}-\d{2})', jenis: '(\w+)', nama: '([^']+)' \}", teks)


HARI_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
BULAN_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]


def tgl_id(iso):
    d = datetime.date.fromisoformat(iso)
    return f"{HARI_ID[d.weekday()]}, {d.day} {BULAN_ID[d.month - 1]} {d.year}"


# Cuti yang menyambung libur 2027; rentang liburnya dihitung dari daftar libur di libur.js
RENCANA_CUTI_2027 = [
    (["2027-01-04"], "Tahun Baru dan Isra Mikraj"),
    (["2027-03-16", "2027-03-17", "2027-03-18", "2027-03-19"], "Nyepi dan Idulfitri"),
    (["2027-05-07"], "Kenaikan Yesus Kristus"),
    (["2027-05-21"], "Iduladha dan Waisak"),
    (["2027-05-31"], "Hari Lahir Pancasila"),
    (["2027-08-16"], "Proklamasi Kemerdekaan"),
    (["2027-12-27", "2027-12-28", "2027-12-29", "2027-12-30", "2027-12-31"], "Natal"),
]


def h_kalkulator_cuti(akar):
    opsi = "".join(f'<option value="{k}">{n}</option>' for k, n in [("tahunan", "Cuti tahunan"), ("penting", "Cuti karena alasan penting"), ("sakit", "Cuti sakit"), ("besar", "Cuti besar"), ("melahirkan", "Cuti melahirkan"), ("cltn", "Cuti di luar tanggungan negara")])
    angka = lambda i, label: f'<div class="medan"><label for="c-{i}">{label}</label><input type="text" id="c-{i}" inputmode="numeric" autocomplete="off" placeholder="0"></div>'
    alat = f"""
<section class="editor alat-cuti" aria-labelledby="judul">
  <div class="editor-kepala">
    <h1 id="judul">Kalkulator cuti ASN</h1>
    <p class="lede">Hitung lama cuti dalam hari kerja, tanggal masuk kembali, dan sisa cuti tahunan. Sabtu, Minggu, libur nasional, dan cuti bersama tidak ikut dihitung.</p>
  </div>
  <form class="formulir" id="form-cuti" novalidate aria-label="Isian kalkulator cuti">
    <fieldset class="grup"><legend>Cuti yang diambil</legend>
      <div class="medan"><label for="c-jenis">Jenis cuti</label><select id="c-jenis">{opsi}</select></div>
      <div class="medan"><label for="c-mulai">Mulai cuti</label><input type="date" id="c-mulai"></div>
      <div class="medan"><span class="label" id="l-sampai">Hitung sampai</span>
        <div class="segmen" role="group" aria-labelledby="l-sampai"><button type="button" id="c-mode-selesai" aria-pressed="true">Tanggal selesai</button><button type="button" id="c-mode-lama" aria-pressed="false">Lama cuti</button></div></div>
      <div class="medan" id="c-wadah-selesai"><label for="c-selesai">Sampai tanggal</label><input type="date" id="c-selesai"></div>
      <div class="medan" id="c-wadah-lama" hidden><label for="c-lama">Lama cuti, dalam <span id="c-satuan">hari kerja</span></label><input type="text" id="c-lama" inputmode="numeric" autocomplete="off" placeholder="Contoh: 5"></div>
      <div class="medan"><label for="c-kerja">Hari kerja kantor</label><select id="c-kerja"><option value="5">Senin sampai Jumat</option><option value="6">Senin sampai Sabtu</option></select></div>
      <div class="medan"><label class="centang" for="c-cb"><input type="checkbox" id="c-cb" checked><span>Cuti bersama tidak dihitung sebagai hari cuti</span></label></div>
    </fieldset>
    <fieldset class="grup" id="c-wadah-sisa"><legend>Sisa cuti tahunan (opsional)</legend>
      <div class="tiga-kolom">{angka("n2", "Sisa N-2")}{angka("n1", "Sisa N-1")}{angka("ambil", "Sudah diambil")}</div>
      <p class="bantu">N-1 dan N-2 adalah sisa cuti tahunan satu dan dua tahun sebelumnya menurut catatan kepegawaian. Sudah diambil berarti hari cuti tahunan yang terpakai tahun ini.</p>
    </fieldset>
  </form>
  <div class="panggung">
    <div class="map"><div class="lembar lembar-cuti" aria-live="polite">
      <p class="hasil-label">Lama cuti</p>
      <p class="hasil-angka"><span id="c-angka">0</span> <span id="c-satuan-hasil">hari kerja</span></p>
      <p class="hasil-rentang" id="c-rentang"></p>
      <p class="hasil-masuk" id="c-masuk"></p>
      <div class="kalender" id="c-kalender" aria-hidden="true"></div>
      <ul class="legenda" id="c-legenda" aria-hidden="true"><li><span class="tgl tgl-cuti">8</span>Dihitung cuti</li><li><span class="tgl tgl-lewat">9</span>Tidak dihitung</li><li><span class="tgl tgl-libur">1</span>Libur nasional</li><li><span class="tgl tgl-cb">5</span>Cuti bersama</li><li><span class="tgl tgl-masuk">4</span>Masuk kembali</li></ul>
      <div id="c-blok-lewati"><h2 class="hasil-sub">Tidak dihitung sebagai hari cuti</h2><ul class="lewati-daftar" id="c-lewati"></ul></div>
      <div class="sisa" id="c-sisa"></div>
      <ul class="cuti-catatan" id="c-catatan"></ul>
    </div></div>
    <div class="aksi"><a class="tombol tombol-utama" id="c-formulir" href="{akar}formulir-cuti-asn/">Isi formulir cuti dengan data ini</a><button type="button" class="tombol" id="c-salin">Salin ringkasan</button></div>
    <p class="status" id="c-status" role="status" aria-live="polite"></p>
  </div>
</section>"""
    libur = libur_dari_js()
    bebas = lambda d: d.weekday() >= 5 or d.isoformat() in {t for t, _, _ in libur}
    def libur_beruntun(cuti):
        """Rentang tanpa hari kerja yang terbentuk bila tanggal cuti diambil."""
        c = {datetime.date.fromisoformat(x) for x in cuti}
        a, b, satu = min(c), max(c), datetime.timedelta(days=1)
        assert all(not bebas(d) for d in c), cuti
        while bebas(a - satu):
            a -= satu
        while bebas(b + satu):
            b += satu
        assert all(bebas(a + satu * i) or a + satu * i in c for i in range((b - a).days + 1)), cuti
        return a, b, (b - a).days + 1
    panjang = ""
    for cuti, ket in RENCANA_CUTI_2027:
        a, b, n = libur_beruntun(cuti)
        c0, c1 = datetime.date.fromisoformat(cuti[0]), datetime.date.fromisoformat(cuti[-1])
        panjang += f"<tr><td>{c0.day if c0 != c1 else ''}{'–' if c0 != c1 else ''}{c1.day} {BULAN_ID[c1.month - 1]} ({len(cuti)} hari)</td><td>{rentang_id(a, b)} ({n} hari)</td><td>{ket}</td></tr>"
    baris = "".join(f"<tr><td>{tgl_id(t)}</td><td>{html.escape(n)}</td><td>{'Cuti bersama' if j == 'cuti' else 'Libur nasional'}</td></tr>" for t, j, n in libur)
    isi = f"""
<section><h2>Cara menghitung</h2>
<ul>
<li>Cuti tahunan dan cuti karena alasan penting dihitung dalam hari kerja. Sabtu, Minggu, libur nasional, dan cuti bersama tidak ikut dihitung.</li>
<li>Cuti sakit dihitung dalam hari kalender, sedangkan cuti besar, cuti melahirkan, dan cuti di luar tanggungan negara dalam bulan.</li>
<li>Hak cuti tahunan adalah 12 hari kerja. Sisa tahun sebelumnya yang tidak dipakai dapat ditambahkan paling banyak 6 hari per tahun, sehingga hak tahun berjalan paling banyak 18 hari, atau 24 hari bila tidak dipakai dua tahun atau lebih berturut-turut.</li>
<li>Cuti bersama tidak mengurangi hak cuti tahunan pegawai ASN. Pegawai yang karena jabatannya tetap bertugas saat cuti bersama mendapat tambahan hak cuti tahunan sebanyak cuti bersama yang tidak diambil.</li>
</ul>
<p class="catatan">Hasil kalkulator ini perkiraan. Angka resmi mengikuti catatan cuti di bagian kepegawaian dan keputusan pejabat yang berwenang memberikan cuti.</p>
{sumber([("PP Nomor 11 Tahun 2017 tentang Manajemen PNS", PP11), ("Peraturan BKN Nomor 24 Tahun 2017 tentang Tata Cara Pemberian Cuti PNS", BKN24), ("Keppres Nomor 42 Tahun 2025 tentang Cuti Bersama ASN Tahun 2026", KEPPRES42)])}
<h3>Contoh hitungan 2027</h3>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Cuti</th><th>Hasil</th><th>Masuk kembali</th></tr></thead><tbody>
<tr><td>Cuti tahunan 4–8 Januari 2027</td><td>4 hari kerja, karena Selasa 5 Januari libur Isra Mikraj</td><td>Senin, 11 Januari</td></tr>
<tr><td>Cuti tahunan 10–21 Mei 2027</td><td>6 hari kerja dari 12 hari kalender, karena 17–20 Mei libur dan cuti bersama</td><td>Senin, 24 Mei</td></tr>
<tr><td>Cuti melahirkan mulai 1 Februari 2027</td><td>3 bulan, sampai 30 April 2027</td><td>Senin, 3 Mei</td></tr>
</tbody></table></div>
<p>Contoh sisa cuti: sisa tahun lalu 8 hari, tetapi yang bisa dibawa paling banyak 6 hari. Hak tahun ini menjadi 12 + 6 = 18 hari kerja. Setelah cuti 4 hari pada Januari, sisanya 14 hari.</p></section>
<section><h2 id="libur-panjang">Tanggal cuti 2027 yang membuat libur panjang</h2>
<p>Ambil cuti di hari kerja yang terjepit libur. Hitungan ini untuk kantor yang libur Sabtu dan Minggu.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Ambil cuti</th><th>Libur berturut-turut</th><th>Menyambung</th></tr></thead><tbody>{panjang}</tbody></table></div>
<p>Ajukan lebih awal. Pejabat yang berwenang dapat menangguhkan cuti tahunan bila ada kepentingan dinas yang mendesak.</p></section>
<section><h2>Jenis cuti PNS dan lamanya</h2>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Jenis cuti</th><th>Lama</th><th>Catatan</th></tr></thead><tbody>
<tr><td>Cuti tahunan</td><td>12 hari kerja</td><td>Untuk PNS yang telah bekerja paling kurang 1 tahun secara terus-menerus.</td></tr>
<tr><td>Cuti besar</td><td>Paling lama 3 bulan</td><td>Untuk PNS yang telah bekerja paling singkat 5 tahun secara terus-menerus. Pada tahun yang sama tidak berhak atas cuti tahunan.</td></tr>
<tr><td>Cuti sakit</td><td>Sesuai lama sakit, hingga 1 tahun</td><td>Disertai surat keterangan dokter sesuai ketentuan. Dihitung dalam hari kalender.</td></tr>
<tr><td>Cuti melahirkan</td><td>3 bulan</td><td>Untuk kelahiran anak pertama sampai ketiga selama menjadi PNS. Kelahiran anak keempat dan seterusnya diberikan cuti besar.</td></tr>
<tr><td>Cuti karena alasan penting</td><td>Paling lama 1 bulan</td><td>Misalnya keluarga inti sakit keras atau meninggal dunia, atau melangsungkan perkawinan.</td></tr>
<tr><td>Cuti bersama</td><td>Sesuai Keputusan Presiden</td><td>Tidak mengurangi hak cuti tahunan.</td></tr>
<tr><td>Cuti di luar tanggungan negara</td><td>Paling lama 3 tahun, dapat diperpanjang paling lama 1 tahun</td><td>Untuk PNS yang telah bekerja paling singkat 5 tahun secara terus-menerus. Selama cuti tidak menerima penghasilan.</td></tr>
</tbody></table></div>
<p>Ketentuan di atas diringkas dari PP Nomor 11 Tahun 2017 sebagaimana diubah dengan PP Nomor 17 Tahun 2020 dan Peraturan BKN Nomor 24 Tahun 2017. Syarat lengkap, misalnya dokumen pendukung dan pejabat yang menyetujui, ada di peraturan tersebut dan aturan instansimu.</p>
{sumber([("PP Nomor 11 Tahun 2017 tentang Manajemen PNS", PP11), ("PP Nomor 17 Tahun 2020 tentang Perubahan PP 11/2017", PP17), ("Peraturan BKN Nomor 24 Tahun 2017 tentang Tata Cara Pemberian Cuti PNS", BKN24), ("Peraturan BKN Nomor 7 Tahun 2021 tentang Perubahannya", BKN7)])}</section>
<section><h2 id="pppk">Cuti PPPK</h2>
<p>Menurut Peraturan BKN Nomor 7 Tahun 2022, PPPK punya empat jenis cuti:</p>
<ul>
<li><strong>Cuti tahunan</strong> paling lama 12 hari kerja, untuk PPPK yang telah bekerja paling sedikit 1 tahun terus-menerus. Harinya dihitung dengan cara yang sama, jadi kalkulator di atas bisa dipakai.</li>
<li><strong>Cuti sakit</strong> dengan surat keterangan sesuai ketentuan.</li>
<li><strong>Cuti melahirkan</strong> 3 bulan untuk kelahiran anak pertama sampai ketiga.</li>
<li><strong>Cuti bersama</strong> mengikuti Keputusan Presiden, tanpa mengajukan permohonan.</li>
</ul>
<p>Cuti besar, cuti karena alasan penting, dan cuti di luar tanggungan negara tidak ada dalam daftar tersebut. Bila ada keperluan mendesak, tanyakan ketentuannya ke bagian kepegawaian.</p>
{sumber([("Peraturan BKN Nomor 7 Tahun 2022 tentang Tata Cara Pemberian Cuti PPPK", BKN7PPPK)])}</section>
<section><h2>Libur nasional dan cuti bersama yang dipakai</h2>
<p>Daftar Desember 2026 sampai Desember 2027 di bawah ini dipakai dalam hitungan. Tanggal 2027 mengikuti SKB Menteri Agama, Menteri Ketenagakerjaan, dan Menteri PANRB tentang Hari Libur Nasional dan Cuti Bersama Tahun 2027. Cuti bersama untuk ASN ditetapkan lagi dengan Keputusan Presiden, jadi periksa kembali bila tanggalnya berubah.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Jenis</th></tr></thead><tbody>{baris}</tbody></table></div>
{sumber([("SKB 3 Menteri tentang Hari Libur Nasional dan Cuti Bersama Tahun 2027 (Kemensetneg)", SKB2027)])}</section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Kantor saya masuk hari Sabtu. Bagaimana menghitungnya?", "Pilih <em>Senin sampai Sabtu</em> di isian Hari kerja kantor. Hari Sabtu akan ikut dihitung sebagai hari cuti."),
        ("Bagaimana kalau saya bertugas saat cuti bersama?", "Hilangkan centang <em>Cuti bersama tidak dihitung</em> bila tanggal cuti bersama memang harus kamu hitung sebagai hari cuti, misalnya karena unit kerjamu tetap buka."),
        ("Apakah hasilnya bisa langsung jadi formulir?", f"Bisa. Tekan <em>Isi formulir cuti dengan data ini</em>, lalu lengkapi data pegawai di <a href=\"{akar}formulir-cuti-asn/\">formulir cuti ASN</a>."),
        ("Berapa lama cuti melahirkan PNS dan PPPK?", "Tiga bulan untuk kelahiran anak pertama sampai ketiga. Bagi PNS, kelahiran anak keempat dan seterusnya memakai cuti besar."),
        ("Cuti apa yang dipakai PNS saat istri melahirkan?", "Cuti karena alasan penting, dengan melampirkan surat keterangan rawat inap. Lamanya paling lama 1 bulan dan ditetapkan pejabat yang berwenang memberikan cuti."),
        ("Apakah cuti bersama memotong cuti tahunan PNS?", "Tidak. Cuti bersama tidak mengurangi hak cuti tahunan pegawai ASN."),
    ])}</section>
<section><h2>Naskah dinas lainnya</h2>{daftar_isi(akar, kelompok=["Naskah dinas dan cuti ASN"], kecuali="kalkulator-cuti-asn/")}</section>"""
    return {"slug": "kalkulator-cuti-asn/", "judul": "Kalkulator Cuti ASN 2027: Hari Kerja dan Sisa Cuti | Suratku",
            "desk": "Hitung cuti PNS dan PPPK 2027 dalam hari kerja tanpa libur nasional, tanggal masuk kembali, dan sisa cuti. Ada contoh dan tanggal cuti untuk libur panjang.",
            "jenis": "alat", "skrip": "kalkulator-cuti", "alat": alat, "isi": isi}


def libur_tahun(th):
    return [(datetime.date.fromisoformat(t), j, n) for t, j, n in libur_dari_js() if t.startswith(str(th))]


def libur_panjang(th):
    """Rangkaian minimal 3 hari tidak bekerja berturut-turut (Sabtu, Minggu, libur nasional, cuti bersama)."""
    peta = {}
    for d, j, n in libur_tahun(th):
        peta.setdefault(d, []).append((j, n))
    def bebas(d):
        return d.weekday() >= 5 or d in peta
    hasil, d = [], datetime.date(th, 1, 1)
    while d.year == th:
        if bebas(d):
            awal = d
            while (d + datetime.timedelta(days=1)).year == th and bebas(d + datetime.timedelta(days=1)):
                d += datetime.timedelta(days=1)
            if (d - awal).days + 1 >= 3 and any(x in peta for x in (awal + datetime.timedelta(days=i) for i in range((d - awal).days + 1))):
                hasil.append((awal, d, [peta[x] for x in (awal + datetime.timedelta(days=i) for i in range((d - awal).days + 1)) if x in peta]))
        d += datetime.timedelta(days=1)
    return hasil


def hari_kerja_bulanan(th, sabtu=False):
    lib = {d for d, j, n in libur_tahun(th)}
    out = []
    for b in range(1, 13):
        d, n = datetime.date(th, b, 1), 0
        while d.month == b:
            if (d.weekday() < 5 or (sabtu and d.weekday() == 5)) and d not in lib:
                n += 1
            d += datetime.timedelta(days=1)
        out.append(n)
    return out


def rentang_id(a, b):
    if a.year != b.year:
        return f"{a.day} {BULAN_ID[a.month - 1]} {a.year}–{b.day} {BULAN_ID[b.month - 1]} {b.year}"
    if a.month == b.month:
        return f"{a.day}–{b.day} {BULAN_ID[a.month - 1]} {a.year}"
    return f"{a.day} {BULAN_ID[a.month - 1]}–{b.day} {BULAN_ID[b.month - 1]} {b.year}"


def h_kalender(akar):
    seg = lambda nama, label, pilihan: (f'<div class="medan"><span class="label" id="l-{nama}">{label}</span><div class="segmen" role="group" aria-labelledby="l-{nama}" data-segmen="{nama}">'
                                        + "".join(f'<button type="button" data-nilai="{v}" aria-pressed="false">{t}</button>' for v, t in pilihan) + "</div></div>")
    alat = f"""
<section class="editor alat-kalender" aria-labelledby="judul">
  <div class="editor-kepala">
    <h1 id="judul">Kalender 2027</h1>
    <p class="lede">Kalender 2027 lengkap dengan libur nasional dan cuti bersama. Pilih setahun dalam satu lembar atau satu bulan per lembar, lalu cetak, simpan PDF, atau unduh gambarnya.</p>
  </div>
  <form class="formulir" id="form-kalender" novalidate aria-label="Pengaturan kalender" onsubmit="return false">
    <fieldset class="grup"><legend>Tampilan</legend>
      {seg("tata", "Isi lembar", [("tahun", "Setahun"), ("bulan", "Per bulan")])}
      <div class="medan" id="k-wadah-bulan" hidden><label for="k-bulan">Bulan yang dilihat</label><select id="k-bulan"></select><p class="bantu">Saat dicetak, kedua belas bulan ikut tercetak.</p></div>
      {seg("arah", "Arah kertas", [("mendatar", "Mendatar"), ("tegak", "Tegak")])}
      <div class="medan"><label for="k-kertas">Ukuran kertas</label><select id="k-kertas"><option value="a4">A4 (210 x 297 mm)</option><option value="f4">F4 atau folio (215 x 330 mm)</option></select></div>
      {seg("mulai", "Minggu dimulai hari", [("minggu", "Minggu"), ("senin", "Senin")])}
      <div class="medan"><label for="k-judul">Judul</label><input type="text" id="k-judul" maxlength="60" autocomplete="off" placeholder="Kalender 2027"><p class="bantu">Misalnya nama kantor, sekolah, atau usaha.</p></div>
      <div class="medan"><label class="centang" for="k-pasaran"><input type="checkbox" id="k-pasaran"><span>Tampilkan pasaran Jawa (Legi, Pahing, Pon, Wage, Kliwon)</span></label></div>
    </fieldset>
  </form>
  <div class="panggung">
    <div class="map"><div class="lembar lembar-kalender" id="k-pratinjau" aria-live="polite"></div></div>
    <div class="aksi"><button type="button" class="tombol tombol-utama" id="k-cetak">Cetak atau simpan PDF</button><button type="button" class="tombol" id="k-png">Unduh gambar (PNG)</button></div>
    <p class="status" id="k-status" role="status" aria-live="polite"></p>
  </div>
</section>
<div id="area-cetak" aria-hidden="true"></div>"""
    daftar = libur_tahun(2027)
    baris = "".join(f"<tr><td>{tgl_id(d.isoformat())}</td><td>{html.escape(n)}</td><td>{'Cuti bersama' if j == 'cuti' else 'Libur nasional'}</td></tr>" for d, j, n in daftar)
    jl = sum(1 for _, j, _ in daftar if j == "libur")
    jc = sum(1 for _, j, _ in daftar if j == "cuti")
    panjang = libur_panjang(2027)
    def ket(isi):
        nama = []
        for lst in isi:
            for j, n in lst:
                t = ("cuti bersama " + n[len("Cuti bersama "):]) if j == "cuti" and n.startswith("Cuti bersama ") else n
                if t not in nama:
                    nama.append(t)
        return ", ".join(nama)
    li_panjang = "".join(f"<li><b>{rentang_id(a, b)}</b> ({(b - a).days + 1} hari): {html.escape(ket(isi))}</li>" for a, b, isi in panjang)
    hk5, hk6 = hari_kerja_bulanan(2027), hari_kerja_bulanan(2027, sabtu=True)
    baris_hk = "".join(f"<tr><td>{BULAN_ID[i]}</td><td>{hk5[i]}</td><td>{hk6[i]}</td></tr>" for i in range(12))
    isi = f"""
<section><h2>Libur nasional dan cuti bersama 2027</h2>
<p>Tahun 2027 punya {jl} hari libur nasional dan {jc} hari cuti bersama. Semuanya sudah ditandai di kalender di atas: merah untuk libur nasional dan jingga untuk cuti bersama.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Jenis</th></tr></thead><tbody>{baris}</tbody></table></div>
{sumber([("SKB 3 Menteri tentang Hari Libur Nasional dan Cuti Bersama Tahun 2027 (Kemensetneg)", SKB2027)])}</section>
<section><h2>Libur panjang 2027</h2>
<p>Rangkaian tiga hari atau lebih tanpa hari kerja, untuk kantor yang libur Sabtu dan Minggu:</p>
<ul>{li_panjang}</ul>
<p>Ingin libur lebih panjang? Lihat saran tanggal mengambil cuti tahunan di <a href="https://urusanku.id/hitungku/kalender-2027.html">kalender long weekend 2027 di Hitungku</a>.</p>
<p class="catatan">Cuti bersama untuk ASN ditetapkan dengan Keputusan Presiden, dan perusahaan swasta bisa menerapkannya berbeda. Periksa pengumuman instansi atau kantormu sebelum memesan tiket.</p></section>
<section><h2>Jumlah hari kerja 2027</h2>
<p>Hari kerja per bulan setelah dikurangi libur nasional dan cuti bersama yang jatuh pada hari kerja.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Bulan</th><th>5 hari kerja (Senin–Jumat)</th><th>6 hari kerja (Senin–Sabtu)</th></tr></thead><tbody>{baris_hk}<tr><th>Setahun</th><th>{sum(hk5)}</th><th>{sum(hk6)}</th></tr></tbody></table></div>
<p>Untuk menghitung lama cuti dan tanggal masuk kembali, gunakan <a href="{akar}kalkulator-cuti-asn/">kalkulator cuti ASN</a>.</p></section>
<section><h2>Cara mencetak kalender</h2>
<ol>
<li>Pilih setahun dalam satu lembar atau per bulan (12 lembar), arah kertas, dan ukuran kertas.</li>
<li>Ganti judul bila perlu, misalnya nama kantor atau sekolah.</li>
<li>Tekan <em>Cetak atau simpan PDF</em>. Di jendela cetak, pilih printer atau <em>Simpan sebagai PDF</em>, lalu pastikan ukuran kertas sama dan skala 100%.</li>
<li>Untuk dibagikan lewat WhatsApp atau media sosial, tekan <em>Unduh gambar (PNG)</em>.</li>
</ol></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah cuti bersama 2027 untuk ASN sudah pasti?", "Kalender ini mengikuti SKB 3 Menteri tentang hari libur nasional dan cuti bersama 2027. Untuk ASN, cuti bersama ditetapkan lagi dengan Keputusan Presiden. Bila ada perubahan, kalender ini akan disesuaikan."),
        ("Apakah kalender ini memuat tanggal Hijriah?", "Belum. Tanggal Hijriah di Indonesia bisa berbeda satu hari tergantung hasil rukyat dan sidang isbat, jadi kalender ini hanya menandai hari besar yang tanggalnya sudah ditetapkan pemerintah. Tanggal Hijriah dan jadwal puasa sunah ada di <a href=\"https://urusanku.id/hitungku/kalender-hijriah-2027.html\">kalender Hijriah 2027</a>."),
        ("Apa arti pasaran di kalender?", "Pasaran adalah siklus lima hari dalam penanggalan Jawa: Legi, Pahing, Pon, Wage, dan Kliwon. Gabungan hari dan pasaran disebut weton, misalnya 1 Januari 2027 jatuh pada Jumat Pon."),
        ("Bisakah dicetak di kertas F4 atau folio?", "Bisa. Pilih F4 di ukuran kertas, lalu pilih ukuran kertas yang sama di jendela cetak."),
    ])}</section>
<section><h2>Naskah dinas lainnya</h2>{daftar_isi(akar, kelompok=["Naskah dinas dan cuti ASN"], kecuali="kalender-2027/")}</section>"""
    return {"slug": "kalender-2027/", "judul": "Kalender 2027 Siap Cetak PDF dan PNG: Setahun atau Per Bulan, Lengkap Libur | Suratku",
            "desk": "Cetak kalender 2027 setahun dalam satu lembar atau per bulan di kertas A4 atau F4, lengkap dengan libur nasional, cuti bersama, dan pasaran Jawa. Simpan PDF atau gambar PNG, gratis.",
            "jenis": "alat", "skrip": "kalender", "alat": alat, "isi": isi}


TEMPLAT_HAL = [
    templat_halaman("surat-izin-tidak-masuk-kerja/", "izin-kerja", "Surat Izin Tidak Masuk Kerja: Contoh dan Buat Online | Suratku",
                    "Buat surat izin tidak masuk kerja karena sakit atau keperluan keluarga. Contoh langsung jadi, unduh PDF atau Word, gratis tanpa daftar.",
                    "Surat izin tidak masuk kerja", "Isi nama, alasan, dan tanggal izin. Pratinjau langsung jadi surat yang rapi, siap diunduh sebagai PDF atau Word, atau dikirim lewat WhatsApp.", isi_izin_kerja),
    templat_halaman("surat-izin-sekolah/", "izin-sekolah", "Surat Izin Sekolah dari Orang Tua: Contoh dan Buat Online | Suratku",
                    "Buat surat izin tidak masuk sekolah untuk wali kelas: sakit, berobat, atau acara keluarga. Unduh PDF atau Word, atau kirim lewat WhatsApp.",
                    "Surat izin sekolah", "Surat izin tidak masuk sekolah dari orang tua atau wali untuk wali kelas. Isi nama anak, kelas, dan alasan, lalu cetak atau kirim fotonya.", isi_izin_sekolah),
    templat_halaman("surat-kuasa/", "kuasa", "Surat Kuasa: Contoh dan Buat Online dengan Meterai | Suratku",
                    "Buat surat kuasa untuk mengambil ijazah, BPKB, paket, atau mengurus dokumen. Lengkap dengan tempat meterai, unduh PDF atau Word.",
                    "Surat kuasa", "Untuk mewakilkan urusan seperti mengambil ijazah, BPKB, atau paket. Isi data pemberi dan penerima kuasa, lalu unduh sebagai PDF atau Word.", isi_kuasa, wa=False),
    templat_halaman("surat-pernyataan/", "pernyataan", "Surat Pernyataan: Contoh untuk Lamaran Kerja dan Berkas | Suratku",
                    "Buat surat pernyataan untuk lamaran kerja, beasiswa, atau berkas administrasi. Pilih pernyataan umum atau tulis sendiri, lengkap dengan tempat meterai.",
                    "Surat pernyataan", "Pilih pernyataan yang umum dipakai untuk lamaran kerja atau berkas, atau tulis sendiri. Tempat meterai disiapkan di atas nama.", isi_pernyataan, wa=False),
    templat_halaman("surat-pengunduran-diri/", "resign", "Surat Pengunduran Diri (Resign): Contoh yang Sopan | Suratku",
                    "Buat surat pengunduran diri yang sopan: hari terakhir bekerja, ucapan terima kasih, dan serah terima. Unduh PDF atau Word, gratis.",
                    "Surat pengunduran diri", "Surat resign yang sopan dan jelas: hari terakhir bekerja, ucapan terima kasih, dan kesediaan membantu serah terima. Tinggal sesuaikan dengan datamu.", isi_resign),
    templat_halaman("surat-permohonan-cuti/", "cuti", "Surat Permohonan Cuti Kerja: Contoh dan Buat Online | Suratku",
                    "Buat surat permohonan cuti tahunan, menikah, atau alasan penting. Lama cuti dihitung otomatis lengkap dengan terbilang. Unduh PDF atau Word.",
                    "Surat permohonan cuti", "Lama cuti dihitung otomatis dari tanggal mulai dan selesai, lengkap dengan terbilang. Bisa ditambah kolom persetujuan atasan.", isi_cuti),
    templat_halaman("surat-keterangan/", "keterangan", "Surat Keterangan Kerja dan Domisili RT: Contoh | Suratku",
                    "Buat surat keterangan kerja dari perusahaan atau keterangan domisili dari RT, lengkap dengan kop surat, logo, dan nomor surat. Unduh PDF atau Word.",
                    "Surat keterangan", "Untuk perusahaan, pengurus RT, atau organisasi yang menerbitkan surat keterangan kerja, domisili, dan keterangan lain. Lengkap dengan kop surat dan logo.", isi_keterangan, wa=False),
    templat_halaman("surat-permohonan/", "permohonan", "Surat Permohonan: Contoh Resmi dan Pribadi | Suratku",
                    "Buat surat permohonan izin tempat, magang, atau bantuan dengan nomor surat, lampiran, dan hal. Dengan atau tanpa kop surat, unduh PDF atau Word.",
                    "Surat permohonan", "Permohonan izin tempat, magang, atau bantuan dengan nomor surat, lampiran, dan hal. Pakai kop organisasi, atau matikan kop untuk surat pribadi.", isi_permohonan, wa=False),
    templat_halaman("surat-undangan/", "undangan", "Surat Undangan Rapat dan Acara: Contoh | Suratku",
                    "Buat surat undangan rapat warga, rapat organisasi, atau acara. Hari dan tanggal ditulis otomatis, susunan acara jadi daftar bernomor.",
                    "Surat undangan", "Undangan rapat warga, rapat organisasi, atau acara. Hari dan tanggal ditulis otomatis dari kalender, susunan acara jadi daftar bernomor.", isi_undangan),
    templat_halaman("kuitansi/", "kuitansi", "Kuitansi Online: Buat Kuitansi dengan Terbilang | Suratku",
                    "Buat kuitansi pembayaran dengan terbilang otomatis dan tempat meterai untuk jumlah di atas Rp5 juta. Dua atau tiga kuitansi per halaman, unduh PDF.",
                    "Kuitansi online", "Tulis jumlahnya, terbilang langsung jadi. Tempat meterai muncul sendiri bila jumlahnya di atas Rp5 juta, dan satu halaman bisa memuat dua atau tiga kuitansi.", isi_kuitansi, wa=False),
    templat_halaman("nota/", "nota", "Nota Online: Buat Nota Penjualan Sederhana | Suratku",
                    "Buat nota penjualan: masukkan barang, banyak, dan harga. Total, potongan, uang muka, dan terbilang dihitung otomatis. Unduh PDF atau Word.",
                    "Nota penjualan", "Masukkan barang, banyak, dan harga. Jumlah, total, dan terbilang dihitung otomatis, lalu unduh sebagai PDF atau Word.", isi_nota, wa=False),
    templat_halaman("invoice/", "invoice", "Buat Invoice Online Gratis: PDF dan Word | Suratku",
                    "Buat invoice atau surat tagihan: jatuh tempo, potongan, PPN 12% x 11/12, uang muka, rekening tujuan, dan terbilang otomatis. Unduh PDF atau Word, tanpa daftar.",
                    "Invoice online", "Isi uraian dan harganya. Jatuh tempo, PPN, sisa tagihan, dan terbilang dihitung otomatis, lalu unduh sebagai PDF atau Word.", isi_invoice, wa=False),
    templat_halaman("cover-makalah/", "cover-makalah", "Cover Makalah: Contoh dan Buat Otomatis Word, PDF | Suratku",
                    "Buat cover makalah kuliah atau sekolah: judul, logo, dosen, nama dan NIM, sampai kampus dan tahun. Jarak otomatis pas satu halaman. Unduh Word atau PDF.",
                    "Cover makalah", "Isi judul, dosen, dan nama kelompoknya, lalu pasang logo. Jaraknya diatur sendiri supaya pas satu halaman, tinggal unduh Word atau PDF.", isi_cover_makalah, wa=False),
    templat_halaman("label-undangan/", "label-undangan", "Label Undangan 103 dan 121: Cetak Nama Otomatis | Suratku",
                    "Tempel daftar nama dari Excel, langsung jadi label undangan nomor 103 atau 121 siap cetak. Tanpa mail merge, bisa digeser per milimeter, unduh PDF atau Word.",
                    "Label undangan", "Tempel daftar nama tamu, langsung tersusun di lembar label 103 atau 121. Tidak perlu mail merge, dan letaknya bisa digeser per milimeter.", isi_label_undangan, wa=False),
    templat_halaman("nota-dinas/", "nota-dinas", "6 Contoh Nota Dinas dan Format Permendagri 1/2023 | Suratku",
                    "Contoh nota dinas persetujuan kegiatan, undangan rapat, laporan, permintaan data, pengadaan barang, dan surat tugas. Ubah isinya, unduh Word atau PDF.",
                    "Contoh nota dinas", "Pilih satu dari enam contoh isi, ubah seperlunya, lalu unduh sebagai Word atau PDF. Kepala nota dinas tersusun sesuai contoh Permendagri 1/2023.", isi_nota_dinas, wa=False),
    templat_halaman("telaahan-staf/", "telaahan-staf", "Telaahan Staf: Format dan Contoh Persoalan sampai Saran | Suratku",
                    "Buat telaahan staf enam bagian: persoalan, praanggapan, fakta-fakta yang mempengaruhi, analisis, kesimpulan, dan saran. Format Permendagri 1/2023, unduh PDF atau Word.",
                    "Telaahan staf", "Enam bagian telaahan staf dari persoalan sampai saran, dengan kepala naskah dan tanda tangan pejabat. Isi tiap bagian, susunannya dibuat otomatis.", isi_telaahan_staf, wa=False),
    templat_halaman("surat-tugas/", "surat-tugas", "Surat Tugas ASN: Format dan Contoh Surat Perintah Tugas | Suratku",
                    "Buat surat tugas atau surat perintah tugas: dasar, daftar pegawai (nama, pangkat, NIP, jabatan), dan tugas. Format Permendagri 1/2023, unduh PDF atau Word.",
                    "Surat tugas", "Dasar, pegawai yang ditugaskan, dan tugasnya tersusun sesuai contoh Permendagri 1/2023. Tambahkan pegawai sebanyak yang diperlukan.", isi_surat_tugas, wa=False),
    templat_halaman("laporan-perjalanan-dinas/", "laporan-perjalanan-dinas", "Laporan Hasil Perjalanan Dinas: Format dan Contoh | Suratku",
                    "Buat laporan hasil perjalanan dinas untuk SPJ: pendahuluan, kegiatan, hasil, kesimpulan dan saran, serta tanda tangan pelaksana. Unduh PDF atau Word.",
                    "Laporan hasil perjalanan dinas", "Susunan laporan dari pendahuluan sampai penutup, lengkap dengan waktu, tempat, dan pelaksana. Cocok untuk kelengkapan SPJ perjalanan dinas.", isi_laporan, wa=False),
    templat_halaman("notula-rapat/", "notula-rapat", "Notula Rapat: Format Notulen Dinas dan Contoh | Suratku",
                    "Buat notula rapat dinas: sidang/rapat, waktu, acara, pimpinan rapat, peserta, pembahasan, dan keputusan. Format Permendagri 1/2023, unduh PDF atau Word.",
                    "Notula rapat", "Catat jalannya rapat dari pembukaan sampai keputusan. Pimpinan rapat, peserta, dan tanda tangan tersusun sesuai contoh Permendagri 1/2023.", isi_notula, wa=False),
    templat_halaman("daftar-hadir/", "daftar-hadir", "Daftar Hadir Rapat dan Kegiatan: Siap Cetak | Suratku",
                    "Buat daftar hadir rapat atau kegiatan dengan kolom tanda tangan berselang-seling. Tempel nama dari Excel, judul tabel diulang tiap halaman. Unduh PDF atau Word.",
                    "Daftar hadir", "Kolom tanda tangan berselang-seling, judul tabel diulang di tiap halaman, dan nama peserta bisa ditempel dari Excel. Siap untuk SPJ kegiatan.", isi_daftar_hadir, wa=False),
    templat_halaman("kerangka-acuan-kerja/", "kak", "Kerangka Acuan Kerja (KAK/TOR) Kegiatan: Format dan Contoh | Suratku",
                    "Buat KAK atau TOR kegiatan pemerintah: identitas kegiatan, latar belakang, penerima manfaat, strategi pencapaian keluaran, kurun waktu, dan RAB otomatis. Unduh PDF atau Word.",
                    "Kerangka acuan kerja (KAK/TOR)", "Isi identitas kegiatan dan tiap bagian KAK. Rincian anggaran biaya dijumlah otomatis lengkap dengan terbilang, di dalam KAK atau sebagai lampiran.", isi_kak, wa=False),
    templat_halaman("rencana-anggaran-biaya/", "rab", "Rencana Anggaran Biaya (RAB) Kegiatan: Format dan Contoh | Suratku",
                    "Buat RAB kegiatan dengan volume seperti 40 orang x 2 hari, kelompok belanja, jumlah, dan terbilang otomatis, lengkap dengan tanda tangan. Unduh PDF atau Word.",
                    "Rencana anggaran biaya (RAB)", "Tulis uraian, volume, satuan, dan harga satuan. Jumlah per baris, per kelompok, dan keseluruhan dihitung otomatis, lengkap dengan terbilang.", isi_rab, wa=False),
    templat_halaman("formulir-cuti-asn/", "formulir-cuti", "Formulir Cuti PNS: Permintaan dan Pemberian Cuti BKN | Suratku",
                    "Isi formulir permintaan dan pemberian cuti PNS sesuai Peraturan BKN 24/2017. Jenis cuti dicentang, lama cuti dihitung tanpa libur dan cuti bersama. Unduh PDF atau Word.",
                    "Formulir cuti ASN", "Formulir permintaan dan pemberian cuti sesuai contoh Peraturan BKN 24/2017. Pilih jenis cuti dan tanggal; centang dan lama cuti terisi otomatis.", isi_formulir_cuti, wa=False),
]


TEMPLAT_HAL += janji.halaman(templat_halaman, faq)
TEMPLAT_HAL += lain.halaman(templat_halaman, faq)


# ---------------------------------------------------------------- halaman lain
def h_beranda(akar):
    tab = [("izin-kerja", "Surat izin kerja", "surat-izin-tidak-masuk-kerja/"), ("nota-dinas", "Nota dinas", "nota-dinas/"), ("kuasa", "Surat kuasa", "surat-kuasa/"), ("kuitansi", "Kuitansi", "kuitansi/")]
    tombol = "".join(f'<button type="button" data-contoh="{i}" data-nama="{n}" data-href="{akar}{s}" aria-pressed="false">{n}</button>' for i, n, s in tab)
    alat = f"""
<section class="pembuka" aria-labelledby="judul">
  <div>
    <h1 id="judul">Surat siap cetak, tinggal isi titik-titiknya</h1>
    <p class="lede">Pilih jenis surat, isi datanya, lalu unduh PDF atau Word. Gratis, tanpa daftar, dan isianmu tidak dikirim ke mana pun.</p>
    <div class="deret">
      <a class="tombol tombol-utama" href="{akar}surat-izin-tidak-masuk-kerja/">Buat surat izin kerja</a>
      <a class="tombol" href="{akar}kuitansi/">Buat kuitansi</a>
    </div>
    <ul class="janji">
      <li>Pratinjau berubah saat kamu mengetik, persis seperti hasil cetaknya.</li>
      <li>Unduh PDF atau Word (.docx), atau langsung cetak di kertas A4 dan F4.</li>
      <li>Tanda tangan bisa digambar dengan jari di layar HP.</li>
      <li>Isian tersimpan di perangkatmu sendiri, bukan di server.</li>
    </ul>
  </div>
  <div>
    <div class="contoh-pilih" role="group" aria-label="Pilih contoh surat">{tombol}</div>
    <div class="map"><div class="lembar" id="contoh-surat"><noscript><p style="padding:24px">Aktifkan JavaScript untuk melihat contoh surat.</p></noscript></div></div>
    <div class="contoh-bawah"><span>Contoh ini dibuat oleh editor yang sama dengan yang kamu pakai.</span><a id="contoh-tautan" href="{akar}surat-izin-tidak-masuk-kerja/">Buat surat izin kerja</a></div>
  </div>
</section>"""
    isi = f"""
<section class="isi-lebar" style="margin:0 auto"><h2>Pilih surat</h2>
<div class="cari-surat"><label for="cari-surat">Cari surat</label><input type="search" id="cari-surat" autocomplete="off" placeholder="Contoh: magang, RT, utang, SK panitia"><p id="cari-hasil" role="status" aria-live="polite"></p></div>
{daftar_isi(akar, cari=True)}</section>
<section><h2>Panduan singkat</h2>
<p>Belum yakin susunan surat resmi yang benar? Baca <a href="{akar}format-surat-resmi/">format surat resmi dan bagian-bagiannya</a>. Untuk surat kuasa, surat pernyataan, dan kuitansi bernilai besar, cek juga <a href="{akar}meterai/">kapan surat perlu meterai Rp10.000</a>.</p>
<p>Untuk ASN tersedia <a href="{akar}nota-dinas/">nota dinas</a>, <a href="{akar}surat-tugas/">surat tugas</a>, <a href="{akar}daftar-hadir/">daftar hadir</a>, dan <a href="{akar}formulir-cuti-asn/">formulir cuti</a> yang susunannya mengikuti Permendagri 1/2023 dan Peraturan BKN 24/2017. Untuk perencanaan kegiatan ada <a href="{akar}kerangka-acuan-kerja/">kerangka acuan kerja (KAK/TOR)</a> dan <a href="{akar}rencana-anggaran-biaya/">rencana anggaran biaya</a> yang dijumlah otomatis. Lama cuti dan tanggal masuk kembali bisa dihitung di <a href="{akar}kalkulator-cuti-asn/">kalkulator cuti ASN</a>, sedangkan angka kredit dan kenaikan pangkat ada di <a href="https://urusanku.id/pangkatku/" target="_blank" rel="noopener">Pangkatku</a>.</p>
<p>Perlu surat lamaran kerja? Surat lamaran dan CV ATS dibuat di <a href="https://urusanku.id/cvku/" target="_blank" rel="noopener">CVku</a>, sedangkan pas foto berlatar merah atau biru bisa dibuat di <a href="https://urusanku.id/pasfotoku/" target="_blank" rel="noopener">PasFotoku</a>.</p></section>"""
    return {"slug": "", "judul": "Suratku: Buat Surat Izin, Kuasa, Nota Dinas, dan Kuitansi Online Gratis",
            "desk": "Buat surat izin kerja, surat kuasa, surat pernyataan, nota dinas, surat tugas, formulir cuti PNS, daftar hadir, kuitansi, dan nota. Pratinjau langsung, unduh PDF atau Word, gratis.",
            "jenis": "situs", "skrip": "beranda", "alat": alat, "isi": isi}


def h_terbilang(akar):
    contoh = [100000, 150000, 250000, 500000, 750000, 1000000, 1500000, 2500000, 3500000, 5000000, 7500000, 10000000, 25000000, 100000000]
    baris = "".join(f"<tr><td>Rp{ribuan(n)}</td><td>{(terbilang(n) + ' rupiah').capitalize()}</td></tr>" for n in contoh)
    alat = f"""
<section class="alat-terbilang" aria-labelledby="judul">
  <h1 id="judul">Terbilang rupiah</h1>
  <p class="lede">Ketik angka, tulisan terbilangnya muncul dalam tiga gaya dan siap disalin ke kuitansi, cek, atau surat.</p>
  <p><label for="angka" class="sembunyi">Angka yang ingin ditulis</label>
  <input id="angka" type="text" inputmode="decimal" autocomplete="off" placeholder="Contoh: 1.500.000" value="1.500.000"></p>
  <p id="pesan-terbilang" aria-live="polite"></p>
  <div id="hasil-terbilang"></div>
  <p style="margin-top:16px"><a class="tombol" id="ke-kuitansi" data-dasar="{akar}kuitansi/" href="{akar}kuitansi/" hidden>Buat kuitansi dengan jumlah ini</a></p>
</section>"""
    isi = f"""
<section><h2>Aturan menulis terbilang</h2>
<ul>
<li>1.000 ditulis <em>seribu</em>, bukan <em>satu ribu</em>. Begitu juga 100 ditulis <em>seratus</em>.</li>
<li>Angka 11 sampai 19 memakai kata <em>belas</em>: sebelas, dua belas, sampai sembilan belas.</li>
<li>Bentuk baku adalah <em>miliar</em>, bukan <em>milyar</em>.</li>
<li>Di kuitansi dan cek, terbilang biasanya diapit tanda # agar tidak bisa ditambah, misalnya # Lima Juta Rupiah #.</li>
<li>Sen ditulis setelah rupiah: <em>seribu lima ratus rupiah lima puluh sen</em>.</li>
</ul></section>
<section><h2>Contoh terbilang yang sering dicari</h2>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Angka</th><th>Terbilang</th></tr></thead><tbody>{baris}</tbody></table></div></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bagaimana terbilang Rp1.500.000?", "Satu juta lima ratus ribu rupiah. Untuk juta tetap ditulis <em>satu juta</em>, berbeda dengan <em>seribu</em> dan <em>seratus</em>."),
        ("Bisakah menulis angka dengan koma?", "Bisa. Tulis 1.500,50 atau 1500.5, hasilnya seribu lima ratus rupiah lima puluh sen."),
        ("Berapa angka terbesar yang bisa ditulis?", "Sampai 999 triliun lebih, cukup untuk hampir semua keperluan kuitansi dan surat."),
    ])}</section>
<section><h2>Buat dokumennya sekalian</h2>{daftar_isi(akar, kelompok=["Uang dan jual beli"], kecuali="terbilang/")}</section>"""
    return {"slug": "terbilang/", "judul": "Terbilang Rupiah: Angka ke Huruf, Siap Disalin | Suratku",
            "desk": "Ubah angka menjadi terbilang rupiah, misalnya 1.500.000 menjadi satu juta lima ratus ribu rupiah. Tiga gaya penulisan, siap disalin ke kuitansi.",
            "jenis": "alat", "skrip": "halaman-terbilang", "alat": alat, "isi": isi}


def kepala_artikel(h1, lede):
    return f'<section class="isi" style="padding-top:40px;padding-bottom:0"><h1 id="judul">{h1}</h1><p class="lede">{lede}</p></section>'


def h_format(akar):
    isi = f"""
<section><h2>Bagian-bagian surat resmi</h2>
<ol>
<li><strong>Kop surat.</strong> Nama instansi, alamat, dan kontak, diakhiri garis tebal dan tipis. Surat pribadi tidak memakai kop.</li>
<li><strong>Nomor surat.</strong> Dipakai untuk arsip, misalnya 005/UND/XII/2026.</li>
<li><strong>Lampiran.</strong> Jumlah berkas yang disertakan, atau tanda hubung bila tidak ada.</li>
<li><strong>Hal.</strong> Pokok surat dalam beberapa kata.</li>
<li><strong>Tempat dan tanggal surat.</strong> Ditulis di kanan atas, misalnya Banjarmasin, 12 Desember 2026.</li>
<li><strong>Alamat tujuan.</strong> Diawali Yth. dan diakhiri alamat atau keterangan di tempat.</li>
<li><strong>Salam pembuka.</strong> Umumnya Dengan hormat,</li>
<li><strong>Isi surat.</strong> Paragraf pembuka berisi maksud, rincian bila perlu, lalu paragraf penutup.</li>
<li><strong>Tanda tangan.</strong> Jabatan, ruang tanda tangan, nama terang, dan NIP bila ada.</li>
<li><strong>Tembusan.</strong> Daftar pihak lain yang menerima salinan, bila ada.</li>
</ol></section>
<section><h2>Format nomor surat</h2>
<p>Banyak instansi memakai pola nomor urut, kode jenis atau unit, bulan dalam angka Romawi, dan tahun, dipisahkan garis miring.</p>
<div class="tabel-wadah"><table class="data"><thead><tr><th>Contoh</th><th>Artinya</th></tr></thead><tbody>
<tr><td>005/UND/XII/2026</td><td>Surat ke-5, kode undangan, bulan Desember, tahun 2026</td></tr>
<tr><td>045/SK-HRD/XII/2026</td><td>Surat keterangan ke-45 dari bagian personalia</td></tr>
<tr><td>012/RT.005/XII/2026</td><td>Surat ke-12 dari RT 005</td></tr>
</tbody></table></div>
<p>Bulan dalam angka Romawi: I Januari, II Februari, III Maret, IV April, V Mei, VI Juni, VII Juli, VIII Agustus, IX September, X Oktober, XI November, dan XII Desember.</p></section>
<section><h2>Penulisan tanggal, kertas, dan huruf</h2>
<ul>
<li>Tanggal ditulis dengan nama bulan, tanpa nol di depan: 5 Januari 2027, bukan 05-01-2027.</li>
<li>Kertas yang paling sering dipakai kantor di Indonesia adalah A4 (21 x 29,7 cm) dan F4 atau Folio (21,5 x 33 cm). Keduanya tersedia di setiap editor Suratku.</li>
<li>Huruf yang aman dan mudah dibaca: Times New Roman atau Arial ukuran 12 pt dengan jarak baris 1 sampai 1,5.</li>
</ul></section>
<section><h2>Mulai dari templat</h2>{daftar_isi(akar)}</section>"""
    return {"slug": "format-surat-resmi/", "judul": "Format Surat Resmi dan Bagian-bagiannya, dengan Contoh | Suratku",
            "desk": "Bagian-bagian surat resmi dari kop sampai tembusan, format nomor surat dengan bulan Romawi, penulisan tanggal, serta ukuran kertas A4 dan F4.",
            "jenis": "artikel", "skrip": None,
            "alat": kepala_artikel("Format surat resmi dan bagian-bagiannya", "Panduan singkat menyusun surat resmi, lengkap dengan contoh nomor surat dan penulisan tanggal."), "isi": isi}


def h_meterai(akar):
    isi = f"""
<section><h2>Tarif bea meterai</h2>
<p>Sejak 1 Januari 2021, bea meterai memakai satu tarif, yaitu Rp10.000, sesuai UU Nomor 10 Tahun 2020 tentang Bea Meterai.</p></section>
<section><h2>Dokumen yang dikenai bea meterai</h2>
<p>Pasal 3 ayat (1) menyebut dua kelompok: dokumen yang dibuat untuk menerangkan kejadian yang bersifat perdata, dan dokumen yang digunakan sebagai alat bukti di pengadilan. Dokumen perdata itu meliputi antara lain:</p>
<ul>
<li>surat perjanjian, surat keterangan, surat pernyataan, atau surat lain yang sejenis, beserta rangkapnya;</li>
<li>akta notaris dan akta pejabat pembuat akta tanah;</li>
<li>surat berharga dan dokumen lelang;</li>
<li>dokumen yang menyatakan jumlah uang lebih dari Rp5.000.000 yang menyebutkan penerimaan uang, atau berisi pengakuan bahwa utang sudah dilunasi.</li>
</ul>
<p>Karena itu kuitansi di atas Rp5 juta perlu meterai, sedangkan kuitansi di bawah jumlah itu tidak.</p></section>
<section><h2>Siapa yang menanggung</h2>
<p>Menurut Pasal 9, untuk dokumen yang dibuat sepihak, bea meterai terutang oleh pihak yang menerima dokumen. Untuk dokumen yang dibuat dua pihak atau lebih, masing-masing pihak menanggung bea meterai atas dokumen yang diterimanya.</p></section>
<section><h2>Meterai di Suratku</h2>
<p>Suratku tidak membuat meterai. Kotak bertuliskan Meterai Rp10.000 di surat hanya penanda tempat menempel meterai. Kotak itu muncul di surat kuasa, surat pernyataan, dan kuitansi, dan bisa dimatikan bila tidak diperlukan.</p>
{sumber([("UU Nomor 10 Tahun 2020 tentang Bea Meterai", UU_METERAI), ("Direktorat Jenderal Pajak: Bea Meterai", DJP_METERAI)])}
<p class="bantu">Halaman ini ringkasan umum, bukan nasihat hukum. Untuk keperluan tertentu, ikuti persyaratan dari pihak yang meminta dokumen.</p></section>
<section><h2>Surat yang sering bermeterai</h2>{daftar_isi(akar, kelompok=["Urusan pribadi dan organisasi", "Uang dan jual beli"])}</section>"""
    return {"slug": "meterai/", "judul": "Kapan Surat Perlu Meterai Rp10.000? Panduan UU Bea Meterai | Suratku",
            "desk": "Kapan surat kuasa, surat pernyataan, dan kuitansi perlu meterai Rp10.000, siapa yang menanggung, dan dasar hukumnya di UU Nomor 10 Tahun 2020.",
            "jenis": "artikel", "skrip": None,
            "alat": kepala_artikel("Kapan surat perlu meterai Rp10.000", "Ringkasan aturan bea meterai untuk surat sehari-hari: surat kuasa, surat pernyataan, surat keterangan, dan kuitansi."), "isi": isi}


def h_tentang(akar):
    isi = f"""
<section><p>Suratku dibuat untuk orang yang perlu surat rapi dengan cepat: karyawan yang izin sakit, orang tua yang mengizinkan anaknya, pengurus RT yang mengundang rapat, pemilik kios yang menulis kuitansi sewa, sampai ASN yang menyiapkan nota dinas, surat tugas, dan formulir cuti.</p>
<p>Naskah dinas di Suratku disusun mengikuti contoh dalam Permendagri 1/2023 dan Peraturan BKN 24/2017. Suratku bukan situs resmi pemerintah; periksa kembali ketentuan tata naskah dinas yang berlaku di instansimu.</p>
<p>Semua surat disusun langsung di peramban. Tata letak yang sama dipakai untuk pratinjau, PDF, dan cetak, jadi yang kamu lihat adalah yang kamu dapat. Berkas Word dibuat dengan huruf Times New Roman atau Arial supaya mudah disunting.</p>
<p>Huruf dokumen memakai turunan Liberation Fonts dengan lisensi SIL Open Font License, sedangkan tampilan situs memakai Courier Prime dan Public Sans. Rincian lisensinya ada di folder LISENSI di repositori situs ini.</p>
<p>Suratku gratis dan tanpa iklan. Bila bermanfaat, kamu bisa <a href="{SAWERIA}" target="_blank" rel="noopener">mendukung lewat Saweria</a>.</p></section>
<section><h2>Alat gratis lain</h2>{saudara_html()}</section>"""
    return {"slug": "tentang/", "judul": "Tentang Suratku", "desk": "Suratku adalah alat gratis untuk membuat surat izin, surat kuasa, naskah dinas, kuitansi, dan nota langsung di peramban.",
            "jenis": "artikel", "skrip": None, "alat": kepala_artikel("Tentang Suratku", "Alat gratis untuk membuat surat sehari-hari yang rapi."), "isi": isi}


def h_privasi(akar):
    isi = """
<section><ul>
<li>Isian formulir, tanda tangan, dan logo tidak dikirim ke server mana pun. Surat disusun langsung di perangkatmu.</li>
<li>Agar isian tidak hilang saat halaman dimuat ulang, Suratku menyimpannya di penyimpanan peramban perangkatmu sendiri. Hapus kapan saja dengan tombol Kosongkan isian, atau dengan menghapus data situs di pengaturan peramban.</li>
<li>Bila memakai HP atau komputer bersama, kosongkan isian setelah selesai.</li>
<li>Situs ini dihosting di GitHub Pages, yang dapat mencatat alamat IP pengunjung untuk keperluan keamanan layanannya.</li>
<li>Untuk mengetahui jumlah pengunjung dan fitur yang paling sering dipakai, situs ini mencatat statistik anonim lewat GoatCounter tanpa cookie: alamat halaman, situs perujuk, jenis peramban, lebar layar, dan perkiraan negara (alamat IP tidak disimpan). Isian, berkas, dan hasil tidak ikut dikirim. Bila halaman gagal berjalan, pesan galat teknisnya dicatat tanpa isianmu. Kalau kamu menekan tombol suka atau mengirim masukan, pilihan dan tulisanmu disimpan bersama alamat halaman dan jenis perangkat di Google Sheets milik pembuat situs. Nama atau kontak hanya ada bila kamu menulisnya.</li>
<li>Tombol Kirim lewat WhatsApp membuka aplikasi WhatsApp dengan teks surat; teks itu baru terkirim setelah kamu menekan kirim di WhatsApp.</li>
</ul></section>"""
    return {"slug": "privasi/", "judul": "Privasi | Suratku", "desk": "Isian dan tanda tangan di Suratku tidak dikirim ke server. Begini cara data disimpan di perangkatmu.",
            "jenis": "artikel", "skrip": None, "alat": kepala_artikel("Privasi", "Ringkas: isian suratmu tetap di perangkatmu."), "isi": isi}


HALAMAN = [h_beranda] + TEMPLAT_HAL + [h_kalkulator_cuti, h_kalender, h_terbilang, h_format, h_meterai, h_tentang, h_privasi]


# ---------------------------------------------------------------- kerangka
def kaki(akar):
    def lst(items):
        return "".join(f'<li><a href="{akar}{s}">{n}</a></li>' for s, n in items)
    surat = lst([(s, n) for g in ("Izin dan pekerjaan", "Urusan pribadi dan organisasi") for s, _, n, _ in DAFTAR[g]])
    dinas = lst([(s, n) for s, _, n, _ in DAFTAR["Naskah dinas dan cuti ASN"] + DAFTAR["Perencanaan kegiatan"]])
    janji_li = lst([(s, n) for s, _, n, _ in DAFTAR["Perjanjian dan pernyataan"]])
    uang = lst([(s, n) for s, _, n, _ in DAFTAR["Uang dan usaha"]] + [("format-surat-resmi/", "Format surat resmi"), ("meterai/", "Kapan perlu meterai")])
    saudara = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{n}: {d[0].lower() + d[1:]}</a></li>' for u, n, d in SAUDARA)
    return f"""
<footer class="kaki">
  <div class="kaki-dalam">
    <div><h2>Surat</h2><ul>{surat}</ul></div>
    <div><h2>Perjanjian dan pernyataan</h2><ul>{janji_li}</ul></div>
    <div><h2>Naskah dinas, cuti, dan KAK</h2><ul>{dinas}</ul></div>
    <div><h2>Uang dan panduan</h2><ul>{uang}</ul></div>
    <div><h2>Alat lain</h2><ul>{saudara}</ul></div>
    <div><h2>Suratku</h2><p>Gratis, tanpa iklan, dan isianmu tetap di perangkatmu.</p><ul><li><a href="{akar}tentang/">Tentang</a></li><li><a href="{akar}privasi/">Privasi</a></li><li><a href="{SAWERIA}" target="_blank" rel="noopener">Dukung di Saweria</a></li></ul></div>
  </div>
<p class="pembuat" style="margin:0;padding:6px 20px 26px;text-align:center;font-size:.92em">Bagian dari <a href="https://urusanku.id/">Urusanku</a>. <span style="white-space:nowrap">Created by <b>Rahmat Ridhatullah</b></span></p></footer>"""


def ld(h, url):
    data = [{"@context": "https://schema.org", "@type": "WebApplication" if h["jenis"] == "alat" else "WebSite" if h["jenis"] == "situs" else "WebPage",
             "name": h["judul"].split(" | ")[0].split(": ")[0], "url": url, "description": h["desk"], "inLanguage": "id"}]
    if h["jenis"] == "alat":
        data[0].update({"applicationCategory": "BusinessApplication", "operatingSystem": "Web, Android, iOS",
                        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "IDR"}, "isAccessibleForFree": True})
    if h["slug"]:
        data.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Suratku", "item": SITUS},
            {"@type": "ListItem", "position": 2, "name": h["judul"].split(" | ")[0].split(": ")[0], "item": url}]})
    return json.dumps(data if len(data) > 1 else data[0], ensure_ascii=False)


def halaman(fn):
    probe = fn("")
    akar = "../" * probe["slug"].count("/")
    h = fn(akar)
    url = SITUS + h["slug"]
    nav = "".join(f'<a href="{akar}{s}"{" aria-current=\"page\"" if s == h["slug"] else ""}>{n}</a>' for s, n in NAV)
    cfg = json.dumps({"templat": h.get("templat"), "font": f"{akar}assets/fonts/dok/", "vfont": V["font"], "sw": f"{akar}sw.js"}, ensure_ascii=False)
    # halaman tanpa skrip tetap memuat statistik kunjungan anonim (GoatCounter, lihat /alatku/assets/stat.js)
    # templat perjanjian dimuat lebih dulu supaya sudah terdaftar saat app.js berjalan
    paket = "templat-janji" if h.get("templat") in janji.BARU else "templat-lain" if h.get("templat") in lain.BARU else ""
    awal = f'<script type="module" src="{akar}assets/js/{paket}.js?v={V[paket]}"></script>\n' if paket else ""
    skrip = awal + f'<script type="module" src="{akar}assets/js/{h["skrip"]}.js?v={V[h["skrip"]]}"></script>' if h["skrip"] else '<script src="/alatku/assets/stat.js?v=1" async></script>'
    pramuat = (f'<link rel="preload" href="{akar}assets/fonts/dok/sr.woff2" as="font" type="font/woff2" crossorigin>'
               f'<link rel="modulepreload" href="{akar}assets/js/mesin.js?v={V["mesin"]}">') if h["skrip"] in ("app", "beranda") else ""
    return h["slug"], f"""<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(h["judul"])}</title>
<meta name="description" content="{html.escape(h["desk"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#233A8E">
<link rel="icon" href="{akar}assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{akar}assets/img/ikon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{akar}assets/img/ikon-180.png">
<link rel="manifest" href="{akar}manifest.webmanifest">
<link rel="preload" href="{akar}assets/fonts/ui/courier-prime-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{akar}assets/fonts/ui/public-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
{pramuat}
<link rel="stylesheet" href="{akar}assets/css/style.css?v={V['css']}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Suratku">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="{html.escape(h["judul"].split(" | ")[0])}">
<meta property="og:description" content="{html.escape(h["desk"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITUS}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld(h, url)}</script>
</head>
<body>
<a class="lewati" href="#isi-utama">Langsung ke isi</a>
<header class="kepala-situs">
  <a class="merek" href="{akar}">{LOGO}<span>Suratku</span></a>
  <nav class="navigasi" aria-label="Menu utama">{nav}</nav>
</header>
<main id="isi-utama">
{h["alat"]}
<div class="isi">
{h["isi"]}
<section>
  <h2>Alat gratis lainnya</h2>
  {saudara_html()}
</section>
</div>
</main>
{kaki(akar)}
<script type="application/json" id="cfg">{cfg}</script>
{skrip}
</body>
</html>
"""


HANYA = sys.argv[1:]


def tanpa_versi(t):
    return re.sub(r"\?v=[0-9a-f]{10}|\"vfont\": \"[0-9a-f]{10}\"", "", t)


def bangun():
    slugs, lastmod, berubah = [], {}, []
    try:
        lama = dict(re.findall(r"<loc>" + re.escape(SITUS) + r"([^<]*)</loc><lastmod>([^<]+)</lastmod>", baca("sitemap.xml")))
    except FileNotFoundError:
        lama = {}
    for fn in HALAMAN:
        slug, isi = halaman(fn)
        slugs.append(slug)
        p = slug + "index.html"
        # Halaman yang hanya berbeda ?v= dibiarkan: GitHub Pages mengabaikan ?v=, jadi tidak perlu diunggah ulang.
        ada = os.path.exists(os.path.join(AKAR, p))
        if ada and ((HANYA and slug not in HANYA) or tanpa_versi(baca(p)) == tanpa_versi(isi)):
            lastmod[slug] = lama.get(slug, HARI_INI)
            continue
        tulis(p, isi)
        lastmod[slug] = HARI_INI
        berubah.append(slug or "beranda")
    print("isi berubah:", ", ".join(berubah) or "tidak ada")

    akar = "/suratku/"
    tulis("404.html", f"""<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Halaman tidak ditemukan | Suratku</title><meta name="robots" content="noindex">
<link rel="icon" href="{akar}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{akar}assets/css/style.css?v={V['css']}"></head>
<body><header class="kepala-situs"><a class="merek" href="{akar}">{LOGO}<span>Suratku</span></a></header>
<main class="isi" style="padding-top:56px"><h1>Halaman ini tidak ada</h1>
<p class="lede">Mungkin tautannya salah ketik atau halamannya sudah dipindah.</p>
<p><a class="tombol tombol-utama" href="{akar}">Lihat semua surat</a></p></main></body></html>
""")
    tulis("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
        f"  <url><loc>{SITUS}{s}</loc><lastmod>{lastmod[s]}</lastmod></url>\n" for s in slugs) + "</urlset>\n")
    tulis("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITUS}sitemap.xml\n")
    tulis("manifest.webmanifest", json.dumps({
        "name": "Suratku: surat dan kuitansi siap cetak", "short_name": "Suratku", "lang": "id",
        "description": "Buat surat izin, surat kuasa, nota dinas, formulir cuti, kuitansi, dan nota. Unduh PDF atau Word.",
        "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#FFFFFF", "theme_color": "#233A8E",
        "icons": [{"src": "assets/img/ikon-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": "assets/img/ikon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "assets/img/ikon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    }, ensure_ascii=False, indent=2))
    js = [f"assets/js/{n}.js?v={V[n]}" for n in URUT]
    fonts = [f"assets/fonts/ui/{f}" for f in ("courier-prime-latin-400-normal.woff2", "courier-prime-latin-700-normal.woff2", "public-sans-latin-wght-normal.woff2")]
    fonts += [f"assets/fonts/dok/{k}.woff2" for k in ("sr", "sb", "si", "ar", "ab", "ai")] + [f"assets/fonts/dok/{k}.ttf?v={V['font']}" for k in ("sr", "sb", "si", "ar", "ab", "ai")]
    inti = ["./", f"assets/css/style.css?v={V['css']}", "assets/img/favicon.svg", "manifest.webmanifest"] + js + fonts
    tulis("sw.js", baca("_src/sw.template.js").replace("__VERSI__", VERSI_SITUS).replace("__INTI__", json.dumps(inti)))
    print(f"{len(slugs)} halaman, versi {VERSI_SITUS}")


if __name__ == "__main__":
    bangun()
