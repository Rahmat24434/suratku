// Antarmuka editor Suratku: formulir dibuat dari templat, pratinjau diperbarui saat mengetik,
// lalu surat diunduh sebagai PDF atau Word, dicetak, atau disalin sebagai teks. Semua berjalan di perangkat.
import { TEMPLAT, BAWAAN_TAMPILAN, marginTemplat } from './templat.js?v=857dc0b157';
import { tataLetak, keSVG, kePDF, keTeks, KERTAS, CM } from './mesin.js?v=588f899cf4';
import { keDocx } from './docx.js?v=7a080f4e4f';
import { bacaUang, rupiah, terbilangRupiah, isoHariIni, isoHariKerja, ribuan, bacaVolume } from './angka.js?v=d1a9417f25';

const cfg = JSON.parse(document.getElementById('cfg').textContent);
const T = TEMPLAT[cfg.templat];
const KUNCI = 'suratku:v1:' + cfg.templat;
const $ = (s, r = document) => r.querySelector(s);

function el(tag, attr = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else e.setAttribute(k, v);
  }
  for (const a of anak.flat()) if (a != null) e.append(a.nodeType ? a : document.createTextNode(String(a)));
  return e;
}

// ---------------------------------------------------------------- keadaan
const semuaMedan = T.kelompok.flatMap((g) => g.medan);
const kartuKosong = (m) => Object.fromEntries(m.kolom.map(([k]) => [k, '']));
function nilaiContoh(m) {
  if (m.jenis === 'tanggal') return m.kerja ? isoHariKerja(Number(m.contoh) || 0) : isoHariIni(Number(m.contoh) || 0);
  if (m.jenis === 'barang') return JSON.parse(JSON.stringify(m.contoh || [{ nama: '', qty: '', satuan: '', harga: '' }]));
  if (m.jenis === 'kartu') return JSON.parse(JSON.stringify(m.contoh && m.contoh.length ? m.contoh : [kartuKosong(m)]));
  if (m.jenis === 'centang') return !!m.contoh;
  if (m.jenis === 'cepat' || m.jenis === 'ttd' || m.jenis === 'logo') return undefined;
  return m.contoh == null ? '' : m.contoh;
}
function keadaanContoh() {
  const nilai = {};
  for (const m of semuaMedan) { const x = nilaiContoh(m); if (x !== undefined) nilai[m.id] = x; }
  return nilai;
}
let S = { nilai: keadaanContoh(), tampilan: { ...BAWAAN_TAMPILAN, ...(T.tampilan || {}) }, gambar: { ttd: null, logo: null }, diubah: {} };
try {
  const simpan = JSON.parse(localStorage.getItem(KUNCI) || 'null');
  if (simpan && simpan.nilai) {
    S.nilai = { ...S.nilai, ...simpan.nilai };
    S.tampilan = { ...S.tampilan, ...(simpan.tampilan || {}) };
    S.gambar = { ...S.gambar, ...(simpan.gambar || {}) };
    S.diubah = simpan.diubah || {};
    // tanggal yang tidak pernah diubah ikut bergeser ke hari ini
    for (const m of semuaMedan) if (m.jenis === 'tanggal' && !S.diubah[m.id]) S.nilai[m.id] = nilaiContoh(m);
  }
} catch (e) { /* penyimpanan tidak tersedia */ }
// isian titipan dari halaman lain di Suratku (misalnya kalkulator cuti), dipakai sekali lalu dihapus
try {
  const kunciTitip = 'suratku:titip:' + cfg.templat;
  const titip = JSON.parse(localStorage.getItem(kunciTitip) || 'null');
  localStorage.removeItem(kunciTitip);
  if (titip && titip.nilai && Date.now() - (titip.waktu || 0) < 864e5) {
    for (const [k, x] of Object.entries(titip.nilai)) if (semuaMedan.some((m) => m.id === k)) { S.nilai[k] = x; S.diubah[k] = true; }
    setTimeout(() => { simpan(); status('Isian dari ' + (titip.asal || 'kalkulator cuti') + ' sudah dimasukkan. Periksa lalu lengkapi data lainnya.'); }, 0);
  }
} catch (e) { /* penyimpanan tidak tersedia */ }
const param = new URLSearchParams(location.search);
for (const m of semuaMedan) if (param.has(m.id) && m.jenis !== 'barang' && m.jenis !== 'kartu') { S.nilai[m.id] = param.get(m.id); S.diubah[m.id] = true; }

let tundaSimpan = 0;
function tulisSimpan() {
  tundaSimpan = 0;
  try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (e) {
    try { localStorage.setItem(KUNCI, JSON.stringify({ ...S, gambar: {} })); } catch (e2) { /* abaikan */ }
  }
}
function simpan() {
  clearTimeout(tundaSimpan);
  tundaSimpan = setTimeout(tulisSimpan, 400);
}
// simpan yang masih tertunda saat halaman ditutup atau dimuat ulang
window.addEventListener('pagehide', () => { if (tundaSimpan) { clearTimeout(tundaSimpan); tulisSimpan(); } });

// ---------------------------------------------------------------- formulir
const form = $('#formulir');
const kontrol = {}; // id -> elemen input
const pembungkus = []; // [elemen, medan]

function bantuan(m) { return m.bantuan ? el('p', { class: 'bantu', id: 'b-' + m.id }, m.bantuan) : null; }

function ubah(id, nilai, render = true) {
  S.nilai[id] = nilai;
  S.diubah[id] = true;
  simpan();
  perbaruiTampil();
  if (render) jadwalkan();
}

function medanUang(m) {
  const inp = el('input', { type: 'text', id: 'm-' + m.id, inputmode: 'decimal', autocomplete: 'off', placeholder: 'Contoh: 1.500.000', 'aria-describedby': 'u-' + m.id });
  inp.value = S.nilai[m.id] ? ribuanAman(S.nilai[m.id]) : '';
  const info = el('p', { class: 'uang-info', id: 'u-' + m.id, 'aria-live': 'polite' });
  const tulisInfo = () => {
    const n = bacaUang(inp.value);
    info.textContent = !inp.value.trim() ? '' : n == null ? 'Angka belum terbaca. Tulis misalnya 1500000 atau 1.500.000.' : rupiah(n) + ': ' + terbilangRupiah(n);
  };
  inp.addEventListener('input', () => { tulisInfo(); ubah(m.id, inp.value); });
  inp.addEventListener('blur', () => { const n = bacaUang(inp.value); if (n != null) { inp.value = ribuanAman(n); ubah(m.id, inp.value, false); } });
  tulisInfo();
  kontrol[m.id] = inp;
  return [inp, info];
}
function ribuanAman(x) {
  const n = typeof x === 'number' ? x : bacaUang(x);
  if (n == null) return String(x);
  const b = Math.floor(n), s = Math.round((n - b) * 100);
  return ribuan(b) + (s ? ',' + String(s).padStart(2, '0') : '');
}

const LABEL_BARANG = { nama: 'Nama barang', qty: 'Banyak', satuan: 'Satuan', harga: 'Harga satuan', tambah: 'Tambah barang', baris: 'barang' };
function medanBarang(m) {
  const L = { ...LABEL_BARANG, ...(m.labelKolom || {}) };
  const bacaQty = m.volume ? bacaVolume : bacaUang;
  const wadah = el('div', { class: 'barang', id: 'm-' + m.id });
  const gambarUlang = () => {
    wadah.replaceChildren();
    const daftar = S.nilai[m.id] || [];
    daftar.forEach((r, i) => {
      const sub = el('span', { class: 'barang-sub', 'aria-live': 'polite' });
      const hitung = () => {
        const q = bacaQty(r.qty), h = m.tanpaHarga ? null : bacaUang(r.harga);
        sub.textContent = q != null && h != null ? rupiah(Math.round(q * h * 100) / 100) : '';
      };
      const inp = (k, label, attr = {}) => {
        const x = el('input', { type: 'text', 'aria-label': label + ' ' + L.baris + ' ke-' + (i + 1), placeholder: label, ...attr });
        x.value = r[k] || '';
        x.addEventListener('input', () => { r[k] = x.value; hitung(); ubah(m.id, daftar); });
        return x;
      };
      const hapus = el('button', { type: 'button', class: 'tombol-ikon', 'aria-label': 'Hapus ' + L.baris + ' ke-' + (i + 1), title: 'Hapus ' + L.baris }, '×');
      hapus.addEventListener('click', () => { daftar.splice(i, 1); if (!daftar.length) daftar.push({ nama: '', qty: '', satuan: '', harga: '' }); ubah(m.id, daftar); gambarUlang(); });
      wadah.append(el('div', { class: 'barang-baris' },
        inp('nama', L.nama, { class: 'b-nama' }), inp('qty', L.qty, { class: 'b-qty', inputmode: m.volume ? 'text' : 'decimal' }),
        inp('satuan', L.satuan, { class: 'b-satuan' }), inp('harga', L.harga, { class: 'b-harga', inputmode: m.tanpaHarga ? 'text' : 'decimal' }), sub, hapus));
      hitung();
    });
    const tambah = el('button', { type: 'button', class: 'tombol tombol-kecil' }, L.tambah);
    tambah.addEventListener('click', () => {
      daftar.push({ nama: '', qty: m.volume ? '' : '1', satuan: '', harga: '' });
      ubah(m.id, daftar);
      gambarUlang();
      const semua = wadah.querySelectorAll('.b-nama');
      semua[semua.length - 1].focus();
    });
    wadah.append(tambah);
  };
  if (!Array.isArray(S.nilai[m.id])) S.nilai[m.id] = nilaiContoh(m);
  gambarUlang();
  kontrol[m.id] = { gambarUlang };
  return [wadah];
}

// daftar orang (misalnya pegawai yang ditugaskan): tiap orang satu kartu berisi beberapa isian
function medanKartu(m) {
  const wadah = el('div', { class: 'kartu-daftar', id: 'm-' + m.id });
  const gambarUlang = (fokus) => {
    wadah.replaceChildren();
    const daftar = S.nilai[m.id];
    daftar.forEach((r, i) => {
      const nama = m.label + ' ' + (i + 1);
      const hapus = el('button', { type: 'button', class: 'tombol-ikon', 'aria-label': 'Hapus ' + nama.toLowerCase(), title: 'Hapus' }, '×');
      hapus.addEventListener('click', () => { daftar.splice(i, 1); if (!daftar.length) daftar.push(kartuKosong(m)); ubah(m.id, daftar); gambarUlang(); });
      const isian = m.kolom.map(([k, label]) => {
        const x = el('input', { type: 'text', autocomplete: 'off', 'data-k': k, inputmode: k === 'nip' ? 'numeric' : null });
        x.value = r[k] || '';
        x.addEventListener('input', () => { r[k] = x.value; ubah(m.id, daftar); });
        return el('label', { class: 'kartu-medan' }, el('span', {}, label), x);
      });
      wadah.append(el('div', { class: 'kartu', role: 'group', 'aria-label': nama }, el('div', { class: 'kartu-kepala' }, el('span', {}, nama), hapus), el('div', { class: 'kartu-isi' }, ...isian)));
    });
    const tambah = el('button', { type: 'button', class: 'tombol tombol-kecil' }, m.tambah || 'Tambah');
    tambah.addEventListener('click', () => { daftar.push(kartuKosong(m)); ubah(m.id, daftar); gambarUlang(true); });
    wadah.append(tambah);
    if (fokus) { const k = wadah.querySelectorAll('.kartu'); const x = k[k.length - 1] && k[k.length - 1].querySelector('input'); if (x) x.focus(); }
  };
  if (!Array.isArray(S.nilai[m.id])) S.nilai[m.id] = nilaiContoh(m);
  gambarUlang();
  kontrol[m.id] = { gambarUlang };
  return [wadah];
}

function medanGambar(m, jenis) {
  const wadah = el('div', { class: 'gambar-pilih' });
  const pratinjau = el('img', { class: 'gambar-mini', alt: jenis === 'ttd' ? 'Tanda tangan terpilih' : 'Logo terpilih' });
  const berkas = el('input', { type: 'file', accept: 'image/*', class: 'sembunyi', tabindex: '-1', 'aria-hidden': 'true' });
  const hapus = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Hapus');
  const segarkan = () => {
    const g = S.gambar[jenis];
    pratinjau.hidden = !g; hapus.hidden = !g;
    if (g) pratinjau.src = g.src;
  };
  berkas.addEventListener('change', async () => {
    const f = berkas.files[0];
    berkas.value = '';
    if (!f) return;
    try {
      S.gambar[jenis] = await gambarDariBerkas(f, jenis);
      simpan(); segarkan(); jadwalkan();
      status(jenis === 'ttd' ? 'Tanda tangan dipasang.' : 'Logo dipasang.');
    } catch (e) { status('Gambar tidak bisa dibuka. Coba berkas JPG atau PNG lain.'); }
  });
  hapus.addEventListener('click', () => { S.gambar[jenis] = null; simpan(); segarkan(); jadwalkan(); });
  const tombol = [];
  if (jenis === 'ttd') {
    const gambar = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Gambar tanda tangan');
    gambar.addEventListener('click', () => bukaPapan((hasil) => { S.gambar.ttd = hasil; simpan(); segarkan(); jadwalkan(); }));
    tombol.push(gambar);
  }
  const unggah = el('button', { type: 'button', class: 'tombol tombol-kecil' }, jenis === 'ttd' ? 'Unggah foto tanda tangan' : 'Unggah logo');
  unggah.addEventListener('click', () => berkas.click());
  tombol.push(unggah, hapus);
  wadah.append(el('div', { class: 'deret' }, ...tombol), pratinjau, berkas);
  segarkan();
  return [wadah];
}

function buatMedan(m) {
  const id = 'm-' + m.id;
  let isi;
  if (m.jenis === 'centang') {
    const c = el('input', { type: 'checkbox', id });
    c.checked = !!S.nilai[m.id];
    c.addEventListener('change', () => ubah(m.id, c.checked));
    kontrol[m.id] = c;
    isi = [el('label', { class: 'centang', for: id }, c, el('span', {}, m.label)), bantuan(m)];
  } else if (m.jenis === 'cepat') {
    const s = el('select', { id }, el('option', { value: '' }, m.mode === 'tambah' ? 'Pilih untuk menambahkan...' : 'Pilih untuk mengisi otomatis...'), ...m.opsi.map(([l], i) => el('option', { value: String(i) }, l)));
    s.addEventListener('change', () => {
      if (s.value === '') return;
      const teksBaru = m.opsi[Number(s.value)][1];
      let x = teksBaru;
      if (m.mode === 'tambah') {
        const lama = String(S.nilai[m.target] || '').trim();
        x = lama.split('\n').map((l) => l.trim()).includes(teksBaru) ? lama : (lama ? lama + '\n' : '') + teksBaru;
      }
      const ekstra = m.opsi[Number(s.value)][2] || {};
      for (const [k, nilai] of Object.entries(ekstra)) {
        S.nilai[k] = nilai;
        if (kontrol[k]) { if (kontrol[k].type === 'checkbox') kontrol[k].checked = !!nilai; else kontrol[k].value = nilai; }
      }
      ubah(m.target, x);
      if (kontrol[m.target]) { kontrol[m.target].value = x; tinggiOtomatis(kontrol[m.target]); }
      s.value = '';
    });
    isi = [el('label', { for: id }, m.label), s];
  } else if (m.jenis === 'pilih') {
    const s = el('select', { id }, ...m.opsi.map(([v, l]) => el('option', { value: v }, l)));
    s.value = S.nilai[m.id];
    s.addEventListener('change', () => ubah(m.id, s.value));
    kontrol[m.id] = s;
    isi = [el('label', { for: id }, m.label), s, bantuan(m)];
  } else if (m.jenis === 'uang') {
    isi = [el('label', { for: id }, m.label), ...medanUang(m), bantuan(m)];
  } else if (m.jenis === 'barang') {
    const L = { ...LABEL_BARANG, ...(m.labelKolom || {}) };
    isi = [el('span', { class: 'label' }, m.label), el('div', { class: 'barang-judul', 'aria-hidden': 'true' }, el('span', {}, L.nama), el('span', {}, L.qty), el('span', {}, L.satuan), el('span', {}, L.harga.replace(/ satuan$/, ''))), ...medanBarang(m), bantuan(m)];
  } else if (m.jenis === 'kartu') {
    isi = [el('span', { class: 'label' }, m.label), ...medanKartu(m), bantuan(m)];
  } else if (m.jenis === 'ttd' || m.jenis === 'logo') {
    isi = [el('span', { class: 'label' }, m.label), ...medanGambar(m, m.jenis), bantuan(m)];
  } else {
    const area = m.jenis === 'area';
    const x = area ? el('textarea', { id, rows: m.baris || 2 }) : el('input', { id, type: m.jenis === 'tanggal' ? 'date' : 'text', autocomplete: 'off', inputmode: m.inputmode || null });
    if (m.ph) x.placeholder = m.ph;
    if (m.bantuan) x.setAttribute('aria-describedby', 'b-' + m.id);
    x.value = S.nilai[m.id] == null ? '' : S.nilai[m.id];
    x.addEventListener('input', () => { if (area) tinggiOtomatis(x); ubah(m.id, x.value); });
    kontrol[m.id] = x;
    isi = [el('label', { for: id }, m.label), x, bantuan(m)];
  }
  const w = el('div', { class: 'medan medan-' + m.jenis, 'data-id': m.id }, ...isi);
  pembungkus.push([w, m]);
  return w;
}
function tinggiOtomatis(t) {
  if (t.tagName !== 'TEXTAREA') return;
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight + 2, 420) + 'px';
}

function grupTampilan() {
  const tm = S.tampilan;
  const pil = (id, label, opsi) => {
    const s = el('select', { id: 't-' + id }, ...opsi.map(([v, l]) => el('option', { value: v }, l)));
    s.value = String(tm[id]);
    s.addEventListener('change', () => { S.tampilan[id] = id === 'ukuran' || id === 'spasi' ? Number(s.value) : s.value; simpan(); jadwalkan(); });
    return el('div', { class: 'medan' }, el('label', { for: 't-' + id }, label), s);
  };
  return el('fieldset', { class: 'grup grup-tampilan' }, el('legend', {}, 'Kertas dan huruf'),
    el('div', { class: 'dua-kolom' },
      pil('kertas', 'Ukuran kertas', Object.entries(KERTAS).map(([k, v]) => [k, v.nama])),
      pil('huruf', 'Jenis huruf', [['serif', 'Times New Roman'], ['sans', 'Arial']]),
      pil('ukuran', 'Ukuran huruf', [['10', '10 pt'], ['11', '11 pt'], ['12', '12 pt'], ['13', '13 pt']]),
      pil('spasi', 'Jarak baris', [['1', '1'], ['1.15', '1,15'], ['1.5', '1,5']])));
}

// Isian sebelum diganti contoh atau dikosongkan, supaya ketikan yang tertimpa bisa dikembalikan.
let cadangan = null;
function gantiIsian(nilai, diubah, pesan) {
  if (Object.keys(S.diubah).length) cadangan = { nilai: S.nilai, diubah: S.diubah };
  S.nilai = nilai; S.diubah = diubah;
  simpan(); buatFormulir(); jadwalkan(); status(pesan);
}
function pakaiContoh(c) {
  gantiIsian({ ...keadaanContoh(), ...((c && c.nilai) || {}) }, {}, c && c.nama ? 'Contoh "' + c.nama + '" dipakai.' : 'Isian diganti dengan contoh.');
}
const contohDari = (id) => (T.contohLain || []).find((c) => c.id === id) || T.contohUtama;

function buatFormulir() {
  form.replaceChildren();
  pembungkus.length = 0;
  const atas = el('div', { class: 'form-atas' });
  const contoh = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Isi dengan contoh');
  contoh.addEventListener('click', () => pakaiContoh(null));
  const kosong = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Kosongkan isian');
  kosong.addEventListener('click', () => {
    const baru = { ...S.nilai };
    for (const m of semuaMedan) {
      if (m.jenis === 'teks' || m.jenis === 'area' || m.jenis === 'uang') { if (m.id !== 'kota') baru[m.id] = ''; }
      else if (m.jenis === 'barang') baru[m.id] = [{ nama: '', qty: '', satuan: '', harga: '' }];
      else if (m.jenis === 'kartu') baru[m.id] = [kartuKosong(m)];
    }
    gantiIsian(baru, { ...S.diubah }, 'Isian dikosongkan. Bagian yang belum diisi tampil sebagai titik-titik.');
    const pertama = form.querySelector('input[type=text], textarea');
    if (pertama) pertama.focus();
  });
  atas.append(contoh, kosong);
  const lain = T.contohLain || [];
  if (lain.length > 2) {
    const s = el('select', { class: 'pilih-contoh', 'aria-label': 'Pilih contoh isi' }, el('option', { value: '' }, 'Pilih contoh isi...'), ...[T.contohUtama, ...lain].map((c) => el('option', { value: c.id }, c.nama)));
    s.addEventListener('change', () => { if (s.value) pakaiContoh(contohDari(s.value)); });
    contoh.hidden = true;
    atas.prepend(s);
  } else {
    lain.forEach((c) => {
      const b = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Contoh: ' + c.nama);
      b.addEventListener('click', () => pakaiContoh(c));
      atas.append(b);
    });
  }
  if (cadangan) {
    const k = el('button', { type: 'button', class: 'tombol tombol-kecil' }, 'Kembalikan isian sebelumnya');
    k.addEventListener('click', () => {
      S.nilai = cadangan.nilai; S.diubah = cadangan.diubah; cadangan = null;
      simpan(); buatFormulir(); jadwalkan(); status('Isian sebelumnya dikembalikan.');
    });
    atas.append(k);
  }
  form.append(atas);
  for (const g of T.kelompok) {
    const fs = el('fieldset', { class: 'grup' }, el('legend', {}, g.judul));
    for (const m of g.medan) fs.append(buatMedan(m));
    form.append(fs);
  }
  form.append(grupTampilan());
  perbaruiTampil();
  form.querySelectorAll('textarea').forEach(tinggiOtomatis);
}

function perbaruiTampil() {
  const pk = T.kertasKhusus && document.getElementById('t-kertas'); // lembar label punya ukuran sendiri
  if (pk) pk.closest('.medan').hidden = !!T.kertasKhusus(S.nilai);
  for (const [w, m] of pembungkus) if (m.tampil) w.hidden = !m.tampil(S.nilai);
}

// ---------------------------------------------------------------- gambar
function muatGambar(src) {
  return new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
}
async function gambarDariBerkas(f, jenis) {
  const url = URL.createObjectURL(f);
  try {
    const img = await muatGambar(url);
    const maks = jenis === 'ttd' ? 900 : 500;
    const k = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(img, 0, 0, w, h);
    if (jenis === 'ttd') bersihkanKertas(x, w, h);
    return { src: c.toDataURL('image/jpeg', 0.9), w, h };
  } finally { URL.revokeObjectURL(url); }
}
// Foto tanda tangan di kertas: latar abu-abu dijadikan putih, goresan dipertegas.
function bersihkanKertas(x, w, h) {
  const d = x.getImageData(0, 0, w, h), p = d.data, hist = new Uint32Array(256);
  for (let i = 0; i < p.length; i += 4) hist[(p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) | 0]++;
  let acc = 0, kertas = 255;
  const batas = (w * h) * 0.6;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= batas) { kertas = v; break; } }
  const putih = Math.max(60, kertas * 0.86);
  for (let i = 0; i < p.length; i += 4) {
    const l = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114;
    const t = Math.min(1, Math.max(0, (putih - l) / (putih * 0.7))); // 0 = kertas, 1 = tinta pekat
    for (let c = 0; c < 3; c++) p[i + c] = Math.round(255 - t * (255 - Math.min(p[i + c], l)));
  }
  x.putImageData(d, 0, 0);
}

// papan tanda tangan
const dlg = $('#dialog-ttd');
let selesaiPapan = null;
function bukaPapan(cb) {
  selesaiPapan = cb;
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  siapkanKanvas();
}
let kanvas, ctx, goresan = [], aktif = null, warnaTinta = '#1D2F7A';
function siapkanKanvas() {
  kanvas = $('#papan');
  const r = kanvas.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  kanvas.width = Math.round(r.width * dpr); kanvas.height = Math.round(r.height * dpr);
  ctx = kanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  goresan = [];
  gambarPapan();
}
function gambarPapan() {
  const r = kanvas.getBoundingClientRect();
  ctx.clearRect(0, 0, r.width, r.height);
  ctx.strokeStyle = '#C9D1DC'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(16, r.height * 0.72); ctx.lineTo(r.width - 16, r.height * 0.72); ctx.stroke(); ctx.setLineDash([]);
  for (const g of goresan) gambarGores(g);
}
function gambarGores(g) {
  ctx.strokeStyle = g.warna; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 1; i < g.titik.length; i++) {
    const a = g.titik[i - 1], b = g.titik[i];
    ctx.lineWidth = b.w;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  if (g.titik.length === 1) { const a = g.titik[0]; ctx.fillStyle = g.warna; ctx.beginPath(); ctx.arc(a.x, a.y, a.w / 2, 0, Math.PI * 2); ctx.fill(); }
}
function posisi(e) { const r = kanvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; }
if (dlg) {
  const papan = $('#papan');
  papan.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    papan.setPointerCapture(e.pointerId);
    const p = posisi(e);
    aktif = { warna: warnaTinta, titik: [{ ...p, w: 2.6 }] };
    goresan.push(aktif);
    gambarPapan();
  });
  papan.addEventListener('pointermove', (e) => {
    if (!aktif) return;
    const p = posisi(e), a = aktif.titik[aktif.titik.length - 1];
    const jarak = Math.hypot(p.x - a.x, p.y - a.y);
    if (jarak < 1.2) return;
    const laju = jarak / Math.max(1, p.t - a.t);
    const w = Math.max(1.4, Math.min(3.4, 3.6 - laju * 1.1));
    aktif.titik.push({ ...p, w: a.w * 0.6 + w * 0.4 });
    gambarGores({ warna: aktif.warna, titik: aktif.titik.slice(-2) });
  });
  const akhir = () => { aktif = null; };
  papan.addEventListener('pointerup', akhir);
  papan.addEventListener('pointercancel', akhir);
  $('#papan-hapus').addEventListener('click', () => { goresan = []; gambarPapan(); });
  $('#papan-batal').addEventListener('click', () => dlg.close());
  dlg.querySelectorAll('input[name=tinta]').forEach((r) => r.addEventListener('change', () => { warnaTinta = r.value; }));
  $('#papan-pakai').addEventListener('click', () => {
    if (!goresan.length) { dlg.close(); return; }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of goresan) for (const t of g.titik) { x0 = Math.min(x0, t.x); y0 = Math.min(y0, t.y); x1 = Math.max(x1, t.x); y1 = Math.max(y1, t.y); }
    const pad = 10, sk = 3;
    const w = Math.max(20, x1 - x0 + 2 * pad), h = Math.max(20, y1 - y0 + 2 * pad);
    const c = document.createElement('canvas');
    c.width = Math.round(w * sk); c.height = Math.round(h * sk);
    const k = c.getContext('2d');
    k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height);
    k.setTransform(sk, 0, 0, sk, (pad - x0) * sk, (pad - y0) * sk);
    const simpanCtx = ctx; ctx = k;
    for (const g of goresan) gambarGores(g);
    ctx = simpanCtx;
    if (selesaiPapan) selesaiPapan({ src: c.toDataURL('image/jpeg', 0.92), w: c.width, h: c.height });
    dlg.close();
    status('Tanda tangan dipasang.');
  });
}

// ---------------------------------------------------------------- pratinjau
const wadahPratinjau = $('#pratinjau');
const infoPratinjau = $('#info-pratinjau');
let jadwal = 0, hasilTerakhir = null;
function opsiTata() {
  const tm = S.tampilan, m = marginTemplat(T, S.nilai, tm), khusus = T.kertasKhusus ? T.kertasKhusus(S.nilai) : null;
  return { ukuranKertas: khusus, kertas: tm.kertas, huruf: tm.huruf, ukuran: tm.ukuran, spasi: tm.spasi, margin: { atas: m.atas * CM, kanan: m.kanan * CM, bawah: m.bawah * CM, kiri: m.kiri * CM } };
}
function susun() {
  const dok = T.susun(S.nilai, { ...S.gambar, kertas: S.tampilan.kertas });
  return { dok, opsi: opsiTata() };
}
function jadwalkan() {
  cancelAnimationFrame(jadwal);
  jadwal = requestAnimationFrame(render);
}
function render() {
  const { dok, opsi } = susun();
  const res = tataLetak(dok, opsi);
  hasilTerakhir = { dok, opsi, res };
  wadahPratinjau.innerHTML = res.pages.map((_, i) => `<div class="lembar">${keSVG(res, i, T.nama + ', halaman ' + (i + 1) + ' dari ' + res.pages.length)}</div>`).join('');
  const kertas = opsi.ukuranKertas || KERTAS[opsi.kertas] || KERTAS.A4;
  let info = res.pages.length + ' halaman ' + kertas.nama.split(' (')[0];
  if (res.pages.length > 1 && cfg.templat === 'formulir-cuti') info += '. Agar muat satu halaman, pilih kertas F4 atau persingkat isian.';
  else if (res.pages.length > 1 && !T.banyakHalaman && !/^(kuitansi|nota)$/.test(cfg.templat)) info += '. Agar muat satu halaman, coba huruf 11 pt atau jarak baris 1.';
  if (dok.info) info += '. ' + dok.info;
  if (dok.meterai) info += '. Jumlahnya di atas Rp5.000.000, jadi kuitansi ini perlu meterai Rp10.000.';
  infoPratinjau.textContent = info;
}

// ---------------------------------------------------------------- aksi
const elStatus = $('#status');
function status(t) { elStatus.textContent = ''; requestAnimationFrame(() => { elStatus.textContent = t; }); }
function namaBerkas(judul) {
  return (String(judul || 'Surat').normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || 'Surat');
}
function unduh(blob, nama) {
  const u = URL.createObjectURL(blob);
  const a = el('a', { href: u, download: nama });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
}
const cacheFont = {};
function muatFont(id) {
  if (!cacheFont[id]) {
    cacheFont[id] = fetch(cfg.font + id + '.ttf?v=' + cfg.vfont).then((r) => {
      if (!r.ok) throw new Error('font ' + id);
      return r.arrayBuffer();
    }).then((b) => new Uint8Array(b)).catch((e) => { delete cacheFont[id]; throw e; });
  }
  return cacheFont[id];
}
function sesudahUnduh() {
  const d = $('#dukung');
  if (d) d.hidden = false;
}
async function aksiPdf(btn) {
  if (!hasilTerakhir) render();
  btn.disabled = true;
  status('Menyiapkan PDF...');
  try {
    const pdf = await kePDF(hasilTerakhir.res, muatFont);
    unduh(new Blob([pdf], { type: 'application/pdf' }), namaBerkas(hasilTerakhir.dok.judul) + '.pdf');
    status('PDF sudah diunduh.');
    sesudahUnduh();
  } catch (e) {
    status('PDF gagal dibuat. Periksa koneksi lalu coba lagi.');
  } finally { btn.disabled = false; }
}
function aksiWord() {
  if (!hasilTerakhir) render();
  try {
    unduh(keDocx(hasilTerakhir.dok, hasilTerakhir.opsi), namaBerkas(hasilTerakhir.dok.judul) + '.docx');
    status('Berkas Word sudah diunduh. Bisa dibuka di Microsoft Word, WPS Office, atau Google Dokumen.');
    sesudahUnduh();
  } catch (e) { status('Berkas Word gagal dibuat.'); }
}
function aksiCetak() {
  if (!hasilTerakhir) render();
  const { res } = hasilTerakhir;
  const area = $('#area-cetak');
  area.innerHTML = res.pages.map((_, i) => `<div class="lembar-cetak" style="width:${res.w}pt;height:${res.h}pt">${keSVG(res, i)}</div>`).join('');
  let gaya = $('#gaya-cetak');
  if (!gaya) { gaya = el('style', { id: 'gaya-cetak' }); document.head.append(gaya); }
  gaya.textContent = `@page { size: ${res.w}pt ${res.h}pt; margin: 0 }`;
  setTimeout(() => window.print(), 50);
}
window.addEventListener('afterprint', () => { const a = $('#area-cetak'); if (a) a.replaceChildren(); });
async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); return true; } catch (e) {
    const t = el('textarea', { class: 'sembunyi' });
    t.value = teks; document.body.append(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    t.remove();
    return ok;
  }
}
async function aksiSalin() {
  if (!hasilTerakhir) render();
  status((await salin(keTeks(hasilTerakhir.dok))) ? 'Teks surat sudah disalin. Tempel di WhatsApp, surel, atau aplikasi lain.' : 'Teks belum bisa disalin di peramban ini.');
}
function aksiWa() {
  if (!hasilTerakhir) render();
  window.open('https://wa.me/?text=' + encodeURIComponent(keTeks(hasilTerakhir.dok)), '_blank', 'noopener');
}

$('#unduh-pdf').addEventListener('click', (e) => aksiPdf(e.currentTarget));
$('#unduh-word').addEventListener('click', aksiWord);
$('#cetak').addEventListener('click', aksiCetak);
$('#salin').addEventListener('click', aksiSalin);
const tombolWa = $('#kirim-wa');
if (tombolWa) tombolWa.addEventListener('click', aksiWa);
const pdfBawah = $('#unduh-pdf-bawah');
if (pdfBawah) pdfBawah.addEventListener('click', (e) => aksiPdf(e.currentTarget));

// tombol "Pakai contoh ini" di artikel: isi editor dengan contoh itu lalu gulir ke atas
document.querySelectorAll('[data-contoh]').forEach((b) => b.addEventListener('click', () => {
  pakaiContoh(contohDari(b.dataset.contoh));
  $('.editor').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}));

// ---------------------------------------------------------------- mulai
buatFormulir();
render();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => jadwalkan());
if ('serviceWorker' in navigator && cfg.sw) navigator.serviceWorker.register(cfg.sw).catch(() => {});
