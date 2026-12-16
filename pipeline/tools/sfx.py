import sys, numpy as np
sys.path.insert(0, '/home/claude/proj9/tools')
from sfxlib import *
from scipy.io import wavfile

def ha_voice(f0, n_ha=5, rate=6.0, vowel=(800, 1200)):
    d = n_ha / rate + .1; n = int(d * SR); out = np.zeros(n)
    for i in range(n_ha):
        L = .11; s = int(i / rate * SR); f = f0 * (1 + .08 * rs.standard_normal()) * (1 - .04 * i)
        src = tone(f, f * .92, L, 'saw') + .3 * noise(L)
        v = bp(src, vowel[0] * .8, vowel[0] * 1.2) + .7 * bp(src, vowel[1] * .85, vowel[1] * 1.15) + .4 * hp(noise(L), 2500)
        v *= np.sin(np.pi * np.arange(len(v)) / len(v)) ** .7
        out[s:s + len(v)] += v[:n - s]
    return norm(out)
def crowd_laugh(d=2.0, voices=22):
    out = np.zeros(int((d + .8) * SR))
    for k in range(voices):
        f0 = rs.uniform(130, 330); h = ha_voice(f0, int(rs.integers(4, 9)), rs.uniform(4.5, 7), (rs.uniform(650, 900), rs.uniform(1050, 1400)))
        s = int(rs.uniform(0, d * .4) * SR); out[s:s + len(h)] += h[:len(out) - s] * rs.uniform(.3, 1)
    out = lp(out, 5000); n = len(out); out *= np.minimum(1, np.arange(n) / (SR * .15)) * np.minimum(1, (n - np.arange(n)) / (SR * .5))
    return norm(out)
def big_laugh(d=1.6): return norm(ha_voice(120, int(d * 6), 6.2, (700, 1100)) + .4 * ha_voice(240, int(d * 6), 6.2, (750, 1200)))
def tickle(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(2000 + 400 * np.sin(2 * np.pi * 9 * t)) / SR) * (.55 + .45 * np.sin(2 * np.pi * 28 * t))
    x += .4 * hp(noise(d), 4000) * (.5 + .5 * np.sin(2 * np.pi * 14 * t))
    return norm(x * np.sin(np.pi * t / d) ** .5)
def skid(d=.4): n = int(d * SR); return norm(bp(noise(d), 1500, 3500) * np.linspace(1, 0, n) * (1 + .5 * np.sin(np.linspace(0, 80, n))))
def engine(d=2.2): n = int(d * SR); t = np.arange(n) / SR; x = lp(tone(48, 52, d, 'saw'), 300) * (1 + .4 * np.sin(2 * np.pi * 12 * t)) + .3 * lp(noise(d), 200); return norm(x * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .3))
def inflate(d=1.5): n = int(d * SR); t = np.arange(n) / SR; x = tone(180, 900, d, 'tri') * (1 + .3 * np.sin(2 * np.pi * 22 * t)) + .2 * bp(noise(d), 800, 3000); return norm(x * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .05))
def drip(): d = .18; n = int(d * SR); return norm(tone(900, 1900, d) * env(n, .002, curve=7))
def splash(d=1.4): n = int(d * SR); t = np.arange(n) / SR; x = lp(noise(d), 2500) * np.exp(-3 * t) + .6 * hp(noise(d), 3000) * np.exp(-5 * t); x[:len(bubbles(1.0))] += .4 * bubbles(1.0)[:n]; return norm(x)
def tension(d=2.0): n = int(d * SR); t = np.arange(n) / SR; x = tone(110, 220, d) + .5 * tone(165, 330, d); return norm(x * (t / d) ** 1.5 * (1 + .3 * np.sin(2 * np.pi * 7 * t)))
def cluck():
    d = .35; out = np.zeros(int(d * SR))
    for i, (s0, f) in enumerate([(0, 700), (.12, 900)]):
        L = .09 if i == 0 else .2; x = tone(f, f * (1.6 if i else 1.2), L, 'saw'); x = bp(x, 600, 2600) * env(len(x), .003, curve=5); s = int(s0 * SR); out[s:s + len(x)] += x
    return norm(out)
def creak(d=.6): n = int(d * SR); t = np.arange(n) / SR; x = bp(tone(140, 110, d, 'saw') * (np.sin(2 * np.pi * 35 * t) > .6), 300, 1800); return norm(x * np.sin(np.pi * t / d))


def hammer():
    a = .7 * clang(); b = thud(); a[:len(b)] += b; return norm(a)
def sputter(d=1.2):
    x = engine(d); n = len(x); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * 7 * t) > -.2).astype(float) * np.linspace(1, .2, n)
    return norm(x * gate)
def wahwah():
    out = np.zeros(int(2.0 * SR)); notes = [(392, .35), (370, .35), (349, .35), (330, .9)]; s = 0
    for f, dd in notes:
        n = int(dd * SR); tt = np.arange(n) / SR; x = lp(tone(f, f * .97, dd, 'saw'), 1200) * np.minimum(1, tt / .03) * np.minimum(1, (dd - tt) / .06)
        if dd > .5: x *= 1 + .3 * np.sin(2 * np.pi * 6 * tt)
        out[s:s + n] += x; s += n
    return norm(out)
def shutter(): d = .12; n = int(d * SR); return norm(hp(noise(d), 2000) * env(n, .001, curve=20) + .5 * tone(3000, 3000, d) * env(n, .001, curve=40))
def register():
    out = np.zeros(int(1.0 * SR)); a = clink(); out[:len(a)] += a; b = bell(2093, .8); s = int(.1 * SR); out[s:s + len(b)] += b; return norm(out)

def coind():
    d = .35; n = int(d * SR); x = tone(2400, 2400, d) + .6 * tone(3600, 3600, d) + .3 * tone(5000, 5000, d); return norm(x * env(n, .001, curve=10))
def crickets(d=1.8):
    n = int(d * SR); out = np.zeros(n); t = 0
    while t < d - .2:
        for j in range(3):
            c = tone(4600, 4600, .025) * np.sin(np.pi * np.arange(int(.025 * SR)) / int(.025 * SR)); s = int((t + j * .04) * SR); out[s:s + len(c)] += c
        t += .5
    return norm(out)
def bikebell():
    out = np.zeros(int(1.0 * SR)); b = bell(2600, .5); out[:len(b)] += b; s = int(.18 * SR); out[s:s + len(b)] += b; return norm(out)
def raspberry(d=.45): n = int(d * SR); tt = np.arange(n) / SR; x = lp(tone(90, 120, d, 'saw') * (1 + .8 * np.sin(2 * np.pi * 35 * tt)), 1500) + .3 * bp(noise(d), 300, 2000); return norm(x * np.sin(np.pi * tt / d))
def keyj():
    out = np.zeros(int(.6 * SR))
    for i in range(5): c = tone(3000 + i * 300, 3000 + i * 300, .12) * env(int(.12 * SR), .001, curve=12); s = int(i * .07 * SR); out[s:s + len(c)] += c
    return norm(out)
def lockclick(): d = .08; n = int(d * SR); return norm(hp(noise(d), 1500) * env(n, .0005, curve=25))
def coins(t0, n, gap, g=.12): return [(t0 + i * gap, coind(), g) for i in range(n)]

def chopper(d=3.5):
    n = int(d * SR); tt = np.arange(n) / SR; x = lp(noise(d), 400) * (np.sin(2 * np.pi * 17 * tt) > .3) + .3 * tone(60, 60, d)
    return norm(x * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .6))
def sizzle(d=1.8): n = int(d * SR); return norm(hp(noise(d), 5000) * np.sin(np.pi * np.arange(n) / n) * (1 + .5 * np.sin(np.linspace(0, 60, n))))
def kicks(t0, t1, per=1.047, g=.12):
    out = []; t = t0 + per / 4
    while t < t1: out.append((t, swish(), g)); t += per
    return out

def siren(d=3.0):
    n = int(d * SR); tt = np.arange(n) / SR; f = np.where((tt * 2) % 1 < .5, 700, 950); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return norm(lp(x, 2500) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .4))
def slosh(d=2.0): n = int(d * SR); tt = np.arange(n) / SR; x = lp(noise(d), 900) * (.5 + .5 * np.sin(2 * np.pi * 1.6 * tt)) ** 2; return norm(x * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3))
def spinup(d=3.4): n = int(d * SR); tt = np.arange(n) / SR; x = tone(120, 900, d, 'saw'); x = lp(x, 2500) + .3 * lp(noise(d), 600); return norm(x * (tt / d) ** .8 * np.minimum(1, (d - tt) / .2))
def crackle(d=2.2):
    out = np.zeros(int(d * SR)); t = 0
    while t < d - .05:
        c = hp(noise(.01), 2000) * rs.uniform(.3, 1); s = int(t * SR); out[s:s + len(c)] += c; t += rs.uniform(.02, .12)
    return norm(out + .3 * lp(noise(d), 300))
def paper(): d = .25; n = int(d * SR); return norm(bp(noise(d), 1500, 6000) * env(n, .002, curve=8))
def drawer(d=.5): n = int(d * SR); x = bp(noise(d), 200, 1200) * np.linspace(.4, 1, n); x[-int(.12 * SR):] += thud()[:int(.12 * SR)]; return norm(x)
def knock():
    out = np.zeros(int(.35 * SR))
    for i in range(2):
        h = lp(tone(110, 70, .09, 'sine') + .6 * noise(.09), 900); h *= np.exp(-np.arange(len(h)) / (SR * .02))
        s = int(i * .14 * SR); out[s:s + len(h)] += h
    return norm(out)
CUES = [
    (0.30, swish(), .14), (0.85, swish(), .14), (1.40, swish(), .14), (2.10, slosh(.4), .10),
    (4.50, wind(1.8), .08), (4.70, inflate(1.2), .12), (5.90, sizzle(1.2), .10),
    (6.55, wind(1.4), .12), (7.40, slide_down(.6), .10),
    (8.20, whoosh(.8), .12), (10.10, pop(), .16),
    *[(11.6 + .45 * i, clink(), .05) for i in range(12)],
    (14.30, crowd_laugh(1.2, 5), .14), (14.90, pop(), .18), (15.90, crowd_laugh(1.4, 6), .12),
    (17.30, thud(), .18), (18.10, whoosh(.5), .12),
    (19.00, clang(), .14), (19.30, slosh(.5), .10), (20.60, clang(), .14), (20.85, slosh(.5), .10), (21.80, clang(), .14), (22.05, slosh(.5), .10),
    *[(23.1 + .13 * i, tick(), .10) for i in range(22)], (26.20, bell(1568, .9), .16),
    (27.40, wind(1.8), .08), (28.40, chime_arp((1318, 1046, 784), .12, 1.0), .10),
    (29.40, slide_down(1.4), .12), (30.80, wind(1.6), .12),
    (32.00, wind(5.5), .20), (33.80, crackle(1.0), .14), (35.40, chime_arp((3136, 2637, 2093), .05, .8), .14), (36.50, crackle(1.0), .14),
    (38.20, chime_arp((784, 1046, 1318, 1568), .09, 1.2), .14), (40.30, sizzle(1.4), .06), (41.40, bell(1046, .8), .10),
    (44.30, knock(), .30), (45.50, knock(), .30), (46.30, knock(), .30), (47.20, knock(), .30), (47.50, knock(), .30), (47.80, knock(), .30), (48.40, rumble(1.6), .12),
    (52.10, drumroll(1.0), .14), (53.80, drumroll(1.0), .16), (56.50, crash(), .22), (56.55, chime_arp((1046, 1318, 1568, 2093), .06, 1.2), .14),
    (58.10, register(), .22), *[(58.4 + .25 * i, coind(), .12) for i in range(6)], (60.40, sigh(), .14),
    (62.00, wind(1.6), .06), (63.70, pop(), .18), (64.60, bell(1568, 1.0), .16),
]
if __name__ == '__main__':
    dur, out = float(sys.argv[1]), sys.argv[2]
    mix = np.zeros(int(dur * SR) + 1)
    for t, x, g in CUES:
        if t >= dur: continue
        s = int(t * SR); x = x * g; e = min(len(mix), s + len(x)); mix[s:e] += x[:e - s]
    mix = np.clip(mix, -.95, .95)
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
    print('cues', len(CUES), 'peak', round(float(np.max(np.abs(mix))), 3))
