// Mesin tata letak Suratku.
// Dokumen = daftar blok (lihat templat.js). Blok disusun menjadi baris, baris dialirkan ke halaman,
// lalu halaman digambar sebagai SVG (pratinjau) atau PDF. Satu tata letak dipakai untuk keduanya,
// jadi PDF yang diunduh sama persis dengan pratinjau. Ukuran dalam poin (1/72 inci), sumbu y dari atas.
import { METRIK } from './metrik.js?v=14f3f0fdbd';

const F = METRIK.fonts;
const IDX = {};
for (let i = 0; i < METRIK.chars.length; i++) IDX[METRIK.chars[i]] = i;

export const CM = 72 / 2.54;
export const KERTAS = {
  A4: { w: 595.28, h: 841.89, nama: 'A4 (21 x 29,7 cm)' },
  F4: { w: 609.45, h: 935.43, nama: 'F4 atau Folio (21,5 x 33 cm)' },
  Letter: { w: 612, h: 792, nama: 'Letter (21,6 x 27,9 cm)' },
  A5: { w: 419.53, h: 595.28, nama: 'A5 (14,8 x 21 cm)' },
};
export const HITAM = '#000000';
const ABU = '#8A929C';

// ---------------------------------------------------------------- teks
const GANTI = {
  '\t': ' ', '→': '->', '←': '<-', '≥': '>=', '≤': '<=', '✓': '√', '✔': '√', '☑': '√', '×': 'x',
  '‐': '-', '‑': '-', '‒': '-', '―': '-', '′': "'", '″': '"', '●': '•', '▪': '•',
};
export function bersihkan(s) {
  s = String(s == null ? '' : s);
  if (s.normalize) s = s.normalize('NFC');
  let out = '';
  for (let ch of s) {
    if (ch === '­' || ch === '​' || ch === '‌' || ch === '‍' || ch === '﻿' || ch === '\r') continue;
    if (ch === ' ' || ch === ' ') ch = ' ';
    if (ch === '\n' || IDX[ch] !== undefined) { out += ch; continue; }
    if (GANTI[ch] !== undefined) { out += GANTI[ch]; continue; }
    const d = ch.normalize ? ch.normalize('NFKD').replace(/[̀-ͯ]/g, '') : '';
    let ok = d.length > 0;
    for (const c of d) if (IDX[c] === undefined) { ok = false; break; }
    if (ok) out += d;
  }
  return out;
}

export function lebar(s, f, ukuran) {
  const a = F[f].adv;
  let w = 0;
  for (let i = 0; i < s.length; i++) { const k = IDX[s[i]]; if (k !== undefined) w += a[k]; }
  return w * ukuran / F[f].upm;
}

// isi blok boleh string atau daftar run {t, b, i, u}
export function keRun(isi) {
  if (isi == null) return [];
  if (typeof isi === 'string' || typeof isi === 'number') return [{ t: String(isi) }];
  return isi.filter(Boolean).map((r) => (typeof r === 'string' ? { t: r } : r));
}
export function teksRun(isi) { return keRun(isi).map((r) => r.t).join(''); }

function idFont(kel, b, i) { return kel + (b ? 'b' : i ? 'i' : 'r'); }

// Pecah run menjadi segmen per baris paksa (\n), lalu token per kata.
function segmen(runs, kel) {
  const seg = [[]];
  let spasi = false;
  for (const r of runs) {
    const f = idFont(kel, r.b, r.i), teks = bersihkan(r.t);
    teks.split('\n').forEach((bagian, bi) => {
      if (bi > 0) { seg.push([]); spasi = false; }
      const cur = seg[seg.length - 1];
      bagian.split(' ').forEach((p, j) => {
        if (j > 0) spasi = true;
        if (p === '') return;
        cur.push({ t: p, f, u: !!r.u, sp: spasi && cur.length > 0 });
        spasi = false;
      });
    });
  }
  return seg;
}

function bungkus(toks, ukuran, maxW, inden) {
  const out = [];
  let cur = [], cw = 0, lim = maxW - (inden || 0);
  const dorong = () => { out.push({ toks: cur, w: cw }); cur = []; cw = 0; lim = maxW; };
  for (let tk of toks) {
    let w = lebar(tk.t, tk.f, ukuran), spw = tk.sp && cur.length ? lebar(' ', tk.f, ukuran) : 0;
    if (cur.length && cw + spw + w > lim + 0.01) { dorong(); spw = 0; }
    while (w > lim + 0.01 && tk.t.length > 1) { // kata terlalu panjang: potong per huruf
      let cut = 1;
      while (cut < tk.t.length && lebar(tk.t.slice(0, cut + 1), tk.f, ukuran) <= lim) cut++;
      if (cur.length) dorong();
      cur = [{ ...tk, t: tk.t.slice(0, cut), sp: false, w: lebar(tk.t.slice(0, cut), tk.f, ukuran) }];
      cw = cur[0].w;
      dorong();
      tk = { ...tk, t: tk.t.slice(cut), sp: false };
      w = lebar(tk.t, tk.f, ukuran); spw = 0;
    }
    tk.w = w;
    cur.push(tk);
    cw += spw + w;
  }
  if (cur.length || !out.length) dorong();
  return out;
}

// Baris teks -> item gambar. rata: l | r | c | j
function gambarBaris(it, x, base, ln, s, c, rata, maxW) {
  if (!ln.toks.length) return;
  const sela = ln.toks.filter((t, i) => i > 0 && t.sp).length;
  let mulai = x, ekstra = 0;
  if (rata === 'r') mulai = x + maxW - ln.w;
  else if (rata === 'c') mulai = x + (maxW - ln.w) / 2;
  else if (rata === 'j' && sela) ekstra = Math.max(0, (maxW - ln.w) / sela);
  const pos = [];
  let cx = mulai;
  ln.toks.forEach((tk, i) => {
    if (i > 0 && tk.sp) cx += lebar(' ', tk.f, s) + ekstra;
    pos.push(cx);
    cx += tk.w;
  });
  if (ekstra > 0.01) {
    ln.toks.forEach((tk, i) => it.push({ k: 't', x: pos[i], y: base, t: tk.t, f: tk.f, s, c }));
  } else {
    let seg = null;
    ln.toks.forEach((tk, i) => {
      if (seg && seg.f === tk.f) { seg.t += (tk.sp ? ' ' : '') + tk.t; return; }
      if (seg) it.push(seg);
      seg = { k: 't', x: pos[i], y: base, t: tk.t, f: tk.f, s, c };
    });
    if (seg) it.push(seg);
  }
  // garis bawah: gabungkan token bergaris yang berurutan
  for (let i = 0; i < ln.toks.length; i++) {
    if (!ln.toks[i].u) continue;
    let j = i;
    while (j + 1 < ln.toks.length && ln.toks[j + 1].u) j++;
    const yy = base + s * 0.13;
    it.push({ k: 'l', x1: pos[i], y1: yy, x2: pos[j] + ln.toks[j].w, y2: yy, lw: Math.max(0.5, s * 0.055), c });
    i = j;
  }
}

// ---------------------------------------------------------------- tata letak
class Tata {
  constructor(opsi) {
    const k = opsi.ukuranKertas || KERTAS[opsi.kertas] || KERTAS.A4; // lembar label punya ukuran sendiri
    const m = opsi.margin || { atas: 2.5 * CM, kanan: 2.5 * CM, bawah: 2.5 * CM, kiri: 3 * CM };
    this.W = k.w; this.H = k.h;
    this.atas = m.atas; this.bawah = k.h - m.bawah; this.L = m.kiri; this.R = k.w - m.kanan; this.CW = this.R - this.L;
    this.kel = opsi.huruf === 'sans' ? 'a' : 's';
    this.s = Number(opsi.ukuran) || 12;
    this.spasi = Number(opsi.spasi) || 1.15;
    this.lh = this.s * 1.15 * this.spasi;
  }
  f(b, i) { return idFont(this.kel, b, i); }
  base(lh, s) { return lh / 2 + s * 0.32; }
  // susun paragraf menjadi baris-baris (masing-masing satu "row")
  paragraf(isi, o = {}) {
    const s = o.s || this.s, lh = o.lh || s * 1.15 * this.spasi;
    const x = o.x == null ? this.L : o.x, w = o.w == null ? this.CW : o.w, c = o.c || HITAM;
    const rows = [];
    segmen(keRun(isi), this.kel).forEach((toks, si) => {
      const ind = si === 0 ? o.inden || 0 : 0;
      const ls = bungkus(toks, s, w, ind);
      ls.forEach((ln, i) => {
        const it = [], akhir = i === ls.length - 1;
        const rata = o.rata === 'j' ? (akhir ? 'l' : 'j') : o.rata || 'l';
        const xx = x + (i === 0 ? ind : 0), ww = w - (i === 0 ? ind : 0);
        gambarBaris(it, xx, this.base(lh, s), ln, s, c, rata, ww);
        rows.push({ h: lh, it });
      });
    });
    return rows;
  }
}

function gabung(rows, dy = 0, dx = 0) { // satukan beberapa row menjadi satu blok utuh
  const it = [];
  let y = dy;
  for (const r of rows) { for (const x of r.it) it.push(geser(x, y, dx)); y += r.h; }
  return { h: y - dy, it };
}
function geser(it, dy, dx = 0) {
  if (it.k === 't') return { ...it, x: it.x + dx, y: it.y + dy };
  if (it.k === 'l') return { ...it, x1: it.x1 + dx, x2: it.x2 + dx, y1: it.y1 + dy, y2: it.y2 + dy };
  return { ...it, x: it.x + dx, y: it.y + dy };
}

function ukurGambar(im, maksW, maksH) {
  if (!im || !im.w || !im.h) return null;
  const k = Math.min(maksW / im.w, maksH / im.h);
  return { w: im.w * k, h: im.h * k };
}

// ---------------------------------------------------------------- penanda daftar
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
export function penanda(gaya, i) {
  if (gaya === 'huruf') return String.fromCharCode(97 + (i % 26)) + '.';
  if (gaya === 'HURUF') return String.fromCharCode(65 + (i % 26)) + '.';
  if (gaya === 'romawi') return (ROMAWI[i] || String(i + 1)) + '.';
  if (gaya === 'titik') return '•';
  if (gaya === 'strip') return '-';
  return (i + 1) + '.';
}
// lebar kolom penanda (gantung) dalam pt
function lebarGantung(T, gaya, n, mulai, s) {
  let w = lebar('8.', T.f(), s);
  for (let i = 0; i < n; i++) w = Math.max(w, lebar(penanda(gaya, i + mulai), T.f(), s));
  return w + s * 0.55;
}

// Nilai kv: teks biasa, daftar bernomor {butir: [...]}, atau kv bertingkat {kv: [[label, isi]]}.
// Hasilnya daftar baris (masing-masing satu row) yang dimulai di x dengan lebar w.
function nilaiKv(T, v, x, w, s, lh) {
  if (v && typeof v === 'object' && !Array.isArray(v) && v.butir) {
    const butir = v.butir.filter((b) => b != null && (typeof b === 'object' || String(b).trim() !== ''));
    if (!butir.length) return [];
    if (butir.length === 1 && !v.selaluNomor) return nilaiKv(T, butir[0], x, w, s, lh);
    const mulai = v.mulai || 0, gant = v.gant ? v.gant * CM : lebarGantung(T, v.gaya, butir.length, mulai, s);
    return butir.map((it, i) => {
      const sub = typeof it === 'string' || Array.isArray(it) ? { isi: it, rata: v.rata || 'j' } : it;
      const g = gabung(nilaiKv(T, sub, x + gant, w - gant, s, lh));
      g.it.push({ k: 't', x, y: T.base(lh, s), t: penanda(v.gaya, i + mulai), f: T.f(), s, c: HITAM });
      return { h: Math.max(lh, g.h), it: g.it };
    });
  }
  if (v && typeof v === 'object' && !Array.isArray(v) && v.kv) return [gabung(susunKv(T, v.kv, x, w, s, lh, v.acuan, v.pemisah))];
  const rata = v && typeof v === 'object' && !Array.isArray(v) ? v.rata : null;
  const isi = v && typeof v === 'object' && !Array.isArray(v) && 'isi' in v ? v.isi : v;
  return [gabung(T.paragraf(isi, { x, w, rata: rata || 'l', s, lh }))];
}
// baris kv: [label, isi, {inden (cm), tanpaPemisah}]; acuan boleh berisi teks label atau baris kv
export function lebarLabelKv(daftar, ukur) {
  return Math.max(...daftar.map((x) => { const [k, , o] = Array.isArray(x) ? x : [x]; return ukur(String(k || '')) + (o && o.inden ? o.inden * CM : 0); }));
}
function susunKv(T, baris, x0, wTotal, s, lh, acuan, pemisah = ':') {
  const f = T.f();
  const lw = lebarLabelKv(acuan || baris, (k) => lebar(bersihkan(k), f, s)) + s * 0.6;
  const tw = pemisah ? lebar(pemisah, f, s) + s * 0.45 : 0;
  const xv = x0 + lw + tw, vw = x0 + wTotal - xv;
  const rows = [];
  baris.forEach(([k, v, o = {}]) => {
    const base = T.base(lh, s);
    const label = [{ k: 't', x: x0 + (o.inden ? o.inden * CM : 0), y: base, t: bersihkan(k), f, s, c: HITAM }];
    if (pemisah && !o.tanpaPemisah) label.push({ k: 't', x: x0 + lw, y: base, t: pemisah, f, s, c: HITAM });
    const bagian = nilaiKv(T, v, xv, vw, s, lh);
    if (!bagian.length) bagian.push({ h: lh, it: [] });
    bagian[0] = { h: Math.max(lh, bagian[0].h), it: label.concat(bagian[0].it) };
    rows.push(...bagian);
  });
  return rows;
}

const PENYUSUN = {
  jarak(T, b) { return [{ h: T.lh * (b.h == null ? 1 : b.h), it: [], gap: true }]; },

  p(T, b) {
    const s = b.s ? T.s + b.s : T.s;
    const rows = T.paragraf(b.isi, { rata: b.rata, inden: b.inden ? b.inden * CM : 0, x: T.L + (b.kiri || 0) * CM, w: T.CW - (b.kiri || 0) * CM, s, lh: s * 1.15 * T.spasi });
    if (b.utuh) return [Object.assign(gabung(rows), { kw: b.kw })];
    if (b.kw && rows.length) rows[rows.length - 1].kw = true;
    return rows;
  },

  kv(T, b) {
    if (!b.baris.length) return [];
    const s = b.s ? T.s + b.s : T.s, lh = s * 1.15 * T.spasi;
    const x0 = T.L + (b.kiri || 0) * CM;
    const rows = susunKv(T, b.baris, x0, T.R - x0, s, lh, b.acuan, b.pemisah == null ? ':' : b.pemisah);
    if (b.kw) rows.forEach((r) => { r.kw = true; });
    return rows;
  },

  daftar(T, b) {
    const s = b.s ? T.s + b.s : T.s, lh = s * 1.15 * T.spasi;
    const x0 = T.L + (b.kiri || 0) * CM, mulai = b.mulai || 0;
    const gant = b.gant ? b.gant * CM : lebarGantung(T, b.gaya, b.butir.length, mulai, s);
    const rows = [];
    b.butir.forEach((isi, i) => {
      const rs = T.paragraf(isi, { x: x0 + gant, w: T.R - x0 - gant, rata: b.rata || 'j', s, lh });
      if (rs.length) rs[0].it.push({ k: 't', x: x0, y: T.base(lh, s), t: penanda(b.gaya, i + mulai), f: T.f(), s, c: HITAM });
      if (rs.length > 1) rs[0].kw = true;
      rows.push(...rs);
    });
    if (b.kw && rows.length) rows[rows.length - 1].kw = true;
    return rows;
  },

  putus() { return [{ putus: true, h: 0, it: [] }]; },

  garis(T, b) {
    const h = T.lh * (b.h == null ? 0.6 : b.h), y = h / 2;
    return [{ h, it: [{ k: 'l', x1: T.L, y1: y, x2: T.R, y2: y, lw: b.tebal || 0.8, c: HITAM }] }];
  },

  kop(T, b) {
    const it = [];
    const tinggiLogo = 2.1 * CM;
    let logo = null, xa = T.L, xb = T.R;
    if (b.logo) {
      logo = ukurGambar(b.logo, 2.6 * CM, tinggiLogo);
      if (logo) { xa = T.L + logo.w + 8; xb = T.R - logo.w - 8; }
    }
    let y = 0;
    const ukuran = { besar: T.s + 3, sedang: T.s + 1, kecil: Math.max(8, T.s - 2) };
    b.baris.filter((r) => bersihkan(r.t).trim()).forEach((r) => {
      const s = ukuran[r.ukuran || 'kecil'];
      const rows = T.paragraf([{ t: r.t, b: r.b }], { x: xa, w: xb - xa, rata: 'c', s, lh: s * 1.18 });
      const g = gabung(rows, y);
      it.push(...g.it);
      y += g.h;
    });
    if (logo) {
      const ly = Math.max(0, (y - logo.h) / 2);
      it.push({ k: 'i', x: T.L, y: ly, w: logo.w, h: logo.h, im: b.logo });
      y = Math.max(y, logo.h);
    }
    y += 5;
    it.push({ k: 'l', x1: T.L, y1: y, x2: T.R, y2: y, lw: 2.2, c: HITAM });
    it.push({ k: 'l', x1: T.L, y1: y + 2.9, x2: T.R, y2: y + 2.9, lw: 0.7, c: HITAM });
    return [{ h: y + 3.5, it }];
  },

  kepala(T, b) {
    const kanan = bersihkan(b.kanan || '');
    const kw = kanan ? lebar(kanan, T.f(), T.s) : 0;
    const lw = Math.max(...b.baris.map(([k]) => lebar(bersihkan(k), T.f(), T.s))) + T.s * 0.6;
    const tw = lebar(':', T.f(), T.s) + T.s * 0.45;
    const vw = T.CW - lw - tw - (kw ? kw + 18 : 0);
    const rows = b.baris.map(([k, v], i) => {
      const it = [], base = T.base(T.lh, T.s);
      it.push({ k: 't', x: T.L, y: base, t: bersihkan(k), f: T.f(), s: T.s, c: HITAM });
      it.push({ k: 't', x: T.L + lw, y: base, t: ':', f: T.f(), s: T.s, c: HITAM });
      const g = gabung(T.paragraf(v, { x: T.L + lw + tw, w: vw }));
      if (i === 0 && kanan) it.push({ k: 't', x: T.R - kw, y: base, t: kanan, f: T.f(), s: T.s, c: HITAM });
      return { h: Math.max(T.lh, g.h), it: it.concat(g.it) };
    });
    if (!b.baris.length && kanan) rows.push({ h: T.lh, it: [{ k: 't', x: T.R - kw, y: T.base(T.lh, T.s), t: kanan, f: T.f(), s: T.s, c: HITAM }] });
    return rows;
  },

  ttd(T, b) {
    const kol = b.kolom.filter(Boolean);
    let lebarKol, xs;
    if (kol.length === 1) {
      const posisi = b.posisi || 'kanan';
      lebarKol = posisi === 'penuh' ? T.CW : T.CW * 0.46;
      xs = [posisi === 'kiri' || posisi === 'penuh' ? T.L : posisi === 'tengah' ? T.L + (T.CW - lebarKol) / 2 : T.R - lebarKol];
    } else {
      lebarKol = T.CW / kol.length;
      xs = kol.map((_, i) => T.L + i * lebarKol);
    }
    const ruang = T.ruangTtd || Math.max(58, T.lh * 3.6);
    const it = [];
    let tinggi = 0;
    // baris "atas" (termasuk yang terlipat) diratakan ke bawah supaya ruang tanda tangan sejajar antarkolom
    const atasG = kol.map((k, ci) => {
      let y = 0;
      const isi = [];
      (k.atas || []).forEach((t) => { const g = gabung(T.paragraf(t, { x: xs[ci], w: lebarKol, rata: k.rata || 'c' }), y); isi.push(...g.it); y += g.h; });
      return { h: y, it: isi };
    });
    const tinggiAtas = Math.max(0, ...atasG.map((g) => g.h));
    kol.forEach((k, ci) => {
      const x = xs[ci], w = lebarKol, rata = k.rata || 'c';
      atasG[ci].it.forEach((z) => it.push(geser(z, tinggiAtas - atasG[ci].h)));
      let y = tinggiAtas;
      const yTtd = y;
      if (k.meterai) {
        const mw = 1.9 * CM, mh = 1.45 * CM, mx = x + w / 2 - mw - 4, my = yTtd + (ruang - mh) / 2;
        it.push({ k: 'r', x: mx, y: my, w: mw, h: mh, st: ABU, lw: 0.6, d: [2.2, 1.6] });
        it.push({ k: 't', x: mx + (mw - lebar('Meterai', T.f(), 6.5)) / 2, y: my + mh / 2 - 1, t: 'Meterai', f: T.f(), s: 6.5, c: ABU });
        it.push({ k: 't', x: mx + (mw - lebar('Rp10.000', T.f(), 6.5)) / 2, y: my + mh / 2 + 7, t: 'Rp10.000', f: T.f(), s: 6.5, c: ABU });
      }
      if (k.gambar) {
        const g = ukurGambar(k.gambar, Math.min(w - 8, 5.2 * CM), ruang + 10);
        if (g) it.push({ k: 'i', x: x + (w - g.w) / 2 + (k.meterai ? 0.8 * CM : 0), y: yTtd + (ruang - g.h) / 2, w: g.w, h: g.h, im: k.gambar });
      }
      y = yTtd + ruang;
      const nama = bersihkan(k.nama || '').trim() || '........................................';
      const teksNama = k.kurung ? '(' + nama + ')' : nama;
      const gN = gabung(T.paragraf([{ t: teksNama, b: k.tebal !== false, u: !!k.garis && !k.kurung }], { x, w, rata }), y);
      it.push(...gN.it); y += gN.h;
      (k.bawah || []).filter((t) => bersihkan(t).trim()).forEach((t) => { const g = gabung(T.paragraf(t, { x, w, rata }), y); it.push(...g.it); y += g.h; });
      tinggi = Math.max(tinggi, y);
    });
    return [{ h: tinggi, it }];
  },

  tabel(T0, b) {
    // tabel boleh menjorok (b.kiri, cm); seluruh ukuran dihitung dari tepi kiri baru
    const T = b.kiri ? Object.assign(Object.create(T0), { L: T0.L + b.kiri * CM, CW: T0.CW - b.kiri * CM }) : T0;
    const s = b.s ? T.s + b.s : T.s, lh = s * 1.15 * Math.min(T.spasi, 1.15), pad = 4, padY = 2.5;
    const tot = b.kolom.reduce((a, k) => a + k.lebar, 0);
    const lebarKol = b.kolom.map((k) => (k.lebar / tot) * T.CW);
    const xKol = [];
    lebarKol.reduce((x, w) => { xKol.push(x); return x + w; }, T.L);
    const garis = { c: '#333333', lw: 0.6 };
    const sel = (isi, x, w, rata, tebal) => {
      const runs = keRun(isi).map((r) => (tebal ? { ...r, b: true } : r));
      return gabung(T.paragraf(runs, { x: x + pad, w: w - 2 * pad, rata: rata || 'l', s, lh }), padY);
    };
    const barisRow = (cells, opsi = {}) => {
      const isi = [];
      let h = 0;
      if (opsi.bentang) { // label membentang di semua kolom kecuali terakhir
        const n = lebarKol.length;
        const wa = lebarKol.slice(0, n - 1).reduce((a, w) => a + w, 0);
        isi.push(sel(cells[0], T.L, wa, 'r', true));
        isi.push(sel(cells[1], xKol[n - 1], lebarKol[n - 1], b.kolom[n - 1].rata, true));
      } else {
        cells.forEach((c, i) => {
          const k = b.kolom[i];
          // kolom tanda tangan berselang-seling: baris genap digeser ke tengah sel
          const geserX = !opsi.judul && k.zigzag && opsi.urut % 2 === 1 ? lebarKol[i] * 0.48 : 0;
          isi.push(sel(c, xKol[i] + geserX, lebarKol[i] - geserX, opsi.judul ? 'c' : k.rata, opsi.judul));
        });
      }
      isi.forEach((g) => { h = Math.max(h, g.h + 2 * padY); });
      h = Math.max(h, lh + 2 * padY, opsi.judul || opsi.bentang ? 0 : (b.tinggi || 0) * CM);
      const it = [];
      if (opsi.judul) it.push({ k: 'r', x: T.L, y: 0, w: T.CW, h, fill: '#E6E8EB' });
      isi.forEach((g) => { const dy = b.tengah && !opsi.judul ? Math.max(0, (h - g.h) / 2 - padY) : 0; g.it.forEach((z) => it.push(dy ? geser(z, dy) : z)); });
      // garis sel
      it.push({ k: 'l', x1: T.L, y1: h, x2: T.R, y2: h, ...garis });
      it.push({ k: 'l', x1: T.L, y1: 0, x2: T.L, y2: h, ...garis });
      it.push({ k: 'l', x1: T.R, y1: 0, x2: T.R, y2: h, ...garis });
      const batas = opsi.bentang ? [xKol[xKol.length - 1]] : xKol.slice(1);
      batas.forEach((x) => it.push({ k: 'l', x1: x, y1: 0, x2: x, y2: h, ...garis }));
      return { h, it };
    };
    const rows = [];
    const kepala = barisRow(b.kolom.map((k) => k.judul), { judul: true });
    kepala.it.push({ k: 'l', x1: T.L, y1: 0, x2: T.R, y2: 0, ...garis });
    kepala.kw = true;
    rows.push(kepala);
    b.baris.forEach((r, i) => {
      const row = barisRow(r, { urut: i });
      if (b.ulangJudul) { row.kepala = kepala; row.it.push({ k: 'l', x1: T.L, y1: 0, x2: T.R, y2: 0, ...garis }); }
      rows.push(row);
    });
    (b.kaki || []).forEach((r) => rows.push(barisRow(r, { bentang: true })));
    return rows;
  },

  // Kisi formulir: tiap baris punya sel sendiri dengan lebar persen. Sel: {w, isi, b, rata, latar, centang, ttd, vm: 'mulai'|'lanjut'}.
  kisi(T, b) {
    const s = b.s ? T.s + b.s : T.s, lh = s * 1.15 * Math.min(T.spasi, 1.05), pad = 3.5, padY = b.padY == null ? 2.2 : b.padY;
    const x0 = T.L + (b.kiri || 0) * CM, W = T.R - x0;
    const garis = { c: HITAM, lw: 0.6 };
    return b.baris.map((r) => {
      const tot = r.sel.reduce((a, c) => a + (c.w || 0), 0) || 100;
      let x = x0;
      const sel = r.sel.map((c) => { const w = ((c.w || 0) / tot) * W; const o = { ...c, x, w }; x += w; return o; });
      const isi = sel.map((c) => {
        if (c.vm === 'lanjut') return { h: 0, it: [] };
        if (c.ttd) {
          const sub = Object.assign(Object.create(T), { L: c.x + pad, R: c.x + c.w - pad, CW: c.w - 2 * pad, s, lh, ruangTtd: b.ruangTtd || Math.max(40, lh * 3.2) });
          const t = PENYUSUN.ttd(sub, { kolom: [c.ttd], posisi: 'penuh' })[0];
          return { h: t.h + 2 * padY, it: t.it.map((z) => geser(z, padY)) };
        }
        if (c.centang) {
          const sc = s * 1.15, tw = lebar('√', T.f(true), sc);
          return { h: lh + 2 * padY, it: [{ k: 't', x: c.x + (c.w - tw) / 2, y: padY + T.base(lh, s), t: '√', f: T.f(true), s: sc, c: HITAM }], tengah: true };
        }
        const runs = keRun(c.isi).map((q) => (c.b ? { ...q, b: true } : q));
        const g = gabung(T.paragraf(runs, { x: c.x + pad, w: c.w - 2 * pad, rata: c.rata || 'l', s, lh }), padY);
        return { h: g.h + 2 * padY, it: g.it, tengah: c.tengah };
      });
      const h = Math.max(lh + 2 * padY, ...isi.map((g) => g.h), (r.tinggi || 0) * CM);
      const it = [];
      sel.forEach((c) => { if (c.latar) it.push({ k: 'r', x: c.x, y: 0, w: c.w, h, fill: c.latar }); });
      isi.forEach((g) => { const dy = g.tengah ? (h - g.h) / 2 : 0; g.it.forEach((z) => it.push(geser(z, dy))); });
      sel.forEach((c) => {
        if (c.vm !== 'lanjut') it.push({ k: 'l', x1: c.x, y1: 0, x2: c.x + c.w, y2: 0, ...garis });
        if (c.vm !== 'mulai') it.push({ k: 'l', x1: c.x, y1: h, x2: c.x + c.w, y2: h, ...garis });
        it.push({ k: 'l', x1: c.x, y1: 0, x2: c.x, y2: h, ...garis });
        it.push({ k: 'l', x1: c.x + c.w, y1: 0, x2: c.x + c.w, y2: h, ...garis });
      });
      return { h, it, kw: r.kw || sel.some((c) => c.vm === 'mulai') };
    });
  },

  // gambar berdiri sendiri, misalnya logo di sampul (b.tinggi dan b.lebar maksimum dalam cm)
  lambang(T, b) {
    const g = ukurGambar(b.im, (b.lebar || 9) * CM, (b.tinggi || 4) * CM);
    if (!g) return [];
    const x = b.rata === 'l' ? T.L : b.rata === 'r' ? T.R - g.w : T.L + (T.CW - g.w) / 2;
    return [{ h: g.h, it: [{ k: 'i', x, y: 0, w: g.w, h: g.h, im: b.im }] }];
  },

  // ruang yang memuai mengisi sisa halaman (b.bagi: bobot, b.min: paling sedikit berapa baris)
  lentur(T, b) { return [{ h: 0, it: [], gap: true, lentur: b }]; },

  // lembar label: b.kolom label per baris, b.w x b.h (cm), jarak b.jx dan b.jy (cm). b.isi: daftar label, tiap label daftar {t, b, s}
  label(T, b) {
    const W = b.w * CM, H = b.h * CM, padX = 6, padY = 3, rows = [];
    b.ukuran = [];
    for (let i = 0; i < b.isi.length; i += b.kolom) {
      const it = [];
      for (let k = 0; k < b.kolom; k++) {
        const x = T.L + k * (W + b.jx * CM), br = b.isi[i + k];
        if (b.garis) it.push({ k: 'r', x, y: 0, w: W, h: H, st: ABU, lw: 0.4, d: [2, 2] });
        if (!br || !br.length) { b.ukuran.push(T.s); continue; }
        let s = T.s, g;
        for (;; s -= 0.5) {
          g = gabung(br.flatMap((r) => { const z = Math.max(6, s + (r.s || 0)); return T.paragraf([{ t: r.t, b: r.b }], { x: x + padX, w: W - 2 * padX, rata: 'c', s: z, lh: z * 1.18 }); }));
          if (g.h <= H - 2 * padY || s <= 6) break;
        }
        b.ukuran.push(s);
        g.it.forEach((z) => it.push(geser(z, (H - g.h) / 2)));
      }
      rows.push({ h: H, it });
      if (b.jy > 0) rows.push({ h: b.jy * CM, it: [], gap: true });
    }
    return rows;
  },

  // grup: beberapa blok disatukan supaya tidak terpisah halaman (misalnya tempat, tanggal, dan tanda tangan)
  grup(T, b) {
    const rows = [];
    for (const c of b.blok) { if (c && PENYUSUN[c.j]) rows.push(...PENYUSUN[c.j](T, c)); }
    return rows.length ? [gabung(rows)] : [];
  },

  potong(T) {
    const y = T.lh * 0.9;
    return [{ h: T.lh * 1.8, it: [{ k: 'l', x1: T.L - 0.8 * CM, y1: y, x2: T.R + 0.8 * CM, y2: y, lw: 0.6, c: ABU, d: [4, 3] }], gap: false }];
  },

  kuitansi(T, b) {
    const pad = 14, x = T.L, w = T.CW, xi = x + pad, wi = w - 2 * pad;
    const it = [];
    let y = pad;
    if (b.usaha && bersihkan(b.usaha.nama).trim()) {
      const g1 = gabung(T.paragraf([{ t: b.usaha.nama, b: true }], { x: xi, w: wi }), y);
      it.push(...g1.it); y += g1.h;
      if (bersihkan(b.usaha.alamat || '').trim()) {
        const s2 = Math.max(8, T.s - 2);
        const g2 = gabung(T.paragraf(b.usaha.alamat, { x: xi, w: wi, s: s2, lh: s2 * 1.2 }), y);
        it.push(...g2.it); y += g2.h;
      }
      y += 4;
      it.push({ k: 'l', x1: xi, y1: y, x2: xi + wi, y2: y, lw: 0.6, c: '#555555' });
      y += 6;
    }
    // judul dan nomor
    const sj = T.s + 7;
    const judul = bersihkan(b.judul || 'KUITANSI');
    it.push({ k: 't', x: xi, y: y + sj * 0.95, t: judul, f: T.f(true), s: sj, c: HITAM });
    const no = 'No. ' + (bersihkan(b.nomor || '').trim() || '..............');
    it.push({ k: 't', x: xi + wi - lebar(no, T.f(), T.s), y: y + sj * 0.95, t: no, f: T.f(), s: T.s, c: HITAM });
    y += sj * 1.45;
    // isi
    const label = ['Sudah terima dari', 'Uang sejumlah', 'Untuk pembayaran'];
    const lw = Math.max(...label.map((l) => lebar(l, T.f(), T.s))) + T.s * 0.6;
    const tw = lebar(':', T.f(), T.s) + T.s * 0.45;
    const vx = xi + lw + tw, vw = xi + wi - vx;
    const baris = (lab, isi, opsi = {}) => {
      const rows = T.paragraf(isi, { x: vx + (opsi.pita ? 6 : 0), w: vw - (opsi.pita ? 12 : 0) });
      const g = gabung(rows, y + (opsi.pita ? 3 : 0));
      const h = Math.max(T.lh, g.h) + (opsi.pita ? 6 : 0);
      if (opsi.pita) it.push({ k: 'r', x: vx, y, w: vw, h, fill: '#E4E7EB' });
      const base = y + (opsi.pita ? 3 : 0) + T.base(T.lh, T.s);
      it.push({ k: 't', x: xi, y: base, t: lab, f: T.f(), s: T.s, c: HITAM });
      it.push({ k: 't', x: xi + lw, y: base, t: ':', f: T.f(), s: T.s, c: HITAM });
      it.push(...g.it);
      y += h + 5;
    };
    baris(label[0], [{ t: b.dari || '........................................', b: true }]);
    baris(label[1], [{ t: b.terbilang || '........................................', i: true, b: true }], { pita: true });
    baris(label[2], b.untuk || '........................................');
    y += 8;
    // jumlah dan tanda tangan
    const yb = y;
    const sJ = T.s + 3, jt = bersihkan(b.jumlah || 'Rp ..................');
    const kotakW = Math.min(wi * 0.42, Math.max(150, lebar(jt, T.f(true), sJ) + 34)), kotakH = sJ * 2.1;
    const kotakY = yb + T.lh * 2.2;
    it.push({ k: 'r', x: xi, y: kotakY, w: kotakW, h: kotakH, fill: '#E4E7EB', st: HITAM, lw: 1.1 });
    it.push({ k: 't', x: xi + 12, y: kotakY + kotakH / 2 + sJ * 0.34, t: jt, f: T.f(true), s: sJ, c: HITAM });
    const kx = xi + wi * 0.5, kw = wi * 0.5;
    const t = PENYUSUN.ttd({ __proto__: T, L: kx, R: kx + kw, CW: kw }, {
      kolom: [{ atas: [b.tempatTanggal || '', b.peran || 'Yang menerima,'], nama: b.nama, bawah: [b.jabatan || ''], meterai: b.meterai, gambar: b.gambar, kurung: false, garis: true }],
      posisi: 'penuh',
    })[0];
    t.it.forEach((x2) => it.push(geser(x2, yb, 0)));
    y = Math.max(kotakY + kotakH, yb + t.h) + pad;
    it.push({ k: 'r', x, y: 0, w, h: y, st: HITAM, lw: 1 });
    it.push({ k: 'r', x: x + 3, y: 3, w: w - 6, h: y - 6, st: HITAM, lw: 0.4 });
    return [{ h: y, it }];
  },
};

export function tataLetak(dok, opsi) {
  const T = new Tata(opsi);
  const rows = [];
  for (const b of dok.blok) {
    if (!b) continue;
    const fn = PENYUSUN[b.j];
    if (!fn) continue;
    rows.push(...fn(T, b));
  }
  // ruang memuai: sisa tinggi satu halaman dibagi menurut bobotnya
  const len = rows.filter((r) => r.lentur);
  if (len.length) {
    const sisa = T.bawah - T.atas - rows.reduce((a, r) => a + r.h, 0) - 1, bobot = len.reduce((a, r) => a + (r.lentur.bagi || 1), 0);
    len.forEach((r) => { r.h = Math.max(T.lh * (r.lentur.min == null ? 1 : r.lentur.min), sisa * (r.lentur.bagi || 1) / bobot); r.lentur.tinggi = r.h; });
  }
  const pages = [];
  let page = null, y = 0;
  const baru = () => { page = { it: [] }; pages.push(page); y = T.atas; };
  baru();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.putus) { if (y > T.atas + 0.5) baru(); continue; }
    if (r.gap) { if (y > T.atas + 0.5) y += r.h; continue; }
    let perlu = r.h;
    if (r.kw) {
      let j = i + 1;
      while (j < rows.length && rows[j].gap) j++;
      if (j < rows.length) perlu += rows[j].h;
    }
    if (y + perlu > T.bawah + 0.01 && y > T.atas + 0.5) {
      baru();
      // judul tabel diulang di halaman baru
      if (r.kepala) { for (const x of r.kepala.it) page.it.push(geser(x, y)); y += r.kepala.h; }
    }
    for (const x of r.it) page.it.push(geser(x, y));
    y += r.h;
  }
  return { w: T.W, h: T.H, pages, judul: dok.judul || 'Surat', kel: T.kel };
}

// ---------------------------------------------------------------- SVG
const n2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function keSVG(res, i, label) {
  const pg = res.pages[i], o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" class="halaman" viewBox="0 0 ${res.w} ${res.h}" role="img" aria-label="${esc(label || 'Halaman ' + (i + 1))}">`);
  o.push(`<rect width="${res.w}" height="${res.h}" fill="#fff"/>`);
  for (const it of pg.it) {
    if (it.k === 't') {
      const fm = F[it.f];
      o.push(`<text x="${n2(it.x)}" y="${n2(it.y)}" font-family="${fm.family}" font-weight="${fm.weight}" font-style="${fm.style}" font-size="${n2(it.s)}" fill="${it.c}" xml:space="preserve">${esc(it.t)}</text>`);
    } else if (it.k === 'l') {
      o.push(`<line x1="${n2(it.x1)}" y1="${n2(it.y1)}" x2="${n2(it.x2)}" y2="${n2(it.y2)}" stroke="${it.c}" stroke-width="${it.lw}"${it.d ? ` stroke-dasharray="${it.d.join(' ')}"` : ''}/>`);
    } else if (it.k === 'r') {
      o.push(`<rect x="${n2(it.x)}" y="${n2(it.y)}" width="${n2(it.w)}" height="${n2(it.h)}" fill="${it.fill || 'none'}"${it.st ? ` stroke="${it.st}" stroke-width="${it.lw || 0.6}"` : ''}${it.d ? ` stroke-dasharray="${it.d.join(' ')}"` : ''}/>`);
    } else if (it.k === 'i') {
      o.push(`<image href="${esc(it.im.src)}" x="${n2(it.x)}" y="${n2(it.y)}" width="${n2(it.w)}" height="${n2(it.h)}" preserveAspectRatio="xMidYMid meet"/>`);
    }
  }
  o.push('</svg>');
  return o.join('');
}

// ---------------------------------------------------------------- PDF
const enc = new TextEncoder();
const bytes = (s) => enc.encode(s);
function num(v) { const s = (Math.round(v * 1000) / 1000).toFixed(3); return s.replace(/\.?0+$/, '') || '0'; }
function rgb(hex) { const h = hex.replace('#', ''); return [0, 2, 4].map((i) => num(parseInt(h.substr(i, 2), 16) / 255)).join(' '); }
function utf16hex(s) { let o = 'FEFF'; for (let i = 0; i < s.length; i++) o += ('000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4); return '<' + o + '>'; }
async function deflate(u8) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const st = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  } catch (e) { return null; }
}
export function dataUrlKeByte(u) {
  const b = atob(u.split(',')[1]), out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}
function ukuranJpeg(u) {
  let i = 2;
  while (i < u.length) {
    if (u[i] !== 0xFF) { i++; continue; }
    const mk = u[i + 1], len = (u[i + 2] << 8) | u[i + 3];
    if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) return { h: (u[i + 5] << 8) | u[i + 6], w: (u[i + 7] << 8) | u[i + 8], c: u[i + 9] };
    i += 2 + len;
  }
  return null;
}

// muatFont(id) -> Promise<Uint8Array> (berkas TTF)
export async function kePDF(res, muatFont) {
  const objs = [], dipakai = {}, idFonts = [];
  const add = (o) => { objs.push(o); return objs.length; };
  const katalog = add(null), induk = add(null), info = add(null);
  res.pages.forEach((pg) => pg.it.forEach((it) => { if (it.k === 't' && !dipakai[it.f]) { dipakai[it.f] = 'F' + (idFonts.length + 1); idFonts.push(it.f); } }));
  const refFont = {};
  for (let fi = 0; fi < idFonts.length; fi++) {
    const id = idFonts[fi], fm = F[id], ttf = await muatFont(id);
    const k = 1000 / fm.upm, tag = 'SRTK' + String.fromCharCode(65 + (fi % 26)) + String.fromCharCode(65 + ((fi / 26) | 0)), nama = tag + '+' + fm.ps;
    const z = await deflate(ttf);
    const ff = add({ dict: '/Length1 ' + ttf.length + (z ? ' /Filter /FlateDecode' : ''), data: z || ttf });
    const flags = 32 + (fm.italic ? 64 : 0) + (fm.serif ? 2 : 0);
    const fd = add('<< /Type /FontDescriptor /FontName /' + nama + ' /Flags ' + flags + ' /FontBBox [' + fm.bbox.map((v) => Math.round(v * k)).join(' ') +
      '] /ItalicAngle ' + num(fm.italic) + ' /Ascent ' + Math.round(fm.asc * k) + ' /Descent ' + Math.round(fm.desc * k) + ' /CapHeight ' + Math.round(fm.cap * k) +
      ' /StemV ' + (fm.weight >= 700 ? 140 : 80) + ' /FontFile2 ' + ff + ' 0 R >>');
    const pasang = METRIK.chars.split('').map((ch, i) => [fm.gid[i], fm.adv[i], ch]).sort((a, b) => a[0] - b[0]);
    const W = [], lihat = {};
    pasang.forEach((p) => { if (lihat[p[0]]) return; lihat[p[0]] = 1; W.push(p[0] + ' [' + Math.round(p[1] * k) + ']'); });
    const cid = add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /' + nama + ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + fd +
      ' 0 R /DW 1000 /W [' + W.join(' ') + '] /CIDToGIDMap /Identity >>');
    const cm = ['/CIDInit /ProcSet findresource begin', '12 dict begin', 'begincmap', '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
      '/CMapName /Adobe-Identity-UCS def', '/CMapType 2 def', '1 begincodespacerange', '<0000> <FFFF>', 'endcodespacerange'];
    const bf = [], sudah = {};
    pasang.forEach((p) => { if (sudah[p[0]]) return; sudah[p[0]] = 1; bf.push('<' + ('000' + p[0].toString(16)).slice(-4) + '> <' + ('000' + p[2].charCodeAt(0).toString(16)).slice(-4) + '>'); });
    for (let b = 0; b < bf.length; b += 100) { const ch = bf.slice(b, b + 100); cm.push(ch.length + ' beginbfchar', ...ch, 'endbfchar'); }
    cm.push('endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end');
    const cmb = bytes(cm.join('\n')), cmz = await deflate(cmb);
    const tu = add({ dict: cmz ? '/Filter /FlateDecode' : '', data: cmz || cmb });
    refFont[id] = add('<< /Type /Font /Subtype /Type0 /BaseFont /' + nama + ' /Encoding /Identity-H /DescendantFonts [' + cid + ' 0 R] /ToUnicode ' + tu + ' 0 R >>');
  }
  const refGambar = new Map();
  const objGambar = (im) => {
    if (refGambar.has(im.src)) return refGambar.get(im.src);
    const data = dataUrlKeByte(im.src), sz = ukuranJpeg(data) || { w: im.w, h: im.h, c: 3 };
    const r = add({ dict: '/Type /XObject /Subtype /Image /Width ' + sz.w + ' /Height ' + sz.h + ' /ColorSpace /' + (sz.c === 1 ? 'DeviceGray' : 'DeviceRGB') +
      ' /BitsPerComponent 8 /Filter /DCTDecode', data });
    const v = { ref: r, nama: 'Im' + (refGambar.size + 1) };
    refGambar.set(im.src, v);
    return v;
  };
  const anak = [];
  for (const pg of res.pages) {
    const ops = [], xo = {};
    for (const it of pg.it) {
      if (it.k === 't') {
        const fm = F[it.f];
        let hex = '';
        for (let c = 0; c < it.t.length; c++) { const ix = IDX[it.t[c]]; if (ix !== undefined) hex += ('000' + fm.gid[ix].toString(16)).slice(-4); }
        if (hex) ops.push('BT /' + dipakai[it.f] + ' ' + num(it.s) + ' Tf ' + rgb(it.c) + ' rg 1 0 0 1 ' + num(it.x) + ' ' + num(res.h - it.y) + ' Tm <' + hex + '> Tj ET');
      } else if (it.k === 'l') {
        ops.push((it.d ? '[' + it.d.map(num).join(' ') + '] 0 d ' : '') + num(it.lw) + ' w ' + rgb(it.c) + ' RG ' + num(it.x1) + ' ' + num(res.h - it.y1) + ' m ' + num(it.x2) + ' ' + num(res.h - it.y2) + ' l S' + (it.d ? ' [] 0 d' : ''));
      } else if (it.k === 'r') {
        const kotak = num(it.x) + ' ' + num(res.h - it.y - it.h) + ' ' + num(it.w) + ' ' + num(it.h) + ' re';
        if (it.fill) ops.push(rgb(it.fill) + ' rg ' + kotak + ' f');
        if (it.st) ops.push((it.d ? '[' + it.d.map(num).join(' ') + '] 0 d ' : '') + num(it.lw || 0.6) + ' w ' + rgb(it.st) + ' RG ' + kotak + ' S' + (it.d ? ' [] 0 d' : ''));
      } else if (it.k === 'i') {
        const g = objGambar(it.im);
        xo[g.nama] = g.ref;
        ops.push('q ' + num(it.w) + ' 0 0 ' + num(it.h) + ' ' + num(it.x) + ' ' + num(res.h - it.y - it.h) + ' cm /' + g.nama + ' Do Q');
      }
    }
    const cs = bytes(ops.join('\n')), csz = await deflate(cs);
    const isi = add({ dict: csz ? '/Filter /FlateDecode' : '', data: csz || cs });
    const kamusFont = idFonts.map((id) => '/' + dipakai[id] + ' ' + refFont[id] + ' 0 R').join(' ');
    const kamusXo = Object.keys(xo).map((nm) => '/' + nm + ' ' + xo[nm] + ' 0 R').join(' ');
    const hal = add('<< /Type /Page /Parent ' + induk + ' 0 R /MediaBox [0 0 ' + num(res.w) + ' ' + num(res.h) + '] /Resources << /Font << ' + kamusFont + ' >>' +
      (kamusXo ? ' /XObject << ' + kamusXo + ' >>' : '') + ' /ProcSet [/PDF /Text /ImageB /ImageC] >> /Contents ' + isi + ' 0 R >>');
    anak.push(hal + ' 0 R');
  }
  objs[katalog - 1] = '<< /Type /Catalog /Pages ' + induk + ' 0 R /Lang (id-ID) /ViewerPreferences << /DisplayDocTitle true >> >>';
  objs[induk - 1] = '<< /Type /Pages /Kids [' + anak.join(' ') + '] /Count ' + anak.length + ' >>';
  const kini = new Date(), tz = -kini.getTimezoneOffset(), p2 = (v) => ('0' + v).slice(-2);
  const tgl = 'D:' + kini.getFullYear() + p2(kini.getMonth() + 1) + p2(kini.getDate()) + p2(kini.getHours()) + p2(kini.getMinutes()) + p2(kini.getSeconds()) +
    (tz >= 0 ? '+' : '-') + p2(Math.floor(Math.abs(tz) / 60)) + "'" + p2(Math.abs(tz) % 60) + "'";
  objs[info - 1] = '<< /Title ' + utf16hex(res.judul || 'Surat') + ' /Creator (Suratku) /Producer (Suratku) /CreationDate (' + tgl + ') /ModDate (' + tgl + ') >>';
  const parts = [], xref = [];
  let off = 0;
  const put = (u) => { parts.push(u); off += u.length; };
  put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x37, 0x0A, 0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  objs.forEach((o, i) => {
    xref.push(off);
    if (typeof o === 'string') { put(bytes((i + 1) + ' 0 obj\n' + o + '\nendobj\n')); return; }
    put(bytes((i + 1) + ' 0 obj\n<< /Length ' + o.data.length + (o.dict ? ' ' + o.dict : '') + ' >>\nstream\n'));
    put(o.data);
    put(bytes('\nendstream\nendobj\n'));
  });
  const awalXref = off;
  let id = '';
  for (let r = 0; r < 16; r++) id += ('0' + Math.floor(Math.random() * 256).toString(16)).slice(-2);
  put(bytes('xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + xref.map((o) => ('000000000' + o).slice(-10) + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + katalog + ' 0 R /Info ' + info + ' 0 R /ID [<' + id + '> <' + id + '>] >>\nstartxref\n' + awalXref + '\n%%EOF\n'));
  const out = new Uint8Array(off);
  let p = 0;
  parts.forEach((u) => { out.set(u, p); p += u.length; });
  return out;
}

// ---------------------------------------------------------------- teks polos (salin / WhatsApp)
function nilaiTeks(v) {
  if (v && typeof v === 'object' && !Array.isArray(v) && v.butir) {
    const butir = v.butir.filter((x) => x != null && (typeof x === 'object' || String(x).trim() !== ''));
    if (butir.length === 1 && !v.selaluNomor) return nilaiTeks(butir[0]);
    const out = [];
    butir.forEach((x, i) => {
      const sub = nilaiTeks(x);
      out.push(penanda(v.gaya, i + (v.mulai || 0)) + ' ' + (sub[0] || ''));
      sub.slice(1).forEach((y) => out.push('   ' + y));
    });
    return out;
  }
  if (v && typeof v === 'object' && !Array.isArray(v) && v.kv) return v.kv.map(([k, x]) => k + ': ' + nilaiTeks(x).join(' '));
  const isi = v && typeof v === 'object' && !Array.isArray(v) && 'isi' in v ? v.isi : v;
  return [teksRun(isi).replace(/\n/g, ', ')];
}

export function keTeks(dok) {
  const o = [];
  const tambah = (s) => o.push(s);
  const rata = (daftar) => daftar.flatMap((b) => (b && b.j === 'grup' ? rata(b.blok) : [b]));
  for (const b of rata(dok.blok)) {
    if (!b) continue;
    if (b.j === 'jarak') { if (o.length && o[o.length - 1] !== '') tambah(''); continue; }
    if (b.j === 'p') tambah(teksRun(b.isi));
    else if (b.j === 'kv') {
      const pem = b.pemisah == null ? ':' : b.pemisah;
      b.baris.forEach(([k, v]) => {
        const baris = nilaiTeks(v);
        tambah(k + (pem ? (pem === ':' ? ': ' : ' ' + pem + ' ') : ' ') + (baris[0] || ''));
        baris.slice(1).forEach((x) => tambah('   ' + x));
      });
    } else if (b.j === 'daftar') b.butir.forEach((x, i) => tambah((b.gaya === 'titik' ? '-' : penanda(b.gaya, i + (b.mulai || 0))) + ' ' + teksRun(x)));
    else if (b.j === 'garis' || b.j === 'lentur') tambah('');
    else if (b.j === 'label') b.isi.forEach((x) => { if (x && x.length) { x.forEach((r) => tambah(r.t)); tambah(''); } });
    else if (b.j === 'kisi') b.baris.forEach((r) => {
      const sel = r.sel.filter((c) => c.vm !== 'lanjut').map((c) => (c.centang ? 'v' : c.ttd ? [...(c.ttd.atas || []), c.ttd.nama || '', ...(c.ttd.bawah || [])].filter(Boolean).join(' / ') : teksRun(c.isi).replace(/\n/g, ' '))).filter((t) => t.trim());
      if (sel.length) tambah(sel.join(' | '));
    });
    else if (b.j === 'kop') { b.baris.forEach((r) => r.t && tambah(r.t)); tambah(''); }
    else if (b.j === 'kepala') { if (b.kanan) tambah(b.kanan); b.baris.forEach(([k, v]) => tambah(k + ': ' + teksRun(v))); }
    else if (b.j === 'ttd') {
      b.kolom.filter(Boolean).forEach((k, i) => {
        if (i) tambah('');
        (k.atas || []).forEach((t) => t && tambah(teksRun(t)));
        tambah('');
        tambah(k.nama || '');
        (k.bawah || []).forEach((t) => t && tambah(teksRun(t)));
      });
    } else if (b.j === 'tabel') {
      b.baris.forEach((r) => tambah(r.map(teksRun).filter(Boolean).join(' | ')));
      (b.kaki || []).forEach((r) => tambah(teksRun(r[0]) + ': ' + teksRun(r[1])));
    } else if (b.j === 'kuitansi') {
      tambah((b.judul || 'KUITANSI') + (b.nomor ? ' No. ' + b.nomor : ''));
      tambah('Sudah terima dari: ' + (b.dari || ''));
      tambah('Uang sejumlah: ' + (b.terbilang || ''));
      tambah('Untuk pembayaran: ' + teksRun(b.untuk || ''));
      tambah('Jumlah: ' + (b.jumlah || ''));
      tambah(b.tempatTanggal || '');
      tambah(b.peran || 'Yang menerima,');
      tambah(b.nama || '');
    }
  }
  return o.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
