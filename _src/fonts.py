"""Siapkan font dokumen Suratku: Liberation Serif/Sans (metrik sama dengan Times New Roman/Arial),
subset Latin, TTF (untuk PDF) + WOFF2 (pratinjau), dan tabel lebar glyph assets/js/metrik.js.
Pakai: python3 -I _src/fonts.py
"""
import json, os
from fontTools.ttLib import TTFont
from fontTools import subset

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = '/usr/share/fonts/truetype/liberation/'
RANGES = [(0x20, 0x7E), (0xA0, 0xFF), (0x100, 0x17F), (0x2013, 0x2014), (0x2018, 0x201A), (0x201C, 0x201E),
          (0x2022, 0x2022), (0x2026, 0x2026), (0x20AC, 0x20AC), (0x2212, 0x2212), (0x221A, 0x221A)]
WANT = [c for a, b in RANGES for c in range(a, b + 1)]
FONTS = {  # id: (berkas, keluarga CSS, tebal, gaya, nama PostScript, serif?)
    'sr': ('LiberationSerif-Regular.ttf', 'Suratku Serif', 400, 'normal', 'SuratkuSerif-Regular', True),
    'sb': ('LiberationSerif-Bold.ttf', 'Suratku Serif', 700, 'normal', 'SuratkuSerif-Bold', True),
    'si': ('LiberationSerif-Italic.ttf', 'Suratku Serif', 400, 'italic', 'SuratkuSerif-Italic', True),
    'ar': ('LiberationSans-Regular.ttf', 'Suratku Sans', 400, 'normal', 'SuratkuSans-Regular', False),
    'ab': ('LiberationSans-Bold.ttf', 'Suratku Sans', 700, 'normal', 'SuratkuSans-Bold', False),
    'ai': ('LiberationSans-Italic.ttf', 'Suratku Sans', 400, 'italic', 'SuratkuSans-Italic', False),
}
fonts = {k: TTFont(LIB + v[0]) for k, v in FONTS.items()}
common = set(WANT)
for f in fonts.values():
    common &= set(f.getBestCmap().keys())
chars = sorted(common)
print('karakter:', len(chars), 'dari', len(WANT))
out = os.path.join(AKAR, 'assets/fonts/dok'); os.makedirs(out, exist_ok=True)
metrics = {}
for k, (fn, fam, w, st, ps, serif) in FONTS.items():
    o = subset.Options(); o.layout_features = ['kern']; o.name_IDs = ['*']; o.notdef_outline = True; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=chars); f = fonts[k]; s.subset(f)
    # OFL: turunan (subset) tidak boleh memakai nama cadangan "Liberation", jadi namanya diganti.
    sub = {400: 'Regular', 700: 'Bold'}[w] if st == 'normal' else 'Italic'
    nt = f['name']
    for rec in list(nt.names):
        if rec.nameID in (16, 17, 18, 21, 22): nt.removeNames(nameID=rec.nameID)
    for nid, val in {1: fam, 2: sub, 3: ps + ';subset-Suratku', 4: fam + ' ' + sub, 6: ps,
                     10: 'Subset dari Liberation Fonts 2 (SIL OFL 1.1) untuk Suratku.'}.items():
        nt.setName(val, nid, 3, 1, 0x409)
        nt.setName(val, nid, 1, 0, 0)
    f.flavor = None; f.save(os.path.join(out, k + '.ttf'))
    f.flavor = 'woff2'; f.save(os.path.join(out, k + '.woff2'))
    g = TTFont(os.path.join(out, k + '.ttf'))
    cmap, hmtx, order = g.getBestCmap(), g['hmtx'].metrics, g.getGlyphOrder()
    gid = {n: i for i, n in enumerate(order)}
    os2, hhea, head, post = g['OS/2'], g['hhea'], g['head'], g['post']
    upm = head.unitsPerEm
    metrics[k] = {'family': fam, 'weight': w, 'style': st, 'ps': ps, 'upm': upm, 'serif': serif,
                  'asc': hhea.ascent, 'desc': hhea.descent, 'cap': getattr(os2, 'sCapHeight', 0) or int(upm * 0.7),
                  'bbox': [head.xMin, head.yMin, head.xMax, head.yMax], 'italic': post.italicAngle,
                  'gid': [gid[cmap[c]] for c in chars], 'adv': [hmtx[cmap[c]][0] for c in chars]}
js = ('/* Dibuat otomatis oleh _src/fonts.py: lebar glyph Suratku Serif/Sans (subset Liberation) untuk tata letak. Jangan diubah manual. */\n'
      'export const METRIK = ' + json.dumps({'chars': ''.join(chr(c) for c in chars), 'fonts': metrics}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(AKAR, 'assets/js/metrik.js'), 'w', encoding='utf-8').write(js)
for fn in sorted(os.listdir(out)): print(fn, os.path.getsize(os.path.join(out, fn)))
print('metrik.js', os.path.getsize(os.path.join(AKAR, 'assets/js/metrik.js')))
