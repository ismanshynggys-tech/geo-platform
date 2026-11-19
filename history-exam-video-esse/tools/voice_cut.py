"""Build this clip's narration from the variant 1 recordings (Piper TTS, kk-issai-high, speaker 1).

The two essay arguments are word for word the ones read in 1-нұсқа, so the same takes are cut out
of ../history-exam-video/assets/voice and laid on this clip's timeline with new breaths between them.

Usage: python tools/voice_cut.py   (writes assets/voice/vo_film.wav and assets/voice/timings.json)
"""
import json
import os

import numpy as np
import soundfile as sf

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "..", "history-exam-video", "assets", "voice")
OUT = os.path.join(ROOT, "assets", "voice")
T1 = json.load(open(os.path.join(SRC, "timings.json")))

# (source scene, chunk id, start on this clip's timeline in seconds)
#   breaths: 0.15 inside an argument, 0.35 before the closing sentence, 0.9 between the two arguments
PLAN = [
    ("intro", "intro_1", 0.5),
    ("essay", "e2a", 2.9),
    ("essay", "e2b", None),  # None: follows the previous chunk after its gap
    ("essay", "e2c", None),
    ("essay", "e3a", None),
    ("essay", "e3b", None),
]
GAP = {"e2b": 0.15, "e2c": 0.35, "e3a": 0.9, "e3b": 0.15}
TAIL = 2.85  # music and the last shot after the final word

audio, chunks, t = {}, [], 0.0
for sc, cid, at in PLAN:
    if sc not in audio:
        audio[sc], fs = sf.read(os.path.join(SRC, f"vo_{sc}.wav"), dtype="float32")
    c = next(c for c in T1[sc]["chunks"] if c["id"] == cid)
    start = at if at is not None else round(t + GAP[cid], 3)
    seg = audio[sc][int(c["start"] * fs) : int(c["end"] * fs)].copy()
    f = int(0.008 * fs)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    d = round(len(seg) / fs, 3)
    chunks.append({"id": cid, "start": start, "end": round(start + d, 3), "sub": c["sub"], "kind": c["kind"], "say": c["say"], "seg": seg})
    t = start + d

dur = round(np.ceil((t + TAIL) * 10) / 10, 1)
out = np.zeros(int(dur * fs), dtype="float32")
for c in chunks:
    i = int(round(c["start"] * fs))
    out[i : i + len(c["seg"])] += c.pop("seg")
sf.write(os.path.join(OUT, "vo_film.wav"), out, fs, subtype="PCM_16")
json.dump({"film": {"duration": dur, "chunks": chunks}}, open(os.path.join(OUT, "timings.json"), "w"), ensure_ascii=False, indent=1)
for c in chunks:
    print(c["id"], c["start"], c["end"], c["sub"])
print("duration", dur)
