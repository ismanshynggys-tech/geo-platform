# Synthesise narration chunks with Piper: python voice_piper.py <speaker_id> <jobs.json> <out_dir> [length_scale]
# Voice: voice/kk-issai-high.onnx from https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-kk-issai-high.tar.gz
import sys, json, wave, numpy as np
from piper import PiperVoice, SynthesisConfig
voice = PiperVoice.load("voice/kk-issai-high.onnx", config_path="voice/kk-issai-high.onnx.json")
spk = int(sys.argv[1]); jobs = json.load(open(sys.argv[2])); out = sys.argv[3]
ls = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
cfg = SynthesisConfig(speaker_id=spk, length_scale=ls, noise_scale=0.6, noise_w_scale=0.7)
for j in jobs:
    chunks = list(voice.synthesize(j["text"], syn_config=cfg))
    audio = np.concatenate([c.audio_int16_array for c in chunks])
    with wave.open(f"{out}/{j['id']}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(voice.config.sample_rate); w.writeframes(audio.tobytes())
    print(j["id"], round(len(audio) / voice.config.sample_rate, 2), flush=True)
