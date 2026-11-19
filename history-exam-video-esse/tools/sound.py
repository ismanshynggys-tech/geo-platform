"""Synthesise this clip's sound bed: a calm dombra kui (Karplus-Strong), steppe wind, the river under
the fort and crossing shots, distant hooves under the riders, and a paper swish on the wipe.
Deterministic (seeded). The narration timings drive the ducking, so everything sits under the voice.

Usage: python tools/sound.py   (writes assets/audio/*.wav and assets/audio/cues.json)
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, sosfilt

FS = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "assets", "audio")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(41)
T = json.load(open(os.path.join(ROOT, "assets", "voice", "timings.json")))["film"]
DUR = T["duration"]
N = int(DUR * FS)
t = np.arange(N) / FS
C = {c["id"]: c for c in T["chunks"]}
S2, S3, WIPE = C["e2b"]["start"] - 0.3, C["e2c"]["start"] - 0.3, C["e2c"]["end"] + 0.02
S4, S5 = WIPE + 0.55, C["e3b"]["start"] - 0.35


# ---------------------------------------------------------------- plucked string
def pluck(freq, dur=2.6, vel=1.0, bright=0.5, pos=0.18, decay=0.9965):
    n = int(dur * FS)
    L = max(2, int(round(FS / freq - 0.5)))
    exc = rng.standard_normal(L)
    a = 0.25 + 0.6 * bright
    exc = lfilter([a], [1, -(1 - a)], exc)
    p = max(1, int(L * pos))
    exc = exc - np.concatenate([np.zeros(p), exc[:-p]])
    x = np.zeros(n)
    x[:L] = exc / (np.max(np.abs(exc)) + 1e-9)
    den = np.zeros(L + 2)
    den[0], den[L], den[L + 1] = 1, -decay / 2, -decay / 2
    y = lfilter([1.0], den, x)
    env = np.ones(n)
    tail = int(0.05 * FS)
    env[-tail:] = np.linspace(1, 0, tail)
    return y * env * vel


BODY = [butter(2, [f * 0.8, f * 1.25], btype="band", fs=FS, output="sos") for f in (230, 520)]


def body(sig):
    return 0.55 * sig + 0.6 * sosfilt(BODY[0], sig) + 0.35 * sosfilt(BODY[1], sig)


NOTE = {"D3": 146.83, "G3": 196.0, "A3": 220.0, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "C5": 523.25, "D5": 587.33}
music = np.zeros(N + FS * 5)


def add(buf, t0, sig):
    i = int(t0 * FS)
    j = min(len(buf), i + len(sig))
    if 0 <= i < j:
        buf[i:j] += sig[: j - i]


def stroke(t0, mel, down=True, vel=0.6):
    jit = rng.normal(0, 0.006)
    v = vel * (1.0 if down else 0.62) * rng.uniform(0.9, 1.08)
    if down:
        add(music, t0 + jit, body(pluck(NOTE["D3"], 2.4, v * 0.7, bright=0.35)))
        add(music, t0 + jit + 0.014, body(pluck(NOTE[mel], 2.2, v, bright=0.5)))
    else:
        add(music, t0 + jit, body(pluck(NOTE[mel], 1.8, v, bright=0.6)))


def play(t0, bpm, phrases, until, vel=0.5):
    e = 60.0 / bpm
    tt = t0
    while tt < until:
        for ph in phrases:
            for m in ph.split():
                if tt >= until:
                    return
                if m != "-":
                    stroke(tt, m, down=True, vel=vel)
                tt += e


A = ["A4 A4 G4 A4 C5 A4 G4 F4", "G4 G4 F4 E4 D4 D4 D4 -"]
A2 = ["A4 A4 G4 A4 D5 C5 A4 G4", "F4 G4 F4 E4 D4 D4 D4 -"]
B = ["F4 G4 A4 A4 C5 D5 C5 A4", "G4 A4 G4 F4 E4 D4 D4 -"]
LOW = ["D4 D4 C4 D4 E4 D4 C4 A3", "C4 C4 A3 G3 A3 A3 A3 -"]

for t0, m, v in [(0.2, "D4", 0.5), (0.75, "A4", 0.45), (1.3, "D5", 0.42), (1.9, "C5", 0.4)]:
    add(music, t0, body(pluck(NOTE[m], 3.0, v, bright=0.5)))
play(2.6, 76, B + A2 + LOW + A, DUR - 2.4, vel=0.5)
for t0, m, v in [(DUR - 2.2, "D3", 0.55), (DUR - 2.18, "A3", 0.45), (DUR - 2.15, "D4", 0.5)]:
    add(music, t0, body(pluck(NOTE[m], 4.0, v, bright=0.4, decay=0.9978)))
music = music[:N]

# ---------------------------------------------------------------- voice activity -> ducking
act = np.zeros(N)
for c in T["chunks"]:
    act[int(c["start"] * FS) : int(c["end"] * FS)] = 1.0


def smooth(env, att, rel, step=480):
    coarse = env[::step]
    o = np.zeros_like(coarse)
    v = 0.0
    ka, kr = 1 - np.exp(-step / (att * FS)), 1 - np.exp(-step / (rel * FS))
    for i, x in enumerate(coarse):
        v += (x - v) * (ka if x > v else kr)
        o[i] = v
    return np.interp(np.arange(len(env)), np.arange(len(coarse)) * step, o)


vact = smooth(act, 0.12, 0.6)
duck = 10 ** ((-14 * vact) / 20)  # 14 dB under the voice


def db(x):
    return 10 ** (x / 20)


def norm_rms(sig, target_db):
    r = np.sqrt(np.mean(sig[np.abs(sig) > 1e-6] ** 2) + 1e-12)
    return sig / r * db(target_db)


endfade = np.clip((DUR - t) / 1.0, 0, 1)
music = norm_rms(music, -24) * duck * endfade

# ---------------------------------------------------------------- wind
def pink(n):
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return lfilter(b, a, rng.standard_normal(n))


gust = np.interp(np.arange(N), np.arange(0, N, FS // 2), rng.uniform(0.25, 1.0, len(range(0, N, FS // 2))))
gust = smooth(gust, 1.5, 2.5)
wind = sosfilt(butter(2, [120, 700], btype="band", fs=FS, output="sos"), pink(N))
wind += sosfilt(butter(2, [2500, 7000], btype="band", fs=FS, output="sos"), rng.standard_normal(N)) * 0.08
wind = norm_rms(wind * gust, -36) * db(-2 * vact) * endfade

# ---------------------------------------------------------------- river (fort line, fort meadow, crossing)
river = sosfilt(butter(2, [350, 2200], btype="band", fs=FS, output="sos"), rng.standard_normal(N))
river *= np.interp(np.arange(N), np.arange(0, N, 480), rng.uniform(0.3, 1.0, len(range(0, N, 480)))) * 0.35
for _ in range(int(DUR * 26)):
    t0, f0, d = rng.uniform(0, DUR - 0.1), rng.uniform(380, 1300), rng.uniform(0.015, 0.06)
    tt = np.arange(int(d * FS)) / FS
    b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 9 * tt)) / FS) * np.exp(-tt / (d / 3)) * rng.uniform(0.2, 1.0)
    i = int(t0 * FS)
    river[i : i + len(b)] += b * 0.5
river = norm_rms(river, -33)
renv = np.zeros(N)
for a, b, g in [(2.6, S3, 0.5), (S4, S5 + 0.3, 0.75)]:
    renv[(t >= a) & (t < b)] = g
river *= smooth(renv, 0.6, 0.8) * db(-3 * vact)

# ---------------------------------------------------------------- distant hooves under the riders
hooves = np.zeros(N)
thump_f = butter(2, [60, 260], btype="band", fs=FS, output="sos")
k = 0
tt = S5 + 0.2
while tt < DUR:
    for off, v in ((0.0, 1.0), (0.09, 0.7), (0.17, 0.85)):  # a gallop: three falls, then the gap
        n = int(0.07 * FS)
        th = sosfilt(thump_f, rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.018 * FS)) * v * rng.uniform(0.8, 1.1)
        add(hooves, tt + off + rng.normal(0, 0.004), th)
    tt += 0.42 + rng.normal(0, 0.01)
    k += 1
henv = np.clip((t - (S5 + 0.2)) / 1.5, 0, 1) * endfade
hooves = norm_rms(hooves, -30) * henv * db(-4 * vact)


# ---------------------------------------------------------------- wipe swish
def swish(dur=0.9):
    n = int(dur * FS)
    w = rng.standard_normal(n)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    out = np.zeros(n)
    seg = 2400
    for i in range(0, n, seg):
        fc = 600 + 2600 * (i / n)
        out[i : i + seg] = sosfilt(butter(2, [fc * 0.6, fc * 1.6], btype="band", fs=FS, output="sos"), w[i : i + seg])
    return norm_rms(out * env, -26)


def write(name, sig, peak=0.89):
    m = np.max(np.abs(sig))
    if m > peak:
        sig = sig / m * peak
    sf.write(os.path.join(OUT, name), sig.astype(np.float32), FS, subtype="PCM_16")
    print(name, round(len(sig) / FS, 2), "s")


write("music_dombra.wav", music)
write("amb_wind.wav", wind)
write("amb_river.wav", river)
write("amb_hooves.wav", hooves)
write("sfx_swish_a.wav", swish(0.9))
cues = {"swish": [round(WIPE + 0.05, 3)]}
json.dump(cues, open(os.path.join(OUT, "cues.json"), "w"), indent=1)
print(cues)
