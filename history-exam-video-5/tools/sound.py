"""Synthesise the film's sound bed: a dombra-like plucked-string kui (Karplus-Strong), steppe wind,
river water, a hearth fire, a trotting horse, a harmonic 'ping' for each correct answer and paper swishes for the wipes.
Deterministic (seeded). Narration timings drive the ducking so music and ambience sit under the voice.

Usage: python tools/sound.py   (writes assets/audio/*.wav)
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
rng = np.random.default_rng(25)
DUR = 180.0
N = int(DUR * FS)

SCENES = {"intro": (0, 1.0), "t1": (5, 1.0), "t2": (21, 1.2), "t3": (37, 1.3), "s1": (53, 1.2), "s2": (75, 1.2), "s3": (97, 1.4), "essay": (120, 0.8)}
T = json.load(open(os.path.join(ROOT, "assets", "voice", "timings.json")))


def gl(scene, chunk_id):
    s, vo = SCENES[scene]
    c = next(c for c in T[scene]["chunks"] if c["id"] == chunk_id)
    return s + vo + c["start"]


# ---------------------------------------------------------------- plucked string
def pluck(freq, dur=2.6, vel=1.0, bright=0.5, pos=0.18, decay=0.9965):
    n = int(dur * FS)
    L = max(2, int(round(FS / freq - 0.5)))
    exc = rng.standard_normal(L)
    # softer, gut-like attack: low-pass the excitation; brightness opens it up
    a = 0.25 + 0.6 * bright
    exc = lfilter([a], [1, -(1 - a)], exc)
    # pluck position comb
    p = max(1, int(L * pos))
    exc = exc - np.concatenate([np.zeros(p), exc[:-p]])
    x = np.zeros(n)
    x[:L] = exc / (np.max(np.abs(exc)) + 1e-9)
    # y[n] = x[n] + decay*(y[n-L] + y[n-L-1])/2
    den = np.zeros(L + 2)
    den[0] = 1
    den[L] = -decay / 2
    den[L + 1] = -decay / 2
    y = lfilter([1.0], den, x)
    env = np.ones(n)
    tail = int(0.05 * FS)
    env[-tail:] = np.linspace(1, 0, tail)
    return y * env * vel


# wooden body: two soft resonances + a little air
BODY = [butter(2, [f * 0.8, f * 1.25], btype="band", fs=FS, output="sos") for f in (230, 520)]


def body(sig):
    return 0.55 * sig + 0.6 * sosfilt(BODY[0], sig) + 0.35 * sosfilt(BODY[1], sig)


D3, G3, A3, C4, D4, E4, F4, G4, A4, C5, D5 = 146.83, 196.0, 220.0, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 523.25, 587.33
NOTE = {"D3": D3, "G3": G3, "A3": A3, "C4": C4, "D4": D4, "E4": E4, "F4": F4, "G4": G4, "A4": A4, "C5": C5, "D5": D5}

music = np.zeros(N + FS * 4)


def add(buf, t, sig):
    i = int(t * FS)
    if i < 0:
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def stroke(t, mel, down=True, vel=0.6, drone=True):
    """One dombra stroke: melody string (+ open D drone on a down-stroke), strummed a few ms apart."""
    jit = rng.normal(0, 0.006)
    v = vel * (1.0 if down else 0.62) * rng.uniform(0.9, 1.08)
    if down and drone:
        add(music, t + jit, body(pluck(D3, 2.4, v * 0.7, bright=0.35)))
        add(music, t + jit + 0.014, body(pluck(NOTE[mel], 2.2, v, bright=0.5)))
    else:
        add(music, t + jit, body(pluck(NOTE[mel], 1.8, v, bright=0.6 if not down else 0.5)))


def play(t0, bpm, phrases, until, vel=0.6, drone_up=False, half=False):
    """Two strokes per beat (down, up) or one per beat when half-time."""
    e = 60.0 / bpm / (1 if half else 2)
    t = t0
    k = 0
    while t < until:
        for ph in phrases:
            for i, m in enumerate(ph.split()):
                if t >= until:
                    return t
                if m != "-":
                    down = half or (i % 2 == 0)
                    stroke(t, m, down=down, vel=vel, drone=down or drone_up)
                t += e
                k += 1
    return t


A = ["A4 A4 G4 A4 C5 A4 G4 F4", "G4 G4 F4 E4 D4 D4 D4 -"]
A2 = ["A4 A4 G4 A4 D5 C5 A4 G4", "F4 G4 F4 E4 D4 D4 D4 -"]
B = ["F4 G4 A4 A4 C5 D5 C5 A4", "G4 A4 G4 F4 E4 D4 D4 -"]
LOW = ["D4 D4 C4 D4 E4 D4 C4 A3", "C4 C4 A3 G3 A3 A3 A3 -"]

# intro: open, high plucks over the rein and the letter
for t0, m, v in [(0.3, "D4", 0.5), (0.9, "A4", 0.45), (1.5, "D5", 0.42), (2.2, "C5", 0.4), (2.9, "A4", 0.42), (3.6, "G4", 0.4)]:
    add(music, t0, body(pluck(NOTE[m], 3.0, v, bright=0.5)))
# tests and sentences 1-2: steady kui strumming, 86 bpm
play(4.4, 86, A2 + B + A + LOW + B + A, 95.6, vel=0.55)
# s3: the tolgau and the ride home
play(97.6, 94, A + B + A2 + B + A, 119.6, vel=0.64, drone_up=True)
# essay: half-time, calmer
end_t = play(120.6, 76, B + A2 + LOW + A, 176.2, vel=0.5, half=True)
for t0, m, v in [(176.4, "D3", 0.55), (176.42, "A3", 0.45), (176.45, "D4", 0.5)]:
    add(music, t0, body(pluck(NOTE[m], 4.0, v, bright=0.4, decay=0.9978)))
music = music[:N]

# ---------------------------------------------------------------- voice activity -> ducking
act = np.zeros(N)
for sc, (s, vo) in SCENES.items():
    for c in T[sc]["chunks"]:
        a, b = int((s + vo + c["start"]) * FS), int((s + vo + c["end"]) * FS)
        act[a:b] = 1.0


def smooth(env, att, rel):
    out = np.zeros_like(env)
    ka, kr = 1 - np.exp(-1 / (att * FS)), 1 - np.exp(-1 / (rel * FS))
    # vectorised one-pole via lfilter on rising/falling separately is awkward; decimate instead
    step = 480
    coarse = env[::step]
    o = np.zeros_like(coarse)
    v = 0.0
    ka2, kr2 = 1 - np.exp(-step / (att * FS)), 1 - np.exp(-step / (rel * FS))
    for i, x in enumerate(coarse):
        v += (x - v) * (ka2 if x > v else kr2)
        o[i] = v
    out = np.interp(np.arange(len(env)), np.arange(len(coarse)) * step, o)
    return out


vact = smooth(act, 0.12, 0.6)
duck = 10 ** ((-14 * vact) / 20)  # 14 dB under the voice


def db(x):
    return 10 ** (x / 20)


def norm_rms(sig, target_db):
    r = np.sqrt(np.mean(sig[np.abs(sig) > 1e-6] ** 2) + 1e-12)
    return sig / r * db(target_db)


music = norm_rms(music, -24) * duck
# music fades out at the end of s2 so the water carries the cut, and is gone under the final fade
t = np.arange(N) / FS
mfade = np.ones(N)
mfade[(t > 95.6) & (t < 97.6)] = 0
mfade *= np.clip((180 - t) / 1.2, 0, 1)
music *= mfade

# ---------------------------------------------------------------- wind
def pink(n):
    w = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return lfilter(b, a, w)


wind = pink(N)
gust = np.interp(np.arange(N), np.arange(0, N, FS // 2), rng.uniform(0.25, 1.0, len(range(0, N, FS // 2))))
gust = smooth(gust, 1.5, 2.5)
lo = sosfilt(butter(2, [120, 700], btype="band", fs=FS, output="sos"), wind)
hi = sosfilt(butter(2, [2500, 7000], btype="band", fs=FS, output="sos"), rng.standard_normal(N)) * 0.08
wind = (lo + hi) * gust
wind = norm_rms(wind, -36) * db(-2 * vact)
# quieter indoors (the khan's and Abylai's yurts: t1 + t3 interior part)
indoor = np.ones(N)
# indoors: the letter, the orda on day one, the storyteller's yurt, the essay's orda and letter
E = 120.0
C2S, DS = gl("essay", "e3c") - 0.3, gl("essay", "e4a") - 0.35
for a, b in [(2.3, 5.0), (5.0, 9.65), (42.72, 53.0), (C2S, DS), (DS + 2.5, DS + 5.0)]:
    indoor[(t > a) & (t < b)] = 0.35
wind *= smooth(indoor, 0.4, 0.4) * np.clip((180 - t) / 1.2, 0, 1)

# ---------------------------------------------------------------- river water
river = sosfilt(butter(2, [350, 2200], btype="band", fs=FS, output="sos"), rng.standard_normal(N))
flick = np.interp(np.arange(N), np.arange(0, N, 480), rng.uniform(0.3, 1.0, len(range(0, N, 480))))
river *= flick * 0.35
nb = int(DUR * 26)
for _ in range(nb):
    t0 = rng.uniform(0, DUR - 0.1)
    f0 = rng.uniform(380, 1300)
    d = rng.uniform(0.015, 0.06)
    tt = np.arange(int(d * FS)) / FS
    ph = 2 * np.pi * np.cumsum(f0 * (1 + 9 * tt)) / FS
    b = np.sin(ph) * np.exp(-tt / (d / 3)) * rng.uniform(0.2, 1.0)
    add_i = int(t0 * FS)
    river[add_i : add_i + len(b)] += b * 0.5
river = norm_rms(river, -33)
renv = np.zeros(N)
BS, CS = gl("essay", "e2a") - 0.35, gl("essay", "e3a") - 0.35
for a, b, g in [(21.0, 38.6, 0.6), (BS, CS, 0.6)]:
    renv[(t >= a) & (t < b)] = g
river *= smooth(renv, 0.6, 0.8) * db(-3 * vact)

# ---------------------------------------------------------------- hearth fire (t3 dusk)
fire = sosfilt(butter(2, [200, 1600], btype="band", fs=FS, output="sos"), pink(N)) * 0.4
for _ in range(int(7 * 40)):
    t0 = rng.uniform(37.2, 42.9)
    d = rng.uniform(0.004, 0.02)
    n = int(d * FS)
    cr = rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 4)) * rng.uniform(0.3, 1.0)
    i = int(t0 * FS)
    fire[i : i + n] += sosfilt(butter(2, [1500, 6000], btype="band", fs=FS, output="sos"), cr) * 3
fire = norm_rms(fire, -31)
fenv = np.zeros(N)
fenv[(t > 37.4) & (t < 42.7)] = 1
fire *= smooth(fenv, 0.6, 0.4) * db(-3 * vact)

# ---------------------------------------------------------------- the envoy's horse trotting (s1)
hooves = np.zeros(N)
thump_f = butter(2, [60, 300], btype="band", fs=FS, output="sos")
tt = 53.6
while tt < 74.4:
    for off, v in ((0.0, 1.0), (0.17, 0.8)):  # a trot: two-beat
        n = int(0.06 * FS)
        th = sosfilt(thump_f, rng.standard_normal(n)) * np.exp(-np.arange(n) / (0.015 * FS)) * v * rng.uniform(0.8, 1.1)
        add(hooves, tt + off + rng.normal(0, 0.004), th)
    tt += 0.4 + rng.normal(0, 0.008)
henv = np.zeros(N)
henv[(t > 53.6) & (t < 74.4)] = 1
hooves = norm_rms(hooves, -31) * smooth(henv, 0.8, 0.8) * db(-4 * vact)

# ---------------------------------------------------------------- sfx
def ping(f1, f2):
    s = pluck(f1, 2.4, 0.8, bright=0.9, pos=0.5, decay=0.9982) + 0.7 * pluck(f2, 2.4, 0.7, bright=0.9, pos=0.5, decay=0.9982)
    return norm_rms(body(s)[: int(1.8 * FS)], -20)


def swish(dur=0.9):
    n = int(dur * FS)
    w = rng.standard_normal(n)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    out = np.zeros(n)
    seg = 2400
    for i in range(0, n, seg):
        fc = 600 + 2600 * (i / n)
        sos = butter(2, [fc * 0.6, fc * 1.6], btype="band", fs=FS, output="sos")
        out[i : i + seg] = sosfilt(sos, w[i : i + seg])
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
write("amb_fire.wav", fire)
write("amb_hooves.wav", hooves)
write("sfx_ping_a.wav", ping(D5, A4 * 2))
write("sfx_ping_b.wav", ping(A4 * 2, D5 * 2))
write("sfx_ping_c.wav", ping(G4 * 2, D5))
write("sfx_swish_a.wav", swish(0.9))
write("sfx_swish_b.wav", swish(1.1))

cues = {
    "ping": [gl("t1", "t1_a"), gl("t2", "t2_a"), gl("t3", "t3_a"), gl("s1", "s1_a"), gl("s2", "s2_a"), gl("s3", "s3_a")],
    "swish": [20.55, 52.55, 96.55, 119.55, round(BS - 0.5, 3), round(CS - 0.5, 3)],
}
json.dump(cues, open(os.path.join(OUT, "cues.json"), "w"), indent=1)
print(cues)
