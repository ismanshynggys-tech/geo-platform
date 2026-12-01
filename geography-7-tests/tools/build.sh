#!/usr/bin/env bash
# География тесттерін жинау: data/g*.txt -> out/ (Мұғалім/Оқушы нұсқалары, .docx)
# FIGS – Алматыкітап суреттерінің толық жинағы (tools/figures.py шығарған); бар болса,
# пайдаланылған суреттер images/ бумасына көшіріледі.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p images
if [ -n "${FIGS:-}" ]; then
  grep -h '^! ' data/g*.txt | sed 's/^! //' | sort -u | while read -r id; do
    [ -f "images/$id.png" ] || cp "$FIGS/$id.png" images/
  done
fi
W=$(mktemp -d)
python3 tools/gbuild.py data images "$W/tests.json"
node tools/gbuild_docx.js "$W/tests.json" "${OUT:-out}" ${ONLY:-}
