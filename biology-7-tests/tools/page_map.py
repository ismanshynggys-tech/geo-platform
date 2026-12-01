"""PDF-тен әр тақырыптың және «Жауаптар» бөлімінің бет нөмірін анықтайды.
Қолданылуы: python3 page_map.py <file.pdf> <out_pages.json>"""
import json, re, subprocess, sys

pdf, out = sys.argv[1], sys.argv[2]
n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
pages = {}
for i in range(1, n + 1):
    text = subprocess.run(['pdftotext', '-layout', '-f', str(i), '-l', str(i), pdf, '-'], capture_output=True, text=True).stdout
    if 'Аты-жөні' in text:
        m = re.search(r'^\s*(§\d+)\.', text, re.M)
        if m and m.group(1) not in pages:
            pages[m.group(1)] = i
    if 'answers' not in pages and re.search(r'^\s*ЖАУАПТАР\s*$', text, re.M):
        pages['answers'] = i
json.dump(pages, open(out, 'w'), ensure_ascii=False)
print(len(pages), 'жазба;', 'answers =', pages.get('answers'), '; §1 =', pages.get('§1'), '; §63 =', pages.get('§63'))
