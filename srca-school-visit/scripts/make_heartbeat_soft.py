"""A single soft, low heartbeat (lub-dub) for the title, the harvest and the end card."""
import sys
import numpy as np
from scipy.io import wavfile

SR = 44100
t = np.arange(int(1.2 * SR)) / SR
def thump(t, f0, f1, decay):
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 28)) / SR) * np.exp(-t * decay)
lub = thump(t, 70, 38, 12)
dub = np.zeros_like(t)
i = int(0.3 * SR)
dub[i:] = thump(t[: len(t) - i], 82, 42, 15) * 0.7
x = np.tanh(1.2 * (lub + dub))
x = x / np.abs(x).max() * 0.8
wavfile.write(sys.argv[1], SR, (np.stack([x, x], 1) * 32767).astype(np.int16))
print('ok')
