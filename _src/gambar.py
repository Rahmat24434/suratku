#!/usr/bin/env python3
"""Membuat ikon dan gambar pratinjau (og.png) Suratku dengan Playwright.
Jalankan dari akar repo:  python3 _src/gambar.py
"""
import base64, pathlib
from playwright.sync_api import sync_playwright

AKAR = pathlib.Path(__file__).resolve().parent.parent
IMG = AKAR / "assets" / "img"
IMG.mkdir(parents=True, exist_ok=True)
def b64(p): return "data:font/woff2;base64," + base64.b64encode((AKAR / p).read_bytes()).decode()
KETIK = b64("assets/fonts/ui/courier-prime-latin-700-normal.woff2")
SANS = b64("assets/fonts/ui/public-sans-latin-wght-normal.woff2")
SERIF = b64("assets/fonts/dok/sr.woff2")
SERIFB = b64("assets/fonts/dok/sb.woff2")

LOGO = ('<svg viewBox="0 0 30 34" xmlns="http://www.w3.org/2000/svg"><path d="M3 1h17l7 7v24a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="#fff" stroke="#233A8E" stroke-width="2"/>'
        '<path d="M20 1v7h7" fill="none" stroke="#233A8E" stroke-width="2" stroke-linejoin="round"/>'
        '<path d="M7 13h12M7 18h14M7 23h8" stroke="#233A8E" stroke-width="2" stroke-linecap="round"/>'
        '<circle cx="21.5" cy="26.5" r="4.3" fill="none" stroke="#6B3FA0" stroke-width="1.8"/></svg>')
(IMG / "favicon.svg").write_text(LOGO.replace('viewBox="0 0 30 34"', 'viewBox="-2 0 34 34"'), encoding="utf-8")

IKON = """<!doctype html><html><head><style>
html,body{margin:0;width:%(s)dpx;height:%(s)dpx;background:%(bg)s;display:grid;place-items:center}
svg{width:%(w)dpx;height:auto}</style></head><body>%(logo)s</body></html>"""

OG = """<!doctype html><html><head><style>
@font-face{font-family:K;src:url(%(ketik)s) format('woff2');font-weight:700}
@font-face{font-family:S;src:url(%(sans)s) format('woff2');font-weight:100 900}
@font-face{font-family:D;src:url(%(serif)s) format('woff2');font-weight:400}
@font-face{font-family:D;src:url(%(serifb)s) format('woff2');font-weight:700}
html,body{margin:0;width:1200px;height:630px;background:#fff;font-family:S,sans-serif;color:#1B2232;overflow:hidden}
.w{display:grid;grid-template-columns:600px 1fr;height:100%%;padding-left:64px;box-sizing:border-box}
.k{align-self:center}
.m{display:flex;align-items:center;gap:14px;font-family:K;font-weight:700;font-size:40px;margin-bottom:30px}
.m svg{width:40px;height:46px}
h1{font-family:K;font-size:66px;line-height:1.05;margin:0 0 22px;letter-spacing:-.01em}
p{font-size:28px;line-height:1.35;margin:0;color:#4E586B}
.map{background:#C9D5E4;margin-top:70px;border-radius:0 0 0 0;position:relative;padding:34px 0 0 34px}
.map:before{content:'';position:absolute;left:0;top:-22px;width:200px;height:24px;background:#C9D5E4;border-radius:12px 16px 0 0}
.kertas{background:#fff;height:600px;padding:46px 0 0 48px;box-shadow:0 2px 4px rgba(23,33,60,.15),0 18px 40px -18px rgba(23,33,60,.5);font-family:D;font-size:19px;line-height:1.45;color:#111}
.r{text-align:right;padding-right:48px}.b{font-weight:700}.t{color:#9aa3ae;letter-spacing:2px}
</style></head><body><div class="w"><div class="k">
<div class="m">%(logo)s<span>Suratku</span></div>
<h1>Surat siap cetak, tinggal isi titik-titiknya</h1>
<p>Surat izin, surat kuasa, kuitansi, dan nota. Unduh PDF atau Word, gratis.</p>
</div><div class="map"><div class="kertas">
<div class="r">Banjarmasin, 12 Desember 2026</div><br>
<div>Kepada Yth.<br>Bapak Hendra Wijaya<br>Manajer Personalia<br>di tempat</div><br>
<div>Dengan hormat,</div><br>
<div>Saya yang bertanda tangan di bawah ini:<br>&nbsp;&nbsp;&nbsp;&nbsp;Nama&nbsp;&nbsp;&nbsp;&nbsp;: <span class="t">..........................</span><br>&nbsp;&nbsp;&nbsp;&nbsp;Jabatan&nbsp;: <span class="t">..........................</span></div>
</div></div></div></body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch()
    for nama, s, w, bg in [("ikon-32.png", 32, 24, "#fff"), ("ikon-180.png", 180, 118, "#E7EBF6"), ("ikon-192.png", 192, 124, "#E7EBF6"),
                           ("ikon-512.png", 512, 330, "#E7EBF6"), ("ikon-maskable-512.png", 512, 250, "#E7EBF6")]:
        pg = b.new_page(viewport={"width": s, "height": s})
        pg.set_content(IKON % {"s": s, "w": w, "logo": LOGO, "bg": bg})
        pg.screenshot(path=str(IMG / nama))
        pg.close()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(OG % {"ketik": KETIK, "sans": SANS, "serif": SERIF, "serifb": SERIFB, "logo": LOGO})
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
    pg.screenshot(path=str(IMG / "og.png"))
    b.close()
print("ikon dan og.png dibuat di", IMG)
