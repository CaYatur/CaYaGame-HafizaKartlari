"""Küçük SVG çizici: libcairo (ctypes) ile, oyunun kendi ikonlarının kullandığı SVG alt kümesini PNG'ye çizer.
Kapak, simge ve ikon önizlemeleri için (tools/make_images.py). Dış Python paketi gerekmez; sistemde libcairo olmalı.
Desteklenen: circle, ellipse, rect (rx), path (M L H V C S Q T Z, mutlak ve göreli), polygon, g, transform
(translate, rotate, scale, matrix), fill, stroke, stroke-width, linecap, linejoin, opacity, fill-opacity, stroke-opacity,
linearGradient ve radialGradient (objectBoundingBox ve userSpaceOnUse). pattern ve dasharray yok sayılır."""
import ctypes, ctypes.util, math, re
import xml.etree.ElementTree as ET

_lib = ctypes.CDLL(ctypes.util.find_library('cairo') or 'libcairo.so.2')
_vp = ctypes.c_void_p; _d = ctypes.c_double; _i = ctypes.c_int
def _sig(name, res, *args):
    f = getattr(_lib, name); f.restype = res; f.argtypes = list(args); return f
surface_create = _sig('cairo_image_surface_create', _vp, _i, _i, _i)
create = _sig('cairo_create', _vp, _vp)
destroy = _sig('cairo_destroy', None, _vp)
surface_destroy = _sig('cairo_surface_destroy', None, _vp)
write_png = _sig('cairo_surface_write_to_png', _i, _vp, ctypes.c_char_p)
save = _sig('cairo_save', None, _vp); restore = _sig('cairo_restore', None, _vp)
translate = _sig('cairo_translate', None, _vp, _d, _d); scale = _sig('cairo_scale', None, _vp, _d, _d); rotate = _sig('cairo_rotate', None, _vp, _d)
class _M(ctypes.Structure): _fields_ = [(k, _d) for k in ('xx', 'yx', 'xy', 'yy', 'x0', 'y0')]
transform = _sig('cairo_transform', None, _vp, ctypes.POINTER(_M))
move_to = _sig('cairo_move_to', None, _vp, _d, _d); line_to = _sig('cairo_line_to', None, _vp, _d, _d)
curve_to = _sig('cairo_curve_to', None, _vp, _d, _d, _d, _d, _d, _d)
close_path = _sig('cairo_close_path', None, _vp); new_path = _sig('cairo_new_path', None, _vp)
arc = _sig('cairo_arc', None, _vp, _d, _d, _d, _d, _d)
set_rgba = _sig('cairo_set_source_rgba', None, _vp, _d, _d, _d, _d)
set_source = _sig('cairo_set_source', None, _vp, _vp)
fill_preserve = _sig('cairo_fill_preserve', None, _vp); stroke = _sig('cairo_stroke', None, _vp); fill = _sig('cairo_fill', None, _vp)
set_line_width = _sig('cairo_set_line_width', None, _vp, _d)
set_line_cap = _sig('cairo_set_line_cap', None, _vp, _i); set_line_join = _sig('cairo_set_line_join', None, _vp, _i)
set_fill_rule = _sig('cairo_set_fill_rule', None, _vp, _i)
paint = _sig('cairo_paint', None, _vp)
lin = _sig('cairo_pattern_create_linear', _vp, _d, _d, _d, _d)
rad = _sig('cairo_pattern_create_radial', _vp, _d, _d, _d, _d, _d, _d)
stop_rgba = _sig('cairo_pattern_add_color_stop_rgba', None, _vp, _d, _d, _d, _d, _d)
pattern_destroy = _sig('cairo_pattern_destroy', None, _vp)
fill_extents = _sig('cairo_fill_extents', None, _vp, ctypes.POINTER(_d), ctypes.POINTER(_d), ctypes.POINTER(_d), ctypes.POINTER(_d))
get_data = _sig('cairo_image_surface_get_data', ctypes.POINTER(ctypes.c_ubyte), _vp)
get_stride = _sig('cairo_image_surface_get_stride', _i, _vp)
flush = _sig('cairo_surface_flush', None, _vp)

NS = '{http://www.w3.org/2000/svg}'
NAMED = {'none': None, 'white': '#ffffff', 'black': '#000000', 'transparent': None}

def color(v):
    if v is None: return None
    v = v.strip()
    if v in NAMED: v = NAMED[v]
    if v is None: return None
    if v.startswith('url('): return ('url', v[5:-1] if v[4] == '#' else v[4:-1])
    if v.startswith('#'):
        h = v[1:]
        if len(h) == 3: h = ''.join(ch * 2 for ch in h)
        return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    m = re.match(r'rgba?\(([^)]*)\)', v)
    if m:
        p = [float(x) for x in m.group(1).replace('/', ',').split(',') if x.strip()]
        return (p[0] / 255, p[1] / 255, p[2] / 255)
    return (0, 0, 0)

def nums(s): return [float(x) for x in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', s or '')]

def apply_transform(cr, t):
    for name, args in re.findall(r'(\w+)\s*\(([^)]*)\)', t or ''):
        a = nums(args)
        if name == 'translate': translate(cr, a[0], a[1] if len(a) > 1 else 0)
        elif name == 'scale': scale(cr, a[0], a[1] if len(a) > 1 else a[0])
        elif name == 'rotate':
            if len(a) == 3: translate(cr, a[1], a[2]); rotate(cr, math.radians(a[0])); translate(cr, -a[1], -a[2])
            else: rotate(cr, math.radians(a[0]))
        elif name == 'matrix': transform(cr, ctypes.byref(_M(*a)))

def path_cmds(cr, d):
    toks = re.findall(r'[MmLlHhVvCcSsQqTtZzAa]|-?\d*\.?\d+(?:e-?\d+)?', d)
    i = 0; cmd = None; x = y = sx = sy = 0; lc = None; lq = None
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if re.match(r'[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
        rel = cmd.islower(); C = cmd.upper(); ox, oy = (x, y) if rel else (0, 0)
        if C == 'Z': close_path(cr); x, y = sx, sy; lc = lq = None; continue
        if C == 'M': x, y = num() + ox, num() + oy; move_to(cr, x, y); sx, sy = x, y; cmd = 'l' if rel else 'L'; lc = lq = None
        elif C == 'L': x, y = num() + ox, num() + oy; line_to(cr, x, y); lc = lq = None
        elif C == 'H': x = num() + (x if rel else 0); line_to(cr, x, y); lc = lq = None
        elif C == 'V': y = num() + (y if rel else 0); line_to(cr, x, y); lc = lq = None
        elif C == 'C':
            x1, y1, x2, y2, x3, y3 = num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy
            curve_to(cr, x1, y1, x2, y2, x3, y3); lc = (x2, y2); lq = None; x, y = x3, y3
        elif C == 'S':
            x1, y1 = (2 * x - lc[0], 2 * y - lc[1]) if lc else (x, y)
            x2, y2, x3, y3 = num() + ox, num() + oy, num() + ox, num() + oy
            curve_to(cr, x1, y1, x2, y2, x3, y3); lc = (x2, y2); lq = None; x, y = x3, y3
        elif C in 'QT':
            if C == 'Q': qx, qy = num() + ox, num() + oy
            else: qx, qy = (2 * x - lq[0], 2 * y - lq[1]) if lq else (x, y)
            x3, y3 = num() + ox, num() + oy
            curve_to(cr, x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x3 + 2 / 3 * (qx - x3), y3 + 2 / 3 * (qy - y3), x3, y3)
            lq = (qx, qy); lc = None; x, y = x3, y3
        else: raise ValueError('desteklenmeyen yol komutu ' + cmd)

class Renderer:
    def __init__(self, root):
        self.defs = {}
        for el in root.iter():
            tag = el.tag.replace(NS, '')
            if tag in ('linearGradient', 'radialGradient') and el.get('id'): self.defs[el.get('id')] = (tag, el)

    def source(self, cr, spec, alpha):
        if spec is None: return False
        if isinstance(spec, tuple) and spec and spec[0] == 'url':
            g = self.defs.get(spec[1])
            if not g: return False
            tag, el = g
            x1 = _d(); y1 = _d(); x2 = _d(); y2 = _d(); fill_extents(cr, ctypes.byref(x1), ctypes.byref(y1), ctypes.byref(x2), ctypes.byref(y2))
            bx, by, bw, bh = x1.value, y1.value, x2.value - x1.value, y2.value - y1.value
            user = el.get('gradientUnits') == 'userSpaceOnUse'
            def P(v, dflt, span, base):
                if v is None: v = dflt
                v = float(v[:-1]) / 100 if isinstance(v, str) and v.endswith('%') else float(v)
                return v if user else base + v * span
            if tag == 'linearGradient':
                pat = lin(P(el.get('x1'), 0, bw, bx), P(el.get('y1'), 0, bh, by), P(el.get('x2'), 1, bw, bx), P(el.get('y2'), 0, bh, by))
            else:
                cx, cy = P(el.get('cx'), .5, bw, bx), P(el.get('cy'), .5, bh, by)
                r = float(el.get('r', .5)); r = r if user else r * max(bw, bh)
                pat = rad(cx, cy, 0, cx, cy, r)
            for st in el:
                if st.tag.replace(NS, '') != 'stop': continue
                off = st.get('offset', '0'); off = float(off[:-1]) / 100 if off.endswith('%') else float(off)
                c = color(st.get('stop-color', '#000')) or (0, 0, 0)
                stop_rgba(pat, off, c[0], c[1], c[2], float(st.get('stop-opacity', 1)) * alpha)
            set_source(cr, pat); pattern_destroy(pat); return True
        set_rgba(cr, spec[0], spec[1], spec[2], alpha); return True

    def shape(self, cr, el, tag):
        a = el.get
        if tag == 'circle': arc(cr, float(a('cx', 0)), float(a('cy', 0)), float(a('r')), 0, 2 * math.pi); close_path(cr)
        elif tag == 'ellipse':
            save(cr); translate(cr, float(a('cx', 0)), float(a('cy', 0))); scale(cr, float(a('rx')), float(a('ry')))
            arc(cr, 0, 0, 1, 0, 2 * math.pi); close_path(cr); restore(cr)
        elif tag == 'rect':
            x, y, w, h = float(a('x', 0)), float(a('y', 0)), float(a('width')), float(a('height'))
            r = min(float(a('rx', a('ry', 0)) or 0), w / 2, h / 2)
            if r <= 0: move_to(cr, x, y); line_to(cr, x + w, y); line_to(cr, x + w, y + h); line_to(cr, x, y + h); close_path(cr)
            else:
                arc(cr, x + w - r, y + r, r, -math.pi / 2, 0); arc(cr, x + w - r, y + h - r, r, 0, math.pi / 2)
                arc(cr, x + r, y + h - r, r, math.pi / 2, math.pi); arc(cr, x + r, y + r, r, math.pi, 1.5 * math.pi); close_path(cr)
        elif tag == 'path': path_cmds(cr, a('d', ''))
        elif tag in ('polygon', 'polyline'):
            pts = nums(a('points'))
            move_to(cr, pts[0], pts[1])
            for k in range(2, len(pts), 2): line_to(cr, pts[k], pts[k + 1])
            if tag == 'polygon': close_path(cr)
        elif tag == 'line': move_to(cr, float(a('x1', 0)), float(a('y1', 0))); line_to(cr, float(a('x2', 0)), float(a('y2', 0)))
        else: return False
        return True

    def draw(self, cr, el, inh):
        tag = el.tag.replace(NS, '')
        if tag in ('defs', 'title', 'desc', 'pattern', 'linearGradient', 'radialGradient', 'style', 'text'): return
        st = dict(inh)
        style = {}
        for part in (el.get('style') or '').split(';'):
            if ':' in part: k, v = part.split(':', 1); style[k.strip()] = v.strip()
        for k in ('fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'fill-opacity', 'stroke-opacity'):
            v = style.get(k, el.get(k))
            if v is not None: st[k] = v
        op = float(style.get('opacity', el.get('opacity', 1)))
        st['opacity'] = st.get('opacity', 1) * op
        save(cr)
        apply_transform(cr, el.get('transform'))
        if tag in ('svg', 'g'):
            for ch in el: self.draw(cr, ch, st)
            restore(cr); return
        new_path(cr)
        if self.shape(cr, el, tag):
            set_fill_rule(cr, 1 if st.get('fill-rule') == 'evenodd' else 0)
            f = st.get('fill', '#000000')
            if f and 'url(#p' in f: f = None  # desen (pattern) yok sayılır
            if self.source(cr, color(f), st['opacity'] * float(st.get('fill-opacity', 1))): fill_preserve(cr)
            sc = color(st.get('stroke'))
            if sc is not None and tag != 'line' or (tag == 'line' and sc is not None):
                set_line_width(cr, float(st.get('stroke-width', 1)))
                set_line_cap(cr, {'butt': 0, 'round': 1, 'square': 2}.get(st.get('stroke-linecap'), 0))
                set_line_join(cr, {'miter': 0, 'round': 1, 'bevel': 2}.get(st.get('stroke-linejoin'), 0))
                if self.source(cr, sc, st['opacity'] * float(st.get('stroke-opacity', 1))): stroke(cr)
            new_path(cr)
        restore(cr)

def render(svg_text, cr, x, y, w, h):
    """svg_text'i (x, y, w, h) kutusuna çizer (viewBox'a göre, en-boy korunur, ortalanır)."""
    root = ET.fromstring(svg_text)
    vb = nums(root.get('viewBox') or '0 0 %s %s' % (root.get('width'), root.get('height')))
    s = min(w / vb[2], h / vb[3])
    if (root.get('preserveAspectRatio') or '').endswith('slice'): s = max(w / vb[2], h / vb[3])
    save(cr); translate(cr, x + (w - vb[2] * s) / 2, y + (h - vb[3] * s) / 2); scale(cr, s, s); translate(cr, -vb[0], -vb[1])
    Renderer(root).draw(cr, root, {'fill': '#000000', 'opacity': 1})
    restore(cr)

class Canvas:
    """RGBA tuval. to_pil() ile Pillow görüntüsüne dönüşür."""
    def __init__(self, w, h):
        self.w, self.h = w, h; self.surface = surface_create(0, w, h); self.cr = create(self.surface)
    def svg(self, text, x, y, w, h): render(text, self.cr, x, y, w, h)
    def save(self, path): flush(self.surface); write_png(self.surface, path.encode())
    def to_pil(self):
        from PIL import Image
        flush(self.surface)
        stride = get_stride(self.surface); data = get_data(self.surface)
        buf = ctypes.string_at(data, stride * self.h)
        img = Image.frombuffer('RGBA', (self.w, self.h), buf, 'raw', 'BGRa', stride, 1)
        return img.copy()
    def close(self): destroy(self.cr); surface_destroy(self.surface)
