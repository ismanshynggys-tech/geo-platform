"""Суреттердің шолу парағы (contact sheet): python3 sheet.py <figs_dir> <out.jpg> id1 id2 ..."""
import sys, os
from PIL import Image, ImageDraw
figs, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
T = 300
cells = []
for i in ids:
    im = Image.open(os.path.join(figs, i + '.png')).convert('RGB')
    im.thumbnail((T, T))
    c = Image.new('RGB', (T, T + 18), 'white'); c.paste(im, ((T - im.width) // 2, 18))
    ImageDraw.Draw(c).text((4, 2), i, fill='red'); cells.append(c)
cols = 4; rows = (len(cells) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (T + 6), rows * (T + 24)), 'grey')
for k, c in enumerate(cells):
    sheet.paste(c, ((k % cols) * (T + 6), (k // cols) * (T + 24)))
sheet.save(out, quality=80); print(out, len(cells))
