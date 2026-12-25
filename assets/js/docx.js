// Penulis berkas Word (.docx) Suratku. Membaca daftar blok yang sama dengan mesin.js,
// jadi isi berkas Word sama dengan pratinjau dan PDF. Hasilnya bisa disunting di Word, WPS, atau Google Dokumen.
import { keRun, lebar, bersihkan, dataUrlKeByte, penanda, lebarLabelKv, KERTAS, CM } from './mesin.js?v=588f899cf4';

const TW = (pt) => Math.round(pt * 20); // twip
const EMU = (pt) => Math.round(pt * 12700);
const esc = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ABU = '8A929C';

function rpr({ b, i, u, warna, sz } = {}) {
  let x = '';
  if (b) x += '<w:b/><w:bCs/>';
  if (i) x += '<w:i/><w:iCs/>';
  if (warna) x += `<w:color w:val="${warna}"/>`;
  if (sz) x += `<w:sz w:val="${Math.round(sz * 2)}"/><w:szCs w:val="${Math.round(sz * 2)}"/>`;
  if (u) x += '<w:u w:val="single"/>';
  return x ? '<w:rPr>' + x + '</w:rPr>' : '';
}
function run(r, ekstra = {}) {
  const gaya = rpr({ b: r.b || ekstra.b, i: r.i || ekstra.i, u: r.u || ekstra.u, warna: ekstra.warna, sz: ekstra.sz });
  return String(r.t == null ? '' : r.t).replace(/\r/g, '').split('\n')
    .map((t, i) => (i ? '<w:r>' + gaya + '<w:br/></w:r>' : '') + (t ? `<w:r>${gaya}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>` : '')).join('');
}
const runs = (isi, ekstra) => keRun(isi).map((r) => run(r, ekstra)).join('');

function par(isiXml, o = {}) {
  let p = '';
  if (o.keepNext) p += '<w:keepNext/>';
  if (o.bdr) p += '<w:pBdr>' + o.bdr + '</w:pBdr>';
  if (o.shd) p += `<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`;
  if (o.tabs) p += '<w:tabs>' + o.tabs + '</w:tabs>';
  if (o.spacing) p += o.spacing;
  if (o.ind) p += '<w:ind ' + o.ind + '/>';
  if (o.jc) p += `<w:jc w:val="${o.jc}"/>`;
  return '<w:p>' + (p ? '<w:pPr>' + p + '</w:pPr>' : '') + isiXml + '</w:p>';
}
const JC = { l: 'left', r: 'right', c: 'center', j: 'both' };
const tinggiTepat = (pt) => `<w:spacing w:before="0" w:after="0" w:line="${TW(pt)}" w:lineRule="exact"/>`;

const TANPA_GARIS = '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
const garisSemua = (sz = 6, warna = '333333') => `<w:tblBorders><w:top w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/><w:left w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/><w:bottom w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/><w:right w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/><w:insideH w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/><w:insideV w:val="single" w:sz="${sz}" w:space="0" w:color="${warna}"/></w:tblBorders>`;

// tabel: lebar kolom dalam pt; sel = {xml, span, shd, vAlign}
function tabel(lebarKol, baris, o = {}) {
  const total = lebarKol.reduce((a, b) => a + b, 0);
  const mar = o.mar || [0, 0, 0, 0]; // atas kiri bawah kanan (pt)
  let x = '<w:tbl><w:tblPr>' + `<w:tblW w:w="${TW(total)}" w:type="dxa"/>` + (o.ind ? `<w:tblInd w:w="${TW(o.ind)}" w:type="dxa"/>` : '') +
    (o.garis || TANPA_GARIS) + '<w:tblLayout w:type="fixed"/>' +
    `<w:tblCellMar><w:top w:w="${TW(mar[0])}" w:type="dxa"/><w:left w:w="${TW(mar[1])}" w:type="dxa"/><w:bottom w:w="${TW(mar[2])}" w:type="dxa"/><w:right w:w="${TW(mar[3])}" w:type="dxa"/></w:tblCellMar>` +
    '<w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr><w:tblGrid>' +
    lebarKol.map((w) => `<w:gridCol w:w="${TW(w)}"/>`).join('') + '</w:tblGrid>';
  for (const r of baris) {
    x += '<w:tr><w:trPr><w:cantSplit/>' + (r.tinggi ? `<w:trHeight w:val="${TW(r.tinggi)}" w:hRule="${r.persis ? 'exact' : 'atLeast'}"/>` : '') + (r.judul ? '<w:tblHeader/>' : '') + '</w:trPr>';
    let ci = 0;
    for (const sel of r.sel) {
      const span = sel.span || 1;
      const w = lebarKol.slice(ci, ci + span).reduce((a, b) => a + b, 0);
      ci += span;
      let tc = `<w:tcW w:w="${TW(w)}" w:type="dxa"/>` + (span > 1 ? `<w:gridSpan w:val="${span}"/>` : '');
      if (sel.vm) tc += sel.vm === 'mulai' ? '<w:vMerge w:val="restart"/>' : '<w:vMerge/>';
      if (sel.bdr) tc += sel.bdr;
      if (sel.shd) tc += `<w:shd w:val="clear" w:color="auto" w:fill="${sel.shd}"/>`;
      if (sel.vAlign) tc += `<w:vAlign w:val="${sel.vAlign}"/>`;
      const isi = sel.xml && sel.xml.endsWith('</w:p>') ? sel.xml : (sel.xml || '') + par('', { spacing: tinggiTepat(1) });
      x += '<w:tc><w:tcPr>' + tc + '</w:tcPr>' + isi + '</w:tc>';
    }
    x += '</w:tr>';
  }
  return x + '</w:tbl>';
}

class Penulis {
  constructor(opsi) {
    const k = opsi.ukuranKertas || KERTAS[opsi.kertas] || KERTAS.A4;
    this.k = k;
    this.m = opsi.margin;
    this.CW = k.w - this.m.kiri - this.m.kanan;
    this.kel = opsi.huruf === 'sans' ? 'a' : 's';
    this.font = opsi.huruf === 'sans' ? 'Arial' : 'Times New Roman';
    this.s = Number(opsi.ukuran) || 12;
    this.spasi = Number(opsi.spasi) || 1.15;
    this.lh = this.s * 1.15 * this.spasi;
    this.gambar = []; // {src, nama, rid}
    this.idGambar = 0;
  }
  lebarTeks(t, b, s) { return lebar(bersihkan(t), this.kel + (b ? 'b' : 'r'), s || this.s); }
  img(im, wPt, hPt) {
    let g = this.gambar.find((x) => x.src === im.src);
    if (!g) { g = { src: im.src, nama: 'gambar' + (this.gambar.length + 1) + '.jpeg', rid: 'rIdG' + (this.gambar.length + 1) }; this.gambar.push(g); }
    const id = ++this.idGambar;
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
      `<wp:extent cx="${EMU(wPt)}" cy="${EMU(hPt)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Gambar ${id}"/>` +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${g.nama}"/><pic:cNvPicPr/></pic:nvPicPr>` +
      `<pic:blipFill><a:blip r:embed="${g.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
      `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${EMU(wPt)}" cy="${EMU(hPt)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>` +
      '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  ukur(im, maksW, maksH) { const k = Math.min(maksW / im.w, maksH / im.h); return [im.w * k, im.h * k]; }

  // ---- blok
  jarak(b) { return par('', { spacing: tinggiTepat(this.lh * (b.h == null ? 1 : b.h)) }); }
  p(b) {
    const ind = [];
    if (b.kiri) ind.push(`w:left="${TW(b.kiri * CM)}"`);
    if (b.inden) ind.push(`w:firstLine="${TW(b.inden * CM)}"`);
    return par(runs(b.isi, b.s ? { sz: this.s + b.s } : {}), { jc: JC[b.rata || 'l'], ind: ind.join(' '), keepNext: b.kw || b.utuh });
  }
  kvTabel(barisKv, kiri, ekstraKanan, acuan, s, pemisah = ':') {
    s = s || this.s;
    const lw = lebarLabelKv(acuan || barisKv, (k) => this.lebarTeks(k, false, s)) + s * 0.6;
    const tw = pemisah ? this.lebarTeks(pemisah, false, s) + s * 0.45 : 0;
    const vw = this.CW - kiri - lw - tw - (ekstraKanan || 0);
    return { lw, tw, vw };
  }
  // isi sel nilai kv: teks, daftar {butir}, atau kv bertingkat {kv}
  nilaiKv(v, w, s) {
    const sz = s === this.s ? {} : { sz: s };
    if (v && typeof v === 'object' && !Array.isArray(v) && v.butir) {
      const butir = v.butir.filter((x) => x != null && (typeof x === 'object' || String(x).trim() !== ''));
      if (!butir.length) return par('');
      if (butir.length === 1 && !v.selaluNomor) return this.nilaiKv(butir[0], w, s);
      const mulai = v.mulai || 0;
      let gant = v.gant ? v.gant * CM : this.lebarTeks('8.', false, s);
      if (!v.gant) { butir.forEach((_, i) => { gant = Math.max(gant, this.lebarTeks(penanda(v.gaya, i + mulai), false, s)); }); gant += s * 0.55; }
      return butir.map((it, i) => {
        const tanda = penanda(v.gaya, i + mulai);
        if (it && typeof it === 'object' && !Array.isArray(it) && it.kv) {
          const u = this.ukurKv(it.kv, w - gant, s, it.acuan, it.pemisah);
          return tabel([gant, u.lw, u.tw, u.vw].filter((x, j) => j !== 2 || u.tw), it.kv.map(([k, x], j) => ({
            sel: [{ xml: par(j === 0 ? run({ t: tanda }, sz) : '') }, { xml: par(runs(k, sz)) }].concat(u.tw ? [{ xml: par(run({ t: it.pemisah || ':' }, sz)) }] : []).concat([{ xml: this.nilaiKv(x, u.vw, s) }]),
          }))) + par('', { spacing: tinggiTepat(1) });
        }
        const isi = it && typeof it === 'object' && !Array.isArray(it) && 'isi' in it ? it.isi : it;
        return par(run({ t: tanda + '\t' }, sz) + runs(isi, sz), {
          tabs: `<w:tab w:val="left" w:pos="${TW(gant)}"/>`, ind: `w:left="${TW(gant)}" w:hanging="${TW(gant)}"`, jc: JC[v.rata || 'j'],
        });
      }).join('');
    }
    if (v && typeof v === 'object' && !Array.isArray(v) && v.kv) {
      const u = this.ukurKv(v.kv, w, s, v.acuan, v.pemisah);
      return tabel([u.lw, u.tw, u.vw].filter((x, j) => j !== 1 || u.tw), v.kv.map(([k, x]) => ({
        sel: [{ xml: par(runs(k, sz)) }].concat(u.tw ? [{ xml: par(run({ t: v.pemisah || ':' }, sz)) }] : []).concat([{ xml: this.nilaiKv(x, u.vw, s) }]),
      })));
    }
    const isi = v && typeof v === 'object' && !Array.isArray(v) && 'isi' in v ? v.isi : v;
    return par(runs(isi, sz), v && v.rata ? { jc: JC[v.rata] } : {});
  }
  ukurKv(baris, w, s, acuan, pemisah = ':') {
    const lw = Math.max(...(acuan || baris.map(([k]) => k)).map((k) => this.lebarTeks(k, false, s))) + s * 0.6;
    const tw = pemisah ? this.lebarTeks(pemisah, false, s) + s * 0.45 : 0;
    return { lw, tw, vw: w - lw - tw };
  }
  kv(b) {
    if (!b.baris.length) return '';
    const s = b.s ? this.s + b.s : this.s, pem = b.pemisah == null ? ':' : b.pemisah;
    const sz = s === this.s ? {} : { sz: s };
    const kiri = (b.kiri || 0) * CM, u = this.kvTabel(b.baris, kiri, 0, b.acuan, s, pem);
    const lebarKol = pem ? [u.lw, u.tw, u.vw] : [u.lw, u.vw];
    return tabel(lebarKol, b.baris.map(([k, v, o = {}]) => ({
      sel: [{ xml: par(runs(k, sz), o.inden ? { ind: `w:left="${TW(o.inden * CM)}"` } : {}) }]
        .concat(pem ? [{ xml: par(o.tanpaPemisah ? '' : run({ t: pem }, sz)) }] : []).concat([{ xml: this.nilaiKv(v, u.vw, s) }]),
    })), { ind: kiri });
  }
  kepala(b) {
    const kanan = b.kanan || '';
    if (!b.baris.length) return par(runs(kanan), { jc: 'right' });
    const kw = kanan ? this.lebarTeks(kanan) + 18 : 0;
    const u = this.kvTabel(b.baris, 0, kw);
    const kol = kanan ? [u.lw, u.tw, u.vw, kw] : [u.lw, u.tw, u.vw];
    return tabel(kol, b.baris.map(([k, v], i) => ({
      sel: [{ xml: par(runs(k)) }, { xml: par(run({ t: ':' })) }, { xml: par(runs(v)) }].concat(kanan ? [{ xml: par(i === 0 ? runs(kanan) : '', { jc: 'right' }) }] : []),
    })));
  }
  daftar(b) {
    const s = b.s ? this.s + b.s : this.s, sz = s === this.s ? {} : { sz: s };
    const kiri = (b.kiri || 0) * CM, mulai = b.mulai || 0;
    let gant = b.gant ? b.gant * CM : this.lebarTeks('8.', false, s);
    if (!b.gant) { b.butir.forEach((_, i) => { gant = Math.max(gant, this.lebarTeks(penanda(b.gaya, i + mulai), false, s)); }); gant += s * 0.55; }
    return b.butir.map((isi, i) => par(run({ t: penanda(b.gaya, i + mulai) + '\t' }, sz) + runs(isi, sz), {
      tabs: `<w:tab w:val="left" w:pos="${TW(kiri + gant)}"/>`, ind: `w:left="${TW(kiri + gant)}" w:hanging="${TW(gant)}"`, jc: JC[b.rata || 'j'], keepNext: b.kw,
    })).join('');
  }
  putus() { return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; }
  garis(b) {
    const h = this.lh * (b.h == null ? 0.6 : b.h);
    return par('', { bdr: `<w:bottom w:val="single" w:sz="${Math.round((b.tebal || 0.8) * 8)}" w:space="1" w:color="000000"/>`, spacing: tinggiTepat(h / 2) }) + par('', { spacing: tinggiTepat(h / 2) });
  }
  kop(b) {
    const sz = { besar: this.s + 3, sedang: this.s + 1, kecil: Math.max(8, this.s - 2) };
    const baris = b.baris.filter((r) => String(r.t || '').trim());
    const teks = baris.map((r) => par(run({ t: r.t, b: r.b }, { sz: sz[r.ukuran || 'kecil'] }), { jc: 'center', spacing: '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' })).join('') || par('');
    let x;
    if (b.logo) {
      const [w, h] = this.ukur(b.logo, 2.6 * CM, 2.1 * CM);
      x = tabel([w + 8, this.CW - 2 * (w + 8), w + 8], [{ sel: [{ xml: par(this.img(b.logo, w, h)), vAlign: 'center' }, { xml: teks, vAlign: 'center' }, { xml: par('') }] }]);
    } else x = teks;
    return x + par('', { bdr: '<w:bottom w:val="thickThinSmallGap" w:sz="24" w:space="1" w:color="000000"/>', spacing: tinggiTepat(4) });
  }
  // perkiraan jumlah baris teks setelah dilipat di lebar w
  barisLipat(t, w) {
    let n = 0;
    for (const bagian of String(t || '').split('\n')) {
      let cur = 0;
      n++;
      for (const kata of bagian.split(' ')) {
        const kw = this.lebarTeks(kata), sp = cur ? this.lebarTeks(' ') : 0;
        if (cur && cur + sp + kw > w) { n++; cur = kw; } else cur += sp + kw;
      }
    }
    return n;
  }
  barisAtas(k, w) { return (k.atas || []).reduce((a, t) => a + this.barisLipat(keRun(t).map((r) => r.t).join(''), w - 6), 0); }
  ttdKolom(k, w, nAtas, ruangPaksa) {
    const rata = JC[k.rata || 'c'];
    let x = '';
    for (let i = this.barisAtas(k, w); i < nAtas; i++) x += par('');
    (k.atas || []).forEach((t) => { x += par(runs(t), { jc: rata }); });
    const ruang = ruangPaksa || Math.max(58, this.lh * 3.6);
    if (k.gambar) {
      const [gw, gh] = this.ukur(k.gambar, Math.min(w - 8, 5.2 * CM), ruang);
      x += par(this.img(k.gambar, gw, gh), { jc: rata });
    } else if (k.meterai) {
      x += par(run({ t: 'Meterai Rp10.000' }, { warna: ABU, sz: 7 }), { jc: rata, spacing: tinggiTepat(ruang) });
    } else x += par('', { spacing: tinggiTepat(ruang) });
    const nama = String(k.nama || '').trim() || '........................................';
    x += par(run({ t: k.kurung ? '(' + nama + ')' : nama, b: k.tebal !== false, u: !!k.garis && !k.kurung }), { jc: rata });
    (k.bawah || []).filter((t) => String(t || '').trim()).forEach((t) => { x += par(runs(t), { jc: rata }); });
    return x;
  }
  ttd(b) {
    const kol = b.kolom.filter(Boolean);
    const wKol = kol.length === 1 ? (b.posisi === 'penuh' ? this.CW : this.CW * 0.46) : this.CW / kol.length;
    const nAtas = Math.max(...kol.map((k) => this.barisAtas(k, wKol)));
    if (kol.length === 1) {
      const posisi = b.posisi || 'kanan', w = posisi === 'penuh' ? this.CW : this.CW * 0.46, sisa = this.CW - w;
      const isi = { xml: this.ttdKolom(kol[0], w, nAtas) };
      if (posisi === 'penuh') return tabel([w], [{ sel: [isi] }]);
      if (posisi === 'kiri') return tabel([w, sisa], [{ sel: [isi, { xml: par('') }] }]);
      if (posisi === 'tengah') return tabel([sisa / 2, w, sisa / 2], [{ sel: [{ xml: par('') }, isi, { xml: par('') }] }]);
      return tabel([sisa, w], [{ sel: [{ xml: par('') }, isi] }]);
    }
    const w = this.CW / kol.length;
    return tabel(kol.map(() => w), [{ sel: kol.map((k) => ({ xml: this.ttdKolom(k, w, nAtas) })) }]);
  }
  tabel(b) {
    const s = b.s ? this.s + b.s : this.s;
    const tot = b.kolom.reduce((a, k) => a + k.lebar, 0);
    const kiri = (b.kiri || 0) * CM;
    const lw = b.kolom.map((k) => (k.lebar / tot) * (this.CW - kiri));
    const pp = (isi, rata, tebal, ind) => par(runs(isi, { sz: s, b: tebal }), { jc: JC[rata || 'l'], ind, spacing: '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' });
    const baris = [{ judul: true, sel: b.kolom.map((k) => ({ xml: pp(k.judul, 'c', true), shd: 'E6E8EB', vAlign: 'center' })) }];
    b.baris.forEach((r, ri) => baris.push({
      tinggi: b.tinggi ? b.tinggi * CM : 0,
      sel: r.map((c, i) => ({ xml: pp(c, b.kolom[i].rata, false, b.kolom[i].zigzag && ri % 2 === 1 ? `w:left="${TW(lw[i] * 0.48)}"` : ''), vAlign: b.tinggi ? 'center' : undefined })),
    }));
    (b.kaki || []).forEach((r) => baris.push({ sel: [{ xml: pp(r[0], 'r', true), span: lw.length - 1 }, { xml: pp(r[1], b.kolom[lw.length - 1].rata, true) }] }));
    return tabel(lw, baris, { garis: garisSemua(6), mar: [2.5, 4, 2.5, 4], ind: kiri || undefined });
  }
  kisi(b) {
    const s = b.s ? this.s + b.s : this.s, sz = s === this.s ? {} : { sz: s };
    const kiri = (b.kiri || 0) * CM, W = this.CW - kiri, pad = 3.5;
    const bulat = (x) => Math.round(x * 100) / 100;
    const batas = new Set([0, 100]);
    const posisi = b.baris.map((r) => {
      const tot = r.sel.reduce((a, c) => a + (c.w || 0), 0) || 100;
      let a = 0;
      return r.sel.map((c) => { const x0 = bulat(a); a += ((c.w || 0) / tot) * 100; const x1 = bulat(a); batas.add(x0); batas.add(x1); return [x0, x1]; });
    });
    const grid = [...batas].sort((p, q) => p - q);
    const lebarKol = grid.slice(1).map((g, i) => ((g - grid[i]) / 100) * W);
    const ruang = b.ruangTtd || Math.max(40, s * 1.15 * 3.2);
    const pp = (isi, c) => par(runs(isi, { ...sz, b: c.b }), { jc: JC[c.rata || 'l'], spacing: '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' });
    const baris = b.baris.map((r, ri) => ({
      tinggi: r.tinggi ? r.tinggi * CM : 0,
      sel: r.sel.map((c, ci) => {
        const [x0, x1] = posisi[ri][ci];
        const i0 = grid.indexOf(x0), i1 = grid.indexOf(x1), span = Math.max(1, i1 - i0);
        const w = lebarKol.slice(i0, i1).reduce((p, q) => p + q, 0);
        let xml;
        if (c.vm === 'lanjut') xml = par('');
        else if (c.ttd) xml = this.ttdKolom(c.ttd, w - 2 * pad, 0, ruang);
        else if (c.centang) xml = par(run({ t: '√', b: true }, { sz: s * 1.15 }), { jc: 'center' });
        else xml = pp(c.isi, c);
        return { xml, span, vm: c.vm, shd: c.latar ? c.latar.replace('#', '') : undefined, vAlign: c.centang || c.tengah ? 'center' : undefined };
      }),
    }));
    const padY = b.padY == null ? 2 : Math.max(0.8, b.padY - 0.4);
    return tabel(lebarKol, baris, { garis: garisSemua(6, '000000'), mar: [padY, pad, padY, pad], ind: kiri });
  }
  // grup: semua paragraf diberi "keep with next" supaya Word tidak memisahkan isinya ke halaman lain
  grup(b) {
    const x = b.blok.filter((c) => c && typeof this[c.j] === 'function').map((c) => this[c.j](c)).join('');
    return x.replace(/<w:pPr>(?!<w:keepNext\/>)/g, '<w:pPr><w:keepNext/>').replace(/<w:p>(?!<w:pPr>)/g, '<w:p><w:pPr><w:keepNext/></w:pPr>');
  }
  lambang(b) {
    if (!b.im || !b.im.w) return '';
    const [w, h] = this.ukur(b.im, (b.lebar || 9) * CM, (b.tinggi || 4) * CM);
    return par(this.img(b.im, w, h), { jc: JC[b.rata || 'c'], spacing: '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' });
  }
  // tinggi ruang memuai sudah dihitung mesin tata letak; dikurangi sedikit karena tinggi baris Word tidak persis sama
  lentur(b) { return par('', { spacing: tinggiTepat(Math.max(this.lh, (b.tinggi || this.lh * 2) * 0.93)) }); }
  label(b) {
    const W = b.w * CM, H = b.h * CM, jx = b.jx * CM, jy = b.jy * CM, tinggi = this.k.h - this.m.atas - this.m.bawah;
    const perHal = Math.max(1, Math.floor((tinggi + jy + 0.5) / (H + jy))), lebarKol = [];
    for (let k = 0; k < b.kolom; k++) { if (k && jx > 0) lebarKol.push(jx); lebarKol.push(W); }
    const bdr = '<w:tcBorders>' + ['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="dashed" w:sz="4" w:space="0" w:color="8A929C"/>`).join('') + '</w:tcBorders>';
    const baris = [], jm = Math.ceil(b.isi.length / b.kolom);
    for (let r = 0; r < jm; r++) {
      const sel = [];
      for (let k = 0; k < b.kolom; k++) {
        if (k && jx > 0) sel.push({ xml: par('') });
        const i = r * b.kolom + k, br = b.isi[i] || [], s = (b.ukuran && b.ukuran[i]) || this.s;
        sel.push({ vAlign: 'center', bdr: b.garis ? bdr : '', xml: br.map((x) => { const z = Math.max(6, s + (x.s || 0)); return par(run({ t: x.t, b: x.b }, { sz: z }), { jc: 'center', ind: `w:left="${TW(5)}" w:right="${TW(5)}"`, spacing: tinggiTepat(z * 1.18) }); }).join('') || par('') });
      }
      baris.push({ tinggi: H, persis: true, sel });
    }
    let x = '';
    for (let h = 0; h < jm; h += perHal) {
      if (h) x += '<w:p><w:pPr>' + tinggiTepat(1) + '</w:pPr><w:r><w:br w:type="page"/></w:r></w:p>';
      const isi = [];
      baris.slice(h, h + perHal).forEach((r, i) => { if (i && jy > 0) isi.push({ tinggi: jy, persis: true, sel: lebarKol.map(() => ({ xml: par('', { spacing: tinggiTepat(1) }) })) }); isi.push(r); });
      x += tabel(lebarKol, isi);
    }
    return x;
  }
  potong() {
    return par('', { bdr: `<w:bottom w:val="dashed" w:sz="6" w:space="1" w:color="${ABU}"/>`, spacing: tinggiTepat(this.lh) }) + par('', { spacing: tinggiTepat(this.lh * 0.8) });
  }
  kuitansi(b) {
    const pad = 10, wi = this.CW - 2 * pad - 2;
    let x = '';
    if (b.usaha && String(b.usaha.nama || '').trim()) {
      x += par(run({ t: b.usaha.nama, b: true }));
      if (String(b.usaha.alamat || '').trim()) x += par(run({ t: b.usaha.alamat }, { sz: Math.max(8, this.s - 2) }), { bdr: '<w:bottom w:val="single" w:sz="4" w:space="4" w:color="555555"/>' });
    }
    const no = 'No. ' + (String(b.nomor || '').trim() || '..............');
    x += tabel([wi * 0.6, wi * 0.4], [{ sel: [{ xml: par(run({ t: b.judul || 'KUITANSI', b: true }, { sz: this.s + 7 })), vAlign: 'bottom' }, { xml: par(run({ t: no }), { jc: 'right' }), vAlign: 'bottom' }] }]);
    x += par('', { spacing: tinggiTepat(6) });
    const label = ['Sudah terima dari', 'Uang sejumlah', 'Untuk pembayaran'];
    const lw = Math.max(...label.map((l) => this.lebarTeks(l))) + this.s * 0.6, tw = this.lebarTeks(':') + this.s * 0.45;
    const nilai = [
      { xml: par(run({ t: b.dari || '........................................', b: true })) },
      { xml: par(run({ t: b.terbilang || '........................................', b: true, i: true })), shd: 'E4E7EB' },
      { xml: par(runs(b.untuk || '........................................')) },
    ];
    x += tabel([lw, tw, wi - lw - tw], label.map((l, i) => ({ sel: [{ xml: par(run({ t: l })) }, { xml: par(run({ t: ':' })) }, nilai[i]] })), { mar: [2, 0, 2, 0] });
    x += par('', { spacing: tinggiTepat(10) });
    const jumlah = par(run({ t: b.jumlah || 'Rp ..................', b: true }, { sz: this.s + 3 }), {
      bdr: '<w:top w:val="single" w:sz="8" w:space="4" w:color="000000"/><w:left w:val="single" w:sz="8" w:space="4" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:space="4" w:color="000000"/><w:right w:val="single" w:sz="8" w:space="4" w:color="000000"/>',
      shd: 'E4E7EB', ind: `w:left="${TW(6)}" w:right="${TW(wi * 0.1)}"`,
    });
    const kiri = par('') + par('') + jumlah;
    const kanan = this.ttdKolom({ atas: [b.tempatTanggal || '', b.peran || 'Yang menerima,'], nama: b.nama, bawah: [b.jabatan || ''], meterai: b.meterai, gambar: b.gambar, garis: true }, wi / 2, 2);
    x += tabel([wi / 2, wi / 2], [{ sel: [{ xml: kiri }, { xml: kanan }] }]);
    x += par('', { spacing: tinggiTepat(4) });
    return tabel([this.CW], [{ sel: [{ xml: x }] }], { garis: garisSemua(12, '000000'), mar: [pad, pad, pad, pad] }) + par('', { spacing: tinggiTepat(2) });
  }

  dokumen(dok) {
    let body = '';
    for (const b of dok.blok) {
      if (!b || typeof this[b.j] !== 'function') continue;
      body += this[b.j](b);
    }
    const k = this.k, m = this.m;
    body += par('', { spacing: tinggiTepat(1) });
    body += `<w:sectPr><w:pgSz w:w="${TW(k.w)}" w:h="${TW(k.h)}"/><w:pgMar w:top="${TW(m.atas)}" w:right="${TW(m.kanan)}" w:bottom="${TW(m.bawah)}" w:left="${TW(m.kiri)}" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>`;
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' + body + '</w:body></w:document>';
  }
  gaya() {
    const f = esc(this.font);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:eastAsia="${f}" w:cs="${f}"/><w:sz w:val="${this.s * 2}"/><w:szCs w:val="${this.s * 2}"/><w:lang w:val="id-ID" w:eastAsia="id-ID" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>` +
      `<w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0" w:line="${Math.round(240 * this.spasi)}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '</w:styles>';
  }
}

// ---------------------------------------------------------------- ZIP (tanpa kompresi)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(berkas) {
  const enc = new TextEncoder(), lokal = [], pusat = [];
  let off = 0;
  const d = new Date(), waktu = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
  const tgl = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  for (const [nama, isi] of berkas) {
    const data = typeof isi === 'string' ? enc.encode(isi) : isi, nm = enc.encode(nama), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, waktu, true); h.setUint16(12, tgl, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
    h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    lokal.push(new Uint8Array(h.buffer), nm, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, waktu, true); c.setUint16(14, tgl, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    pusat.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + data.length;
  }
  const ukPusat = pusat.reduce((a, u) => a + u.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, berkas.length, true); e.setUint16(10, berkas.length, true);
  e.setUint32(12, ukPusat, true); e.setUint32(16, off, true);
  return new Blob([...lokal, ...pusat, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

export function keDocx(dok, opsi) {
  const W = new Penulis(opsi);
  const dokumen = W.dokumen(dok);
  const kini = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const relDok = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdGaya" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '<Relationship Id="rIdSetel" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
    W.gambar.map((g) => `<Relationship Id="${g.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${g.nama}"/>`).join('') + '</Relationships>';
  const berkas = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>'],
    ['docProps/core.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      `<dc:title>${esc(dok.judul || 'Surat')}</dc:title><dc:creator>Suratku</dc:creator><dc:language>id-ID</dc:language>` +
      `<dcterms:created xsi:type="dcterms:W3CDTF">${kini}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${kini}</dcterms:modified></cp:coreProperties>`],
    ['docProps/app.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Suratku</Application></Properties>'],
    ['word/_rels/document.xml.rels', relDok],
    ['word/document.xml', dokumen],
    ['word/styles.xml', W.gaya()],
    ['word/settings.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>'],
  ];
  W.gambar.forEach((g) => berkas.push(['word/media/' + g.nama, dataUrlKeByte(g.src)]));
  return zip(berkas);
}
