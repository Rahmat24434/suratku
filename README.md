# Suratku

https://urusanku.id/suratku/

Buat surat izin kerja, surat izin sekolah, surat kuasa, surat pernyataan, surat pengunduran diri, surat permohonan cuti, surat keterangan, surat permohonan, surat undangan, kuitansi, nota, surat perjanjian (sewa, utang piutang, jual beli, kerja sama, damai), berita acara serah terima, penawaran harga, purchase order, surat jalan, dan slip gaji. Pratinjau langsung, unduh PDF atau Word (.docx), cetak, atau salin teks untuk WhatsApp. Semua berjalan di peramban; isian tidak dikirim ke server.

Untuk usaha, sekolah, dan undangan: invoice (faktur tagihan) dengan logo, cover makalah, dan label undangan tom & jerry 103, 107, dan 121 dari daftar nama.

Untuk ASN: nota dinas, telaahan staf, surat tugas, laporan hasil perjalanan dinas, notula rapat, daftar hadir (susunan mengikuti contoh Permendagri 1/2023), formulir permintaan dan pemberian cuti (contoh Peraturan BKN 24/2017), serta kalkulator cuti yang menghitung hari kerja tanpa libur nasional dan cuti bersama. Bukan situs resmi pemerintah.

Situs statis untuk GitHub Pages, tanpa server dan tanpa iklan. Dukung lewat [Saweria](https://saweria.co/raditsalju).

## Membangun ulang

```
python3 _src/build.py     # halaman, sitemap, manifest, dan service worker
python3 _src/gambar.py    # ikon dan og.png (perlu Playwright)
```

- `assets/js/mesin.js`: tata letak dokumen, pratinjau SVG, dan penulis PDF.
- `assets/js/docx.js`: penulis berkas Word.
- `assets/js/templat.js`: isian dan susunan setiap jenis surat.
- `assets/js/templat-janji.js`: surat perjanjian, serah terima, dan dokumen usaha; hanya dimuat di halamannya. Isi halamannya di `_src/janji.py`.
- `assets/js/libur.js`: libur nasional dan cuti bersama untuk kalkulator dan formulir cuti.
- `_src/fonts.py`: subset huruf dokumen (Liberation, SIL OFL) dan tabel lebar huruf.

Lisensi huruf ada di folder `LISENSI`.
