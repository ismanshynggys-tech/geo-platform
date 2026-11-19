# REVIEW — Қазақстан тарихы · Эссе дәлелдері (0:31, 1920×1080, 30 fps)

The person sent two paragraphs, «Біріншіден, Ресей империясы…» and «Екіншіден, Жайықтан өтуге…», and asked for a video made the same way as the three variants.

## Creative calls
- **Narration.** The paragraphs are word for word the 1-дәлел and 2-дәлел of the 1-нұсқа essay. The clip reuses those exact Piper takes (`kk-issai-high`, speaker 1), plus the spoken title «Қазақстан тарихы.» (`tools/voice_cut.py`).
  - The breath between the arguments is 0.9 s, up from 0.65 s.
- **On screen.**
  - A header strip names the essay topic those arguments belong to: «Жер мәселесі неліктен ұлт-азаттық күрестің басты себептерінің бірі болды?».
  - A tag shows 1-дәлел, then 2-дәлел.
  - The intro card reads «Қазақстан тарихы · Эссе · дәлелдер».
- **Shots follow the words.**
  - «…әскери бекіністер мен шептер салу…»: the camera pulls back from a watchtower to the chain of forts, and the line is traced.
  - «шұрайлы қоныстарды иеленді»: a fort on the green riverbank.
  - «…көшіруге кедергі келтірді»: the caravan and its herd are turned off the old route at the line.
  - Wash wipe, then «Жайықтан өтуге қойылған шектеулер…»: the guarded crossing with the herd crowded on the bare bank.
  - «Сырым Датұлы бастаған көтеріліс…»: the ink riders, fading to paper.
- **Art.** All reused from variants 2 and 3 (`../history-exam-video-3/art`, `../history-exam-video-2/art`). No new drawings.
- **Sound.** New calm dombra bed, wind, river under the fort and crossing shots, and distant hooves under the riders (`tools/sound.py`). Everything is ducked 14 dB under the voice.

## Measured / looked at / not checked
- `hyperframes check` passes with 0 errors. One warning, `first_frame_empty`, is kept: frame 0 is the full-frame steppe plate by design.
- Looked at: snapshots at every shot and at the wipe, plus frames pulled from the delivered MP4.
- **Not heard.** Nobody has listened to the result, but the narration is the same take as in 1-нұсқа.

## Delivered file
- `renders/Qazaqstan-tarihy-esse-dalelder.mp4`: 0:31.1, 1920×1080, 30 fps, H.264 at 3.6 Mbit/s two-pass plus AAC 160k, 14 MB.
- The master render is not committed.
- Mix measured −14.2 LUFS integrated, peak −1.0 dBFS.

## How to rebuild
`python tools/voice_cut.py` → `python tools/sound.py` → `node tools/gen.mjs` → `npm run render`.
