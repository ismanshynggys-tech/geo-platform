# REVIEW — Қазақстан тарихы · 4-нұсқа (3:00, 1920×1080, 30 fps)

## Creative calls
- **Written here, not supplied.** The person asked for the content to be written here. They should check the tests, sentences and essay against their own exam materials; see SPEC.md for the full text.
  - The answers are standard textbook facts:
    - Orenburg as the Kishi zhuz centre;
    - Ақтабан шұбырынды in 1723–1727;
    - Töle bi of the Uly zhuz;
    - the victory at Anyrakai;
    - the three biys.
  - The essay keeps the person's two arguments word for word.
- **Same free pipeline as variants 1–5:**
  - illustrations drawn in code;
  - Piper TTS `kk-issai-high`, speaker 1;
  - synthesised dombra, wind, river and gallop.
- **New art:**
  - the dawn rider;
  - Orenburg with the caravan and ferry;
  - the Ақтабан column and the lake;
  - Töle bi with the disputants;
  - the Anyrakai charge;
  - the migration-route map with the fort chain;
  - the three biys above the camps of the three zhuz.
- **Reused in the essay** (variants 1–3): the herders at the guard post, the watchtower and fort chain, the turned caravan, the guarded crossing, the ink riders and the impoverished aul.
- **Editable text.** The map labels («Жайық», «Елек», «Каспий теңізі», «Арал теңізі», «Орынбор», «жазғы жайылым», «қысқы қоныс») and the timeline years are HTML text, editable in Studio.

## Measured / looked at / not checked
- `hyperframes check` passes with 0 errors. Lint warnings kept on purpose:
  - `timeline_track_too_dense`: captions and root;
  - `duplicate_media_discovery_risk`: reused plates.
- Looked at: snapshots of every scene at the answer and reveal moments and through the essay.
- **Not heard.** Nobody listened to the narration or the music.

## Delivered file
- `renders/Qazaqstan-tarihy-4-nuska.mp4`: 3:00, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 85 MB.
- The master render is not committed.
- Mix measured −15.3 LUFS integrated, peak −1.0 dBFS.
- Capture took 5 min 58 s with 3 workers (screenshot capture, software GL).
- Frames pulled from the delivered MP4 at each scene's answer or reveal moment match the pre-render snapshots.

## Weakest shots / with more time
- The figures are cut-outs. Only these move:
  - the camera;
  - the caravan;
  - the column and its dust;
  - the charging riders;
  - the map layers;
  - small gestures.
- The Anyrakai riders are fairly small in frame. The enemy is only a distant silhouette line.
- The synthesised dombra stands in for a real kui recording.
