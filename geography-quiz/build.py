"""7 және 8-сыныптың География тесттерін бір интерактивті QUIZ сайтына жинайды.

Әр сыныптың деректері өз бумасынан алынады (geography-7-tests, geography-8-tests),
нұсқалардағы жауап реті Word/PDF нұсқаларымен бірдей (сол сыныптың gbuild.shuffle).

Қолданылуы: python3 geography-quiz/build.py <out_dir>
  <out_dir>/site/     – claude.ai Artifact үшін: index.html, data/<сынып>/s*.json, img/<сынып>/*.webp
  <out_dir>/offline/  – интернетсіз ашылатын нұсқа: index.html (деректер ішінде), img/
"""
import importlib.util, json, os, re, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
MAX_W = 1100
GRADES = [
    {'g': '7', 'dir': 'geography-7-tests', 'name': '7-сынып', 'book': '«География 7» · Атамұра, 2017'},
    {'g': '8', 'dir': 'geography-8-tests', 'name': '8-сынып', 'book': '«География 8» · Мектеп, 2018'},
]


def load_gbuild(g, root):
    spec = importlib.util.spec_from_file_location(f'gbuild{g}', os.path.join(root, 'tools', 'gbuild.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def convert_images(ids, src_dir, dst_dir, rel):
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
            meta[i] = {'src': f'{rel}/{i}.webp', 'w': im.width, 'h': im.height}
    return meta


def topic_num(title):
    m = re.match(r'§\s*(\d+)', title)
    return m.group(1) if m else title


def grade_sections(G, site):
    root = os.path.join(REPO, G['dir'])
    gb = load_gbuild(G['g'], root)
    images = os.path.join(root, 'images')
    secs = gb.load(os.path.join(root, 'data'))
    probs = gb.validate(secs, images)
    if probs:
        print(G['name'], 'АҚАУЛАР:', *probs, sep='\n  '); sys.exit(1)
    secs = gb.shuffle(secs, images)
    used = {i['img']['id'] for s in secs for t in s['topics'] for v in t['variants']
            for i in v['items'] if i.get('img')}
    meta = convert_images(used, images, os.path.join(site, 'img', G['g']), f"img/{G['g']}")
    pic = lambda i: meta[i['img']['id']] if i.get('img') else None
    out = []
    for si, s in enumerate(secs, 1):
        topics = []
        for t in s['topics']:
            variants = []
            for v in t['variants']:
                items, ctx, cur = [], [], None
                for i in v['items']:
                    if i['type'] == 'context':
                        ctx.append({'text': i['text'], 'img': pic(i)}); cur = len(ctx) - 1
                    elif i['type'] == 'single':
                        items.append({'t': 's', 'q': i['q'], 'o': i['options'], 'a': i['answer'], 'img': pic(i), 'c': cur})
                    elif i['type'] == 'multi':
                        cur = None
                        items.append({'t': 'm', 'q': i['q'], 'o': i['options'], 'a': i['answer'], 'img': pic(i)})
                    elif i['type'] == 'match':
                        cur = None
                        items.append({'t': 'p', 'q': i['q'], 'l': i['left'], 'r': i['right'], 'a': i['answer'], 'img': pic(i)})
                assert len(items) == 40, (G['name'], t['title'], v['title'], len(items))
                variants.append({'title': v['title'], 'ctx': ctx, 'items': items})
            n = topic_num(t['title'])
            topics.append({'id': f"{G['g']}-{n}", 'n': n, 'title': t['title'], 'v': variants})
        out.append((s['title'], f"data/{G['g']}/s{si}.json", topics))
    return out, len(used)


def build(out):
    site, offline = os.path.join(out, 'site'), os.path.join(out, 'offline')
    index, sections, nimg = [], [], 0
    for G in GRADES:
        secs, k = grade_sections(G, site)
        nimg += k
        for title, file, topics in secs:
            os.makedirs(os.path.join(site, os.path.dirname(file)), exist_ok=True)
            with open(os.path.join(site, file), 'w', encoding='utf-8') as f:
                json.dump(topics, f, ensure_ascii=False, separators=(',', ':'))
            sections.append(topics)
            index.append({'g': G['g'], 'sec': title, 'file': file,
                          'topics': [{'id': t['id'], 'n': t['n'], 'title': t['title']} for t in topics]})
    js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    grades = [{'g': G['g'], 'name': G['name'], 'book': G['book']} for G in GRADES]
    page = tpl.replace('/*__INDEX__*/[]', js(index)).replace('/*__GRADES__*/[]', js(grades))
    with open(os.path.join(site, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page)

    # Интернетсіз нұсқа: толық құжат қаңқасы + деректер беттің ішінде.
    os.makedirs(offline, exist_ok=True)
    head = ('<!doctype html>\n<html lang="kk">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
            'body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>\n'
            f'<script>window.GEO_DATA={js(sections)};</script>\n</head>\n<body>\n')
    with open(os.path.join(offline, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(head + page + '\n</body>\n</html>\n')
    shutil.rmtree(os.path.join(offline, 'img'), ignore_errors=True)
    shutil.copytree(os.path.join(site, 'img'), os.path.join(offline, 'img'))

    for G in GRADES:
        nt = sum(len(x['topics']) for x in index if x['g'] == G['g'])
        print(f"{G['name']}: {sum(1 for x in index if x['g'] == G['g'])} бөлім, {nt} тақырып, {nt * 3} нұсқа")
    print(f'{nimg} сурет -> {out}')


if __name__ == '__main__':
    build(sys.argv[1])
