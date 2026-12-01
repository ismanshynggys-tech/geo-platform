"""Тест деректерін (data/*.txt) оқып, құрылымын тексеретін модуль.

Формат:
  @ бөлім атауы
  # тақырып атауы
  ? сұрақ
  + дұрыс жауап
  - қате жауап (4 рет)
"""
import glob, os, sys

def parse(path):
    sections = []
    cur_sec = cur_topic = cur_q = None
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.strip():
            continue
        tag, text = line[:1], line[2:].strip()
        if tag == '@':
            cur_sec = {'title': text, 'topics': []}; sections.append(cur_sec)
        elif tag == '#':
            cur_topic = {'title': text, 'questions': []}; cur_sec['topics'].append(cur_topic)
        elif tag == '?':
            cur_q = {'q': text, 'correct': None, 'wrong': [], 'line': ln}; cur_topic['questions'].append(cur_q)
        elif tag == '+':
            if cur_q['correct'] is not None:
                raise ValueError(f'{path}:{ln}: екінші дұрыс жауап')
            cur_q['correct'] = text
        elif tag == '-':
            cur_q['wrong'].append(text)
        else:
            raise ValueError(f'{path}:{ln}: белгісіз жол: {line!r}')
    return sections

def load_all(data_dir):
    out = []
    for p in sorted(glob.glob(os.path.join(data_dir, 's*.txt'))):
        for sec in parse(p):
            # Бір бөлім бірнеше файлға бөлінсе, біріктіреміз
            if out and out[-1]['title'] == sec['title']:
                out[-1]['topics'].extend(sec['topics'])
            else:
                out.append(sec)
    return out

def validate(sections):
    problems = []
    for s in sections:
        for t in s['topics']:
            n = len(t['questions'])
            if not 15 <= n <= 25:
                problems.append(f"{t['title']}: {n} сұрақ")
            for q in t['questions']:
                opts = [q['correct']] + q['wrong']
                if q['correct'] is None or len(q['wrong']) != 4:
                    problems.append(f"{t['title']} / жол {q['line']}: нұсқа саны дұрыс емес")
                if len(set(opts)) != len(opts):
                    problems.append(f"{t['title']} / жол {q['line']}: қайталанған нұсқа")
    return problems

if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'data')
    secs = load_all(d)
    total = 0
    for s in secs:
        print(s['title'])
        for t in s['topics']:
            print(f"   {len(t['questions']):3d}  {t['title']}")
            total += len(t['questions'])
    print('Барлығы тақырып:', sum(len(s['topics']) for s in secs), ' сұрақ:', total)
    pr = validate(secs)
    print('Ақаулар:', *pr, sep='\n  ') if pr else print('Ақау жоқ')
