"""Synthesizes the Responder promo's UI sounds: notification ping, phone buzz, soft whoosh, deep hit."""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(5)

def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    wavfile.write(f'{out}/{name}.wav', SR, (x * 32767).astype(np.int16))

t = np.arange(int(0.5 * SR)) / SR
ping = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in ((1568, 1, 9), (2349, 0.5, 12), (3136, 0.2, 16)))
save('ping', ping * np.minimum(t / 0.003, 1))

t = np.arange(int(0.6 * SR)) / SR
buzz = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 + np.sin(2 * np.pi * 300 * t) * 0.3
gate = ((t % 0.3) < 0.2).astype(float)
save('buzz', sosfilt(butter(2, [80, 900], btype='band', fs=SR, output='sos'), buzz * gate) * np.exp(-t * 1.5))

sec = 0.6
t = np.arange(int(sec * SR)) / SR
n = rng.standard_normal(len(t))
y = np.zeros_like(t)
for i in range(0, len(t), 512):
    fc = 300 * (12 ** (i / len(t)))
    seg = sosfilt(butter(2, [max(60, fc / 2), min(20000, fc * 2)], btype='band', fs=SR, output='sos'), n[max(0, i - 2048): i + 512])
    y[i:i + 512] = seg[-len(y[i:i + 512]):]
env = np.sin(np.pi * (t / sec) ** 0.7) ** 2
pan = np.linspace(-0.7, 0.7, len(t))
save('whoosh', np.stack([y * env * (1 - pan) / 2, y * env * (1 + pan) / 2], 1))

t = np.arange(int(1.8 * SR)) / SR
sub = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 10)) / SR) * np.exp(-t * 2.5)
air = sosfilt(butter(2, 2500, fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t * 20) * 0.4
save('hit', np.tanh(1.4 * (sub + air)))
print('ok')
