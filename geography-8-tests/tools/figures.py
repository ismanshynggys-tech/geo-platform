"""Алматыкітап «География 8» (1, 2-бөлім) PDF-терінен суреттерді жазуы бойынша кесіп алады.

Әр «N-сурет. ...» жазуы үшін: жазудың үстіндегі ең жақын мәтін абзацы мен жазудың
жоғарғы шеті арасындағы аймақ кесіледі (жазудың өзі кірмейді – жауапты ашып қоймау үшін).
Нәтиже: <out>/<id>.png және <out>/catalog.json
Қолданылуы: python3 figures.py <out_dir> <book1.pdf> <book2.pdf>
"""
import json, os, re, sys
import pymupdf

CAP = re.compile(r'^\s*(\d+)\s*-\s*сурет\.\s*(.*)', re.S)


def is_para(b, page_w):
    x0, y0, x1, y1, text = b[:5]
    words = len(text.split())
    return words >= 8 and (x1 - x0) > 0.45 * page_w


def background_rects(doc):
    """Көп бетте бірдей орында қайталанатын суреттер – фон/безендіру."""
    from collections import Counter
    cnt = Counter()
    for page in doc:
        for inf in page.get_image_info():
            cnt[tuple(round(v) for v in inf['bbox'])] += 1
    return {k for k, v in cnt.items() if v >= 6}


def merge(rects, gap=4):
    rects = [pymupdf.Rect(r) for r in rects]
    changed = True
    while changed:
        changed = False
        out = []
        while rects:
            r = rects.pop()
            for o in rects[:]:
                g = pymupdf.Rect(o.x0 - gap, o.y0 - gap, o.x1 + gap, o.y1 + gap)
                if g.intersects(r):
                    r |= o; rects.remove(o); changed = True
            out.append(r)
        rects = out
    return rects


def uncaptioned(doc, bi, pno, page, used, out, catalog):
    """Жазусыз ірі суреттер (фоннан басқа)."""
    W, H = page.rect.width, page.rect.height
    bg = used['bg']
    rects = []
    for inf in page.get_image_info():
        key = tuple(round(v) for v in inf['bbox'])
        r = pymupdf.Rect(inf['bbox'])
        if key in bg or r.width * r.height > 0.85 * W * H or r.width < 25 or r.height < 25:
            continue
        rects.append(r)
    k = 0
    for r in merge(rects):
        if r.width < 110 or r.height < 80:
            continue
        if any(r.intersects(c) and (r & c).get_area() > 0.3 * r.get_area() for c in used['crops'].get((bi, pno), [])):
            continue
        r = r & page.rect
        if r.is_empty or r.width < 110 or r.height < 80:
            continue
        k += 1
        fid = f'k{bi}-{pno:03d}-u{k}'
        pix = page.get_pixmap(dpi=150, clip=r)
        pix.save(os.path.join(out, fid + '.png'))
        # жуық маңдағы қысқа мәтін – анықтама үшін
        near = [b[4] for b in page.get_text('blocks') if b[6] == 0 and pymupdf.Rect(b[:4]).intersects(
            pymupdf.Rect(r.x0, r.y0 - 30, r.x1, r.y1 + 30)) and len(b[4]) < 200]
        catalog.append({'id': fid, 'book': bi, 'page': pno, 'num': 0,
                        'caption': '[жазусыз] ' + ' / '.join(' '.join(t.split()) for t in near)[:150],
                        'w': pix.width, 'h': pix.height})


def main(out, books):
    os.makedirs(out, exist_ok=True)
    catalog = []
    for bi, path in enumerate(books, 1):
        doc = pymupdf.open(path)
        used = {'bg': background_rects(doc), 'crops': {}}
        for pno, page in enumerate(doc, 1):
            W, H = page.rect.width, page.rect.height
            blocks = [b for b in page.get_text('blocks') if b[6] == 0]
            for b in blocks:
                m = CAP.match(b[4])
                if not m:
                    continue
                num, title = m.group(1), ' '.join(m.group(2).split())
                cx0, cy0, cx1, cy1 = b[:4]
                # ең жақын мәтін абзацы жоғарыда
                top = 40.0
                for o in blocks:
                    if o is b or not is_para(o, W):
                        continue
                    if o[3] <= cy0 - 2 and o[3] > top and not (o[2] < cx0 or o[0] > cx1 + 150):
                        top = o[3]
                rect = pymupdf.Rect(30, top + 2, W - 30, cy0 - 1)
                if rect.height < 40:
                    continue
                fid = f'k{bi}-{pno:03d}-{num}'
                pix = page.get_pixmap(dpi=150, clip=rect)
                pix.save(os.path.join(out, fid + '.png'))
                used['crops'].setdefault((bi, pno), []).append(rect)
                catalog.append({'id': fid, 'book': bi, 'page': pno, 'num': int(num), 'caption': title,
                                'w': pix.width, 'h': pix.height})
            uncaptioned(doc, bi, pno, page, used, out, catalog)
    json.dump(catalog, open(os.path.join(out, 'catalog.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(catalog), 'сурет')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
