"""Oyunun görselleri: simge (512×512), kapak (1200×630) ve varsayılan profil resmi (256×256).
Kartlar oyunun kendi ikonlarıyla (js/icons.js) çizilir. Çalıştırma: python3 tools/make_images.py
Gerekenler: Node.js, Pillow ve sistemde libcairo (tools/svgcairo.py)."""
import json, os, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from svgcairo import Canvas

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets')
JS = r"""
const I = require(process.argv[1]);
const pick = JSON.parse(process.argv[2]);
const out = { faces: {}, backs: I.BACKS, themes: {} };
for (const [th, sym] of pick) out.faces[th + '/' + sym] = I.body(th, sym);
for (const th in I.THEMES) out.themes[th] = I.THEMES[th].face;
console.log(JSON.stringify(out));
"""
PICK = [['space', 'rocket'], ['fruit', 'strawberry'], ['sea', 'octopus'], ['nature', 'butterfly'], ['space', 'planet'], ['fruit', 'cherry'],
        ['sea', 'fish'], ['space', '@joker'], ['nature', 'mushroom'], ['space', '@eye'], ['space', 'star'], ['space', 'astronaut']]
data = json.loads(subprocess.check_output(['node', '-e', JS, os.path.join(ROOT, 'js', 'icons.js'), json.dumps(PICK)]))

def font(size, weight=800):
    f = ImageFont.truetype(os.path.join(ROOT, 'assets', 'fonts', 'Geist-Variable.woff2'), size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f

def card(key, w, theme='space', back=None, ss=3):
    """Tek kartı RGBA görüntü olarak çizer (yuvarlak köşeli)."""
    W, H = w * ss, int(w / 0.78) * ss
    cv = Canvas(W, H)
    if back:
        cv.svg(data['backs'][back], 0, 0, W, H)
    else:
        f1, f2 = data['themes'][theme]
        special = key.split('/')[1].startswith('@')
        if special: f1, f2 = '#fff7d6', '#fde68a'
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 78 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
               '<stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient></defs><rect width="78" height="100" fill="url(#g)"/>'
               '<g transform="translate(10.5 22) scale(0.9)">%s</g></svg>') % (f1, f2, data['faces'][key])
        cv.svg(svg, 0, 0, W, H)
    img = cv.to_pil(); cv.close()
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, W - 1, H - 1], radius=int(W * 0.12), fill=255)
    img.putalpha(Image.composite(img.getchannel('A'), mask, mask))
    if not back:
        edge = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(edge).rounded_rectangle([1, 1, W - 2, H - 2], radius=int(W * 0.12), outline=(245, 158, 11, 255) if key.split('/')[1].startswith('@') else (0, 0, 0, 40), width=ss * 2)
        img = Image.alpha_composite(img, edge)
    return img.resize((W // ss, H // ss), Image.LANCZOS)

def place(base, img, cx, cy, angle, shadow=True):
    r = img.rotate(angle, resample=Image.BICUBIC, expand=True)
    if shadow:
        sh = Image.new('RGBA', r.size, (0, 0, 0, 0)); sh.putalpha(r.getchannel('A').point(lambda a: int(a * .55)))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        base.alpha_composite(sh, (int(cx - r.width / 2 + 6), int(cy - r.height / 2 + 16)))
    base.alpha_composite(r, (int(cx - r.width / 2), int(cy - r.height / 2)))

def background(w, h, radius=0):
    img = Image.new('RGBA', (w, h))
    px = img.load()
    a, b = (31, 42, 64), (10, 13, 20)
    for y in range(h):
        for x in range(0, w):
            tt = min(1, ((x / w) * .45 + (y / h) * .55))
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * tt) for i in range(3)) + (255,)
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(glow)
    d.ellipse([-w * .2, -h * .5, w * .45, h * .55], fill=(120, 20, 28, 150))
    d.ellipse([w * .55, h * .35, w * 1.2, h * 1.4], fill=(16, 40, 90, 170))
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(min(w, h) * .14)))
    if radius:
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
        img.putalpha(m)
    return img

def cover():
    W, H = 1200, 630
    img = background(W, H)
    d = ImageDraw.Draw(img)
    # yazı
    d.text((84, 188), 'Hafıza', font=font(104), fill=(255, 255, 255))
    d.text((84, 292), 'Kartları', font=font(104), fill=(239, 68, 68))
    d.text((88, 420), 'Memory Cards', font=font(40, 600), fill=(154, 166, 184))
    pill = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(pill).rounded_rectangle([86, 488, 86 + 290, 488 + 46], radius=23, fill=(255, 255, 255, 20), outline=(255, 255, 255, 46), width=2)
    img.alpha_composite(pill)
    d = ImageDraw.Draw(img)
    d.text((108, 495), 'game.cayadev.com', font=font(26, 600), fill=(232, 236, 243))
    # kart yelpazesi
    fan = [('back', 'cayadev', -24, 690, 360), ('space/rocket', None, -14, 770, 300), ('fruit/strawberry', None, -4, 862, 268),
           ('sea/octopus', None, 6, 958, 270), ('space/@joker', None, 15, 1050, 306), ('back', 'stars', 24, 1126, 372)]
    for key, back, ang, cx, cy in fan:
        th = key.split('/')[0] if key != 'back' else 'space'
        place(img, card(key, 170, theme=th, back=back), cx, cy, -ang)
    place(img, card('nature/butterfly', 150, theme='nature'), 760, 520, 12)
    place(img, card('back', 150, back='waves'), 1110, 560, -14)
    img.convert('RGB').save(os.path.join(OUT, 'cover.png'), optimize=True)

def icon(size=512, name='icon.png'):
    img = background(size, size, radius=int(size * .22))
    place(img, card('back', int(size * .4), back='cayadev'), size * .38, size * .5, 12)
    place(img, card('space/star', int(size * .42), theme='space'), size * .6, size * .5, -10)
    img.save(os.path.join(OUT, name), optimize=True)

def avatar(size=256):
    img = background(size, size)
    place(img, card('space/astronaut', int(size * .56), theme='space'), size / 2, size / 2, -6)
    img.convert('RGB').save(os.path.join(OUT, 'avatar.png'), optimize=True)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    cover(); icon(); avatar()
    print('assets/cover.png, assets/icon.png, assets/avatar.png yazıldı')
