"""Synthesize a sound-effects stem from a cue list. Usage: python3 sfx.py <duration_s> <out.wav>"""
import sys, json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
rs = np.random.default_rng(7)

def env(n, a=.005, r=None, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    T = n / SR
    return e * np.exp(-curve * t / T)
def tone(f0, f1, dur, wave='sine'):
    n = int(dur * SR); f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    if wave == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if wave == 'tri': return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return np.sin(ph)
def noise(dur): return rs.standard_normal(int(dur * SR))
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def norm(x): m = np.max(np.abs(x)) or 1; return x / m

def pop(): x = tone(500, 1300, .08) * env(int(.08 * SR), .002, curve=5); return norm(x)
def squeak(): d = .16; x = tone(1500, 2300, d) * env(int(d * SR), .01, curve=3) * (1 + .3 * np.sin(np.linspace(0, 40, int(d * SR)))); return norm(x)
def thud(): d = .35; x = tone(90, 40, d) * env(int(d * SR), .003, curve=7) + .5 * lp(noise(d), 300) * env(int(d * SR), .002, curve=14); return norm(x)
def slurp():
    d = .5; n = int(d * SR); x = noise(d); out = np.zeros(n)
    for i, f in enumerate(np.linspace(600, 2200, 10)):
        a, b = int(i * n / 10), int((i + 1) * n / 10); out[a:b] = bp(x, f * .8, f * 1.2)[a:b]
    return norm(out * env(n, .05, curve=1.5) * (1 + .6 * np.sin(np.linspace(0, 70, n))))
def clink(): d = .5; n = int(d * SR); x = tone(2600, 2600, d) + .6 * tone(3900, 3900, d) + .3 * tone(5200, 5200, d); return norm(x * env(n, .001, curve=9))
def snore():
    d = 1.1; n = int(d * SR); t = np.arange(n) / SR
    buzz = tone(70, 60, d, 'saw') * .6 + lp(noise(d), 500)
    e = np.sin(np.pi * t / d) ** 2
    return norm(lp(buzz, 700) * e)
def whoosh(d=.8):
    n = int(d * SR); x = noise(d); out = np.zeros(n)
    for i, f in enumerate(np.concatenate([np.linspace(300, 2500, 8), np.linspace(2500, 600, 8)])):
        a, b = int(i * n / 16), int((i + 1) * n / 16); out[a:b] = bp(x, f * .7, f * 1.3)[a:b]
    return norm(out * np.sin(np.pi * np.arange(n) / n) ** 1.5)
def boing(f=180, d=.7):
    n = int(d * SR); t = np.arange(n) / SR
    fr = f * (1 + .35 * np.sin(2 * np.pi * 14 * t) * np.exp(-3 * t)) * (1 + .6 * np.exp(-8 * t))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    return norm(x * env(n, .003, curve=4))
def horn():
    d = .6; n = int(d * SR); t = np.arange(n) / SR
    x = tone(420, 470, d, 'saw') + .5 * tone(842, 940, d, 'saw')
    x = lp(x * (1 + .2 * np.sin(2 * np.pi * 30 * t)), 2500)
    e = np.minimum(1, t / .03) * np.minimum(1, (d - t) / .1)
    return norm(x * e)
def slide_down(d=.8): n = int(d * SR); x = tone(1500, 380, d) * np.minimum(1, np.arange(n) / (SR * .03)) * np.minimum(1, (n - np.arange(n)) / (SR * .08)); return norm(x)
def pluck(): d = .2; n = int(d * SR); x = tone(900, 500, d) * env(n, .001, curve=10) + .4 * hp(noise(d), 2000) * env(n, .001, curve=25); return norm(x)
def swish(): d = .35; n = int(d * SR); return norm(hp(noise(d), 3000) * np.sin(np.pi * np.arange(n) / n))
def clang(): d = .6; n = int(d * SR); x = sum(tone(f, f, d) * a for f, a in [(420, 1), (1130, .6), (2210, .4), (3460, .25)]); return norm(x * env(n, .001, curve=8))
def bounce(): d = .25; n = int(d * SR); x = tone(140, 70, d) * env(n, .002, curve=10) + .3 * bp(noise(d), 200, 900) * env(n, .001, curve=20); return norm(x)
def sigh(): d = .9; n = int(d * SR); x = bp(noise(d), 500, 1800) * np.sin(np.pi * np.arange(n) / n) ** 2 * np.linspace(1, .4, n); return norm(lp(x, 1500))
def wind(d=1.6): n = int(d * SR); x = bp(noise(d), 300, 1200) * np.sin(np.pi * np.arange(n) / n); return norm(x * (1 + .4 * np.sin(np.linspace(0, 9, n))))
def bell(f, d=1.0): n = int(d * SR); x = tone(f, f, d) + .4 * tone(f * 2.76, f * 2.76, d) + .2 * tone(f * 5.4, f * 5.4, d); return norm(x * env(n, .002, curve=6))
def chime(): x = np.zeros(int(1.2 * SR))
def chime_arp(notes=(1318, 1568, 2093), gap=.09, d=1.0):
    out = np.zeros(int((gap * len(notes) + d) * SR))
    for i, f in enumerate(notes): b = bell(f, d); s = int(i * gap * SR); out[s:s + len(b)] += b
    return norm(out)
def tick(): d = .05; n = int(d * SR); return norm(hp(noise(d), 2500) * env(n, .0005, curve=30) + tone(2000, 2000, d) * env(n, .0005, curve=40))
def bubbles(d=1.8):
    out = np.zeros(int(d * SR))
    for i in range(16):
        s = int(rs.uniform(0, d - .1) * SR); f = rs.uniform(500, 1100); b = tone(f, f * 1.8, .06) * env(int(.06 * SR), .002, curve=6)
        out[s:s + len(b)] += b * rs.uniform(.4, 1)
    return norm(out)
def drumroll(d=1.7):
    n = int(d * SR); out = np.zeros(n); t = 0
    while t < d - .05:
        hit = bp(noise(.04), 150, 3000) * env(int(.04 * SR), .001, curve=10); s = int(t * SR)
        out[s:s + len(hit)] += hit * (.35 + .65 * t / d); t += 1 / 26
    return norm(out)
def crash():
    d = 1.6; n = int(d * SR); c = hp(noise(d), 4000) * env(n, .002, curve=4)
    br = sum(tone(f, f, d, 'saw') for f in (392, 494, 587)) ; br = lp(br, 2200) * np.minimum(1, np.arange(n) / (SR * .02)) * np.exp(-2.2 * np.arange(n) / SR)
    return norm(.8 * norm(c) + norm(br))
def rumble(d=2.2): n = int(d * SR); x = lp(noise(d), 120) + .5 * tone(45, 38, d); return norm(x * np.sin(np.pi * np.arange(n) / n))
def heartbeat():
    out = np.zeros(int(.5 * SR)); a = thud(); s = int(.18 * SR); out[:len(a)] += a; out[s:s + len(a)] += .7 * a[:len(out) - s]
    return norm(lp(out, 200))
def sad_blip():
    a = tone(880, 880, .14) * env(int(.14 * SR), .003, curve=4); b = tone(660, 600, .3) * env(int(.3 * SR), .003, curve=4)
    out = np.zeros(int(.5 * SR)); out[:len(a)] += a; s = int(.16 * SR); out[s:s + len(b)] += b; return norm(out)

