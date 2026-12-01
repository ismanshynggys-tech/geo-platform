"""data/*.txt файлдарынан құжатқа арналған JSON жасайды.

Әр сұрақтың дұрыс жауабы деректе бірінші жазылған; мұнда нұсқалар
тұрақты seed-пен араластырылады. Бір тақырып ішінде дұрыс жауаптар
а/ә/б/в/г әріптері бойынша біркелкі бөлінеді және бір әріп қатарынан
үш реттен артық қайталанбайды.

Қолданылуы: python3 build_json.py <data_dir> <out.json>
"""
import json
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parse import load_all, validate  # noqa: E402

LETTERS = ['а', 'ә', 'б', 'в', 'г']
SEED = 7


def answer_positions(n, rng, offset):
    # offset әр тақырыпта ауысады: n 5-ке бөлінбегенде артық әріптер бір әріпке жиналмайды
    pos = [(i + offset) % len(LETTERS) for i in range(n)]
    for _ in range(1000):
        rng.shuffle(pos)
        if all(not (pos[i] == pos[i + 1] == pos[i + 2]) for i in range(n - 2)):
            break
    return pos


def build(data_dir):
    sections = load_all(data_dir)
    problems = validate(sections)
    if problems:
        raise SystemExit('Деректерде ақау бар:\n' + '\n'.join(problems))
    rng = random.Random(SEED)
    out = []
    offset = 0
    for s in sections:
        sec = {'title': s['title'], 'topics': []}
        for t in s['topics']:
            pos = answer_positions(len(t['questions']), rng, offset)
            offset += len(t['questions'])
            topic = {'title': t['title'], 'questions': []}
            for q, p in zip(t['questions'], pos):
                wrong = q['wrong'][:]
                rng.shuffle(wrong)
                options = wrong[:p] + [q['correct']] + wrong[p:]
                topic['questions'].append({'q': q['q'], 'options': options, 'answer': LETTERS[p]})
            sec['topics'].append(topic)
        out.append(sec)
    return out


if __name__ == '__main__':
    data = build(sys.argv[1])
    with open(sys.argv[2], 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    n_t = sum(len(s['topics']) for s in data)
    n_q = sum(len(t['questions']) for s in data for t in s['topics'])
    counts = {}
    for s in data:
        for t in s['topics']:
            for q in t['questions']:
                counts[q['answer']] = counts.get(q['answer'], 0) + 1
    print(f'{len(data)} бөлім, {n_t} тақырып, {n_q} сұрақ; дұрыс жауаптар: {counts}')
