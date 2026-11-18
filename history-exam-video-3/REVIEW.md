# REVIEW — Қазақстан тарихы · 3-нұсқа (3:00, 1920×1080, 30 fps)

## Creative calls
- Same free pipeline as variants 1 and 2:
  - illustrations are drawn in code;
  - narration is local Piper TTS (`kk-issai-high`, speaker 1);
  - the dombra, wind, river and a soft "ping" on each answer are synthesised.
- New art: the aerial route with a skylark, the watchtower and the fort chain, the tör with Nurali and the gathering aul, the mounted zhyrau taking up his dombra, the caravan detour at the fort line, the council and the sand drawing with the herder's palm, and two young riders at dusk.
- Reused: the orda, the Aqtamberdi fireside, the ink riders, and the herders at the Zhaiyk crossing.
- The essay narration is 8 % faster than the rest so the full 79-word answer fits the 02:00–03:00 slot.
- The timeline (1783 · 1786 · 1797), the sand labels «Еділ» and «Жайық», and the title text are HTML, so they can be edited in Studio.

## Measured / looked at / not checked
- `hyperframes check` passes with 0 errors. Lint warnings kept on purpose:
  - `timeline_track_too_dense`: the captions file and the root;
  - `duplicate_media_discovery_risk`: the same plates are reused across essay shots.
- Looked at: snapshots of every scene at the answer and reveal moments, plus the transitions.
- **Not heard.** Nobody listened to the narration or the music; only pitch and length were measured.

## Delivered file
- `renders/Qazaqstan-tarihy-3-nuska.mp4`: 3:00, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 85 MB.
- The master render is not committed.
- Mix measured −15.2 LUFS integrated, peak −1.7 dBFS.
- Capture took 7 min 39 s with 3 workers (screenshot capture, software GL).
- Frames pulled from the delivered MP4 at each scene's answer or reveal moment match the pre-render snapshots.

## Weakest shots / with more time
- In the tör scene the people stand in a row facing us rather than turning to the seat.
- The figures are cut-outs. Only the camera, parallax, walking bobs, the lark's wings, the dombra hand-over, the palm and the fire glow move.
- The synthesised dombra stands in for a real kui recording.
