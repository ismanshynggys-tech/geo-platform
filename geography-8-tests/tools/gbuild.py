"""География тест деректерін (data/g*.txt) оқып, тексеріп, JSON жасайды.

Формат (әр жол бірінші таңбасымен анықталады):
  @ бөлім атауы
  # тақырып атауы
  = нұсқа атауы (мысалы: 1-нұсқа)
  ? жалғыз жауапты сұрақ        -> кейін: + дұрыс (1), - қате (3)
  ! сурет id-і                  -> алдыңғы сұраққа немесе контекстке сурет
  ~ контекст мәтіні (абзац)     -> одан кейінгі 5 сұрақ (?) контекстке жатады
  & сәйкестендіру сұрағы        -> < сол жақ | дұрыс жұбы (2 рет), > артық нұсқа (2 рет)
  * көп жауапты сұрақ           -> + дұрыс (2–3), - қате; барлығы 6 нұсқа
Нұсқа құрылымы (үлгі бойынша): 25 ? + контекст (~ және 5 ?) + 5 & + 5 *.

Қолданылуы: python3 gbuild.py <data_dir> <figs_dir> <out.json>
"""
import glob, json, os, random, re, sys

FORBIDDEN = re.compile(r'^\s*(оқулық|кітап|құжат|мәтін|параграф|оқулықта|кітапта|мәтінде)(тағы|та|те|да|де)?\s*(бойынша|сәйкес)?', re.I)
ANYWHERE = re.compile(r'оқулық|(кітап|құжат|мәтін|параграф)\s*(бойынша|сәйкес)', re.I)
SEED = 11


def parse(path):
    secs, sec, topic, var, cur = [], None, None, None, None
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.strip():
            continue
        tag, text = line[0], line[2:].strip()
        err = lambda m: SystemExit(f'{path}:{ln}: {m}: {line!r}')
        if tag == '@':
            sec = {'title': text, 'topics': []}; secs.append(sec)
        elif tag == '#':
            topic = {'title': text, 'variants': []}; sec['topics'].append(topic)
        elif tag == '=':
            var = {'title': text, 'items': []}; topic['variants'].append(var); cur = None
        elif tag == '?':
            cur = {'type': 'single', 'q': text, 'correct': [], 'wrong': [], 'img': None, 'line': ln}
            var['items'].append(cur)
        elif tag == '~':
            if var['items'] and var['items'][-1]['type'] == 'context':
                var['items'][-1]['text'].append(text)
            else:
                cur = {'type': 'context', 'text': [text], 'img': None, 'line': ln}; var['items'].append(cur)
        elif tag == '!':
            if cur is None:
                raise err('сурет қай сұраққа жататыны белгісіз')
            cur['img'] = text
        elif tag == '&':
            cur = {'type': 'match', 'q': text, 'pairs': [], 'extra': [], 'line': ln}; var['items'].append(cur)
        elif tag == '<':
            l, _, r = text.partition('|')
            if not r.strip():
                raise err('сәйкестендіруде «|» жоқ')
            cur['pairs'].append([l.strip(), r.strip()])
        elif tag == '>':
            cur['extra'].append(text)
        elif tag == '*':
            cur = {'type': 'multi', 'q': text, 'correct': [], 'wrong': [], 'line': ln}; var['items'].append(cur)
        elif tag == '+':
            cur['correct'].append(text)
        elif tag == '-':
            cur['wrong'].append(text)
        else:
            raise err('белгісіз таңба')
    return secs


def validate(secs, figs):
    probs = []
    for s in secs:
        for t in s['topics']:
            for v in t['variants']:
                where = f"{t['title']} / {v['title']}"
                kinds = [i['type'] for i in v['items']]
                singles = [i for i in v['items'] if i['type'] == 'single']
                ctx = [i for i in v['items'] if i['type'] == 'context']
                if len(singles) != 30 or len(ctx) != 1 or kinds.count('match') != 5 or kinds.count('multi') != 5:
                    probs.append(f'{where}: құрылым {len(singles)}?/{len(ctx)}~/{kinds.count("match")}&/{kinds.count("multi")}*')
                elif kinds.index('context') != 25:
                    probs.append(f'{where}: контекст 25-сұрақтан кейін тұруы керек')
                k0 = kinds.index('context') if 'context' in kinds else -1
                in_ctx = {id(i) for i in v['items'][k0 + 1:k0 + 6]} if k0 >= 0 else set()
                for i in v['items']:
                    q = i.get('q', '')
                    if id(i) in in_ctx:   # мәтінмен жұмыс: «мәтін бойынша» беттегі мәтінге сілтейді
                        q = re.sub(r'^\s*мәтін(де|ге)?\b|мәтін\s*(бойынша|сәйкес)', '', q, flags=re.I)
                    if FORBIDDEN.match(q) or ANYWHERE.search(q):
                        probs.append(f'{where} жол {i["line"]}: дереккөзге сілтеме (оқулық/кітап/құжат бойынша): {q[:40]}')
                    if i.get('img') and not os.path.exists(os.path.join(figs, i['img'] + '.png')):
                        probs.append(f'{where} жол {i["line"]}: сурет жоқ {i["img"]}')
                    if i['type'] == 'single' and (len(i['correct']) != 1 or len(i['wrong']) != 3):
                        probs.append(f'{where} жол {i["line"]}: 1 дұрыс + 3 қате керек')
                    if i['type'] == 'multi' and (not 2 <= len(i['correct']) <= 3 or len(i['correct']) + len(i['wrong']) != 6):
                        probs.append(f'{where} жол {i["line"]}: көп жауапты сұрақта 6 нұсқа, 2–3 дұрыс керек')
                    if i['type'] == 'match' and (len(i['pairs']) != 2 or len(i['extra']) != 2):
                        probs.append(f'{where} жол {i["line"]}: сәйкестендіруде 2 жұп + 2 артық нұсқа керек')
                    opts = i.get('correct', []) + i.get('wrong', [])
                    if len(set(opts)) != len(opts):
                        probs.append(f'{where} жол {i["line"]}: қайталанған нұсқа')
    return probs


def load(data_dir):
    secs = []
    for p in sorted(glob.glob(os.path.join(data_dir, 'g*.txt'))):
        for s in parse(p):
            if secs and secs[-1]['title'] == s['title']:
                secs[-1]['topics'].extend(s['topics'])
            else:
                secs.append(s)
    return secs


def shuffle(secs, figs):
    from PIL import Image
    rng = random.Random(SEED)
    offset = 0
    for s in secs:
        for t in s['topics']:
            for v in t['variants']:
                singles = [i for i in v['items'] if i['type'] == 'single']
                pos = [(k + offset) % 4 for k in range(len(singles))]
                offset += 1
                for _ in range(500):
                    rng.shuffle(pos)
                    if all(not (pos[k] == pos[k + 1] == pos[k + 2]) for k in range(len(pos) - 2)):
                        break
                for i, p in zip(singles, pos):
                    w = i['wrong'][:]; rng.shuffle(w)
                    i['options'] = w[:p] + i['correct'] + w[p:]; i['answer'] = [p]
                for i in v['items']:
                    if i['type'] == 'multi':
                        opts = [(o, True) for o in i['correct']] + [(o, False) for o in i['wrong']]
                        rng.shuffle(opts)
                        i['options'] = [o for o, _ in opts]; i['answer'] = [k for k, (_, c) in enumerate(opts) if c]
                    if i['type'] == 'match':
                        right = [p[1] for p in i['pairs']] + i['extra']; rng.shuffle(right)
                        i['left'] = [p[0] for p in i['pairs']]; i['right'] = right
                        i['answer'] = [right.index(p[1]) for p in i['pairs']]
                    if i.get('img'):
                        path = os.path.abspath(os.path.join(figs, i['img'] + '.png'))
                        with Image.open(path) as im:
                            i['img'] = {'id': i['img'], 'path': path, 'w': im.width, 'h': im.height}
    return secs


if __name__ == '__main__':
    data_dir, figs, out = sys.argv[1:4]
    secs = load(data_dir)
    probs = validate(secs, figs)
    if probs:
        print('АҚАУЛАР:', *probs, sep='\n  '); sys.exit(1)
    secs = shuffle(secs, figs)
    json.dump(secs, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    nt = sum(len(s['topics']) for s in secs)
    nv = sum(len(t['variants']) for s in secs for t in s['topics'])
    print(f'{len(secs)} бөлім, {nt} тақырып, {nv} нұсқа, {nv * 40} сұрақ – ақау жоқ')
