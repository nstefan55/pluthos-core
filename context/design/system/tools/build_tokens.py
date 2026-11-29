"""Pluthos Core design tokens - palette: Adriatic & Stone (D1, 2026-11-22).

One source -> tokens.json (W3C Design Tokens), theme.ts and tokens.css.
Run:  python3 build_tokens.py <output-dir>     (no dependencies beyond Python 3.9+)
The build stops if any colour pair fails its contrast threshold or the chart palette
fails its colour-vision checks, so the three files can never drift below the spec.
"""
import sys, json, os, math, itertools

# ---- colour maths (WCAG 2 contrast, OKLab, Machado-Oliveira-Fernandes 2009 CVD simulation) ----
def _lin(h):
    h = h.lstrip("#"); return [(lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
def contrast(a, b):
    la, lb = sorted((0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05 for r, g, bl in (_lin(a), _lin(b))), reverse=True); return la / lb
def _oklab(r, g, b):
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3); m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3); s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)
_CVD = {"protan": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
        "deutan": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]]}
def _sim(h, kind):
    r, g, b = _lin(h); M = _CVD[kind]; return [max(0.0, min(1.0, M[i][0] * r + M[i][1] * g + M[i][2] * b)) for i in range(3)]
def delta_e(a, b, kind=None):
    return 100 * math.dist(_oklab(*(_sim(a, kind) if kind else _lin(a))), _oklab(*(_sim(b, kind) if kind else _lin(b))))
def lightness_chroma(h):
    L, a, b = _oklab(*_lin(h)); return L, math.hypot(a, b)
BAND = {"light": (0.43, 0.77), "dark": (0.48, 0.67)}
def check_series(pal, mode, surface, all_pairs=False):
    """Categorical chart palette: lightness band, chroma floor, CVD separation, normal-vision floor, 3:1 on the surface."""
    lo, hi = BAND[mode]; out = []
    out += [f"{c} lightness outside {lo}-{hi}" for c in pal if not lo <= lightness_chroma(c)[0] <= hi]
    out += [f"{c} chroma below 0.10" for c in pal if lightness_chroma(c)[1] < 0.10]
    pairs = list(itertools.combinations(range(len(pal)), 2)) if all_pairs else [(i, i + 1) for i in range(len(pal) - 1)]
    cvd = min(delta_e(pal[i], pal[j], k) for i, j in pairs for k in _CVD); nor = min(delta_e(pal[i], pal[j]) for i, j in pairs)
    if cvd < 8.0: out.append(f"CVD separation {cvd:.1f} < 8")
    if nor < 15.0: out.append(f"normal-vision separation {nor:.1f} < 15")
    out += [f"{c} below 3:1 on {surface}" for c in pal if contrast(c, surface) < 3.0]
    return out, cvd, nor
def check_ordinal(ramp, surface):
    Ls = [lightness_chroma(c)[0] for c in ramp]; out = []
    if any(a - b < 0.06 for a, b in zip(Ls, Ls[1:])): out.append("ordinal steps closer than 0.06 L")
    if contrast(ramp[0], surface) < 2.0: out.append("lightest ordinal step below 2:1")
    return out

OUT = sys.argv[1] if len(sys.argv) > 1 else None

COLOR = {
 "adriatic": {"50": "#F2F8FC", "100": "#E2EFF9", "200": "#C8DEEF", "300": "#A2C4DE", "400": "#74A2C5", "500": "#4B81A7", "600": "#2C658C", "700": "#1D5071", "800": "#0F3B57", "900": "#052D45", "950": "#08202F"},
 "sea": {"50": "#F3F8FB", "100": "#E7F2F8", "200": "#D1E5F2", "300": "#7CBCDD", "400": "#5297BD", "500": "#236A90", "600": "#005880", "700": "#00486C", "800": "#003753", "900": "#00293D"},
 "stone": {"0": "#FFFFFF", "50": "#F6F4F0", "100": "#EEEAE2", "200": "#E7E1D6", "300": "#DFD8CC", "400": "#CEC5B4", "500": "#B4AA96"},
 "slate":     {"100": "#E8EBF3", "200": "#D0D4E1", "300": "#AEB4C4", "400": "#7E8398", "500": "#71778A", "600": "#5A6072", "700": "#434A5D", "800": "#2C3247", "900": "#191E30"},
 "green":     {"50": "#E3F2EA", "200": "#B5DCC6", "300": "#7FD6A8", "400": "#3FB37D", "500": "#1F8A5B", "700": "#17603F", "900": "#11301F"},
 "amber":     {"50": "#FBF0D2", "200": "#EBD490", "300": "#F0C766", "400": "#D9A21B", "500": "#B0740F", "700": "#7A5300", "900": "#3A2C08"},
 "red":       {"50": "#FBE4E1", "200": "#F0B8B1", "300": "#F5A199", "400": "#E5645A", "500": "#C8382F", "700": "#9B2A20", "900": "#3D1613"},
 "night": {"surface": "#0B2D40", "raised": "#10364C", "sunken": "#071A26", "line": "#173F57", "lineStrong": "#6488A1", "brand": "#114765", "body": "#D5E0E8", "muted": "#9AAEBC", "disabled": "#506D81", "neutralBg": "#234154", "neutralText": "#BECBD5", "neutralSolid": "#8098A8", "infoBg": "#004360", "infoText": "#B0D6EC"},
}
def ref(path):
    a, b = path.split("."); return COLOR[a][b]
# semantic: name -> (light ref, dark ref)
SEM = {
 "bg.app":            ("stone.100", "adriatic.950"),
 "bg.surface":        ("stone.0",   "night.surface"),
 "bg.raised":         ("stone.0",   "night.raised"),
 "bg.sunken":         ("stone.200", "night.sunken"),
 "bg.brand":          ("adriatic.800",       "night.brand"),
 "bg.accentSubtle":   ("sea.50",       "night.infoBg"),
 "border.subtle":     ("stone.300", "night.line"),
 "border.strong":     ("slate.500",     "night.lineStrong"),
 "border.focus":      ("sea.500",      "sea.300"),
 "text.primary":      ("adriatic.800",       "stone.100"),
 "text.body":         ("slate.800",     "night.body"),
 "text.muted":        ("slate.600",     "night.muted"),
 "text.disabled":     ("slate.300",     "night.disabled"),
 "text.onBrand":      ("stone.100", "stone.100"),
 "text.onBrandMuted": ("adriatic.200",       "adriatic.200"),
 "text.link":         ("sea.500",      "sea.300"),
 "action.primary.bg":        ("adriatic.800",   "sea.300"),
 "action.primary.bgHover":   ("adriatic.700",   "sea.200"),
 "action.primary.bgPressed": ("adriatic.900",   "sea.400"),
 "action.primary.text":      ("stone.100", "adriatic.950"),
 "action.secondary.bg":      ("stone.0",   "night.surface"),
 "action.secondary.border":  ("slate.500",     "night.lineStrong"),
 "action.secondary.text":    ("adriatic.800",       "stone.100"),
 "action.accent.bg":         ("sea.500",  "sea.300"),
 "action.accent.text":       ("stone.0", "adriatic.950"),
 "action.danger.bg":         ("red.500",   "red.400"),
 "action.danger.text":       ("stone.0", "adriatic.950"),
 "status.positive.bg": ("green.50", "green.900"), "status.positive.border": ("green.200", "green.700"), "status.positive.solid": ("green.500", "green.400"), "status.positive.text": ("green.700", "green.300"),
 "status.warning.bg":  ("amber.50", "amber.900"), "status.warning.border":  ("amber.200", "amber.700"), "status.warning.solid":  ("amber.500", "amber.400"), "status.warning.text":  ("amber.700", "amber.300"),
 "status.negative.bg": ("red.50",   "red.900"),   "status.negative.border": ("red.200",   "red.700"),   "status.negative.solid": ("red.500",   "red.400"),   "status.negative.text": ("red.700",   "red.300"),
 "status.neutral.bg":  ("slate.100", "night.neutralBg"), "status.neutral.border": ("slate.200", "night.line"), "status.neutral.solid": ("slate.500", "night.neutralSolid"), "status.neutral.text": ("slate.700", "night.neutralText"),
 "status.info.bg":     ("sea.100", "night.infoBg"), "status.info.border": ("sea.200", "sea.800"), "status.info.solid": ("sea.500", "sea.300"), "status.info.text": ("sea.700", "night.infoText"),
 "delta.gain":        ("green.700", "green.300"),
 "delta.loss":        ("red.700",   "red.300"),
 "chart.grid":        ("stone.300", "night.line"),
 "chart.axis":        ("stone.400", "night.lineStrong"),
 "chart.label":       ("slate.600", "night.muted"),
}
CHART = {"light": ["#5B5BD6", "#00938A", "#D36614", "#0F89CD", "#9C3084", "#3769CA", "#C45480", "#72339F"],
         "dark":  ["#666ADC", "#0CABA2", "#CF630D", "#2494D9", "#B74A9D", "#4E82E5", "#D86692", "#995BCA"]}
CHART_NAMES = ["iris", "teal", "orange", "sky", "magenta", "blue", "pink", "purple"]
CHART_OTHER = {"light": "#AEB4C4", "dark": "#506D81"}
SEQ = ["#D1E5F2", "#7CBCDD", "#5297BD", "#236A90", "#005880", "#00486C", "#003753"]   # sea 200..800, light->dark
ORDINAL = ["#7CBCDD", "#5297BD", "#236A90", "#005880", "#003753"]
SCRIM = {"light": "rgba(8, 32, 47, 0.48)", "dark": "rgba(2, 10, 16, 0.64)"}
SHADOW = {"1": {"y": 1, "blur": 2, "opacity": 0.06}, "2": {"y": 4, "blur": 12, "opacity": 0.10}, "3": {"y": 12, "blur": 32, "opacity": 0.16}}
FONT = {"display": "Manrope", "text": "Inter", "mono": "JetBrains Mono"}
# role: (family, weight, size, lineHeight, letterSpacing em, tabular, note)
TYPE = {
 "display":   ("text", 700, 40, 44, -0.02, True,  "Hero amounts: Safe-to-Spend, net worth"),
 "h1":        ("display", 800, 28, 34, -0.02, False, "Screen titles"),
 "h2":        ("display", 800, 22, 28, -0.01, False, "Section titles"),
 "h3":        ("display", 700, 17, 24, 0, False, "Card and widget titles"),
 "body":      ("text", 400, 16, 24, 0, False, "Running text"),
 "bodyStrong":("text", 600, 16, 24, 0, False, "Row titles, button labels"),
 "callout":   ("text", 400, 15, 22, 0, False, "Secondary rows, inputs"),
 "caption":   ("text", 400, 13, 18, 0, False, "Metadata, timestamps, helper text"),
 "overline":  ("text", 600, 12, 16, 0.06, False, "Uppercase labels"),
 "micro":     ("text", 500, 11, 14, 0, False, "Tab-bar labels only"),
 "amountLg":  ("text", 700, 22, 28, -0.01, True, "Card totals"),
 "amount":    ("text", 600, 16, 24, 0, True, "Amounts in rows"),
 "amountSm":  ("text", 500, 13, 18, 0, True, "Secondary amounts, deltas"),
 "mono":      ("mono", 400, 13, 18, 0, False, "FX rates, IDs, timestamps"),
}
TYPE_DESKTOP = {"display": (48, 52), "h1": (32, 40), "h2": (24, 32)}
SPACE = {"0": 0, "0.5": 2, "1": 4, "2": 8, "3": 12, "4": 16, "5": 20, "6": 24, "8": 32, "10": 40, "12": 48, "16": 64}
RADIUS = {"xs": 6, "sm": 10, "md": 14, "lg": 16, "xl": 20, "full": 999}
SIZE = {"touchMin": 44, "control": 48, "controlSm": 36, "row": 56, "tabBar": 56, "fab": 56, "icon": 24, "iconSm": 20, "iconXs": 16, "pill": 24, "progress": 6, "sidebar": 264, "rail": 72, "inspector": 360, "contentMax": 1200}
BREAK = {"compact": 0, "medium": 600, "expanded": 1024, "wide": 1440}
MOTION = {"duration": {"instant": 0, "fast": 120, "base": 200, "slow": 320}, "easing": {"standard": "cubic-bezier(0.2, 0, 0, 1)", "enter": "cubic-bezier(0, 0, 0, 1)", "exit": "cubic-bezier(0.4, 0, 1, 1)"}}
Z = {"base": 0, "sticky": 10, "fab": 20, "overlay": 30, "sheet": 40, "toast": 50}

def sem(name, mode): return ref(SEM[name][0 if mode == "light" else 1])

# ---------------- checks ----------------
fails = []; rows = []; stats = {}
def chk(label, fg, bg, need):
    r = contrast(fg, bg); rows.append((label, fg, bg, r, need))
    if r < need: fails.append((label, fg, bg, round(r, 2), need))
for m in ("light", "dark"):
    S = lambda n: sem(n, m)
    for bg in ("bg.app", "bg.surface", "bg.raised", "bg.sunken"):
        for t in ("text.primary", "text.body", "text.muted", "text.link"): chk(f"{m} {t} on {bg}", S(t), S(bg), 4.5)
        chk(f"{m} border.strong on {bg}", S("border.strong"), S(bg), 3.0)
        chk(f"{m} border.focus on {bg}", S("border.focus"), S(bg), 3.0)
        for st in ("positive", "warning", "negative", "neutral", "info"):
            chk(f"{m} status.{st}.solid on {bg}", S(f"status.{st}.solid"), S(bg), 3.0)
        for d in ("delta.gain", "delta.loss"): chk(f"{m} {d} on {bg}", S(d), S(bg), 4.5)
    for st in ("positive", "warning", "negative", "neutral", "info"):
        chk(f"{m} status.{st}.text on its bg", S(f"status.{st}.text"), S(f"status.{st}.bg"), 4.5)
    chk(f"{m} text.onBrand on bg.brand", S("text.onBrand"), S("bg.brand"), 4.5)
    chk(f"{m} text.onBrandMuted on bg.brand", S("text.onBrandMuted"), S("bg.brand"), 4.5)
    for a in ("primary", "accent", "danger"):
        chk(f"{m} action.{a}.text on bg", S(f"action.{a}.text"), S(f"action.{a}.bg"), 4.5)
    chk(f"{m} action.primary.text on hover", S("action.primary.text"), S("action.primary.bgHover"), 4.5)
    chk(f"{m} action.primary.text on pressed", S("action.primary.text"), S("action.primary.bgPressed"), 4.5)
    chk(f"{m} action.secondary.text on bg", S("action.secondary.text"), S("action.secondary.bg"), 4.5)
    chk(f"{m} text.link on bg.accentSubtle", S("status.info.text"), S("bg.accentSubtle"), 4.5)
    for surf in ("bg.surface", "bg.app"):
        errs, cvd, nor = check_series(CHART[m], m, S(surf)); stats[(m, surf)] = (cvd, nor)
        if errs: fails.append((f"{m} chart palette on {surf}", errs))
        errs3, _, _ = check_series(CHART[m][:3], m, S(surf), all_pairs=True)
        if errs3: fails.append((f"{m} chart slots 1-3, all pairs, on {surf}", errs3))
errs = check_ordinal(ORDINAL, "#FFFFFF")
if errs: fails.append(("ordinal ramp", errs))
for (m, surf), (cvd, nor) in stats.items(): print(f"chart {m} on {surf}: worst neighbour CVD dE {cvd:.1f}, normal dE {nor:.1f}")
print(f"{len(rows)} contrast checks, {len(fails)} failures")
for f in fails: print("FAIL", f)
worst = sorted(rows, key=lambda r: r[3] - r[4])[:6]
for w in worst: print("tightest:", w[0], f"{w[3]:.2f} (needs {w[4]})")
if fails: sys.exit(1)
if not OUT: sys.exit(0)
os.makedirs(OUT, exist_ok=True)

# ---------------- emit ----------------
def nest(d, path, val):
    ks = path.split("."); cur = d
    for k in ks[:-1]: cur = cur.setdefault(k, {})
    cur[ks[-1]] = val
dtcg = {"$description": "Pluthos Core design tokens. Generated by tools/build_tokens.py - edit that file, not this one.", "color": {}}
for fam, steps in COLOR.items():
    for k, v in steps.items(): nest(dtcg["color"], f"{fam}.{k}", {"$value": v, "$type": "color"})
for mode in ("light", "dark"):
    t = {}
    for name, refs in SEM.items(): nest(t, name, {"$value": "{color." + refs[0 if mode == "light" else 1] + "}", "$type": "color"})
    for i, c in enumerate(CHART[mode]): nest(t, f"chart.series.{i + 1}", {"$value": c, "$type": "color", "$description": CHART_NAMES[i]})
    nest(t, "chart.other", {"$value": CHART_OTHER[mode], "$type": "color"})
    nest(t, "overlay.scrim", {"$value": SCRIM[mode], "$type": "color"})
    dtcg.setdefault("theme", {})[mode] = t
dtcg["chart"] = {"sequential": {str((i + 2) * 100): {"$value": c, "$type": "color"} for i, c in enumerate(SEQ)},
                 "ordinal": {str(i + 1): {"$value": c, "$type": "color"} for i, c in enumerate(ORDINAL)}}
dtcg["font"] = {"family": {k: {"$value": v, "$type": "fontFamily"} for k, v in FONT.items()}}
dtcg["typography"] = {k: {"$type": "typography", "$description": n, "$value": {"fontFamily": "{font.family." + fam + "}", "fontWeight": w, "fontSize": f"{s}px", "lineHeight": f"{lh}px", "letterSpacing": f"{ls}em", **({"fontVariantNumeric": "tabular-nums"} if tn else {})}} for k, (fam, w, s, lh, ls, tn, n) in TYPE.items()}
dtcg["typographyDesktop"] = {k: {"fontSize": {"$value": f"{s}px", "$type": "dimension"}, "lineHeight": {"$value": f"{lh}px", "$type": "dimension"}} for k, (s, lh) in TYPE_DESKTOP.items()}
dtcg["space"] = {k: {"$value": f"{v}px", "$type": "dimension"} for k, v in SPACE.items()}
dtcg["radius"] = {k: {"$value": f"{v}px", "$type": "dimension"} for k, v in RADIUS.items()}
dtcg["size"] = {k: {"$value": f"{v}px", "$type": "dimension"} for k, v in SIZE.items()}
dtcg["breakpoint"] = {k: {"$value": f"{v}px", "$type": "dimension"} for k, v in BREAK.items()}
dtcg["shadow"] = {k: {"$type": "shadow", "$value": {"color": f"rgba(8, 32, 47, {s['opacity']})", "offsetX": "0px", "offsetY": f"{s['y']}px", "blur": f"{s['blur']}px", "spread": "0px"}} for k, s in SHADOW.items()}
dtcg["motion"] = {"duration": {k: {"$value": f"{v}ms", "$type": "duration"} for k, v in MOTION["duration"].items()},
                  "easing": {k: {"$value": [float(x) for x in v[13:-1].split(",")], "$type": "cubicBezier"} for k, v in MOTION["easing"].items()}}
dtcg["zIndex"] = {k: {"$value": v, "$type": "number"} for k, v in Z.items()}
json.dump(dtcg, open(os.path.join(OUT, "tokens.json"), "w"), indent=2)

def flat(mode):
    t = {}
    for name in SEM: nest(t, name, sem(name, mode))
    nest(t, "chart.series", CHART[mode]); nest(t, "chart.other", CHART_OTHER[mode]); nest(t, "chart.sequential", SEQ); nest(t, "chart.ordinal", ORDINAL)
    nest(t, "overlay.scrim", SCRIM[mode]); return t
def ts(v, ind=2):
    pad = " " * ind
    if isinstance(v, dict): return "{\n" + "".join(f"{pad}{k if k.isidentifier() else json.dumps(k)}: {ts(x, ind + 2)},\n" for k, x in v.items()) + " " * (ind - 2) + "}"
    if isinstance(v, list): return "[" + ", ".join(json.dumps(x) for x in v) + "]"
    return json.dumps(v)
fam_rn = {"display": {700: "Manrope_700Bold", 800: "Manrope_800ExtraBold"}, "text": {400: "Inter_400Regular", 500: "Inter_500Medium", 600: "Inter_600SemiBold", 700: "Inter_700Bold"}, "mono": {400: "JetBrainsMono_400Regular"}}
typo = {k: {"fontFamily": fam_rn[fam][w], "fontSize": s, "lineHeight": lh, "letterSpacing": round(ls * s, 2), **({"fontVariant": ["tabular-nums"]} if tn else {})} for k, (fam, w, s, lh, ls, tn, n) in TYPE.items()}
shadow_rn = {k: {"shadowColor": "#08202F", "shadowOffset": {"width": 0, "height": s["y"]}, "shadowOpacity": s["opacity"], "shadowRadius": s["blur"] / 2, "elevation": {"1": 1, "2": 4, "3": 12}[k]} for k, s in SHADOW.items()}
tsf = f"""// Pluthos Core theme - generated by tools/build_tokens.py. Edit that file, not this one.
// Font family names match @expo-google-fonts/manrope, /inter and /jetbrains-mono.

export const palette = {ts(COLOR)} as const;

export const light = {ts(flat('light'))} as const;

export const dark = {ts(flat('dark'))} as const;

export type Theme = typeof light | typeof dark;

export const typography = {ts(typo)} as const;

/** Sizes that grow on screens >= breakpoint.expanded. */
export const typographyDesktop = {ts({k: {"fontSize": s, "lineHeight": lh} for k, (s, lh) in TYPE_DESKTOP.items()})} as const;

export const space = {ts(SPACE)} as const;
export const radius = {ts(RADIUS)} as const;
export const size = {ts(SIZE)} as const;
export const breakpoint = {ts(BREAK)} as const;
export const shadow = {ts(shadow_rn)} as const;
export const motion = {ts(MOTION)} as const;
export const zIndex = {ts(Z)} as const;

export const themes = {{ light, dark }} as const;
"""
open(os.path.join(OUT, "theme.ts"), "w").write(tsf)

def cssvars(mode, ind="  "):
    out = [f"{ind}--{n.replace('.', '-')}: {sem(n, mode)};" for n in SEM]
    out += [f"{ind}--chart-series-{i + 1}: {c};" for i, c in enumerate(CHART[mode])]
    out += [f"{ind}--chart-other: {CHART_OTHER[mode]};", f"{ind}--overlay-scrim: {SCRIM[mode]};"]
    return "\n".join(out)
prim = "\n".join(f"  --color-{fam}-{k}: {v};" for fam, st in COLOR.items() if fam != "night" for k, v in st.items())
stat = "\n".join([f"  --font-{k}: \"{v}\", {'ui-monospace, monospace' if k == 'mono' else 'system-ui, sans-serif'};" for k, v in FONT.items()]
                 + [f"  --space-{k.replace('.', '_')}: {v}px;" for k, v in SPACE.items()] + [f"  --radius-{k}: {v}px;" for k, v in RADIUS.items()]
                 + [f"  --size-{k}: {v}px;" for k, v in SIZE.items()]
                 + [f"  --shadow-{k}: 0 {s['y']}px {s['blur']}px rgba(8, 32, 47, {s['opacity']});" for k, s in SHADOW.items()]
                 + [f"  --duration-{k}: {v}ms;" for k, v in MOTION['duration'].items()] + [f"  --easing-{k}: {v};" for k, v in MOTION['easing'].items()]
                 + [f"  --chart-seq-{(i + 2) * 100}: {c};" for i, c in enumerate(SEQ)])
typ = "\n".join(f".type-{k} {{ font: {w} {s}px/{lh}px var(--font-{fam}); letter-spacing: {ls}em;{' font-variant-numeric: tabular-nums;' if tn else ''} }}" for k, (fam, w, s, lh, ls, tn, n) in TYPE.items())
css = f"""/* Pluthos Core tokens - generated by tools/build_tokens.py. Edit that file, not this one. */
:root {{
{prim}
{stat}
  color-scheme: light;
{cssvars('light')}
}}
@media (prefers-color-scheme: dark) {{
  :root:where(:not([data-theme="light"])) {{
    color-scheme: dark;
{cssvars('dark', '    ')}
  }}
}}
:root[data-theme="dark"] {{
  color-scheme: dark;
{cssvars('dark')}
}}
/* breakpoints: medium {BREAK['medium']}px, expanded {BREAK['expanded']}px, wide {BREAK['wide']}px */
{typ}
@media (prefers-reduced-motion: reduce) {{
  :root {{ --duration-fast: 0ms; --duration-base: 0ms; --duration-slow: 0ms; }}
}}
"""
open(os.path.join(OUT, "tokens.css"), "w").write(css)
print("written", os.listdir(OUT))
