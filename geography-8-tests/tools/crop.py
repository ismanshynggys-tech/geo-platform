"""Суреттің бір бөлігін жаңа id-мен сақтайды (каталогқа қосады).
Қолданылуы: python3 crop.py <figs_dir> <бастапқы_id> <жаңа_id> x0 y0 x1 y1 [бұрыш]   (үлестері 0..1; бұрыш – сағат тіліне қарсы бұру, градус)
"""
import json, os, sys
from PIL import Image
figs, src, dst = sys.argv[1:4]
x0, y0, x1, y1 = map(float, sys.argv[4:8])
im = Image.open(os.path.join(figs, src + '.png'))
W, H = im.size
c = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
if len(sys.argv) > 8:
    c = c.rotate(float(sys.argv[8]), expand=True)
c.save(os.path.join(figs, dst + '.png'))
cat_path = os.path.join(figs, 'catalog.json')
cat = json.load(open(cat_path, encoding='utf-8'))
base = next((x for x in cat if x['id'] == src), {'book': 0, 'page': 0, 'caption': ''})
cat = [x for x in cat if x['id'] != dst]
cat.append({'id': dst, 'book': base['book'], 'page': base['page'], 'num': 0,
            'caption': f"[кесінді: {src}] {base['caption']}", 'w': c.width, 'h': c.height})
json.dump(cat, open(cat_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(dst, c.size)
