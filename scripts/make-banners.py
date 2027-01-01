"""Makes a small, fast WebP copy of every banner in a list.

Use: python scripts/make-banners.py names.json
names.json is a list of picture addresses as stored in the course data ("upload/x.png", "/assets/curriculum/y.png").
The copies go to public/banners and their shapes to src/data/bannerShapes.json (read by src/services/banners.js).
Pictures already copied are skipped. A banner without a copy still works: the site then uses the original.
"""
import io, json, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT, SHAPES = ROOT / 'public' / 'banners', ROOT / 'src' / 'data' / 'bannerShapes.json'
ORIGIN, WIDTH, SECONDS = 'https://ayurstudy.vercel.app/', 800, 55


def key(name):  # the same small hash as bannerKey() in src/services/banners.js
    h = 2166136261
    for b in name.encode('utf-8'):
        h = ((h ^ b) * 16777619) & 0xffffffff
    digits, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while h:
        h, r = divmod(h, 36)
        out = digits[r] + out
    return out or '0'


def clean(name):
    name = name.strip().lstrip('/')
    return name[7:] if name.startswith('assets/upload/') else name


def make(name, end):
    target = OUT / f'{key(name)}.webp'
    if target.exists():
        with Image.open(target) as im:
            return name, round(im.width / im.height, 2), 0, target.stat().st_size
    if time.time() > end:
        return name, None, 0, 0
    try:
        if name.startswith('upload/'):
            request = urllib.request.Request(ORIGIN + urllib.parse.quote(name), headers={'User-Agent': 'student-site-banner-copier'})
            data = urllib.request.urlopen(request, timeout=15).read()
        else:
            data = (ROOT / 'public' / name).read_bytes()
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
        im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
        if im.width > WIDTH:
            im = im.resize((WIDTH, max(1, round(im.height * WIDTH / im.width))), Image.LANCZOS)
        im.save(target, 'WEBP', quality=78, method=4)
        return name, round(im.width / im.height, 2), len(data), target.stat().st_size
    except Exception as error:
        print('not copied:', name, type(error).__name__, getattr(error, 'code', ''))
        return name, None, 0, 0


if __name__ == '__main__':
    names = sorted({clean(n) for n in json.loads(Path(sys.argv[1]).read_text('utf-8')) if n and not n.startswith('http')})
    assert len({key(n) for n in names}) == len(names), 'two names share one key'
    OUT.mkdir(parents=True, exist_ok=True)
    SHAPES.parent.mkdir(parents=True, exist_ok=True)
    shapes = json.loads(SHAPES.read_text('utf-8')) if SHAPES.exists() else {}
    end = time.time() + SECONDS
    with ThreadPoolExecutor(4) as pool:
        done = list(pool.map(lambda n: make(n, end), names))
    shapes.update({key(n): shape for n, shape, _, _ in done if shape})
    SHAPES.write_text(json.dumps(dict(sorted(shapes.items())), separators=(',', ':')) + '\n', 'utf-8')
    ok = [d for d in done if d[1]]
    print(f'{len(ok)} of {len(names)} ready; originals read {sum(d[2] for d in ok) / 1e6:.1f} MB; copies {sum(d[3] for d in ok) / 1e6:.1f} MB')
