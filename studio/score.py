"""TIDE OF STARS · 星潮  /  28-second original score and sound design.

    python score.py score.wav

Requires Python with NumPy and SciPy.  The orchestra, calls, surf, percussion
and room impulse responses are synthesized here, with no sample libraries.
Times are measured from the first video frame. MIDI pitches use A4 = 440 Hz.
"""
import argparse
from pathlib import Path
from math import pi, sqrt

import numpy as np
from scipy import signal
from scipy.interpolate import PchipInterpolator
from scipy.io.wavfile import write
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 48000
N = 28 * SR
T = np.arange(N) / SR
TAU = 2 * pi
rng = np.random.default_rng(3333)
mix = np.zeros((N, 2))
hall = np.zeros_like(mix)
abyss = np.zeros_like(mix)


def time(d):
    return np.arange(round(d * SR)) / SR


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def shape(x):
    u = np.clip(x, 0, 1)
    return u * u * (3 - 2 * u)


def env(t, dur, onset=.01, tail=.15):
    return shape(t / onset) * shape((dur - t) / tail)


def filt(x, cutoff, mode="low", order=2):
    s = signal.butter(order, cutoff, btype=mode, fs=SR, output="sos")
    return signal.sosfilt(s, x, axis=0)


def rms(x):
    return np.sqrt(np.mean(x * x) + 1.e-16)


def unit(x):
    return x / rms(x)


def hiss(n, lo, hi, order=2):
    return unit(filt(rng.normal(size=n), (lo, hi), "band", order))


def drift(t, rate):
    n = max(4, int(t[-1] * rate) + 2)
    return PchipInterpolator(np.linspace(0, t[-1], n), rng.standard_normal(n))(t)


def put(start, x, pan=0., send=.25, deep=0.):
    i = round(start * SR)
    a, b = max(0, i), min(N, i + len(x))
    if b <= a:
        return
    sound = x[a-i:b-i, None] * np.sqrt([1-pan, 1+pan])
    mix[a:b] += sound
    hall[a:b] += sound * send
    abyss[a:b] += sound * deep


def formant(f, center, span):
    return np.exp(-.5 * ((f - center) / span)**2)


def player(start, midi, dur, level, pan, kind, attack, release, swell, solo=False):
    """Ensemble member. Two spectral layers respond differently to dynamics."""
    t = time(dur)
    f = hz(midi)
    is_bow = kind == "strings"
    v = 5.4 if is_bow else 4.3
    onset = attack * rng.uniform(.84, 1.15)
    wave = np.sin(TAU * (t * rng.normal(v, .21) + .04*drift(t, 2)) + rng.uniform(-pi, pi))
    cents = rng.normal(0, 4.5 if is_bow else 3.1) + drift(t, 6) * 2.4
    cents += (11 if is_bow else 4) * wave * shape((t - .03) / .35)
    cents -= rng.uniform(11, 30) * np.exp(-t / (.025 + onset * .11))
    ph = TAU * (f / SR * np.cumsum(np.exp2(cents / 1200)) + rng.uniform())
    expression = env(t, dur, onset, release)
    expression *= (1-swell) + swell * shape(t / max(.01, dur-release))
    expression *= 1 + .051 * drift(t, 5) + .03*wave
    warm = np.zeros_like(t)
    bright = np.zeros_like(t)
    power = 0.
    for h in range(1, min(34, int(7900/f)) + 1):
        fr = h*f
        if is_bow:
            a = (.76 + .63*formant(fr, 490, 100) + .66*formant(fr, 950, 145)
                 + 2.05*formant(fr, 2640, 510)) / h**.97
            a *= (1-.75*np.cos(.87*h)**8) * np.exp(-fr/5160)
            offset = rng.uniform(-pi, pi)
            split = 1300
        else:
            a = (.75 + 1.35*formant(fr, 525, 215) + .70*formant(fr, 890, 350))
            a *= (1 if h > 1 else .91) * np.exp(-fr/1420) / h**.54
            offset = .13 * h + rng.normal(0, .095)
            split = 850
        a *= rng.uniform(.80, 1.20)
        body = a * np.sin(h * ph + offset)
        if fr < split:
            warm += body
            power += .5*a*a
        else:
            bright += body
            power += .18*a*a
    color = np.clip(expression, 0., 1.)
    x = (warm + bright*(.085 + (.89 if solo else .67)*color**1.8)) / sqrt(power)
    if is_bow:
        x += hiss(len(t), 1360, 4950) * (.015 + .026*np.exp(-t/.1))
    else:
        x += hiss(len(t), 460, 1680) * (.009 + .026*np.exp(-t/.16))
    put(start, x * expression * level, pan, .36 if solo else .49, .085)


def section(start, midi, dur, level, pan, kind="strings", attack=.24,
            release=.28, swell=.18, count=4, solo=False):
    spread = .36 if kind == "strings" else .23
    for p in np.linspace(-spread, spread, count):
        player(start + rng.uniform(-.015, .021), midi, dur, level/sqrt(count),
               np.clip(pan + p, -.94, .94), kind, attack, release, swell, solo)


def foundation(start, midi, dur, level, attack=.20, release=.34):
    # A centred sub-bass keeps the water and the orchestra in the same key.
    t = time(dur)
    ph = TAU * hz(midi) * t
    amp = env(t, dur, attack, release)
    body = np.sin(ph + .14*np.sin(TAU * .35*t)) + .25*np.sin(2*ph) + .115*np.cos(3*ph)
    put(start, body * amp * level, 0, .05)


def glass(start, midi, level, pan=.0, length=1.8, echoes=True):
    t = time(length)
    f = hz(midi)
    x = np.zeros_like(t)
    for a, ratio in zip([1, .36, .18, .105, .05, .035], [1, 2.001, 3.008, 4.08, 5.36, 6.85]):
        if f * ratio < 12000:
            x += a*np.sin(TAU * ratio * f*t) * np.exp(-t*(2.8 + ratio**1.56) / length)
    x += .14 * np.sin(TAU * f * 1.004 * t) * np.exp(-5.1*t/length)
    x += .034 * hiss(len(t), 770, 2600) * np.exp(-88*t)
    x *= env(t, length, .006, .16) * level
    put(start, x, pan, .72, .72)
    if echoes:
        put(start+.467, .19*x, -.65*pan, .43, .55)
        put(start+.935, .061*x, .78*pan, .55, .49)


def score():
    # Bass, open fifths / inner voices, and the glass ostinato.  Four beats
    # to each swell at 96 bpm, then two shortening bars before the alignment.
    bars = [
        (0.,   2.5, 30, (42,49,57,61,68), (61,68,69,73,76,80), .24),
        (2.5,  2.5, 26, (38,45,54,61,64), (62,69,73,76,80,81), .31),
        (5.,   2.5, 35, (42,50,57,61,66), (54,61,66,69,73,76), .44),
        (7.5, 2.30, 28, (40,47,52,59,66), (59,64,71,76,78,83), .66),
        (10.,  2.5, 33, (45,52,57,61,71), (57,64,71,73,76,81), .94),
        (12.5, 2.5, 32, (44,52,59,64,68), (59,64,68,71,76,78), .81),
        (15.,  2.5, 30, (42,49,57,61,68), (61,66,68,73,76,81), .95),
        (17.5,2.34, 26, (38,45,54,61,64), (57,62,66,69,73,76), 1.00),
        (19.84,1.98,28, (40,47,52,59,66), (59,64,68,71,76,78), 1.05),
        (22., 2.32, 33, (45,52,57,61,71), (57,64,69,73,76,81), 1.13)
    ]
    for idx, (start, d, bass, notes, arp, vol) in enumerate(bars):
        rise = idx in (2, 3, 7, 8)
        landing = idx in (4, 9)
        tail = .06 if idx in (3, 8) else (.88 if idx == 9 else .32)
        atk = .082 if landing else (.71 if idx < 2 else .3)
        foundation(start, bass, d + tail, .119*sqrt(vol), atk, tail + .15)
        for j, note in enumerate(notes):
            section(start - .055, note, d+tail, (.045-.004*j)*vol,
                    (.23, -.12, .35, -.37, -.47)[j], attack=atk,
                    release=tail+.10, swell=.56 if rise else .16)
        if idx >= 2:
            for j in (0,1):
                section(start+.012, notes[j], d+tail, vol*(.042-.008*j),
                        (-.24,.31)[j], "brass", atk*1.3, tail+.16,
                        .67 if rise else .23, 3)
        if idx == 9:
            continue
        seq = (0, 1, 3, 2, 4, 3, 5, 4)
        if idx in (0,1):
            seq = (0,-1,1,3,-1,2,-1,4)
        if idx in (7, 8):
            seq = (0,1,2,3,4,3,2,3,4,5,4,3,2,3,4,5)
        for j, pos in enumerate(seq):
            if pos >= 0:
                level = (.056 if idx < 2 else .045) * (1 if j%3 == 0 else .73)
                glass(start+.044+j*d/len(seq)+rng.normal(0,.010), arp[pos], level,
                      .54*np.sin(j * 2.3 + idx*.93), 1.68, idx < 7)

    # Solo horn and four desks of violins. The melody turns a fifth into
    # a ninth, and finally resolves down over the sustained A major chord.
    melody = [
        (5.02, 1.21, 54, .39), (6.25, 1.24, 61, .52), (7.5, 1.32, 64, .6),
        (8.83, .95, 66, .64),
        (10., .90, 64, 1), (10.92,.66,71,.90), (11.56,.44,73,.82), (11.99,.56,69,.9),
        (12.5, 1.18,68,.86), (13.68,.62,66,.89), (14.3,.70,64,.84),
        (15., .92,69,1), (15.91,.69,76,.83), (16.56,.53,73,.88), (17.07,.44,71,.80),
        (17.5,1.11,69,.99), (18.59,.64,66,.96), (19.19,.66,64,.88),
        (19.84,1.03,66,.9), (20.85,.92,68,1.02),
        (22., 2.21,69,1.17)
    ]
    for start, d, note, level in melody:
        release = .34 if start == 22. else .145
        section(start-.065,note-12,d+release,.059*level,-.08,"brass",
                min(d*.37, .165),release+.055,.19,3,True)
        section(start-.05,note,d+release,.043*level,-.28, "strings",
                min(d*.35,.148), release+.055, .16, 5, True)
        if start >= 10 and d >= .60:
            section(start-.055,note+12,d+.24,.014*level,.17,"strings",
                    .24,.24,.13,4)
    section(7.5, 57, 1.28, .022,.03,"brass",.19,.17,.31,2)
    section(8.6, 56, 1.2, .027,.03,"brass",.19,.12,.31,2)
    section(19.84, 57, 1.2, .037,.02,"brass",.15,.22,.21,3)
    section(20.85, 56, .94, .043,.02,"brass",.11,.13,.15,3)
    for i, note in enumerate((57,64,69,73,76,81)):
        glass(22+i*.047, note, .050-i*.003, -.55+i*.20, 3.2)
    for start, note, level in ((24.32,64,.054),(24.93,71,.045),(25.54,73,.038),(26.13,69,.043)):
        glass(start,note,level, .4*np.sin(start*4.1), 2.16)
    foundation(24.02,33,3.74,.058,.52,2.96)


def call(start, dur, pitches, level, pan):
    # Breathy two-register call. Subharmonics appear as the vocal fold
    # slips between regimes; the echo moves to the far side of the listener.
    t = time(dur)
    pitch = PchipInterpolator(np.linspace(0, 1, len(pitches)), pitches)(t/dur)
    f = 440*np.exp2((pitch - 69 + .15*drift(t, 9) + .04*drift(t, 70))/12)
    f *= 1 + .013*np.sin(TAU * t * 7.65)
    ph = (TAU / SR)*np.cumsum(f)
    y = np.zeros_like(t)
    for h in range(1,10):
        power = (.39 + 1.36*formant(f*h, 585, 132) + .96*formant(f*h, 1180, 174))/h
        y += power * np.sin(ph*h)
    x = np.tanh(1.4 * (y + .19*np.sin(.5*ph)*shape((t/dur-.3)*12)))
    x += hiss(len(t),360,1050)*.048
    x *= (1+.12*drift(t, 19)) * env(t, dur, dur*.23, dur*.45)
    x *= level
    put(start,x,pan,.20,.95)
    put(start+.38,.31*filt(x,800),-pan,.21,.67)
    put(start+1.06,.14*filt(x,720),-.88*pan,.39,.57)


def surf(start, dur, level, attack, decay, low, high, submerged=False):
    t = time(dur)
    for pan in (-.91, .91):
        pulse = env(t,dur,attack,decay) * (.86+.10*drift(t, 7)+.043*drift(t, 25))
        foam = hiss(len(t),420,high,3) * .26 + .73*hiss(len(t),low,280,3)
        foam += (.047 if submerged else .13)*hiss(len(t),high*.66,high*1.32)
        put(start, pulse*foam*level, pan,.23,.15 if submerged else .03)


def bubbles(start, dur, count, level):
    for _ in range(count):
        x = rng.uniform()
        f = np.exp(rng.uniform(np.log(320),np.log(4540)))
        d = .024 * (1410/f)**.64 * rng.uniform(.62,1.69)
        t = time(d)
        ph = TAU * f * t*(1 + rng.uniform(.01,.09)*t/d)
        voice = np.sin(ph) * np.exp(-4*t/d) * env(t,d,.00072,d*.29)
        voice *= np.sin(pi*x)*rng.uniform(.23,1)*(680/f)**.33
        put(start+x*dur, voice*level, rng.uniform(-1,1), .46,.16)


def drum(start, root, level, dur, pan):
    t = time(dur)
    x = np.zeros_like(t)
    # Stretched circular membrane. Modes go out of tune on the initial blow.
    for ratio, a in ((1., 1.), (1.594,.43), (2.11,.32), (2.35,.23), (2.65,.16),
                     (2.92,.19), (3.15,.13), (4.74,.090), (6.31,.069)):
        glide = .015*(1-np.exp(-26*t)) + .0035*(1-np.exp(-291*t))
        ph = TAU * root * ratio * (t+glide)
        x += a*np.sin(ph + rng.uniform(-2., 2.)) * np.exp(-t*(2.8+ratio*1.48)/dur)
    x += (.40*hiss(len(t),200,1100) + .17*hiss(len(t),1150,5200)) * np.exp(-t*45)
    x += .13 * hiss(len(t),110,570) * np.exp(-t*8)
    put(start, np.tanh(.95*x) * env(t,dur,.002,.31*dur) * level,pan,.54,.15)


def land(start, gain):
    t = time(2.3)
    ph = TAU*(t*41.2 + 2.75*(1-np.exp(-16*t)))
    crush = np.sin(ph) + .16*np.sin(2*ph)
    crush *= np.exp(-3.7*t) * env(t,2.3,.018,.66)
    put(start, gain*.39*crush,0.,.08)
    for dt, f, a, p in ((0,55,.39,0),(.021,82,.225,-.52),(.038,123,.20,.55)):
        drum(start+dt, f, gain*a, 1.85, p)
    surf(start-.055, 3., .057*gain,.11,2.80,80,8700)
    for pan in (-.94,.94):
        x = hiss(len(t), 1000, 14600) + .74*hiss(len(t), 1200, 3800)
        x *= .016*gain * env(t, 2.3,.012,2.2) * np.exp(-t*2)
        put(start, x, pan,.42,.17)


def effects():
    call(.11, 2.61, [43,49,54,54.5,54,53.8,50,48.8,43],.085,-.27)
    call(2.31, 2.19, [54,57,64,64.4,64,62,61],.047,.45)
    call(4.5, 2.95, [39,45,47,47,46,42,40],.069,-.25)
    call(13.60, 2.73, [42,47,52,54,54.3,53.9,52,50],.031,.36)
    call(23.81, 3.38, [41,45,52,52.3,52,50,45,43],.038,-.32)
    surf(-.1, 9.91,.020,.70,.83,39,1200,True)
    for st, d, n, lev in ((.23,3.6,118,.024),(3.9,2.2,205,.028),
                           (6.4,3.48,570,.039),(9.99,1.93,744,.045),
                           (11.04,1.77,320,.021),(24.32,2.75,72,.017)):
        bubbles(st,d,n,lev)
    surf(3.35,2.92,.034,1.44,1.47,71,1490,True)
    surf(6.71,3.06,.051,2.87,.20,58,2380,True)
    surf(10.04,2.95,.056,.44,2.45,105,6400)
    surf(10.92,6.28,.019,1.64,4.6,85,5300)
    surf(15.38,6.5,.028,5.83,.78,57,4450)
    surf(22.57,5.33,.015,1.18,4.27,77,5740)
    # Shortened beat at the final approach.
    for st, dur, strength in ((5.,2.5,.42),(7.5,2.3,.62),(10.,2.5,.49),
                              (12.5,2.5,.61),(15.,2.5,.77),
                              (17.5,2.34,.90),(19.84,1.92,1.)):
        for e, f, weight in ((0,67,1.),(3,96,.5),(3.76,127,.31),(5,77,.81),(6.5,110,.37)):
            if st == 10. and e == 0:
                continue
            drum(st+dur*e/8, f, .24*strength*weight,.92, rng.uniform(-.45,.45))
        if st in (7.5,17.5,19.84):
            for j in range(12):
                drum(st+dur*(.45+.0418*j),rng.uniform(112,146),
                     .11*strength*(.25+.75*(j/12)**2),.57, (-1)**j*.62)
    for start, end in ((7.36,9.78),(17.5,21.82)):
        d = end-start
        t = time(d)
        for pan in (-.83,.83):
            wind = .023*hiss(len(t),550,6900) + .056*hiss(len(t),95,720)
            wind += .013*hiss(len(t),4700,11600)
            wind *= np.exp((t/d-1)*4.7)*env(t,d,.28,.085)
            put(start,wind,pan,.15,.03)
            tones = np.zeros_like(t)
            for f in (82.407,123.47,164.814,246.94,329.63):
                bend = f*d/np.log(2) * (np.exp2(t/d) - 1.)
                tones += np.sin(TAU*bend*rng.uniform(.995,1.005)+rng.uniform(-pi,pi))
            put(start,.012*tones*env(t,d,d*.91,.17),pan,.20,.27)
    land(10.,1)
    land(22.,1.12)


def space(bus, length, delay, cutoff, deep):
    # Independent binaural fields with a shared low-frequency bed. Discrete
    # early reflections become a dense tail, with faster absorption up high.
    t = time(length)
    result = np.zeros_like(bus)
    hp = 170 if deep else 92
    for c in (0,1):
        ir = np.zeros_like(t)
        for i in range(29):
            dt = (delay + (i+.3+rng.random()) * (.0086 if deep else .0039))
            ir[round(SR * dt)] += rng.choice([-1.,1.]) * np.exp(-i/15)
        ir = unit(ir) / sqrt(len(ir))
        tail = np.zeros_like(t)
        for lo, hi, decay, factor in ((hp,690,1.,1.),(690,2550,.77,.88),(2550,cutoff,.49,.53)):
            x = filt(rng.normal(size=len(t)), (lo, hi), "band")
            tail += factor * x * np.exp(-6.9 * t / (decay*length))
        tail *= shape((t-delay)/.12)
        tail = unit(tail)/sqrt(len(tail))
        source = .83*bus[:,c]+.17*bus[:,1-c]
        source = filt(source,(hp,cutoff),"band")
        # Normalizing against the actual source handles resonances in a
        # deterministic way, even if one of the sustained pitches changes.
        result[:,c] = signal.oaconvolve(source, .28*ir+tail)[:N]
        result[:,c] *= rms(source)/rms(result[:,c])
    return result


def master():
    x = mix + .92*space(hall,3.33,.026,9200,False) + .84*space(abyss,6.1,.093,4700,True)
    # Part the water briefly at both cuts.
    for stop, start, depth in ((9.79,9.972,.85),(21.81,21.97,.72)):
        opening = shape((T-stop+.086)/.086) * shape((start-T)/.031)
        x *= (1-depth*opening)[:,None]
    x = filt(x, 26, "high", 3)
    x += .26*filt(x,2300,"high",1)
    # Keep the low end centred while letting the string desks span the frame.
    side = .5 * (x[:,0]-x[:,1])
    side = .37*side - 1.21*signal.sosfiltfilt(signal.butter(2,103,fs=SR,output="sos"),side)
    x[:,0] += side
    x[:,1] -= side
    curtain = env(T,28.,.13,1.19)
    curtain *= .86 + .14*shape((T - 5)/5)
    curtain *= 1 - .21*shape((T - 24.12)/.72)
    x *= curtain[:,None]
    loud = np.sqrt(np.maximum(0,uniform_filter1d(np.mean(x**2,axis=1), int(SR*.26))))
    x *= (1.19 / (1+(loud/.183)**4)**.081)[:,None]
    # Stereo-linked lookahead, a very soft ceiling, and triangular dither.
    peak = maximum_filter1d(np.max(np.abs(x),axis=1), int(SR*.069))
    limit = uniform_filter1d(np.minimum(1.,.86/np.maximum(.01,peak)), int(SR*.061))
    x = np.tanh(.61*x*limit[:,None])/.61
    x *= 10**(-1.5/20)/np.max(np.abs(x))
    return x


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", default="score.wav", type=Path)
    path = parser.parse_args().output
    score()
    effects()
    audio = master()
    dither = rng.random(audio.shape) - rng.random(audio.shape)
    pcm = np.rint(audio*32767 + dither).astype("<i2")
    write(path, SR, pcm)
    print(f"{path}   {len(audio)/SR:.3f} s   {SR} Hz   2 ch   "
          f"RMS {20*np.log10(rms(audio)):.2f} dBFS   "
          f"peak {20*np.log10(np.max(np.abs(audio))):.2f} dBFS")
