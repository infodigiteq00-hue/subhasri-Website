# python3 grid.py out.jpg cols w h a.jpg b.jpg ...   (dev only: tiles screenshots into one image)
import sys
from PIL import Image
out, cols, w, h, *names = sys.argv[1:]
cols, w, h = int(cols), int(w), int(h)
rows = (len(names) + cols - 1) // cols
g = Image.new('RGB', (cols * w, rows * h), 'white')
for i, n in enumerate(names):
    im = Image.open(n); im.thumbnail((w, h)); g.paste(im, ((i % cols) * w, (i // cols) * h))
g.save(out, quality=85)
