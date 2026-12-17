"""Optional build step. Run with the path to the local Piper SIWIS medium ONNX model."""
import json
from pathlib import Path
import subprocess
import sys

import lameenc
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

root = Path(__file__).resolve().parents[1]
clips = json.loads(subprocess.check_output(["php", str(root / "scripts/audio-text.php")]))
voice = PiperVoice.load(sys.argv[1])
for name, text in clips.items():
    if sys.argv[2:] and name not in sys.argv[2:] and not ("--mix" in sys.argv and name.startswith("mix-")):
        continue
    if "chaise entre" in text:
        # Give the consonant in "chaise" time to sound before "entre".
        text = text.replace("chaise entre", "chaise, entre")
    if name == "mix-107":
        text = text.replace("chaise à", "chaise, à")
    if name == "table":
        text += "."
    config = SynthesisConfig(length_scale=1.14, noise_scale=0.45, noise_w_scale=0.45)
    chunks = [c.audio_int16_array for c in voice.synthesize(text, syn_config=config)]
    rate = voice.config.sample_rate
    silence = np.zeros(rate // 8, dtype=np.int16)
    pcm = np.concatenate([silence, *chunks, silence, silence])
    if len(pcm) < rate * 0.45 or not np.any(pcm):
        raise ValueError(f"Check speech for {name}")
    enc = lameenc.Encoder()
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_bit_rate(80)
    enc.set_quality(2)
    target = root / "site" / "assets" / "audio" / f"{name}.mp3"
    target.write_bytes(enc.encode(pcm.tobytes()) + enc.flush())
    print(name, round(len(pcm) / rate, 2), flush=True)
