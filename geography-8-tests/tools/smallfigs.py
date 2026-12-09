"""Көрсетілген беттерден кішірек суреттерді (портреттер т.б.) шығарады.
Қолданылуы: python3 smallfigs.py <figs_dir> <book_no> <book.pdf> <бет> [<бет> ...]
"""
import json, os, sys
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figures import background_rects, merge

figs, bi, path, pages = sys.argv[1], int(sys.argv[2]), sys.argv[3], [int(p) for p in sys.argv[4:]]
cat_path = os.path.join(figs, 'catalog.json')
catalog = json.load(open(cat_path, encoding='utf-8'))
doc = pymupdf.open(path)
bg = background_rects(doc)
for pno in pages:
    page = doc[pno - 1]
    W, H = page.rect.width, page.rect.height
    rects = [pymupdf.Rect(i['bbox']) for i in page.get_image_info()
             if tuple(round(v) for v in i['bbox']) not in bg and pymupdf.Rect(i['bbox']).get_area() < 0.5 * W * H]
    k = 0
    for r in sorted(merge(rects), key=lambda r: (r.y0, r.x0)):
        r = r & page.rect
        if r.is_empty or r.width < 40 or r.height < 40:
            continue
        k += 1
        fid = f'k{bi}-{pno:03d}-p{k}'
        pix = page.get_pixmap(dpi=200, clip=r)
        pix.save(os.path.join(figs, fid + '.png'))
        near = [b[4] for b in page.get_text('blocks') if b[6] == 0 and pymupdf.Rect(b[:4]).intersects(
            pymupdf.Rect(r.x1, r.y0, r.x1 + 200, r.y0 + 25))]
        catalog = [c for c in catalog if c['id'] != fid]
        catalog.append({'id': fid, 'book': bi, 'page': pno, 'num': 0,
                        'caption': '[портрет/кіші] ' + ' '.join(' '.join(near).split())[:80], 'w': pix.width, 'h': pix.height})
        print(fid, catalog[-1]['caption'])
json.dump(catalog, open(cat_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
