import os, sys, json, subprocess
sys.path.insert(0, os.path.dirname(__file__))
import logo
FONT, OUT = sys.argv[1], sys.argv[2]
INK, PORC, NIGHT, MIST = "#0F3B57", "#EEEAE2", "#08202F", "#C8DEEF"   # Adriatic, Stone, Night, Adriatic 200 (D1)
COLS = {"adriatic": INK, "stone": PORC, "black": "#000000", "white": "#FFFFFF", "currentcolor": "currentColor"}
def w(rel, text):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(text); return p
def png(svg, rel, width=None, height=None):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    subprocess.run(["rsvg-convert", "-o", p] + (["-w", str(width)] if width else []) + (["-h", str(height)] if height else []) + [svg], check=True); return p
def doc(vb, body, title, extra=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}"{extra}><title>{title}</title>{body}</svg>\n'
def vb(b, pad=0): return f"{logo.f(b[0] - pad)} {logo.f(b[1] - pad)} {logo.f(b[2] + 2 * pad)} {logo.f(b[3] + 2 * pad)}"

WM = logo.wordmark(FONT)   # the "pluthos Core" lockup was dropped (D2)
SYM = logo.symbol(120, 0.05, "final"); SYM_S = logo.symbol(120, 0.05, "small")
tmp = os.path.join(OUT, "_tmp"); os.makedirs(tmp, exist_ok=True)

# ---- logo SVG ----
for n, c in COLS.items():
    w(f"logo/svg/pluthos-wordmark-{n}.svg", doc(vb(WM["bbox"]), f'<path fill="{c}" d="{WM["d"]}"/>', "pluthos"))
    w(f"logo/svg/pluthos-symbol-{n}.svg", doc("0 0 120 120", f'<path fill="{c}" d="{SYM}"/>', "Pluthos symbol"))
for n in ("adriatic", "stone", "currentcolor"):
    c = COLS[n]
    w(f"logo/svg/pluthos-symbol-small-{n}.svg", doc("0 0 120 120", f'<path fill="{c}" d="{SYM_S}"/>', "Pluthos symbol, small sizes"))
# clear-space construction sheet (x = diameter of the o)
b = WM["bbox"]; cx, cy, R = WM["o"]; X = R            # clear space = half the o = R
cs = (f'<rect x="{b[0] - X}" y="{b[1] - X}" width="{b[2] + 2 * X}" height="{b[3] + 2 * X}" fill="none" stroke="#236A90" stroke-width="12" stroke-dasharray="48 36"/>'
      f'<path fill="{INK}" d="{WM["d"]}"/>'
      f'<line x1="{b[0]}" y1="0" x2="{b[0] + b[2]}" y2="0" stroke="#236A90" stroke-width="8"/><line x1="{b[0]}" y1="-1080" x2="{b[0] + b[2]}" y2="-1080" stroke="#236A90" stroke-width="8" stroke-dasharray="24 24"/>'
      f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#D36614" stroke-width="10"/>')
w("logo/svg/pluthos-wordmark-construction.svg", doc(vb(b, X + 60), cs, "pluthos wordmark construction: clear space, baseline, x-height"))

# ---- logo PNG ----
for n in ("adriatic", "stone"):
    src = os.path.join(OUT, f"logo/svg/pluthos-wordmark-{n}.svg")
    for scale, suf in ((1, ""), (2, "@2x"), (3, "@3x")): png(src, f"logo/png/pluthos-wordmark-{n}-h28{suf}.png", height=28 * scale)
    png(src, f"logo/png/pluthos-wordmark-{n}-1200w.png", width=1200)
    s2 = os.path.join(OUT, f"logo/svg/pluthos-symbol-{n}.svg")
    for sz in (64, 128, 256, 512): png(s2, f"logo/png/pluthos-symbol-{n}-{sz}.png", sz, sz)

# ---- app icons ----
def icon_svg(size, bg, fg, k, path=SYM, radius=0):
    d = size * k; s = d / 108.0; off = size / 2 - 60 * s
    rect = f'<rect width="{size}" height="{size}" rx="{radius}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">{rect}<g transform="translate({off:.2f} {off:.2f}) scale({s:.5f})"><path fill="{fg}" d="{path}"/></g></svg>'
def mk(name, rel, size, bg, fg, k, path=SYM, radius=0, out_size=None):
    p = w(f"_tmp/{name}.svg", icon_svg(size, bg, fg, k, path, radius)); return png(p, rel, out_size or size, out_size or size)
mk("icon", "app-icons/expo/icon.png", 1024, INK, PORC, 0.54)
mk("ios-dark", "app-icons/expo/ios-dark.png", 1024, NIGHT, PORC, 0.54)
mk("ios-tinted", "app-icons/expo/ios-tinted.png", 1024, "#000000", "#FFFFFF", 0.54)
mk("adaptive", "app-icons/expo/adaptive-icon.png", 1024, None, PORC, 0.42)
mk("mono", "app-icons/expo/adaptive-icon-monochrome.png", 1024, None, "#FFFFFF", 0.42)
mk("splash", "app-icons/expo/splash-icon.png", 1024, None, INK, 0.78)
mk("splash-dark", "app-icons/expo/splash-icon-dark.png", 1024, None, PORC, 0.78)
mk("fav48", "app-icons/expo/favicon.png", 96, INK, PORC, 0.62, SYM_S, radius=20, out_size=48)
mk("touch", "app-icons/web/apple-touch-icon.png", 180, INK, PORC, 0.54)
mk("i192", "app-icons/web/icon-192.png", 192, INK, PORC, 0.54)
mk("i512", "app-icons/web/icon-512.png", 512, INK, PORC, 0.54)
mk("mask", "app-icons/web/icon-maskable-512.png", 512, INK, PORC, 0.46)
ico = [mk(f"fav{s}", f"_tmp/fav-{s}.png", 96, INK, PORC, 0.62, SYM_S, radius=20, out_size=s) for s in (16, 32, 48)]
subprocess.run(["convert"] + ico + [os.path.join(OUT, "app-icons/web/favicon.ico")], check=True)
fav = (f'<style>path{{fill:{INK}}}@media (prefers-color-scheme: dark){{path{{fill:{PORC}}}}}</style><path d="{SYM_S}"/>')
w("app-icons/web/favicon.svg", doc("0 0 120 120", fav, "Pluthos"))
w("app-icons/web/site.webmanifest", json.dumps({"name": "Pluthos Core", "short_name": "Pluthos", "icons": [
    {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
    {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "theme_color": INK, "background_color": PORC, "display": "standalone"}, indent=2) + "\n")

# ---- social ----
def social(Wd, Hd, rel):
    b = WM["bbox"]; ww = Wd * 0.44; s = ww / b[2]; x = (Wd - ww) / 2; y = Hd * 0.5 - (b[3] * s) / 2 - Hd * 0.04
    body = (f'<rect width="{Wd}" height="{Hd}" fill="{INK}"/><g transform="translate({x:.1f} {y:.1f}) scale({s:.5f}) translate({-b[0]} {-b[1]})"><path fill="{PORC}" d="{WM["d"]}"/></g>'
            f'<text x="{Wd / 2}" y="{y + b[3] * s + Hd * 0.105:.1f}" text-anchor="middle" font-family="Inter" font-weight="500" font-size="{Hd * 0.047:.1f}" fill="{MIST}">Free, open-source personal finance</text>')
    p = w(f"_tmp/social-{Wd}.svg", f'<svg xmlns="http://www.w3.org/2000/svg" width="{Wd}" height="{Hd}" viewBox="0 0 {Wd} {Hd}">{body}</svg>'); png(p, rel, Wd, Hd)
social(1280, 640, "social/github-social-preview-1280x640.png"); social(1200, 630, "social/og-image-1200x630.png")
for n, c in (("light", INK), ("dark", PORC)):
    w(f"social/readme-header-{n}.svg", doc(vb(WM["bbox"], 570), f'<path fill="{c}" d="{WM["d"]}"/>', "pluthos", ' width="360"'))
import shutil; shutil.rmtree(tmp)
print(sum(len(f) for _, _, f in os.walk(OUT)), "files")
