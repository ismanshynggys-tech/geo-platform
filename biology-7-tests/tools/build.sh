#!/usr/bin/env bash
# Тест құжатын қайта жинау: data/*.txt -> .docx (+ .pdf, LibreOffice бар болса).
# Мазмұндағы бет нөмірлері үшін екі рет жиналады.
set -euo pipefail
cd "$(dirname "$0")/.."
W=$(mktemp -d)
OUT="Биология_7_тақырыптық_тесттер"
python3 tools/build_json.py data "$W/tests.json"
node tools/build_docx.js "$W/tests.json" "$W/pass1.docx"
soffice --headless --convert-to pdf --outdir "$W" "$W/pass1.docx" >/dev/null
python3 tools/page_map.py "$W/pass1.pdf" "$W/pages.json"
node tools/build_docx.js "$W/tests.json" "$OUT.docx" "$W/pages.json"
soffice --headless --convert-to pdf "$OUT.docx" >/dev/null
echo "Дайын: $OUT.docx, $OUT.pdf"
