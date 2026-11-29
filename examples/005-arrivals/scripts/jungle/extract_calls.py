# /// script
# dependencies = ["numpy", "scipy", "soundfile"]
# ///
"""Cut isolated animal calls out of field recordings.

usage: extract_calls.py <in.wav> <out_dir> <prefix> [max_calls] [min_s] [max_s] [hp_hz]
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

src, out_dir, prefix = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
max_calls = int(sys.argv[4]) if len(sys.argv) > 4 else 12
min_s = float(sys.argv[5]) if len(sys.argv) > 5 else 0.25
max_s = float(sys.argv[6]) if len(sys.argv) > 6 else 4.0
hp_hz = float(sys.argv[7]) if len(sys.argv) > 7 else 400

x, sr = sf.read(src, dtype="float32")
sos = butter(4, hp_hz, "highpass", fs=sr, output="sos")
y = sosfiltfilt(sos, x).astype(np.float32)

hop = int(0.01 * sr)
frames = len(y) // hop
env = np.sqrt(np.mean(y[: frames * hop].reshape(frames, hop) ** 2, axis=1) + 1e-12)
env_db = 20 * np.log10(env)
floor = np.percentile(env_db, 20)
active = env_db > floor + 12

# merge gaps shorter than 0.25 s
gap = int(0.25 / 0.01)
regions, start, last = [], None, -10**9
for i, a in enumerate(active):
    if a:
        if start is None or i - last > gap:
            if start is not None:
                regions.append((start, last + 1))
            start = i
        last = i
if start is not None:
    regions.append((start, last + 1))

cands = []
for a, b in regions:
    dur = (b - a) * 0.01
    if dur < min_s:
        continue
    if dur > max_s:
        b = a + int(max_s / 0.01)
    snr = env_db[a:b].max() - floor
    cands.append((snr, a, b))
cands.sort(reverse=True)

out_dir.mkdir(parents=True, exist_ok=True)
pad = int(0.08 * sr)
for n, (snr, a, b) in enumerate(cands[:max_calls]):
    s0, s1 = max(0, a * hop - pad), min(len(y), b * hop + pad)
    clip = y[s0:s1].copy()
    fade = min(int(0.04 * sr), len(clip) // 4)
    ramp = np.linspace(0, 1, fade, dtype=np.float32)
    clip[:fade] *= ramp
    clip[-fade:] *= ramp[::-1]
    clip /= np.abs(clip).max() + 1e-9
    clip *= 0.9
    sf.write(out_dir / f"{prefix}_{n:02d}.wav", clip, sr)
    print(f"{prefix}_{n:02d}  t={s0/sr:6.2f}s  dur={(s1-s0)/sr:4.2f}s  snr={snr:4.1f}dB")
print(f"floor={floor:.1f}dB regions={len(regions)} kept={min(max_calls, len(cands))}")
