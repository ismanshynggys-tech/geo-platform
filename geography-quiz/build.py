"""7–11-сыныптың География тесттерін оқушы / мұғалім / әкімші жүйесі бар бір QUIZ сайтына жинайды.

Әр сыныптың деректері өз бумасынан алынады (geography-7-tests … geography-11-tests).
7, 8: data/g*.txt, жауап реті Word/PDF нұсқаларымен бірдей (сол сыныптың gbuild.shuffle).
9, 10, 11: tests.json (tools/import_docx.py дайын Word файлдарынан жасайды), жауап реті Word файлындағыдай.

Қолданылуы: python3 geography-quiz/build.py <out_dir> [--state state.json]
  <out_dir>/site/  – claude.ai Artifact үшін: index.html (бет + аккаунттар күйі), app/quiz.js, app/quiz.css,
                     data/<сынып>/s*.json, img/<сынып>/*.webp (7, 8), img/<сынып>/p*.json (9–11)
                     Artifact нұсқасында 511 файлдан аспауы керек, сондықтан 9–11-сынып суреттері бөлек файл емес,
                     бірнеше тақырыптың суреттері бір JSON жинаққа base64 түрінде жиналады (бет оларды керек кезде жүктейді).
  --state          – беттің ішіне жазылатын бастапқы күй (аккаунттар); tools/make_state.mjs жасайды.
                     Оқушылардың аты-жөні мен хэштері репозиторийге салынбайды.
Жарияланғаннан кейін күйді бет өзі жаңартады (artifact capability): ол үшін app/app.js ішіндегі TEMPLATE
дәл осы index.html-дің %%STATE%% орны бар нұсқасы.
"""
import base64, hashlib, importlib.util, json, os, re, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
MAX_W = 1100
PACK_MAX = 1_200_000   # 9–11: бір сурет жинағының (img/<сынып>/p*.json) шамамен ең үлкен көлемі, байт
GRADES = [
    {'g': '7', 'dir': 'geography-7-tests', 'name': '7-сынып', 'book': '«География 7» · Атамұра, 2017'},
    {'g': '8', 'dir': 'geography-8-tests', 'name': '8-сынып', 'book': '«География 8» · Мектеп, 2018'},
    {'g': '9', 'dir': 'geography-9-tests', 'name': '9-сынып', 'book': '«Қазақстан географиясы 9» · Мектеп, 2019', 'json': True},
    {'g': '10', 'dir': 'geography-10-tests', 'name': '10-сынып', 'book': '«География 10» · Мектеп, 2019', 'json': True},
    {'g': '11', 'dir': 'geography-11-tests', 'name': '11-сынып', 'book': '«География 11» · Мектеп, 2019', 'json': True},
]
KINDS = ('S', 'C', 'P', 'M')


def load_gbuild(g, root):
    spec = importlib.util.spec_from_file_location(f'gbuild{g}', os.path.join(root, 'tools', 'gbuild.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def convert_images(ids, src_dir, dst_dir, rel):
    os.makedirs(dst_dir, exist_ok=True)
    meta = {}
    for i in sorted(ids):
        src = next(os.path.join(src_dir, i + e) for e in ('.png', '.jpg', '.jpeg') if os.path.exists(os.path.join(src_dir, i + e)))
        dst = os.path.join(dst_dir, i + '.webp')
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):   # бұрын жасалған
            with Image.open(dst) as im:
                meta[i] = {'src': f'{rel}/{i}.webp', 'w': im.width, 'h': im.height}
            continue
        with Image.open(src) as im:
            im.load()
            if im.mode not in ('RGB', 'RGBA'):
                im = im.convert('RGBA' if 'transparency' in im.info else 'RGB')
            if im.width > MAX_W:
                im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
            im.save(os.path.join(dst_dir, i + '.webp'), 'WEBP', quality=80, method=6)
            meta[i] = {'src': f'{rel}/{i}.webp', 'w': im.width, 'h': im.height}
    return meta


def topic_num(title):
    """(id-ге арналған бірінші нөмір, көрсетілетін нөмір): «§31–32. …» -> ('31', '31–32')."""
    m = re.match(r'§\s*(\d+)(?:\s*[–-]\s*(\d+))?', title)
    if not m:
        return title, title
    return m.group(1), m.group(1) + (f'–{m.group(2)}' if m.group(2) else '')


def kind(it):
    return 'P' if it['t'] == 'p' else 'M' if it['t'] == 'm' else 'C' if it.get('c') is not None else 'S'


def topic_entry(G, t, variants):
    """Тақырып жазбасы; 'k' – нұсқадағы түрлер саны [S, C, P, M] (аралас тест құрамы осыдан есептеледі)."""
    ks = {tuple(sum(kind(i) == k for i in v['items']) for k in KINDS) for v in variants}
    assert len(ks) == 1, (G['name'], t['title'], ks)
    for v in variants:
        assert len(v['items']) == 40, (G['name'], t['title'], v['title'], len(v['items']))
    n, num = topic_num(t['title'])
    return {'id': f"{G['g']}-{n}", 'n': num, 'title': t['title'], 'k': list(ks.pop()), 'v': variants}


def topic_imgs(t):
    ids = []
    for v in t['variants']:
        ids += [i['img'] for i in v['items'] if i.get('img')] + [c['img'] for c in v['ctx'] if c.get('img')]
    return list(dict.fromkeys(ids))


def json_sections(G, site):
    """9–11: tests.json дайын (жауап реті бекітілген). Суреттер тақырып ретімен жинақтарға бөлінеді:
    бір тақырыптың барлық суреті бір жинақта, жинақ PACK_MAX-тан асса келесісі басталады."""
    root = os.path.join(REPO, G['dir'])
    data = json.load(open(os.path.join(root, 'tests.json'), encoding='utf-8'))
    used = {x for s in data['sections'] for t in s['topics'] for x in topic_imgs(t)}
    cache = os.path.join(os.path.dirname(site), 'cache', 'img', G['g'])
    meta = convert_images(used, os.path.join(root, 'images'), cache, '')
    size = {i: os.path.getsize(os.path.join(cache, i + '.webp')) * 4 // 3 for i in used}
    packs, cur = [], None
    where = {}   # (тақырып индексі, сурет) -> жинақ жолы
    flat = [t for s in data['sections'] for t in s['topics']]
    for ti, t in enumerate(flat):
        ids = topic_imgs(t)
        if not ids:
            continue
        add = sum(size[i] for i in ids if cur is None or i not in cur['ids'])
        if cur is None or (cur['bytes'] + add > PACK_MAX and cur['ids']):
            cur = {'file': f"img/{G['g']}/p{len(packs) + 1}.json", 'ids': {}, 'bytes': 0}
            packs.append(cur)
        for i in ids:
            if i not in cur['ids']:
                cur['ids'][i] = True
                cur['bytes'] += size[i]
            where[ti, i] = cur['file']
    os.makedirs(os.path.join(site, 'img', G['g']), exist_ok=True)
    for pk in packs:
        blob = {i: base64.b64encode(open(os.path.join(cache, i + '.webp'), 'rb').read()).decode() for i in pk['ids']}
        with open(os.path.join(site, pk['file']), 'w', encoding='utf-8') as f:
            json.dump(blob, f, separators=(',', ':'))
    out, ti = [], -1
    for si, s in enumerate(data['sections'], 1):
        topics = []
        for t in s['topics']:
            ti += 1
            pic = lambda x, ti=ti: {'pk': where[ti, x], 'k': x, 'w': meta[x]['w'], 'h': meta[x]['h']} if x else None
            variants = []
            for v in t['variants']:
                items = []
                for i in v['items']:
                    it = dict(i, img=pic(i.get('img')))
                    if it['t'] != 's':
                        it.pop('c', None)
                    items.append(it)
                variants.append({'title': v['title'], 'ctx': [{'text': c['text'], 'img': pic(c.get('img'))} for c in v['ctx']], 'items': items})
            topics.append(topic_entry(G, t, variants))
        out.append((s['title'], f"data/{G['g']}/s{si}.json", topics))
    print(f"  {G['name']}: {len(used)} сурет {len(packs)} жинаққа: " + ', '.join(f"{p['bytes'] / 1e6:.1f}" for p in packs) + ' МБ')
    return out, len(used)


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
                variants.append({'title': v['title'], 'ctx': ctx, 'items': items})
            topics.append(topic_entry(G, t, variants))
        out.append((s['title'], f"data/{G['g']}/s{si}.json", topics))
    return out, len(used)


PLATFORM_URL = 'https://claude.ai/artifact/6Wt5maSw1hhTKakam1q6sB'


def build(out, state_path=None):
    site = os.path.join(out, 'site')
    index, nimg = [], 0
    for G in GRADES:
        secs, k = (json_sections if G.get('json') else grade_sections)(G, site)
        nimg += k
        for title, file, topics in secs:
            os.makedirs(os.path.join(site, os.path.dirname(file)), exist_ok=True)
            body = json.dumps(topics, ensure_ascii=False, separators=(',', ':'))
            with open(os.path.join(site, file), 'w', encoding='utf-8') as f:
                f.write(body)
            # мазмұн хэші сұрауда: сұрақтар өзгерсе, браузер ескі көшірмені кэштен алмайды
            h = hashlib.sha256(body.encode()).hexdigest()[:8]
            index.append({'g': G['g'], 'sec': title, 'file': f'{file}?h={h}',
                          'topics': [{'id': t['id'], 'n': t['n'], 'title': t['title'], 'k': t['k']} for t in topics]})
    js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    grades = [{'g': G['g'], 'name': G['name'], 'book': G['book']} for G in GRADES]
    src = open(os.path.join(HERE, 'app', 'app.js'), encoding='utf-8').read()
    css = open(os.path.join(HERE, 'app', 'quiz.css'), encoding='utf-8').read()
    page = open(os.path.join(HERE, 'app', 'page.html'), encoding='utf-8').read()
    ver = hashlib.sha256((src + css + page + js(index)).encode()).hexdigest()[:10]
    page = page.replace('%%V%%', ver)
    code = (src.replace('/*__INDEX__*/[]', js(index)).replace('/*__GRADES__*/[]', js(grades))
            .replace("/*__TEMPLATE__*/''", js(page)).replace("/*__URL__*/''", js(PLATFORM_URL)))
    assert '/*__' not in code
    state = {'v': 1}
    if state_path:
        state = json.load(open(state_path, encoding='utf-8'))
    os.makedirs(os.path.join(site, 'app'), exist_ok=True)
    with open(os.path.join(site, 'app', 'quiz.js'), 'w', encoding='utf-8') as f:
        f.write(code)
    with open(os.path.join(site, 'app', 'quiz.css'), 'w', encoding='utf-8') as f:
        f.write(css)
    with open(os.path.join(site, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page.replace('%%STATE%%', js(state).replace('<', '\\u003c')))
    for G in GRADES:
        nt = sum(len(x['topics']) for x in index if x['g'] == G['g'])
        print(f"{G['name']}: {sum(1 for x in index if x['g'] == G['g'])} бөлім, {nt} тақырып, {nt * 3} нұсқа")
    print(f"{nimg} сурет, нұсқа {ver}, {len(state.get('students', []))} оқушы -> {site}")


if __name__ == '__main__':
    a = sys.argv[1:]
    st = a[a.index('--state') + 1] if '--state' in a else None
    build(a[0], st)
