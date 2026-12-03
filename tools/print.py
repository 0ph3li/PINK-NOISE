# PINK NOISE · photo printer
# takes the originals in _raw/ and makes the web files in img/.
# v3 (her note: "sembrano sgranate"): no grain at all. the originals are small and soft,
# so they get cleaned (a soft denoise), enlarged for retina screens and sharpened a little.
# duotone only where the ref really is one colour (green neon blanco, grey day, grey crowd).
# run: python3 tools/print.py     (needs Pillow)
#                                      ghostly.grl ♥
from PIL import Image, ImageOps, ImageChops, ImageFilter, ImageEnhance, ImageDraw
import os, glob
R, O = '_raw', 'img'

def clean(im, w, h):
    """fit to w×h (cover), with a soft denoise before and a light sharpen after"""
    im = im.convert('RGB').filter(ImageFilter.GaussianBlur(.7))
    im = ImageOps.fit(im, (w, h), Image.LANCZOS, centering=(.5, .45))
    return im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=4))

def punch(im, c=1.06, sat=1.05):
    return ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(c)).enhance(sat)

def duo(im, dark, light, mid, contrast=1.1):
    g = ImageEnhance.Contrast(ImageOps.grayscale(im)).enhance(contrast)
    return ImageOps.colorize(ImageOps.autocontrast(g, cutoff=1), dark, light, mid)

def save(im, path, q=90):
    os.makedirs(os.path.dirname(os.path.join(O, path)), exist_ok=True)
    im.save(os.path.join(O, path), quality=q, optimize=True, progressive=True)
    print(path, im.size, os.path.getsize(os.path.join(O, path)) // 1024, 'KB')

def raw(folder, name):
    for ext in ('.jpg', '.jpeg', '.png', '.webp'):
        p = os.path.join(R, folder, name + ext)
        if os.path.exists(p): return Image.open(p)
    return None

# ── home ──
c = clean(raw('HOME', 'crowd'), 2400, 1350)
save(punch(c, 1.08, 1.08), 'HOME/crowd.jpg')
save(duo(c, '#2c2b2c', '#d2cfc9', '#7d7a75'), 'HOME/crowd-day.jpg')      # lights off

d = clean(raw('HOME', 'dj'), 1200, 1600)
save(punch(d), 'HOME/dj.jpg')
save(duo(d, '#04140a', '#d6ffc9', '#3bff5c', 1.15), 'HOME/dj-green.jpg')  # neon blanco frame

day = clean(raw('HOME', 'day'), 1100, 1950)
g = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageOps.grayscale(day)).enhance(.92)).enhance(1.08)
dayp = ImageOps.colorize(g, '#34363a', '#ecece8', '#8f918f')
fog = Image.new('RGB', dayp.size, '#d4d4d0')
mask = Image.linear_gradient('L').resize(dayp.size).point(lambda v: int(v * .22))
save(Image.composite(dayp, fog, ImageOps.invert(mask).point(lambda v: max(v, 195))), 'HOME/day.jpg')

n = clean(raw('HOME', 'night'), 1100, 1950)
r, gg, b = n.split()
hot = ImageChops.subtract(r, gg).point(lambda v: 255 if v > 70 else int(v * 2.2))   # where it's already pink
hot = ImageChops.multiply(hot, ImageOps.grayscale(n).point(lambda v: min(255, v * 3)))
dark = ImageEnhance.Brightness(ImageEnhance.Color(n).enhance(.7)).enhance(.62)
pink = Image.new('RGB', n.size, '#ff2e95')
lit = Image.composite(ImageChops.screen(n, pink), dark, hot.filter(ImageFilter.GaussianBlur(1)))
glow = Image.composite(pink, Image.new('RGB', n.size, '#000'), hot.filter(ImageFilter.GaussianBlur(26)))
save(ImageChops.screen(lit, ImageEnhance.Brightness(glow).enhance(.7)), 'HOME/night.jpg')

save(punch(clean(raw('HOME', 'detail'), 2400, 1350), 1.04, 1.0), 'HOME/detail.jpg')
save(punch(clean(raw('HOME', 'faces'), 1200, 1440)), 'HOME/faces.jpg')

# ── nights (whatever is in _raw/NIGHTS) ──
for name, (w, h) in {'stage': (1200, 1600), 'band': (1600, 1200), 'amp': (1000, 500), 'hands': (1800, 600)}.items():
    im = raw('NIGHTS', name)
    if im: save(punch(clean(im, w, h)), 'NIGHTS/' + name + '.jpg')

# ── hall (whatever is in _raw/HALL) ──
for name in ('door', 'corridor', 'floor', 'yard'):
    im = raw('HALL', name)
    if im: save(punch(clean(im, 1200, 1500)), 'HALL/' + name + '.jpg')
# the hall hero: her day and night photos of the same facade, kept exactly aligned
for name in ('day', 'night'):
    im = raw('HALL', name)
    if im: save(clean(im, 2400, 1350), 'HALL/' + name + '.jpg')

# ── find (whatever is in _raw/FIND): the walk from the station, portrait ──
for name in ('station', 'bridge', 'underpass', 'street', 'door'):
    im = raw('FIND', name)
    if im: save(punch(clean(im, 1000, 1250)), 'FIND/' + name + '.jpg')

# ── drawings: trimmed, max 1000px, 128 colours (flat ink, it doesn't show) ──
for src in sorted(glob.glob(os.path.join(R, 'DRAW', '*.png'))):
    name = os.path.basename(src)
    im = Image.open(src).convert('RGBA')
    if name == 'lighter.png':   # the lighter came with a fake transparent checkerboard: remove it
        rgb = im.convert('RGB'); r_, g_, b_ = rgb.split()
        neutral = ImageChops.subtract(ImageChops.lighter(r_, b_), ImageChops.darker(r_, b_)).point(lambda v: 255 if v < 9 else 0)
        m = ImageChops.multiply(neutral, rgb.convert('L').point(lambda v: 255 if v > 205 else 0))
        for xy in [(0, 0), (m.width - 1, 0), (0, m.height - 1), (m.width - 1, m.height - 1)]:
            if m.getpixel(xy) == 255: ImageDraw.floodfill(m, xy, 128)
        im.putalpha(ImageOps.invert(m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))))
    im = im.crop(im.getbbox())
    im.thumbnail((1000, 1000), Image.LANCZOS)
    out = os.path.join(O, 'DRAW', name)
    im.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(out, optimize=True)
    print('DRAW/' + name, im.size, os.path.getsize(out) // 1024, 'KB')
