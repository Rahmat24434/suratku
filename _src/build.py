#!/usr/bin/env python3
"""Membangun situs statis Suratku (GitHub Pages: rahmat24434.github.io/suratku/).

Jalankan dari akar repo:  python3 _src/build.py
Halaman dibuat dari daftar HALAMAN di bawah; aset diberi nomor versi dari isi berkasnya.
"""
import hashlib, html, json, os, re, datetime

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITUS = "https://rahmat24434.github.io/suratku/"
SAWERIA = "https://saweria.co/raditsalju"
HARI_INI = datetime.date.today().isoformat()

SAUDARA = [
    ("https://rahmat24434.github.io/cvku/", "CVku", "Buat CV ATS dan surat lamaran kerja"),
    ("https://rahmat24434.github.io/pasfotoku/", "PasFotoku", "Ganti latar pas foto merah atau biru"),
    ("https://rahmat24434.github.io/alatku/", "Alatku", "Kompres PDF dan foto, ubah ukuran gambar"),
    ("https://rahmat24434.github.io/hitungku/", "Hitungku", "Kalkulator gaji, PPh 21, dan THR"),
    ("https://rahmat24434.github.io/siapcpns/", "SiapCPNS", "Latihan soal dan simulasi CAT"),
    ("https://rahmat24434.github.io/psikotesku/", "Psikotesku", "Latihan psikotes Kraepelin dan Pauli"),
    ("https://rahmat24434.github.io/tanahku/", "Tanahku", "Hitung luas tanah dan satuan daerah"),
]

# sumber hukum yang dikutip di halaman
UU_METERAI = "https://jdih.setkab.go.id/PUUdoc/176264/UU_Nomor_10_Tahun_2020.pdf"
DJP_METERAI = "https://pajak.go.id/id/bea-meterai"
PP35 = "https://peraturan.go.id/files3/pp-no-35-tahun-2021_asli.pdf"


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
URUT = ["metrik", "angka", "mesin", "templat", "docx", "app", "beranda", "halaman-terbilang"]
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

NAV = [("", "Semua surat"), ("kuitansi/", "Kuitansi"), ("terbilang/", "Terbilang"), ("format-surat-resmi/", "Format surat resmi")]

# slug, id templat, nama di daftar, keterangan singkat
DAFTAR = {
    "Izin dan pekerjaan": [
        ("surat-izin-tidak-masuk-kerja/", "izin-kerja", "Surat izin tidak masuk kerja", "Sakit atau keperluan keluarga"),
        ("surat-izin-sekolah/", "izin-sekolah", "Surat izin sekolah", "Dari orang tua untuk wali kelas"),
        ("surat-permohonan-cuti/", "cuti", "Surat permohonan cuti", "Lama cuti dihitung otomatis"),
        ("surat-pengunduran-diri/", "resign", "Surat pengunduran diri", "Resign dengan sopan"),
    ],
    "Urusan pribadi dan organisasi": [
        ("surat-kuasa/", "kuasa", "Surat kuasa", "Ambil ijazah, BPKB, atau paket"),
        ("surat-pernyataan/", "pernyataan", "Surat pernyataan", "Untuk lamaran kerja dan berkas"),
        ("surat-keterangan/", "keterangan", "Surat keterangan", "Kerja, domisili dari RT, dan lainnya"),
        ("surat-permohonan/", "permohonan", "Surat permohonan", "Izin tempat, magang, bantuan"),
        ("surat-undangan/", "undangan", "Surat undangan", "Rapat warga dan acara organisasi"),
    ],
    "Uang dan jual beli": [
        ("kuitansi/", "kuitansi", "Kuitansi", "Terbilang dan meterai otomatis"),
        ("nota/", "nota", "Nota penjualan", "Total dan terbilang dihitung sendiri"),
        ("terbilang/", None, "Terbilang rupiah", "Angka jadi tulisan, siap disalin"),
    ],
}


def daftar_isi(akar, kelompok=None, kecuali=None):
    out = []
    for judul, isi in DAFTAR.items():
        if kelompok and judul not in kelompok:
            continue
        li = "".join(f'<li><a href="{akar}{s}"><span class="nama">{n}</span><span class="titik" aria-hidden="true"></span><span class="ket">{k}</span></a></li>'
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
        ("Surat resign juga butuh CV baru?", f"Kalau sedang menyiapkan lamaran berikutnya, CV ATS bisa dibuat di <a href=\"https://rahmat24434.github.io/cvku/\" target=\"_blank\" rel=\"noopener\">CVku</a>."),
    ])}</section>"""


def isi_cuti(akar):
    return f"""
<section><h2>Hak cuti tahunan</h2>
<p>UU Ketenagakerjaan, sebagaimana diubah oleh UU Cipta Kerja, mewajibkan pengusaha memberi cuti tahunan paling sedikit 12 hari kerja setelah pekerja bekerja 12 bulan secara terus-menerus. Cara mengambilnya diatur dalam perjanjian kerja, peraturan perusahaan, atau perjanjian kerja bersama.</p></section>
<section><h2>Menghitung lama cuti</h2>
<p>Suratku menghitung hari Senin sampai Jumat di antara tanggal mulai dan tanggal selesai, lalu menuliskannya lengkap dengan terbilang, misalnya 3 (tiga) hari kerja. Bila kantormu masuk hari Sabtu, pilih hitungan Senin sampai Sabtu. Hari libur nasional tidak dikurangi otomatis, jadi periksa lagi angkanya bila cutimu melewati tanggal merah.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah ada kolom tanda tangan atasan?", "Bisa. Centang <em>Tambah kolom persetujuan atasan</em>, maka kolom Menyetujui muncul di sebelah kiri tanda tanganmu."),
        ("Apakah templat ini untuk ASN?", "Templat ini untuk karyawan swasta dan organisasi. Pegawai negeri memakai formulir cuti sesuai ketentuan kepegawaian di instansinya."),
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
]


# ---------------------------------------------------------------- halaman lain
def h_beranda(akar):
    tab = [("izin-kerja", "Surat izin kerja", "surat-izin-tidak-masuk-kerja/"), ("kuasa", "Surat kuasa", "surat-kuasa/"), ("kuitansi", "Kuitansi", "kuitansi/")]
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
<section class="isi-lebar" style="margin:0 auto"><h2>Pilih surat</h2>{daftar_isi(akar)}</section>
<section><h2>Panduan singkat</h2>
<p>Belum yakin susunan surat resmi yang benar? Baca <a href="{akar}format-surat-resmi/">format surat resmi dan bagian-bagiannya</a>. Untuk surat kuasa, surat pernyataan, dan kuitansi bernilai besar, cek juga <a href="{akar}meterai/">kapan surat perlu meterai Rp10.000</a>.</p>
<p>Perlu surat lamaran kerja? Surat lamaran dan CV ATS dibuat di <a href="https://rahmat24434.github.io/cvku/" target="_blank" rel="noopener">CVku</a>, sedangkan pas foto berlatar merah atau biru bisa dibuat di <a href="https://rahmat24434.github.io/pasfotoku/" target="_blank" rel="noopener">PasFotoku</a>.</p></section>"""
    return {"slug": "", "judul": "Suratku: Buat Surat Izin, Kuasa, Kuitansi, dan Nota Online Gratis",
            "desk": "Buat surat izin kerja, surat izin sekolah, surat kuasa, surat pernyataan, surat resign, kuitansi, dan nota. Pratinjau langsung, unduh PDF atau Word, gratis.",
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
<section><p>Suratku dibuat untuk orang yang perlu surat rapi dengan cepat: karyawan yang izin sakit, orang tua yang mengizinkan anaknya, pengurus RT yang mengundang rapat, sampai pemilik kios yang menulis kuitansi sewa.</p>
<p>Semua surat disusun langsung di peramban. Tata letak yang sama dipakai untuk pratinjau, PDF, dan cetak, jadi yang kamu lihat adalah yang kamu dapat. Berkas Word dibuat dengan huruf Times New Roman atau Arial supaya mudah disunting.</p>
<p>Huruf dokumen memakai turunan Liberation Fonts dengan lisensi SIL Open Font License, sedangkan tampilan situs memakai Courier Prime dan Public Sans. Rincian lisensinya ada di folder LISENSI di repositori situs ini.</p>
<p>Suratku gratis dan tanpa iklan. Bila bermanfaat, kamu bisa <a href="{SAWERIA}" target="_blank" rel="noopener">mendukung lewat Saweria</a>.</p></section>
<section><h2>Alat gratis lain</h2>{saudara_html()}</section>"""
    return {"slug": "tentang/", "judul": "Tentang Suratku", "desk": "Suratku adalah alat gratis untuk membuat surat izin, surat kuasa, kuitansi, dan nota langsung di peramban.",
            "jenis": "artikel", "skrip": None, "alat": kepala_artikel("Tentang Suratku", "Alat gratis untuk membuat surat sehari-hari yang rapi."), "isi": isi}


def h_privasi(akar):
    isi = """
<section><ul>
<li>Isian formulir, tanda tangan, dan logo tidak dikirim ke server mana pun. Surat disusun langsung di perangkatmu.</li>
<li>Agar isian tidak hilang saat halaman dimuat ulang, Suratku menyimpannya di penyimpanan peramban perangkatmu sendiri. Hapus kapan saja dengan tombol Kosongkan isian, atau dengan menghapus data situs di pengaturan peramban.</li>
<li>Bila memakai HP atau komputer bersama, kosongkan isian setelah selesai.</li>
<li>Situs ini dihosting di GitHub Pages, yang dapat mencatat alamat IP pengunjung untuk keperluan keamanan layanannya.</li>
<li>Tombol Kirim lewat WhatsApp membuka aplikasi WhatsApp dengan teks surat; teks itu baru terkirim setelah kamu menekan kirim di WhatsApp.</li>
</ul></section>"""
    return {"slug": "privasi/", "judul": "Privasi | Suratku", "desk": "Isian dan tanda tangan di Suratku tidak dikirim ke server. Begini cara data disimpan di perangkatmu.",
            "jenis": "artikel", "skrip": None, "alat": kepala_artikel("Privasi", "Ringkas: isian suratmu tetap di perangkatmu."), "isi": isi}


HALAMAN = [h_beranda] + TEMPLAT_HAL + [h_terbilang, h_format, h_meterai, h_tentang, h_privasi]


# ---------------------------------------------------------------- kerangka
def kaki(akar):
    def lst(items):
        return "".join(f'<li><a href="{akar}{s}">{n}</a></li>' for s, n in items)
    surat = lst([(s, n) for g in ("Izin dan pekerjaan", "Urusan pribadi dan organisasi") for s, _, n, _ in DAFTAR[g]])
    uang = lst([(s, n) for s, _, n, _ in DAFTAR["Uang dan jual beli"]] + [("format-surat-resmi/", "Format surat resmi"), ("meterai/", "Kapan perlu meterai")])
    saudara = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{n}: {d[0].lower() + d[1:]}</a></li>' for u, n, d in SAUDARA)
    return f"""
<footer class="kaki">
  <div class="kaki-dalam">
    <div><h2>Surat</h2><ul>{surat}</ul></div>
    <div><h2>Uang dan panduan</h2><ul>{uang}</ul></div>
    <div><h2>Alat lain</h2><ul>{saudara}</ul></div>
    <div><h2>Suratku</h2><p>Gratis, tanpa iklan, dan isianmu tetap di perangkatmu.</p><ul><li><a href="{akar}tentang/">Tentang</a></li><li><a href="{akar}privasi/">Privasi</a></li><li><a href="{SAWERIA}" target="_blank" rel="noopener">Dukung di Saweria</a></li></ul></div>
  </div>
</footer>"""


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
    skrip = f'<script type="module" src="{akar}assets/js/{h["skrip"]}.js?v={V[h["skrip"]]}"></script>' if h["skrip"] else ""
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


def bangun():
    slugs = []
    for fn in HALAMAN:
        slug, isi = halaman(fn)
        tulis(slug + "index.html", isi)
        slugs.append(slug)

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
        f"  <url><loc>{SITUS}{s}</loc><lastmod>{HARI_INI}</lastmod></url>\n" for s in slugs) + "</urlset>\n")
    tulis("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITUS}sitemap.xml\n")
    tulis("manifest.webmanifest", json.dumps({
        "name": "Suratku: surat dan kuitansi siap cetak", "short_name": "Suratku", "lang": "id",
        "description": "Buat surat izin, surat kuasa, kuitansi, dan nota. Unduh PDF atau Word.",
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
