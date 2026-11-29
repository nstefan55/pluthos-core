"""Final Pluthos logo geometry: everything as filled paths (no strokes, no live text)."""
import io, math
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

UPM = 2000
# Core-o metrics in Manrope ExtraBold font units (o glyph: height 1140 incl. overshoot, stems 254-288)
O = dict(R=570.0, T=260.0, DOT=132.0, LSB=80.0, RSB=80.0, BASE=30.0)   # BASE = overshoot below baseline
TRACK = -0.03 * UPM

def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")
def pt(cx, cy, r, deg):
    a = math.radians(deg); return cx + r * math.cos(a), cy + r * math.sin(a)

def ring_path(cx, cy, R, r, theta=-45.0, slit=None, wedge=None):
    """C-shaped ring with an opening centred on angle theta (SVG degrees, y down; -45 = upper right).
    slit = half-width of a parallel-sided opening; wedge = half-angle of a radial opening."""
    if slit is not None:
        ao, ai = math.degrees(math.asin(slit / R)), math.degrees(math.asin(slit / r))
    else:
        ao = ai = wedge
    p1 = pt(cx, cy, R, theta + ao); p2 = pt(cx, cy, R, theta - ao)
    p3 = pt(cx, cy, r, theta - ai); p4 = pt(cx, cy, r, theta + ai)
    return (f"M{f(p1[0])} {f(p1[1])}A{f(R)} {f(R)} 0 1 1 {f(p2[0])} {f(p2[1])}"
            f"L{f(p3[0])} {f(p3[1])}A{f(r)} {f(r)} 0 1 0 {f(p4[0])} {f(p4[1])}Z")
def dot_path(cx, cy, rd):
    return f"M{f(cx - rd)} {f(cy)}a{f(rd)} {f(rd)} 0 1 0 {f(2 * rd)} 0a{f(rd)} {f(rd)} 0 1 0 {f(-2 * rd)} 0Z"

def core_path(cx, cy, R, variant):
    """variant: dict(theta, slit_k | wedge, t_k, dot_k) with sizes relative to R."""
    T = R * variant.get("t_k", O["T"] / O["R"]); r = R - T
    rd = R * variant.get("dot_k", O["DOT"] / O["R"])
    if "wedge" in variant: ring = ring_path(cx, cy, R, r, variant["theta"], wedge=variant["wedge"])
    else: ring = ring_path(cx, cy, R, r, variant["theta"], slit=variant["slit_k"] * T)
    return ring + dot_path(cx, cy, rd)

VARIANTS = {
    "as-chosen": dict(theta=-45.0, wedge=25.0),
    "final":     dict(theta=-45.0, slit_k=0.30),   # opening = 0.6 x stroke
    "small":     dict(theta=-45.0, slit_k=0.46, dot_k=0.26),   # 16-24 px: wider opening, bigger centre
}

_cache = {}
def _inst(font_path, w):
    k = (font_path, w)
    if k not in _cache:
        ft = instancer.instantiateVariableFont(TTFont(font_path), {"wght": w}); b = io.BytesIO(); ft.save(b)
        _cache[k] = (TTFont(io.BytesIO(b.getvalue())), b.getvalue())
    return _cache[k]
def _run(font_path, w, text, x, track=TRACK):
    ft, fb = _inst(font_path, w); gs = ft.getGlyphSet(); order = ft.getGlyphOrder()
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(hb.Font(hb.Face(fb)), buf, {"liga": False})
    d = []; boxes = []
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        t = (1, 0, 0, -1, x, 0); g = gs[order[i.codepoint]]
        sp = SVGPathPen(gs); g.draw(TransformPen(sp, t)); d.append(sp.getCommands())
        bp = BoundsPen(gs); g.draw(TransformPen(bp, t))
        if bp.bounds: boxes.append(bp.bounds)
        x += p.x_advance + track
    return "".join(d), x, boxes

def _bbox(boxes):
    x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes); x1 = max(b[2] for b in boxes); y1 = max(b[3] for b in boxes)
    return (x0, y0, x1 - x0, y1 - y0)

def wordmark(font_path, variant="final", core=False):
    """Returns dict(d, core_d, bbox, o) in font units, y down, baseline at y=0.
    d = 'pluthos' (letters + Core o) as one path; core_d = optional 'Core' in Regular; o = (cx, cy, R)."""
    v = VARIANTS[variant] if isinstance(variant, str) else variant
    d1, x, boxes = _run(font_path, 800, "pluth", 0)
    cx = x + O["LSB"] + O["R"]; cy = O["BASE"] - O["R"]
    o = core_path(cx, cy, O["R"], v); boxes.append((cx - O["R"], cy - O["R"], cx + O["R"], cy + O["R"]))
    x = x + O["LSB"] + 2 * O["R"] + O["RSB"] + TRACK
    d2, x, b2 = _run(font_path, 800, "s", x); boxes += b2
    core_d = None
    if core:
        core_d, x2, b3 = _run(font_path, 400, "Core", x - TRACK + 0.26 * UPM); boxes += b3
    return dict(d=d1 + o + d2, core_d=core_d, bbox=_bbox(boxes), o=(cx, cy, O["R"]))

def symbol(size=120.0, pad_k=0.05, variant="final"):
    v = VARIANTS[variant] if isinstance(variant, str) else variant
    R = size / 2 * (1 - 2 * pad_k)
    return core_path(size / 2, size / 2, R, v)
