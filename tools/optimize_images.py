"""Make web-sized copies of the photos in img/: <photo>.webp next to each original.
The site uses the .webp copy when it exists and keeps the original as the master.
Run: python3 tools/optimize_images.py   (needs Pillow)"""
import os, sys
from PIL import Image, ImageOps

ROOT = os.path.join(os.path.dirname(__file__), '..', 'img')
MAX_W = {'Logo.png': 360}          # the logo shows about 80 px wide
DEFAULT_MAX_W = 1920               # full-width banners on large screens
SKIP_EXT = ('.webp', '.avif', '.txt')
done = 0
for base, _, files in os.walk(ROOT):
    for f in files:
        if f.endswith(SKIP_EXT): continue
        src = os.path.join(base, f); out = src + '.webp'
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src): continue
        if os.path.getsize(src) < 150_000:   # already small: leave it
            continue
        im = ImageOps.exif_transpose(Image.open(src))
        mw = MAX_W.get(f, DEFAULT_MAX_W)
        if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
        keep_alpha = im.mode in ('RGBA', 'LA', 'P') and f == 'Logo.png'
        im = im.convert('RGBA' if keep_alpha else 'RGB')
        im.save(out, 'WEBP', quality=80 if not keep_alpha else 90, method=6)
        print(f'{os.path.relpath(src, ROOT)}: {os.path.getsize(src)//1024} KB -> {os.path.getsize(out)//1024} KB')
        done += 1
print(f'{done} web copies made')
