"""Composes the original score for «كُنّا هناك»: warm sparse piano that widens into strings across the film.

Run: python3 scripts/compose_vol.py <out.wav> <length-seconds>
Sections (film seconds): open 2-52, haram 52-109, events 109-167, time 167-219, harvest 219-297,
closing 297-334, du'a 334-366 (thins out), silence for the last line, then nothing.
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
LENGTH = float(sys.argv[2])
BPM = 66
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(21)
n = int(LENGTH * SR)
L = np.zeros(n)
R = np.zeros(n)

def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def add(sig, t, gain, pan=0.0):
    i = int(t * SR)
    if i >= n or i < 0:
        return
    sig = sig[: n - i]
    L[i:i + len(sig)] += sig * gain * np.sqrt((1 - pan) / 2)
    R[i:i + len(sig)] += sig * gain * np.sqrt((1 + pan) / 2)

def piano(m, dur=4.5, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    sig = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        for det in (-0.5, 0.5):
            sig += np.sin(2 * np.pi * (fk + det) * t) * (0.55 ** (k - 1)) * np.exp(-t * (0.8 + 0.5 * k + m / 95))
    hammer = sosfilt(butter(2, [1500, 6000], btype='band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t * 90) * 0.12
    env = np.minimum(t / 0.004, 1) * np.minimum((dur - t) / 0.3, 1).clip(0)
    return (sig * 0.25 + hammer) * env * vel

def strings(ms, dur, attack=1.8):
    t = np.arange(int(dur * SR)) / SR
    sig = np.zeros_like(t)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.0 * t)
    for m in ms:
        for det in (-0.08, 0.0, 0.08):
            f = hz(m) * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            sig += sum(np.sin(2 * np.pi * f * k * np.cumsum(vib) / SR + ph * k) / k ** 1.3 for k in range(1, 10))
    sig = sosfilt(butter(2, 2300, fs=SR, output='sos'), sig)
    env = np.minimum(t / attack, 1) * np.minimum((dur - t) / 2.0, 1).clip(0)
    return sig * env / len(ms)

def pulse_kick(dur=0.8):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(45 + 40 * np.exp(-t * 25)) / SR) * np.exp(-t * 9)

CH = {'C': [48, 52, 55], 'Am': [45, 48, 52], 'F': [41, 45, 48], 'G': [43, 47, 50], 'Em': [40, 43, 47], 'Dm': [38, 41, 45]}
SEQ = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G']

# (start, end, piano pattern, piano gain, strings gain, rhythm)
SECTIONS = [
    (2.0, 52.0, 'sparse', 0.20, 0.000, False),
    (52.0, 109.0, 'sparse', 0.19, 0.020, False),
    (109.0, 167.0, 'flow', 0.17, 0.045, True),
    (167.0, 219.0, 'flow', 0.17, 0.045, False),
    (219.0, 297.0, 'flow', 0.18, 0.075, True),
    (297.0, 334.0, 'flow', 0.18, 0.085, False),
    (334.0, 366.0, 'sparse', 0.16, 0.035, False),
]

bar = 0
for s0, s1, pat, pg, sg, rhythm in SECTIONS:
    t = s0
    while t < s1 - 0.5:
        notes = CH[SEQ[bar % len(SEQ)]]
        length = min(BAR, s1 - t)
        if pat == 'sparse':
            for b, idx in enumerate([0, 2]):
                add(piano(notes[idx] + 24, 6.0, 0.85), t + b * 2 * BEAT, pg, pan=-0.2 + 0.4 * b)
            add(piano(notes[0] + 12, 6.5, 0.7), t, pg * 0.8)
        else:
            for s, idx in enumerate([0, 1, 2, 1, 2, 1, 0, 1]):
                if s * BEAT / 2 < length:
                    add(piano(notes[idx] + 24, 4.0, 0.8 if s % 2 else 0.9), t + s * BEAT / 2, pg * 0.85, pan=0.25 if s % 2 else -0.25)
            add(piano(notes[0] + 12, 5.0, 0.8), t, pg * 0.8)
        if sg > 0:
            add(strings([m + 24 for m in notes], length + 2.0), t, sg)
            add(strings([notes[0] + 12], length + 2.0, attack=1.2), t, sg * 0.8)
        if rhythm:
            for b in (0, 2):
                if b * BEAT < length:
                    add(pulse_kick(), t + b * BEAT, 0.10)
        t += BAR
        bar += 1

ir_t = np.arange(int(3.4 * SR)) / SR
def ir():
    return sosfilt(butter(1, 4200, fs=SR, output='sos'), rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 1.8)) / 45
oL = L * 0.7 + fftconvolve(L, ir())[:n] * 0.6
oR = R * 0.7 + fftconvolve(R, ir())[:n] * 0.6
st = np.stack([oL, oR], 1)
st = st / np.abs(st).max() * 10 ** (-1 / 20)
wavfile.write(sys.argv[1], SR, (st * 32767).astype(np.int16))
print('ok bars', bar)
