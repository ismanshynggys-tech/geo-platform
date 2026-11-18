# REVIEW — Қазақстан тарихы · 2-нұсқа (3:00, 1920×1080, 30 fps)

## Creative calls
- Same free pipeline as variant 1:
  - illustrations are drawn in code;
  - narration is local Piper TTS (`kk-issai-high`, speaker 1);
  - the dombra, wind and river are synthesised.
- New art: intro child and caravan, envoys at the orda, the western-steppe sketch map with a warm overlay, the hilltop gathering, the council and the mounting envoy, the crowded crossing, the young and the old zhyrau, and Aqtamberdi by the fire.
- Reused from variant 1: the orda, the Bukhar/Abylai interior, the dombra close-up, the crossing and riverside plates, the steppe, and the ink riders.
- «А. Тевкелев» is read as «Алексей Тевкелев». The option text and the opened letter show «А. Тевкелев», as in the test.
- The letter's name is HTML text (CaveatKZ), so it can be edited in Studio. So are the map labels («Жайық», «Каспий теңізі», «Арал», «Кіші жүз»).
- The child from the opening returns for the last sentence and plays the tune himself. His strumming hand is a separate layer that bobs.

## Measured / looked at / not checked
- `hyperframes check` passes with 0 errors. Lint warnings kept on purpose:
  - `timeline_track_too_dense`: the captions file and the root;
  - `duplicate_media_discovery_risk`: reused plates in the essay.
- Looked at: snapshots of every scene at the answer and reveal moments, plus the transitions.
- **Not heard.** Nobody listened to the narration or the music; only pitch and length were measured.

## Delivered file
- `renders/Qazaqstan-tarihy-2-nuska.mp4`: 3:00, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 85 MB.
- The master render is not committed.
- Mix measured −15.2 LUFS integrated, peak −1.5 dBFS.
- Capture took 12 min 31 s with 3 workers (screenshot capture, software GL).

## Weakest shots / with more time
- Test 3: the right-hand riders sit partly under the question card.
- The figures are cut-outs. Only the camera, parallax, walking bobs, the strumming hand and the fire glow move.
- The synthesised dombra stands in for a real kui recording.
