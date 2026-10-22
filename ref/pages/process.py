"""Turns the downloaded originals (src-img/) into web images in assets/pages/.
Every photo gets a full view (max 1600 px) and a thumbnail (max 720 px), plus an
entry in assets/pages/manifest.json with its size, for layout."""
import os, json, glob
from PIL import Image, ImageOps
SRC = 'src-img'; OUT = '../../assets/pages'
man = {}
def save(src, rel, full=1600, thumb=720, q=78):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    base = os.path.join(OUT, os.path.splitext(rel)[0])
    os.makedirs(os.path.dirname(base), exist_ok=True)
    f = im.copy(); f.thumbnail((full, full), Image.LANCZOS); f.save(base + '.webp', 'WEBP', quality=q, method=6)
    t = im.copy(); t.thumbnail((thumb, thumb), Image.LANCZOS); t.save(base + '-t.webp', 'WEBP', quality=q - 4, method=6)
    man[os.path.splitext(rel)[0]] = {'w': f.width, 'h': f.height, 'tw': t.width, 'th': t.height}
for src in sorted(glob.glob(f'{SRC}/**/*.*', recursive=True)):
    rel = os.path.relpath(src, SRC)
    if rel.startswith('colour/'):        # transparent montage PNGs: keep alpha
        im = Image.open(src).convert('RGBA'); base = os.path.join(OUT, os.path.splitext(rel)[0])
        os.makedirs(os.path.dirname(base), exist_ok=True); im.save(base + '.webp', 'WEBP', quality=82, method=6)
        man[os.path.splitext(rel)[0]] = {'w': im.width, 'h': im.height}; continue
    save(src, rel)
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=0)
print(len(man), 'images')
