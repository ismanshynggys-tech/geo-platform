"""9, 10, 11-сыныптың дайын тесттерін мұғалім нұсқасындағы .docx файлдарынан репоға көшіреді.

Мұғалім нұсқасында дұрыс жауап сарымен белгіленген, әр файлдың соңында «Жауап кілті» кестесі бар.
Екеуі салыстырылады; сәйкес келмесе немесе құрылым бұзылса, импорт тоқтайды.
Жауап реті Word файлындағыдай сақталады (қайта араластырылмайды).

Қолданылуы:
  python3 geography-quiz/tools/import_docx.py <сынып> <Мұғалім нұсқасы бумасы> [<Оқушы нұсқасы бумасы>]
Нәтижесі: geography-<сынып>-tests/tests.json және geography-<сынып>-tests/images/<id>.jpg
Оқушы нұсқасы берілсе, ондағы сұрақтар мен нұсқалар мұғалім нұсқасымен бірдей екені тексеріледі.
"""
import glob, hashlib, json, os, re, sys
import docx
from docx.oxml.ns import qn

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))

# Бөлімдер оқулықтың мазмұны бойынша: (бірінші §, атауы)
SECTIONS = {
    '9': [(1, 'I бөлім. ГЕОГРАФИЯЛЫҚ ЗЕРТТЕУ ӘДІСТЕРІ'),
          (5, 'II бөлім. КАРТОГРАФИЯ ЖӘНЕ ГЕОГРАФИЯЛЫҚ ДЕРЕКТЕР БАЗАСЫ'),
          (8, 'III бөлім. ФИЗИКАЛЫҚ ГЕОГРАФИЯ'),
          (38, 'IV бөлім. ӘЛЕУМЕТТІК ГЕОГРАФИЯ'),
          (43, 'V бөлім. ЭКОНОМИКАЛЫҚ ГЕОГРАФИЯ'),
          (62, 'VI бөлім. ЕЛТАНУ ЖӘНЕ САЯСИ ГЕОГРАФИЯ НЕГІЗДЕРІ')],
    '10': [(1, 'I бөлім. ГЕОГРАФИЯЛЫҚ ЗЕРТТЕУ ӘДІСТЕРІ'),
           (7, 'II бөлім. КАРТОГРАФИЯ ЖӘНЕ ГЕОИНФОРМАТИКА'),
           (11, 'III бөлім. ТАБИҒАТТЫ ПАЙДАЛАНУ ЖӘНЕ ГЕОЭКОЛОГИЯ'),
           (26, 'IV бөлім. ГЕОЭКОНОМИКА'),
           (48, 'V бөлім. ГЕОСАЯСАТ'),
           (61, 'VI бөлім. ЕЛТАНУ'),
           (73, 'VII бөлім. АДАМЗАТТЫҢ ҒАЛАМДЫҚ МӘСЕЛЕЛЕРІ')],
    '11': [(1, 'I бөлім. ГЕОГРАФИЯЛЫҚ ЗЕРТТЕУ ӘДІСТЕРІ'),
           (5, 'II бөлім. КАРТОГРАФИЯ ЖӘНЕ ГЕОИНФОРМАТИКА'),
           (13, 'III бөлім. ТАБИҒАТТЫ ПАЙДАЛАНУ ЖӘНЕ ГЕОЭКОЛОГИЯ'),
           (35, 'IV бөлім. ГЕОЭКОНОМИКА'),
           (47, 'V бөлім. ГЕОСАЯСАТ'),
           (51, 'VI бөлім. ЕЛТАНУ'),
           (59, 'VII бөлім. АДАМЗАТТЫҢ ҒАЛАМДЫҚ ПРОБЛЕМАЛАРЫ')],
}

QRE = re.compile(r'^(\d+)\.\s+(.*)$', re.S)
ORE = re.compile(r'^([a-f])\)\s*(.*)$', re.S)
LRE = re.compile(r'^(\d)\.\s*(.*)$', re.S)
SUF = {'(Сәйкестендіру)': 'p', '(Бірнеше дұрыс жауап)': 'm', '(Мәтінмен жұмыс)': 'c'}
KEY_PAIR = re.compile(r'(\d)\s*[–-]\s*([a-f])')
A = 'abcdef'


def text(el):
    return ''.join(t.text or '' for t in el.iter(qn('w:t')))


def yellow(el):
    for r in el.iter(qn('w:r')):
        rp = r.find(qn('w:rPr'))
        if rp is not None and rp.find(qn('w:highlight')) is not None and (r.findtext(qn('w:t')) or '').strip():
            return True
    return False


def blips(el):
    return [b.get(qn('r:embed')) for b in el.iter('{http://schemas.openxmlformats.org/drawingml/2006/main}blip')]


def parse(path, images=None):
    """Бір .docx тақырыбын оқиды: {'title', 'meta', 'variants': [{'n', 'ctx', 'items'}], 'key', 'warn'}."""
    d = docx.Document(path)
    rels = d.part.rels
    out = {'file': os.path.basename(path), 'title': None, 'meta': None, 'variants': [], 'key': None, 'warn': []}
    V = q = None
    state = None
    warn = lambda m: out['warn'].append(f"{V['n'] if V else '?'}-нұсқа {q['n'] if q else ''}: {m}")

    def picture(rid):
        part = rels[rid].target_part
        h = hashlib.sha1(part.blob).hexdigest()[:12]
        if images is not None:
            images[h] = (part.blob, os.path.splitext(part.partname)[1].lower())
        return h

    def question(n, s):
        nonlocal q
        t = 's'
        for k, v in SUF.items():
            if s.endswith(k):
                t, s = v, s[:-len(k)].rstrip()
        q = {'n': n, 't': t, 'q': s, 'o': [], 'l': [], 'img': None, 'c': None, 'pairs': None}
        if t == 'c':
            q['t'] = 's'
            q['c'] = len(V['ctx']) - 1
            if q['c'] < 0:
                warn('мәтінсіз «мәтінмен жұмыс» сұрағы')
        V['items'].append(q)

    for el in d.element.body:
        tag, tx = el.tag.split('}')[1], text(el).strip()
        if tag == 'p':
            if tx == 'Жауап кілті':
                state, q = 'key', None
            elif state == 'key':
                pass
            elif tx.endswith('Кітап бойынша тест'):
                V = {'n': len(out['variants']) + 1, 'ctx': [], 'items': []}
                out['variants'].append(V)
                q, state = None, 'title'
            elif V is None:
                if tx:
                    warn('бас жолға дейінгі мәтін: ' + tx[:60])
            elif state == 'title':
                if out['title'] is None:
                    out['title'] = tx
                elif out['title'] != tx:
                    warn('тақырып атауы әртүрлі: ' + tx)
                state = 'meta'
            elif state == 'meta':
                m = re.search(r'(\d+)-нұсқа', tx)
                if not m or int(m.group(1)) != V['n']:
                    warn('нұсқа нөмірі: ' + tx)
                out['meta'] = out['meta'] or re.sub(r'\s*·\s*\d+-нұсқа', '', tx)
                state = 'name'
            elif tx.startswith('Аты-жөні'):
                state = 'q'
            elif state == 'q' and QRE.match(tx):
                m = QRE.match(tx)
                question(int(m.group(1)), m.group(2).strip())
            elif ORE.match(tx) and q is not None:
                m = ORE.match(tx)
                q['o'].append((m.group(1), m.group(2).strip(), yellow(el)))
            elif tx.startswith('Жауабы:') and q is not None:
                q['pairs'] = tx
            elif tx.startswith('Әр тармаққа') or tx.startswith('Дұрыс жауаптың бәрін'):
                pass
            elif blips(el) and not tx:
                if q is None or q['img']:
                    warn('орны белгісіз сурет')
                else:
                    q['img'] = picture(blips(el)[0])
            elif tx:
                warn('түсініксіз абзац: ' + tx[:80])
        elif tag == 'tbl' and state == 'key':
            rows = [[text(c).strip() for c in r.findall(qn('w:tc'))] for r in el.findall(qn('w:tr'))]
            nv = [int(re.match(r'(\d+)', h).group(1)) for h in rows[0][1:]]
            out['key'] = {v: {} for v in nv}
            for r in rows[1:]:
                for v, a in zip(nv, r[1:]):
                    out['key'][v][int(r[0])] = a
        elif tag == 'tbl' and V is not None:
            rows = [r.findall(qn('w:tc')) for r in el.findall(qn('w:tr'))]
            if len(rows) == 1 and len(rows[0]) == 1 and tx.startswith('Мәтінді оқып'):
                paras = [p for p in (text(p).strip() for p in rows[0][0].iter(qn('w:p'))) if p]
                ims = blips(rows[0][0])
                V['ctx'].append({'text': paras[1:], 'img': picture(ims[0]) if ims else None})
                if len(ims) > 1:
                    warn('мәтінде бірнеше сурет')
            elif q is not None and q['t'] == 'p':
                for r in rows:
                    lt, rt = text(r[0]).strip(), text(r[1]).strip()
                    if lt:
                        m = LRE.match(lt)
                        q['l'].append(m.group(2).strip() if m else lt)
                    m = ORE.match(rt)
                    if m:
                        q['o'].append((m.group(1), m.group(2).strip(), yellow(r[1])))
                    elif rt:
                        warn('сәйкестендіру ұяшығы: ' + rt[:60])
            elif q is not None:
                for r in rows:
                    for c in r:
                        ct = text(c).strip()
                        m = ORE.match(ct)
                        if m:
                            q['o'].append((m.group(1), m.group(2).strip(), yellow(c)))
                        elif ct:
                            warn('кесте ұяшығы: ' + ct[:60])
                        if blips(c):
                            warn('жауап нұсқасында сурет')
            else:
                warn('орны белгісіз кесте: ' + tx[:60])

    for V in out['variants']:
        for q in V['items']:
            q['o'].sort()
            letters = ''.join(x[0] for x in q['o'])
            if letters != {'s': 'abcd', 'm': 'abcdef', 'p': 'abcd'}[q['t']]:
                warn(f"{q['n']}: нұсқа әріптері {letters}")
            q['yellow'] = [k for k, x in enumerate(q['o']) if x[2]]
            q['o'] = [x[1] for x in q['o']]
            if q['t'] == 'p':
                q['a'] = [A.index(b) for _, b in sorted(KEY_PAIR.findall(q['pairs'] or ''))]
            else:
                q['a'] = q['yellow']
    return out


NOTES = []   # импортты тоқтатпайтын ескертулер


def check(r, teacher=True):
    """Құрылым мен жауаптарды тексереді, ақаулар тізімін қайтарады."""
    probs = list(r['warn'])
    if teacher and r['key'] is None:
        probs.append('жауап кілті жоқ')
    for V in r['variants']:
        where = f"{V['n']}-нұсқа"
        if len(V['items']) != 40:
            probs.append(f'{where}: {len(V["items"])} сұрақ')
        if [q['n'] for q in V['items']] != list(range(1, len(V['items']) + 1)):
            probs.append(f'{where}: сұрақ нөмірлері ретсіз')
        if not teacher:
            continue
        seen = set()
        for q in V['items']:
            w = f"{where} {q['n']}-сұрақ"
            if q['q'] in seen:   # бір сұрақ сөзі нұсқа ішінде екі рет (жауап нұсқалары әртүрлі)
                NOTES.append(f"{r['file']}: {w}: сұрақ сөзі қайталанады")
            seen.add(q['q'])
            if len(set(q['o'])) != len(q['o']) or not all(q['o']):
                probs.append(f'{w}: бос немесе қайталанған нұсқа')
            if q['t'] == 's' and len(q['a']) != 1:
                probs.append(f'{w}: дұрыс жауап саны {len(q["a"])}')
            if q['t'] == 'm' and not 2 <= len(q['a']) <= 3:
                probs.append(f'{w}: көп жауапты сұрақта {len(q["a"])} дұрыс')
            if q['t'] == 'p':
                if len(q['l']) != 2 or len(q['a']) != 2 or len(set(q['a'])) != 2:
                    probs.append(f'{w}: сәйкестендіру құрылымы')
                elif sorted(q['a']) != q['yellow']:
                    probs.append(f'{w}: «Жауабы» мен сары сәйкес емес')
            k = (r['key'] or {}).get(V['n'], {}).get(q['n'])
            if k is not None:
                mine = ', '.join(f'{j + 1}–{A[a]}' for j, a in enumerate(q['a'])) if q['t'] == 'p' else ', '.join(A[a] for a in q['a'])
                if mine.replace(' ', '') != k.replace(' ', '').replace('-', '–'):
                    probs.append(f'{w}: сары {mine!r}, кілтте {k!r}')
            elif r['key'] is not None:
                probs.append(f'{w}: кілтте жоқ')
    return probs


def norm_title(t):
    """«§05–06. Атауы» -> «§5–6. Атауы»."""
    return re.sub(r'§\s*0*(\d+)(?:\s*[–-]\s*0*(\d+))?\.', lambda m: f'§{m.group(1)}' + (f'–{m.group(2)}' if m.group(2) else '') + '.', t, count=1)


def section_of(g, title):
    n = int(re.match(r'§(\d+)', title).group(1))
    return [s for first, s in SECTIONS[g] if first <= n][-1]


def main(g, tdir, sdir=None):
    out_dir = os.path.join(REPO, f'geography-{g}-tests')
    img_dir = os.path.join(out_dir, 'images')
    images, secs, probs = {}, [], []
    files = sorted(glob.glob(os.path.join(tdir, '*.docx')), key=lambda p: int(re.match(r'\d+', os.path.basename(p)).group()))
    book = None
    for path in files:
        r = parse(path, images)
        probs += [f"{r['file']}: {p}" for p in check(r)]
        if sdir:
            s = parse(os.path.join(sdir, os.path.basename(path)))
            probs += [f"оқушы {s['file']}: {p}" for p in check(s, teacher=False)]
            same = lambda x: [[(q['q'], q['o'], q['l'], q['t'], q['c'], bool(q['img'])) for q in V['items']] + [c['text'] for c in V['ctx']]
                              for V in x['variants']]
            if same(r) != same(s) or r['title'] != s['title']:
                probs.append(f"{r['file']}: оқушы нұсқасы мұғалім нұсқасынан өзгеше")
            if any(q['yellow'] for V in s['variants'] for q in V['items']):
                probs.append(f"оқушы {s['file']}: сары белгі қалған")
        title = norm_title(r['title'])
        sec = section_of(g, title)
        if not secs or secs[-1]['title'] != sec:
            secs.append({'title': sec, 'topics': []})
        m = re.match(r'(\d+-сынып) · (.*) · 40 сұрақ', r['meta'] or '')
        book = book or (m.group(2) if m else None)
        variants = []
        for V in r['variants']:
            items = []
            for q in V['items']:
                if q['t'] == 'p':
                    items.append({'t': 'p', 'q': q['q'], 'l': q['l'], 'r': q['o'], 'a': q['a'], 'img': q['img']})
                else:
                    items.append({'t': q['t'], 'q': q['q'], 'o': q['o'], 'a': q['a'], 'img': q['img'], 'c': q['c']})
            variants.append({'title': f"{V['n']}-нұсқа", 'ctx': V['ctx'], 'items': items})
        secs[-1]['topics'].append({'title': title, 'variants': variants})
    if NOTES:
        print('Ескертулер:', *NOTES, sep='\n  ')
    if probs:
        print('АҚАУЛАР:', *probs, sep='\n  ')
        sys.exit(1)
    os.makedirs(img_dir, exist_ok=True)
    for h, (blob, ext) in images.items():
        with open(os.path.join(img_dir, h + ext), 'wb') as f:
            f.write(blob)
    with open(os.path.join(out_dir, 'tests.json'), 'w', encoding='utf-8') as f:
        json.dump({'grade': g, 'book': book, 'sections': secs}, f, ensure_ascii=False, indent=1)
    nt = sum(len(s['topics']) for s in secs)
    print(f'{g}-сынып: {len(secs)} бөлім, {nt} тақырып, {nt * 3} нұсқа, {nt * 120} сұрақ, {len(images)} сурет – ақау жоқ')


if __name__ == '__main__':
    main(*sys.argv[1:4])
