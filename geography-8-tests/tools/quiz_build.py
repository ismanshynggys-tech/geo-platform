"""Интерактивті QUIZ жинайды: data/g*.txt -> quiz/ (бет, JSON, WebP суреттер).

Нұсқалардағы жауап реті PDF/Word нұсқаларымен бірдей (gbuild.shuffle, бір SEED).

Қолданылуы: python3 tools/quiz_build.py <out_dir>
  <out_dir>/site/      – claude.ai Artifact үшін: index.html, data/s*.json, img/*.webp
  <out_dir>/offline/   – интернетсіз ашылатын нұсқа: index.html (деректер ішінде), img/*.webp
"""
import json, os, re, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import gbuild  # noqa: E402

MAX_W = 1100


def convert_images(ids, src_dir, dst_dir):
    os.makedirs(dst_dir, exist_ok=True)
    meta = {}
    for i in sorted(ids):
        with Image.open(os.path.join(src_dir, i + '.png')) as im:
            im.load()
            if im.mode not in ('RGB', 'RGBA'):
                im = im.convert('RGBA' if 'transparency' in im.info else 'RGB')
            if im.width > MAX_W:
                im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
            im.save(os.path.join(dst_dir, i + '.webp'), 'WEBP', quality=80, method=6)
            meta[i] = {'src': f'img/{i}.webp', 'w': im.width, 'h': im.height}
    return meta


def topic_num(title):
    m = re.match(r'§\s*(\d+)', title)
    return m.group(1) if m else title


def build(out):
    secs = gbuild.load(os.path.join(ROOT, 'data'))
    images = os.path.join(ROOT, 'images')
    probs = gbuild.validate(secs, images)
    if probs:
        print('АҚАУЛАР:', *probs, sep='\n  '); sys.exit(1)
    secs = gbuild.shuffle(secs, images)
    used = {i['img']['id'] for s in secs for t in s['topics'] for v in t['variants']
            for i in v['items'] if i.get('img')}
    site, offline = os.path.join(out, 'site'), os.path.join(out, 'offline')
    meta = convert_images(used, images, os.path.join(site, 'img'))
    pic = lambda i: meta[i['img']['id']] if i.get('img') else None

    index, sections = [], []
    for si, s in enumerate(secs, 1):
        topics = []
        for t in s['topics']:
            variants = []
            for v in t['variants']:
                items, ctx, cur_ctx = [], [], None
                for i in v['items']:
                    if i['type'] == 'context':
                        ctx.append({'text': i['text'], 'img': pic(i)}); cur_ctx = len(ctx) - 1
                    elif i['type'] == 'single':
                        items.append({'t': 's', 'q': i['q'], 'o': i['options'], 'a': i['answer'],
                                      'img': pic(i), 'c': cur_ctx})
                    elif i['type'] == 'multi':
                        cur_ctx = None
                        items.append({'t': 'm', 'q': i['q'], 'o': i['options'], 'a': i['answer'], 'img': pic(i)})
                    elif i['type'] == 'match':
                        cur_ctx = None
                        items.append({'t': 'p', 'q': i['q'], 'l': i['left'], 'r': i['right'], 'a': i['answer'],
                                      'img': pic(i)})
                assert len(items) == 40, (t['title'], v['title'], len(items))
                variants.append({'title': v['title'], 'ctx': ctx, 'items': items})
            topics.append({'id': topic_num(t['title']), 'title': t['title'], 'v': variants})
        file = f'data/s{si}.json'
        os.makedirs(os.path.join(site, 'data'), exist_ok=True)
        with open(os.path.join(site, file), 'w', encoding='utf-8') as f:
            json.dump(topics, f, ensure_ascii=False, separators=(',', ':'))
        sections.append(topics)
        index.append({'sec': s['title'], 'file': file,
                      'topics': [{'id': t['id'], 'title': t['title']} for t in topics]})

    tpl = open(os.path.join(HERE, 'quiz_template.html'), encoding='utf-8').read()
    idx_js = json.dumps(index, ensure_ascii=False, separators=(',', ':'))
    page = tpl.replace('/*__INDEX__*/[]', idx_js)
    with open(os.path.join(site, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page)

    # Интернетсіз нұсқа: толық құжат қаңқасы + деректер беттің ішінде.
    os.makedirs(offline, exist_ok=True)
    data_js = json.dumps(sections, ensure_ascii=False, separators=(',', ':'))
    head = ('<!doctype html>\n<html lang="kk">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
            'body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>\n'
            f'<script>window.GEO7_DATA={data_js};</script>\n</head>\n<body>\n')
    with open(os.path.join(offline, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(head + page + '\n</body>\n</html>\n')
    img_off = os.path.join(offline, 'img')
    os.makedirs(img_off, exist_ok=True)
    for name in os.listdir(os.path.join(site, 'img')):
        shutil.copyfile(os.path.join(site, 'img', name), os.path.join(img_off, name))

    nt = sum(len(x['topics']) for x in index)
    print(f'{len(index)} бөлім, {nt} тақырып, {nt * 3} нұсқа, {len(used)} сурет -> {out}')


if __name__ == '__main__':
    build(sys.argv[1])
