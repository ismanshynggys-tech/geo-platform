# REVIEW — Қазақстан тарихы · 1-нұсқа (3:00, 1920×1080, 30 fps)

## Creative calls
- **Free path (no paid media).** ElevenLabs had 25 credits left, so the person chose the free route:
  - every illustration is original watercolour-style art drawn in code (`art/kit.mjs`, `art/scenes/*`) and rasterised to `assets/art/`;
  - narration is Piper TTS with the Kazakh voice `kk-issai-high`, speaker 1 (ISSAI KazakhTTS M1 "Iseke", median pitch about 110 Hz), as the person asked; it runs locally (`tools/voice_piper.py`, then `tools/voice_process.py`). The first cut used the ISSAI ESPnet Tacotron2 voice;
  - the dombra bed, the steppe wind, the river and the sound effects are synthesised in `tools/sound.py` (Karplus–Strong plucked strings and filtered noise). Freesound returned 403 and Wikimedia returned 429 from this environment, so no recorded audio could be fetched.
- **Look.** Hand-painted 2D storybook look: layered washes, wet-in-wet blooms, pigment rims, sepia pencil outlines and a paper-grain overlay multiplied on every frame. It is Ghibli-*inspired* (warm light, big cumulus skies, soft steppe colour), not a copy of any film.
- **Numbers are read as words.** "1731" → «мың жеті жүз отыз бірінші», "XVIII" → «он сегізінші». On screen and in the subtitles they stay as digits.
- **Prosody.**
  - Question endings are lifted about 20 % over their last 0.6 s with a Praat PSOLA pitch glide.
  - Answer chunks are raised 7 %, slowed 6 % and lifted 1.5 dB for emphasis.
- **Exam logic.**
  - Tests: the question and its 4 options sit on one card; the narrator reads the question and then the answer text. The ✓ is drawn one frame after the answer word starts, and the row gets a blue wash.
  - Sentences: the bracketed words are shown first as a dotted blank with «…». They ink in word by word when the narrator reaches them.
  - Essay: the narrator reads the topic and the full model answer. A header shows the topic, and a tag tracks the structure: Тезис → 1-дәлел → 2-дәлел → Қорытынды.
- **Transitions with causes.**
  - The blue paint becomes the river, and the camera pushes into the khan's door.
  - The letter's paper becomes the paper of test 2, and the ink timeline tightens into a dombra string.
  - Wash wipes, a whip pan along the river, a match on the water, and a palm of grass opening into the steppe.

## Measured / looked at / not checked
- `hyperframes check`: passes, 0 errors. Kept 3 lint warnings on purpose:
  - `timeline_track_too_dense`: the captions file has 26 timed groups, one per spoken chunk;
  - two `duplicate_media_discovery_risk`: the same wash-wipe image and the same steppe plate are reused inside the essay.
- Looked at: snapshot sheets of every scene, every seam (±0.2 s) and the phone-width sheet.
- Measured loudness: narration −16.9 LUFS (essay); dombra bed −25.5 LUFS integrated, ducked 14 dB under speech; wind −36.5 LUFS; river −36.1 LUFS; nothing clips.
- **Not heard.** Nobody listened to the narration or the synthesised music. The TTS was not transcribed back either, because Hugging Face/whisper models are blocked here. Kazakh pronunciation and the dombra bed should get one human listen.

## Weakest shots / with more time
- The figures are simple storybook cut-outs. They have no lip-sync, and only the camera, parallax and walking bob move. AI image-to-video (ElevenLabs credits) or hand-keyed limb animation would make it true character animation.
- The synthesised dombra is plausible but not a real kui. Swap `assets/audio/music_dombra.wav` for a licensed recording; keep the file name and it drops in.
- The Piper voice (VITS, x-low/high training on KazakhTTS) is clear but less expressive than a human narrator or the person's ElevenLabs "documentary narrator" voice. To re-voice, synthesise the chunks in `assets/voice/script.json`, run `tools/voice_process.py`, then `tools/gen.mjs` and `tools/sound.py`.
- The child's palm (essay ending) is the least convincing drawing.

## Delivered file
- `renders/Qazaqstan-tarihy-1-nuska.mp4`: 3:00.0, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 85 MB.
- The master render (`renders/tarih-1-nuska.mp4`, 559 MB, quality "delivery") is not committed.
- Rendered mix measured −15.2 LUFS integrated, LRA 7.1 LU, peak −1.0 dBFS.
- Capture took 11 min 10 s with 3 workers (screenshot capture, software GL).

## Rendering note
- This container has no GPU and its Chrome lacks BeginFrame, so the render uses screenshot capture with software GL.
- That costs about 0.5 s per frame per worker. Progress shows in `renders/render.log` only at the 30/60/120/240 s heartbeats, so a render that reads "framesCompleted: 0" for the first minutes is still working.

## How to rebuild
- Art: `node art/build.mjs` (all scenes) or `node art/build.mjs t1`.
- Layout and timing: `node tools/gen.mjs` (reads `assets/voice/timings.json`, writes `compositions/*.html` and `index.html`).
- Sound: `python tools/sound.py` (numpy, scipy, soundfile).
- Narration: `assets/voice/script.json` is the exact text spoken per chunk. Synthesis used `piper-tts` 1.8 with `voice-kk-issai-high` (from the Piper GitHub release v0.0.2), speaker 1, length scale 1.0, noise 0.6 / 0.7.
