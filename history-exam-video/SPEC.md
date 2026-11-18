# SPEC — Қазақстан тарихы · 1-нұсқа (емтиханға дайындық)

GOAL: after one viewing a student remembers the 3 test answers, the 3 completed sentences and the
essay's structure (thesis → 2 arguments → conclusion), and has felt the 18th-century steppe.

OUTPUT: HyperFrames, 1920×1080, 30 fps.
TIME: 180 s × 30 = 5400 frames. Narration is the clock (ISSAI KazakhTTS male1, local).

LOOK — watercolour on cold-press paper, hand-painted storybook animation:
- paper: every frame is multiplied by `assets/art/paper_overlay.jpg` (fibre grain 50 %, blotches,
  6 % warm vignette).
- washes: each area is a gradient wash + 6–16 wet-in-wet blooms + dry-brush streaks, edges displaced
  11 px with a 2 px pigment rim (`art/kit.mjs` `paint`, filter `wc`). Sky edges 26 px soft.
- palette: sky #8fb3d1→#efe2c4, warm light #f6d9a0, steppe #b8c070→#6f8a4b, gold #d9b864,
  felt #efe6d2, earth #b98a5a. Ink for text #2e2a3b.
- accent = Zhaiyk blue #2f6b98 / #4f8fbf: the river, the ✓ brush tick, revealed answer words, the
  timeline ink. Nothing else is blue in the UI.
- line: sepia pencil outline #4a3326 at 45–55 % on figures and objects (hand-drawn 2D look).
- type: CaveatKZ 700 (hand lettering: title, years, essay labels), NunitoKZ 700/800 (questions 44 px,
  options 36 px, sentences 44 px, subtitles 34 px). Kazakh glyphs verified (cyrillic-ext subsets).
- cards: torn watercolour paper #f7f0e1, 4 % grain, deckled edge, shadow 0 10px 30px rgba(60,40,20,.22).

OBJECTS (18th-century steppe): white felt yurts with red doors and ram-horn ornament, shanyrak,
kerege lattice and uyk poles inside; khan in shapan with fur-trimmed borik and owl feathers; envoy in
1730s Russian service coat and tricorn with a folded sealed letter; zhyrau, grey-bearded, with a
two-string dombra; log palisade forts with a watchtower; guard posts with striped barrier and
musketeers in green coats; caravans of loaded camels; herds of sheep and horses; feather grass.

MOTION:
- camera: `power2.inOut`, 3–16 s moves on a wrapper (scale/x/y), parallax layers move 1.0 / 1.15 / 1.35.
- card in: 0.55 s, blur 8→0, y 24→0, `expo.out`; options stagger 0.09 s; exits 0.3 s.
- ✓: brush stroke drawn by stroke-dashoffset in 0.35 s, landing 1 frame after the answer word starts;
  the answer row gets a blue wash 0.4 s.
- sentence blanks: “…” blurs out 0.15 s, answer words ink in 0.07 s apart, blur 6→0.
- subtitles: one chunk = one group, 1–2 lines, appear at chunk start, hard-kill at chunk end.

SHOTS (scene / frames / hero move / handoff):
- intro 0–150: blue wash paints the Zhaiyk meander on a paper map; title in hand lettering; camera
  flies along the river to the orda; push into the khan's door → dark → interior.
- t1 150–630: close on the envoy's hands and sealed letter; on “Әбілқайыр хан” camera tilts up to
  the khan's face; ✓ on В. Handoff: push into the letter's paper.
- t2 630–1110: paper; an ink stroke runs across and becomes a timeline; on the answer “1783” and
  “1797” are written at its two ends; ✓ on С. Handoff: the line tightens into a dombra string.
- t3 1110–1590: string → dombra neck → pull back to the zhyrau speaking, Abylai listening; ✓ on А.
  Handoff: watercolour wash wipe.
- s1 1590–2250: pan along the river from the log fort to the guarded crossing; sentence card with
  “…”; answer revealed on its first word.
- s2 2250–2910: caravan halted on the near bank; over the herder's shoulder the far-bank pasture.
- s3 2910–3600: water sound, dombra enters; villagers and children gather around the zhyrau.
- essay 3600–5400: title card; thesis over grazing herds; argument 1 fort across the migration
  route; argument 2 herders who cannot cross the Zhaiyk; conclusion over a poor camp; last sentence
  child's palm of grass → wide steppe, hold.

SOUND: narration ≈ −16 LUFS; dombra bed and steppe ambience 14–18 dB under the voice; a single
plucked strum on each ✓; water on s1–s3.

BANNED: dark void ground; glow/bloom/neon; purple gradients; glass cards; corner labels; every
element fading up; text moving while read; three cards in a row; text over faces; a slide of bullets.

QA: t=2.0 river painting; 4.6 orda; 12.0 t1 hands + card; 14.0 face + ✓; 28.0 timeline with years;
46.0 zhyrau + ✓; 62.0 fort pan + blank; 70.0 revealed sentence; 85.0 caravan; 110.0 crowd;
125.0 essay title; 145.0 argument 1; 158.0 argument 2; 176.0 wide steppe.
