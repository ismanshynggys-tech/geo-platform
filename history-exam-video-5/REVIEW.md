# REVIEW — Қазақстан тарихы · 5-нұсқа (3:00, 1920×1080, 30 fps)

## Creative calls
- Same free pipeline as variants 1–3:
  - illustrations are drawn in code;
  - narration is local Piper TTS (`kk-issai-high`, speaker 1);
  - the dombra, wind, river, fire, hooves and a soft ping on each answer are synthesised.
- **New art:**
  - the rein and letter close-ups;
  - Abylai with the Russian envoy, and Abylai, a biy, the Qing envoy and a parasol bearer outside the orda;
  - the желі on the Zhaiyk with the herder and the peasants' gathering;
  - the dusk zhyr by the fire, and the old storyteller with a child;
  - the high view over жайлау and қыстау with the envoy;
  - the council on the rise above four auls;
  - the children and the wind-lifted felt;
  - the aul on the move.
- **Built from existing art.**
  - The Russian-envoy scene reuses variant 1's envoy figure and yurt interior, redrawn with Abylai's colours from variant 1.
  - The Qing envoy is a new figure. He wears a dark surcoat with a rank badge, court beads, a summer hat with a red fringe, and his hands are joined inside his sleeves.
- **One figure across tests 2, 3 and the essay.** The young listener in green at the fire in test 3 is the old storyteller of the next shot. The herder of test 2 reappears in the essay's Zhaiyk crowd.
- **Screen text.** The essay title, the header strip and the test and sentence cards are HTML text, so they can be edited in Studio.

## Measured / looked at / not checked
- `hyperframes check` passes with 0 errors. Lint warnings kept on purpose:
  - `timeline_track_too_dense`: the captions file and the root;
  - `duplicate_media_discovery_risk`: the same plates are reused in the essay.
- Looked at: snapshots of every scene at the answer and reveal moments, the day change in test 1, the time jump in test 3 and the felt sequence.
- **Not heard.** Nobody listened to the narration or the music; only pitch and length were measured.

## Delivered file
- `renders/Qazaqstan-tarihy-5-nuska.mp4`: 3:00, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 85 MB.
- The master render is not committed.
- Mix measured −15.2 LUFS integrated, peak −1.0 dBFS.
- Capture took 7 min 12 s with 3 workers (screenshot capture, software GL).
- Frames pulled from the delivered MP4 at each scene's answer or reveal moment match the pre-render snapshots.

## Weakest shots / with more time
- The figures are cut-outs. Only these things move:
  - the camera;
  - the rein hand and the letter's fold;
  - the herder's walk, the envoy's ride, the children's run and the flying felt;
  - the speaker's gesture and the fire.
- The high view is drawn as a map-like oblique. The line between the green жайлау and the ochre қыстау is sharper than real country would be.
- The synthesised dombra stands in for a real kui recording.
