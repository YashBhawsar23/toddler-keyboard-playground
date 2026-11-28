"""
Generates warm, toddler-safe, 16-bit 22050 Hz mono WAV audio assets for every
experience in src/lib/experiences.ts under public/sounds/<category>/<id>.wav.

Every generated file is peak-normalized below -1.5 dBFS, softly soft-clipped,
and low-pass smoothed so there are never harsh digital transients or clipping.
"""

from __future__ import annotations

import math
import os
import wave
from pathlib import Path
import numpy as np

SR = 22050
ROOT = Path(__file__).resolve().parent.parent
SOUNDS_DIR = ROOT / "public" / "sounds"

rng = np.random.default_rng(20261128)


def t_axis(duration: float) -> np.ndarray:
    n = max(1, int(duration * SR))
    return np.arange(n, dtype=np.float64) / SR


def env_ad(n: int, attack_s: float = 0.012, release_s: float = 0.08) -> np.ndarray:
    env = np.ones(n, dtype=np.float64)
    a = min(n // 2, max(1, int(attack_s * SR)))
    r = min(n - a, max(1, int(release_s * SR)))
    env[:a] = np.linspace(0.0, 1.0, a) ** 0.7
    env[-r:] = np.linspace(1.0, 0.0, r) ** 1.4
    return env


def env_perc(n: int, attack_s: float = 0.005, decay_tau: float = 0.12) -> np.ndarray:
    t = np.arange(n, dtype=np.float64) / SR
    a = max(1, int(attack_s * SR))
    env = np.exp(-t / max(0.01, decay_tau))
    env[:a] *= np.linspace(0.0, 1.0, a)
    # Smooth end tail to avoid click
    tail = min(n // 4, int(0.02 * SR))
    if tail > 1:
        env[-tail:] *= np.linspace(1.0, 0.0, tail)
    return env


def pink_noise(n: int) -> np.ndarray:
    white = rng.standard_normal(n)
    # Voss-style multi-pole approximation via FFT 1/sqrt(f) shaping
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    spec = np.fft.rfft(white)
    scale = np.where(freqs > 20.0, 1.0 / np.sqrt(np.maximum(freqs, 20.0) / 100.0), 0.0)
    out = np.fft.irfft(spec * scale, n=n)
    mx = np.max(np.abs(out)) + 1e-9
    return out / mx


def biquad_bandpass(x: np.ndarray, f0: float, q: float = 3.0) -> np.ndarray:
    f0 = float(np.clip(f0, 30.0, SR * 0.45))
    w0 = 2.0 * math.pi * f0 / SR
    alpha = math.sin(w0) / (2.0 * max(0.25, q))
    b0 = alpha
    b1 = 0.0
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0

    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, xi in enumerate(x):
        yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = yi
        x2, x1 = x1, xi
        y2, y1 = y1, yi
    return y


def biquad_lowpass(x: np.ndarray, cutoff: float, q: float = 0.707) -> np.ndarray:
    cutoff = float(np.clip(cutoff, 40.0, SR * 0.45))
    w0 = 2.0 * math.pi * cutoff / SR
    alpha = math.sin(w0) / (2.0 * max(0.25, q))
    cosw = math.cos(w0)
    b0 = (1.0 - cosw) * 0.5
    b1 = 1.0 - cosw
    b2 = (1.0 - cosw) * 0.5
    a0 = 1.0 + alpha
    a1 = -2.0 * cosw
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0

    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, xi in enumerate(x):
        yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = yi
        x2, x1 = x1, xi
        y2, y1 = y1, yi
    return y


def biquad_highpass(x: np.ndarray, cutoff: float, q: float = 0.707) -> np.ndarray:
    cutoff = float(np.clip(cutoff, 30.0, SR * 0.45))
    w0 = 2.0 * math.pi * cutoff / SR
    alpha = math.sin(w0) / (2.0 * max(0.25, q))
    cosw = math.cos(w0)
    b0 = (1.0 + cosw) * 0.5
    b1 = -(1.0 + cosw)
    b2 = (1.0 + cosw) * 0.5
    a0 = 1.0 + alpha
    a1 = -2.0 * cosw
    a2 = 1.0 - alpha
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0

    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, xi in enumerate(x):
        yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = yi
        x2, x1 = x1, xi
        y2, y1 = y1, yi
    return y


def interp_curve(n: int, pts: list[tuple[float, float]]) -> np.ndarray:
    xs = [p[0] * (n - 1) for p in pts]
    ys = [p[1] for p in pts]
    return np.interp(np.arange(n, dtype=np.float64), xs, ys)


def glottal_wave(freq_arr: np.ndarray, harmonics: int = 12, roughness: float = 0.0) -> np.ndarray:
    phase = np.cumsum(2.0 * math.pi * freq_arr / SR)
    if roughness > 0:
        phase += roughness * np.sin(phase * 0.5)
    sig = np.zeros_like(freq_arr)
    for k in range(1, harmonics + 1):
        # Natural spectral tilt 1 / k^1.15
        amp = 1.0 / (k ** 1.15)
        sig += amp * np.sin(k * phase)
    return sig


def formant_voice(
    duration: float,
    pitch_pts: list[tuple[float, float]],
    f1: float,
    f2: float,
    f3: float = 2400.0,
    vibrato_hz: float = 0.0,
    vibrato_depth: float = 0.0,
    roughness: float = 0.0,
    breath: float = 0.04,
    attack_s: float = 0.04,
    release_s: float = 0.12,
) -> np.ndarray:
    t = t_axis(duration)
    n = len(t)
    f_arr = interp_curve(n, pitch_pts)
    if vibrato_hz > 0 and vibrato_depth > 0:
        f_arr = f_arr + vibrato_depth * np.sin(2.0 * math.pi * vibrato_hz * t)
    src = glottal_wave(f_arr, harmonics=14, roughness=roughness)
    if breath > 0:
        src = src + breath * pink_noise(n)
    out = (
        1.1 * biquad_bandpass(src, f1, q=3.2)
        + 0.75 * biquad_bandpass(src, f2, q=4.2)
        + 0.28 * biquad_bandpass(src, f3, q=5.0)
    )
    return out * env_ad(n, attack_s=attack_s, release_s=release_s)


def mix_at(canvas: np.ndarray, clip: np.ndarray, delay_s: float, gain: float = 1.0) -> None:
    idx = max(0, int(round(delay_s * SR)))
    end = min(len(canvas), idx + len(clip))
    if end > idx:
        canvas[idx:end] += clip[: end - idx] * gain


def sine_sweep(duration: float, f_start: float, f_end: float, vib_hz: float = 0.0, vib_depth: float = 0.0) -> np.ndarray:
    t = t_axis(duration)
    n = len(t)
    f = np.geomspace(max(20.0, f_start), max(20.0, f_end), n)
    if vib_hz > 0 and vib_depth > 0:
        f = f + vib_depth * np.sin(2.0 * math.pi * vib_hz * t)
    phase = np.cumsum(2.0 * math.pi * f / SR)
    return np.sin(phase)


def tone_piano(freq: float, duration: float = 0.55) -> np.ndarray:
    t = t_axis(duration)
    n = len(t)
    sig = (
        1.0 * np.sin(2 * math.pi * freq * t) * np.exp(-t / 0.34)
        + 0.42 * np.sin(2 * math.pi * freq * 2.0 * t) * np.exp(-t / 0.22)
        + 0.16 * np.sin(2 * math.pi * freq * 3.0 * t) * np.exp(-t / 0.14)
        + 0.06 * np.sin(2 * math.pi * freq * 4.0 * t) * np.exp(-t / 0.09)
    )
    a = min(n // 4, int(0.006 * SR))
    sig[:a] *= np.linspace(0.0, 1.0, a)
    tail = min(n // 4, int(0.04 * SR))
    sig[-tail:] *= np.linspace(1.0, 0.0, tail)
    return sig


def tone_xylophone(freq: float, duration: float = 0.42) -> np.ndarray:
    t = t_axis(duration)
    n = len(t)
    sig = (
        1.0 * np.sin(2 * math.pi * freq * t) * np.exp(-t / 0.22)
        + 0.25 * np.sin(2 * math.pi * freq * 3.98 * t) * np.exp(-t / 0.045)
        + 0.12 * np.sin(2 * math.pi * freq * 2.0 * t) * np.exp(-t / 0.12)
    )
    a = min(n // 5, int(0.003 * SR))
    sig[:a] *= np.linspace(0.0, 1.0, a)
    tail = min(n // 4, int(0.03 * SR))
    sig[-tail:] *= np.linspace(1.0, 0.0, tail)
    return sig


def tone_bell(freq: float, duration: float = 0.65) -> np.ndarray:
    t = t_axis(duration)
    n = len(t)
    sig = (
        1.0 * np.sin(2 * math.pi * freq * t) * np.exp(-t / 0.42)
        + 0.5 * np.sin(2 * math.pi * freq * 2.0 * t) * np.exp(-t / 0.32)
        + 0.25 * np.sin(2 * math.pi * freq * 2.756 * t) * np.exp(-t / 0.22)
        + 0.12 * np.sin(2 * math.pi * freq * 4.07 * t) * np.exp(-t / 0.14)
    )
    a = min(n // 5, int(0.004 * SR))
    sig[:a] *= np.linspace(0.0, 1.0, a)
    tail = min(n // 4, int(0.04 * SR))
    sig[-tail:] *= np.linspace(1.0, 0.0, tail)
    return sig


def tone_karplus_guitar(freq: float, duration: float = 0.55) -> np.ndarray:
    n = int(round(duration * SR))
    delay_len = max(4, int(round(SR / freq)))
    buf = (rng.random(delay_len) * 2.0 - 1.0) * 0.9
    out = np.zeros(n, dtype=np.float64)
    idx = 0
    for i in range(n):
        out[i] = buf[idx]
        nxt = buf[(idx + 1) % delay_len]
        buf[idx] = 0.994 * 0.5 * (buf[idx] + nxt)
        idx = (idx + 1) % delay_len
    return biquad_lowpass(out, 2600.0) * env_ad(n, attack_s=0.004, release_s=0.08)


def save_wav(path: Path, audio: np.ndarray) -> tuple[float, float, int]:
    path.parent.mkdir(parents=True, exist_ok=True)
    # Warm master low-pass to prevent harsh highs for toddler ears
    audio = biquad_lowpass(audio, 6800.0)
    # Gentle soft-clip and normalize to 0.78 peak (-2.1 dBFS)
    mx = float(np.max(np.abs(audio)))
    if mx < 1e-6:
        raise ValueError(f"Silent signal generated for {path}")
    audio = audio / mx
    audio = np.tanh(audio * 1.15) / math.tanh(1.15)
    audio = audio * 0.78

    # Smooth fade-in and fade-out edges (5ms) to guarantee zero clicks
    fade = min(len(audio) // 8, int(0.005 * SR))
    if fade > 1:
        audio[:fade] *= np.linspace(0.0, 1.0, fade)
        audio[-fade:] *= np.linspace(1.0, 0.0, fade)

    pcm = np.clip(np.round(audio * 32767.0), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    rms = float(np.sqrt(np.mean(audio ** 2)))
    peak = float(np.max(np.abs(audio)))
    dur_ms = int(round(len(audio) / SR * 1000))
    return rms, peak, dur_ms


# ============================================================
# SOUND RECIPES (70 total)
# ============================================================

def build_all_sounds() -> dict[str, np.ndarray]:
    s: dict[str, np.ndarray] = {}

    # --- A. ANIMALS (15) ---
    # 1. Lion
    t_lion = t_axis(0.90)
    roar_voice = formant_voice(
        0.90,
        [(0.0, 118), (0.25, 134), (0.65, 92), (1.0, 68)],
        f1=440, f2=920, f3=1850,
        vibrato_hz=15, vibrato_depth=5, roughness=0.45, breath=0.22,
        attack_s=0.06, release_s=0.22,
    )
    roar_air = biquad_bandpass(pink_noise(len(t_lion)), 360.0, q=1.2) * env_ad(len(t_lion), 0.08, 0.28)
    s["animals/lion"] = biquad_lowpass(roar_voice + 0.55 * roar_air, 2200.0)

    # 2. Elephant
    el_brass = formant_voice(
        0.82,
        [(0.0, 210), (0.18, 560), (0.55, 510), (1.0, 340)],
        f1=760, f2=1540, f3=2500,
        vibrato_hz=14, vibrato_depth=14, roughness=0.18, breath=0.10,
        attack_s=0.06, release_s=0.18,
    )
    s["animals/elephant"] = el_brass

    # 3. Cat
    s["animals/cat"] = formant_voice(
        0.72,
        [(0.0, 480), (0.30, 790), (0.70, 560), (1.0, 390)],
        f1=820, f2=1950, f3=2800,
        vibrato_hz=6.0, vibrato_depth=8, breath=0.04,
        attack_s=0.05, release_s=0.16,
    )

    # 4. Dog (2 bouncy barks)
    dog = np.zeros(int(0.65 * SR))
    for idx, d in enumerate([0.02, 0.24]):
        base = 305 if idx == 0 else 340
        bark = formant_voice(
            0.16,
            [(0.0, base), (0.35, base * 0.85), (1.0, 135)],
            f1=640, f2=1350, f3=2100,
            roughness=0.22, breath=0.12, attack_s=0.01, release_s=0.05,
        )
        mix_at(dog, bark, d, 1.0)
    s["animals/dog"] = dog

    # 5. Cow
    s["animals/cow"] = formant_voice(
        0.92,
        [(0.0, 128), (0.32, 148), (0.75, 138), (1.0, 114)],
        f1=360, f2=840, f3=1650,
        vibrato_hz=4.5, vibrato_depth=3.5, roughness=0.12, breath=0.04,
        attack_s=0.09, release_s=0.22,
    )

    # 6. Duck (3 cheerful nasal quacks)
    duck = np.zeros(int(0.68 * SR))
    for idx, d in enumerate([0.02, 0.19, 0.36]):
        p = 280 if idx < 2 else 310
        q_clip = formant_voice(
            0.13,
            [(0.0, p), (0.5, p * 0.92), (1.0, p * 0.78)],
            f1=1080, f2=2050, f3=2950,
            roughness=0.35, breath=0.08, attack_s=0.01, release_s=0.035,
        )
        mix_at(duck, q_clip, d, 1.0)
    s["animals/duck"] = duck

    # 7. Monkey (4 chirps)
    monkey = np.zeros(int(0.74 * SR))
    for d, lo, hi in [(0.02, 460, 740), (0.16, 490, 790), (0.31, 540, 900), (0.46, 580, 960)]:
        m_clip = formant_voice(
            0.12,
            [(0.0, lo), (0.5, hi), (1.0, lo * 0.9)],
            f1=920, f2=1850, f3=2700,
            breath=0.05, attack_s=0.012, release_s=0.03,
        )
        mix_at(monkey, m_clip, d, 1.0)
    s["animals/monkey"] = monkey

    # 8. Horse
    s["animals/horse"] = formant_voice(
        0.82,
        [(0.0, 620), (0.25, 690), (0.65, 480), (1.0, 290)],
        f1=820, f2=1760, f3=2550,
        vibrato_hz=18, vibrato_depth=46, roughness=0.14, breath=0.08,
        attack_s=0.04, release_s=0.18,
    )

    # 9. Sheep
    s["animals/sheep"] = formant_voice(
        0.72,
        [(0.0, 215), (0.35, 206), (1.0, 180)],
        f1=720, f2=1550, f3=2400,
        vibrato_hz=24, vibrato_depth=16, roughness=0.18, breath=0.05,
        attack_s=0.04, release_s=0.14,
    )

    # 10. Frog (Rib-bit!)
    frog = np.zeros(int(0.56 * SR))
    for idx, d in enumerate([0.02, 0.21]):
        f0 = 115 if idx == 0 else 140
        f1 = 190 if idx == 0 else 235
        croak = formant_voice(
            0.12,
            [(0.0, f0), (1.0, f1)],
            f1=520, f2=1220, f3=2100,
            roughness=0.45, attack_s=0.01, release_s=0.03,
        )
        mix_at(frog, croak, d, 1.0)
    s["animals/frog"] = frog

    # 11. Rooster (Cock-a-doodle-doo!)
    rooster = np.zeros(int(1.05 * SR))
    syllables = [
        (0.03, 0.11, [(0.0, 460), (1.0, 560)]),
        (0.17, 0.10, [(0.0, 540), (1.0, 610)]),
        (0.30, 0.11, [(0.0, 620), (1.0, 680)]),
        (0.45, 0.52, [(0.0, 740), (0.35, 810), (1.0, 520)]),
    ]
    for d, dur, pts in syllables:
        rc = formant_voice(
            dur, pts, f1=1150, f2=2150, f3=3100,
            vibrato_hz=12, vibrato_depth=14, roughness=0.18,
            attack_s=0.015, release_s=0.08 if dur > 0.3 else 0.02,
        )
        mix_at(rooster, rc, d, 1.0)
    s["animals/rooster"] = rooster

    # 12. Bird (Cheerful songbird warble)
    bird = np.zeros(int(0.68 * SR))
    for d, f0, f1, dur in [(0.03, 1550, 2250, 0.12), (0.21, 1750, 2480, 0.12), (0.40, 2150, 1680, 0.18)]:
        sig = (
            sine_sweep(dur, f0, f1, vib_hz=26, vib_depth=90)
            + 0.25 * sine_sweep(dur, f0 * 2.0, f1 * 2.0)
        ) * env_ad(int(round(dur * SR)), 0.012, 0.04)
        mix_at(bird, sig, d, 1.0)
    s["animals/bird"] = bird

    # 13. Pig (Snorty playful Oink! Oink!)
    pig = np.zeros(int(0.64 * SR))
    for d, f_start in [(0.03, 98), (0.27, 114)]:
        oink = formant_voice(
            0.18,
            [(0.0, f_start), (0.45, f_start * 1.45), (1.0, f_start * 1.15)],
            f1=480, f2=1100, f3=1900,
            vibrato_hz=32, vibrato_depth=18, roughness=0.65, breath=0.22,
            attack_s=0.02, release_s=0.05,
        )
        mix_at(pig, oink, d, 1.0)
    s["animals/pig"] = pig

    # 14. Owl (Hoo... Hoo-hooo!)
    owl = np.zeros(int(0.88 * SR))
    for d, dur, f0, f1 in [(0.04, 0.20, 410, 390), (0.34, 0.12, 430, 420), (0.50, 0.32, 425, 355)]:
        t_o = t_axis(dur)
        h = (
            np.sin(2 * math.pi * np.linspace(f0, f1, len(t_o)) * t_o)
            + 0.15 * np.sin(4 * math.pi * np.linspace(f0, f1, len(t_o)) * t_o)
            + 0.08 * biquad_bandpass(pink_noise(len(t_o)), f0, q=3.0)
        ) * env_ad(len(t_o), 0.035, 0.07)
        mix_at(owl, h, d, 1.0)
    s["animals/owl"] = owl

    # 15. Dolphin (Click train + friendly whistle)
    dolphin = np.zeros(int(0.82 * SR))
    for i in range(7):
        d = 0.02 + i * 0.038
        clk = sine_sweep(0.018, 2800, 1200) * env_perc(int(0.018 * SR), 0.001, 0.004)
        mix_at(dolphin, clk, d, 0.7)
    t_dw = t_axis(0.42)
    f_dw = interp_curve(len(t_dw), [(0.0, 1150), (0.35, 2350), (0.7, 1950), (1.0, 2500)])
    whistle = np.sin(np.cumsum(2 * math.pi * f_dw / SR)) * env_ad(len(t_dw), 0.03, 0.10)
    mix_at(dolphin, whistle, 0.34, 1.0)
    s["animals/dolphin"] = dolphin

    # 16. Bear (Warm friendly low Grrr growl)
    bear = formant_voice(
        0.88,
        [(0.0, 96), (0.30, 114), (0.75, 84), (1.0, 68)],
        f1=360, f2=780, f3=1550,
        vibrato_hz=14, vibrato_depth=5, roughness=0.55, breath=0.20,
        attack_s=0.07, release_s=0.22,
    )
    s["animals/bear"] = biquad_lowpass(bear, 1650.0)

    # 17. Bee (Playful melodic Buzz-Buzz!)
    bee = np.zeros(int(0.78 * SR))
    for d, f0, f1 in [(0.02, 195, 225), (0.34, 210, 185)]:
        dur_b = 0.30
        t_b = t_axis(dur_b)
        n_b = len(t_b)
        f_b = np.linspace(f0, f1, n_b) + 12.0 * np.sin(2 * math.pi * 24.0 * t_b)
        bz = glottal_wave(f_b, harmonics=11, roughness=0.15)
        bz = biquad_bandpass(bz, 620.0, q=1.8) * env_ad(n_b, 0.03, 0.08)
        mix_at(bee, bz, d, 0.95)
    s["animals/bee"] = bee

    # 18. Penguin (Cheerful waddling Peep! Peep!)
    penguin = np.zeros(int(0.68 * SR))
    for d, lo, hi in [(0.03, 760, 1140), (0.28, 840, 1280)]:
        pg = formant_voice(
            0.18,
            [(0.0, lo), (0.45, hi), (1.0, lo * 0.92)],
            f1=1200, f2=2250, f3=3100,
            roughness=0.18, breath=0.06, attack_s=0.015, release_s=0.05,
        )
        mix_at(penguin, pg, d, 0.95)
    s["animals/penguin"] = penguin

    # 19. Goat (Nasal vibrato kid-goat Mehhh!)
    s["animals/goat"] = formant_voice(
        0.76,
        [(0.0, 285), (0.35, 315), (1.0, 240)],
        f1=880, f2=1850, f3=2600,
        vibrato_hz=26, vibrato_depth=24, roughness=0.30, breath=0.05,
        attack_s=0.04, release_s=0.15,
    )

    # 20. Rabbit (Soft bouncy Hop-hop + cute nibble crunch)
    rabbit = np.zeros(int(0.68 * SR))
    for d, f0, f1 in [(0.03, 240, 560), (0.28, 280, 640)]:
        hop = sine_sweep(0.16, f0, f1) * env_perc(int(0.16 * SR), 0.006, 0.06)
        mix_at(rabbit, hop, d, 0.85)
    for d in [0.16, 0.42]:
        n_nib = int(0.08 * SR)
        nib = biquad_bandpass(pink_noise(n_nib), 1950.0, q=1.5) * env_perc(n_nib, 0.003, 0.025)
        mix_at(rabbit, nib, d, 0.55)
    s["animals/rabbit"] = rabbit

    # --- B. COLORS & SHAPES (20 unique bright chimes/pops/boings) ---
    color_configs = [
        ("colors/red-heart", "bell", [523.25, 659.25]),
        ("colors/blue-circle", "boing", [220.0, 523.25]),
        ("colors/yellow-star", "xylo", [659.25, 783.99, 1046.5]),
        ("colors/green-square", "pop", [320.0, 587.33]),
        ("colors/orange-triangle", "boing", [260.0, 587.33]),
        ("colors/purple-diamond", "bell", [587.33, 783.99, 1174.66]),
        ("colors/pink-rectangle", "xylo", [523.25, 659.25, 783.99]),
        ("colors/red-circle", "pop", [280.0, 659.25]),
        ("colors/blue-diamond", "bell", [659.25, 880.0]),
        ("colors/yellow-rectangle", "boing", [240.0, 659.25]),
        ("colors/green-triangle", "xylo", [440.0, 587.33, 880.0]),
        ("colors/orange-square", "pop", [300.0, 783.99]),
        ("colors/purple-star", "bell", [523.25, 783.99, 1046.5]),
        ("colors/pink-heart", "bell", [587.33, 739.99, 880.0]),
        ("colors/orange-oval", "boing", [250.0, 659.25]),
        ("colors/blue-oval", "pop", [310.0, 698.46]),
        ("colors/green-pentagon", "xylo", [523.25, 659.25, 880.0]),
        ("colors/purple-hexagon", "bell", [440.0, 659.25, 987.77]),
        ("colors/yellow-crescent", "bell", [659.25, 783.99, 1174.66]),
        ("colors/pink-star", "xylo", [587.33, 783.99, 1046.5]),
    ]
    for key, kind, notes in color_configs:
        buf = np.zeros(int(0.72 * SR))
        if kind == "pop":
            pop = sine_sweep(0.09, notes[0], notes[0] * 2.7) * env_perc(int(0.09 * SR), 0.004, 0.03)
            mix_at(buf, pop, 0.0, 0.9)
            mix_at(buf, tone_xylophone(notes[1], 0.44), 0.06, 0.95)
        elif kind == "boing":
            boing = sine_sweep(0.36, notes[0], notes[1], vib_hz=15, vib_depth=28) * env_ad(int(0.36 * SR), 0.008, 0.14)
            mix_at(buf, boing, 0.0, 0.85)
            mix_at(buf, tone_xylophone(notes[1], 0.42), 0.12, 0.75)
        elif kind == "xylo":
            for i, f in enumerate(notes):
                mix_at(buf, tone_xylophone(f, 0.45), i * 0.095, 0.9)
        else:  # bell
            for i, f in enumerate(notes):
                mix_at(buf, tone_bell(f, 0.56), i * 0.095, 0.85)
        s[key] = buf

    # --- C. VEHICLES & TRANSPORTATION (8) ---
    # 1. Car (engine purr + friendly Beep Beep!)
    car = np.zeros(int(0.78 * SR))
    t_c = t_axis(0.75)
    eng = biquad_lowpass(glottal_wave(np.full(len(t_c), 72.0), harmonics=6), 240.0) * env_ad(len(t_c), 0.05, 0.2)
    mix_at(car, eng, 0.0, 0.35)
    for d in [0.06, 0.28]:
        t_h = t_axis(0.14)
        horn = (
            np.sin(2 * math.pi * 440.0 * t_h)
            + 0.65 * np.sin(2 * math.pi * 554.37 * t_h)
            + 0.25 * np.sin(2 * math.pi * 880.0 * t_h)
        ) * env_ad(len(t_h), 0.01, 0.03)
        mix_at(car, biquad_lowpass(horn, 1750.0), d, 0.9)
    s["vehicles/car"] = car

    # 2. Airplane (soaring flyby + prop hum)
    t_air = t_axis(0.92)
    n_air = len(t_air)
    nz_air = pink_noise(n_air)
    fly = (
        0.8 * biquad_bandpass(nz_air[: n_air // 2], 420.0, q=1.5)
    )
    fly_full = np.concatenate([
        biquad_bandpass(nz_air[: n_air // 2], 480.0, q=1.5),
        biquad_bandpass(nz_air[n_air // 2 :], 920.0, q=1.5),
    ]) * env_ad(n_air, 0.16, 0.28)
    prop_f = interp_curve(n_air, [(0.0, 130.0), (0.45, 225.0), (1.0, 155.0)])
    prop = np.sin(np.cumsum(2 * math.pi * prop_f / SR)) * env_ad(n_air, 0.12, 0.25)
    s["vehicles/airplane"] = fly_full + 0.55 * prop

    # 3. Train (Choo Choo whistle + steam chug)
    train = np.zeros(int(0.92 * SR))
    for idx, d in enumerate([0.04, 0.25]):
        dur = 0.15 if idx == 0 else 0.42
        t_w = t_axis(dur)
        wh = sum(np.sin(2 * math.pi * f * t_w) for f in (392.0, 493.88, 587.33))
        wh = biquad_lowpass(wh, 1800.0) * env_ad(len(t_w), 0.02, 0.06)
        mix_at(train, wh, d, 0.85)
    for k in range(5):
        chug = biquad_bandpass(pink_noise(int(0.09 * SR)), 780.0, q=1.2) * env_perc(int(0.09 * SR), 0.01, 0.04)
        mix_at(train, chug, 0.04 + k * 0.16, 0.55)
    s["vehicles/train"] = train

    # 4. Helicopter (modulated rotor thump + turbine)
    t_hel = t_axis(0.92)
    n_hel = len(t_hel)
    rotor_env = 0.55 + 0.45 * np.sin(2 * math.pi * 13.5 * t_hel)
    rotor_nz = biquad_lowpass(pink_noise(n_hel), 540.0) * rotor_env
    hum = np.sin(2 * math.pi * 165.0 * t_hel + 0.6 * np.sin(2 * math.pi * 13.5 * t_hel))
    s["vehicles/helicopter"] = (rotor_nz + 0.45 * hum) * env_ad(n_hel, 0.10, 0.22)

    # 5. Fire Truck (mellow toddler-friendly Wee-Woo siren)
    fire = np.zeros(int(0.92 * SR))
    for idx, d in enumerate([0.02, 0.22, 0.42, 0.62]):
        f0 = 523.25 if idx % 2 == 0 else 659.25
        f1 = 659.25 if idx % 2 == 0 else 523.25
        sig = (
            sine_sweep(0.19, f0, f1)
            + 0.3 * sine_sweep(0.19, f0 * 2.0, f1 * 2.0)
        ) * env_ad(int(0.19 * SR), 0.02, 0.04)
        mix_at(fire, biquad_lowpass(sig, 1500.0), d, 0.85)
    s["vehicles/fire-truck"] = fire

    # 6. Ship (cozy foghorn + gentle wave)
    t_sh = t_axis(0.88)
    n_sh = len(t_sh)
    horn = (
        0.9 * glottal_wave(np.linspace(130.81, 128.5, n_sh), harmonics=6)
        + 0.6 * np.sin(2 * math.pi * 196.0 * t_sh)
        + 0.4 * np.sin(2 * math.pi * 261.63 * t_sh)
    )
    horn = biquad_lowpass(horn, 760.0) * env_ad(n_sh, 0.08, 0.22)
    splash = biquad_bandpass(pink_noise(n_sh), 620.0, q=1.0) * env_ad(n_sh, 0.15, 0.35)
    s["vehicles/ship"] = horn + 0.25 * splash

    # 7. Motorcycle (Vroom-Vroom rev!)
    moto = np.zeros(int(0.84 * SR))
    for d, dur, f0, f1 in [(0.02, 0.30, 78, 158), (0.34, 0.44, 92, 185)]:
        n_m = int(dur * SR)
        f_curve = interp_curve(n_m, [(0.0, f0), (0.55, f1), (1.0, f0 * 1.1)])
        v = biquad_lowpass(glottal_wave(f_curve, harmonics=9, roughness=0.25), 520.0) * env_ad(n_m, 0.04, 0.1)
        mix_at(moto, v, d, 0.9)
    s["vehicles/motorcycle"] = moto

    # 8. Bus (Friendly deeper Honk-Honk!)
    bus = np.zeros(int(0.82 * SR))
    for d in [0.04, 0.30]:
        t_b = t_axis(0.18)
        b_h = (
            glottal_wave(np.full(len(t_b), 277.18), harmonics=6)
            + 0.8 * glottal_wave(np.full(len(t_b), 349.23), harmonics=6)
        )
        b_h = biquad_lowpass(b_h, 1100.0) * env_ad(len(t_b), 0.015, 0.04)
        mix_at(bus, b_h, d, 0.9)
    s["vehicles/bus"] = bus

    # 9. Tractor (Rhythmic friendly Chugga-chugga farm tractor!)
    t_tr = t_axis(0.86)
    n_tr = len(t_tr)
    chug_env = 0.5 + 0.5 * np.sin(2 * math.pi * 8.5 * t_tr)
    tr_eng = biquad_lowpass(glottal_wave(np.full(n_tr, 62.0), harmonics=8, roughness=0.3), 340.0) * chug_env
    tr_horn = np.zeros(n_tr)
    mix_at(tr_horn, tone_piano(349.23, 0.22), 0.35, 0.5)
    s["vehicles/tractor"] = tr_eng * env_ad(n_tr, 0.06, 0.18) + tr_horn

    # 10. Rocket (Ascending Space Whoosh + Sparkle Blast-Off!)
    t_rk = t_axis(0.92)
    n_rk = len(t_rk)
    nz_rk = pink_noise(n_rk)
    thruster = np.concatenate([
        biquad_bandpass(nz_rk[: n_rk // 2], 320.0, q=1.1),
        biquad_bandpass(nz_rk[n_rk // 2 :], 760.0, q=1.1),
    ]) * env_ad(n_rk, 0.10, 0.22)
    rk_sweep = sine_sweep(0.75, 190.0, 720.0) * env_ad(int(0.75 * SR), 0.06, 0.20)
    rocket = thruster.copy()
    mix_at(rocket, rk_sweep, 0.04, 0.65)
    mix_at(rocket, tone_bell(1046.5, 0.38), 0.38, 0.6)
    s["vehicles/rocket"] = rocket

    # 11. Bicycle (Crisp metallic Ring-Ring! bell)
    bike = np.zeros(int(0.76 * SR))
    for d in [0.02, 0.24]:
        for sub_i in range(2):
            mix_at(bike, tone_bell(1318.5 if sub_i == 0 else 1567.98, 0.30), d + sub_i * 0.06, 0.85)
    s["vehicles/bicycle"] = bike

    # 12. Submarine (Underwater Sonar Ping + Rising Bubbles)
    sub = np.zeros(int(0.84 * SR))
    ping = np.sin(2 * math.pi * 987.77 * t_axis(0.46)) * env_perc(int(0.46 * SR), 0.004, 0.18)
    mix_at(sub, ping, 0.05, 0.85)
    for idx, d in enumerate([0.34, 0.48, 0.62]):
        f = 340 + idx * 110
        mix_at(sub, sine_sweep(0.11, f, f * 1.9) * env_perc(int(0.11 * SR), 0.004, 0.038), d, 0.7)
    s["vehicles/submarine"] = sub

    # --- D. MUSICAL PLAYGROUND (13) ---
    # 1. Piano
    piano = np.zeros(int(0.82 * SR))
    for i, f in enumerate([523.25, 659.25, 783.99]):
        mix_at(piano, tone_piano(f, 0.56), i * 0.12, 0.8)
    s["instruments/piano"] = piano

    # 2. Xylophone
    xylo = np.zeros(int(0.78 * SR))
    for i, f in enumerate([523.25, 659.25, 783.99]):
        mix_at(xylo, tone_xylophone(f, 0.48), i * 0.11, 0.9)
    s["instruments/xylophone"] = xylo

    # 3. Drum (Boom-Tap-Boom!)
    drum = np.zeros(int(0.64 * SR))
    d1 = sine_sweep(0.24, 175.0, 68.0) * env_perc(int(0.24 * SR), 0.004, 0.09)
    d2 = (sine_sweep(0.16, 280.0, 170.0) + 0.25 * biquad_highpass(pink_noise(int(0.16 * SR)), 1400.0)) * env_perc(int(0.16 * SR), 0.003, 0.06)
    mix_at(drum, d1, 0.0, 1.0)
    mix_at(drum, d2, 0.15, 0.85)
    mix_at(drum, d1, 0.30, 0.9)
    s["instruments/drum"] = drum

    # 4. Bell (Ding Dong!)
    bell = np.zeros(int(0.86 * SR))
    mix_at(bell, tone_bell(659.25, 0.62), 0.0, 0.9)
    mix_at(bell, tone_bell(523.25, 0.68), 0.18, 0.95)
    s["instruments/bell"] = bell

    # 5. Guitar (Karplus-Strong strum!)
    guitar = np.zeros(int(0.82 * SR))
    for i, f in enumerate([261.63, 329.63, 392.0, 523.25]):
        mix_at(guitar, tone_karplus_guitar(f, 0.60), i * 0.06, 0.85)
    s["instruments/guitar"] = guitar

    # 6. Trumpet (Bright brassy Ta-Da-Daa!)
    trumpet = np.zeros(int(0.78 * SR))
    for d, dur, f in [(0.0, 0.12, 523.25), (0.14, 0.12, 659.25), (0.28, 0.46, 783.99)]:
        n_t = int(dur * SR)
        t_tr = t_axis(dur)
        f_arr = np.full(n_t, f) + 6.0 * np.sin(2 * math.pi * 6.0 * t_tr)
        br = biquad_lowpass(glottal_wave(f_arr, harmonics=10), 2600.0) * env_ad(n_t, 0.018, 0.07)
        mix_at(trumpet, br, d, 0.9)
    s["instruments/trumpet"] = trumpet

    # 7. Flute (Warm airy melody)
    flute = np.zeros(int(0.82 * SR))
    for d, dur, f in [(0.0, 0.16, 523.25), (0.16, 0.16, 659.25), (0.34, 0.44, 783.99)]:
        t_fl = t_axis(dur)
        n_fl = len(t_fl)
        vib = 1.0 + 0.008 * np.sin(2 * math.pi * 5.5 * t_fl)
        fl = (
            np.sin(2 * math.pi * f * vib * t_fl)
            + 0.22 * np.sin(4 * math.pi * f * vib * t_fl)
            + 0.12 * biquad_bandpass(pink_noise(n_fl), f * 1.5, q=2.5)
        ) * env_ad(n_fl, 0.035, 0.08)
        mix_at(flute, fl, d, 0.9)
    s["instruments/flute"] = flute

    # 8. Tambourine (Shaking zills + soft drum tap)
    tamb = np.zeros(int(0.72 * SR))
    for d in [0.0, 0.12, 0.24, 0.36]:
        t_z = t_axis(0.18)
        n_z = len(t_z)
        zill = biquad_highpass(pink_noise(n_z), 3200.0) * env_perc(n_z, 0.006, 0.055)
        shimmer = (
            np.sin(2 * math.pi * 4150 * t_z)
            + 0.8 * np.sin(2 * math.pi * 5240 * t_z)
        ) * env_perc(n_z, 0.004, 0.05)
        tap = sine_sweep(0.09, 210.0, 110.0) * env_perc(len(t_axis(0.09)), 0.003, 0.035)
        mix_at(tamb, 0.55 * zill + 0.25 * shimmer, d, 0.9)
        mix_at(tamb, tap, d, 0.45)
    s["instruments/tambourine"] = tamb

    # 9. Musical Notes
    mnotes = np.zeros(int(0.82 * SR))
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        mix_at(mnotes, tone_piano(f, 0.48), i * 0.11, 0.75)
    s["instruments/musical-notes"] = mnotes

    # 10. Saxophone (Warm playful jazzy Doot-Doot-Dooo!)
    sax = np.zeros(int(0.84 * SR))
    for d, dur, f in [(0.02, 0.18, 392.0), (0.24, 0.18, 440.0), (0.46, 0.35, 523.25)]:
        t_sx = t_axis(dur)
        n_sx = len(t_sx)
        f_sx = np.full(n_sx, f) + 5.0 * np.sin(2 * math.pi * 5.5 * t_sx)
        sx = biquad_bandpass(glottal_wave(f_sx, harmonics=10), 820.0, q=1.4) + 0.6 * biquad_lowpass(glottal_wave(f_sx, harmonics=8), 1600.0)
        mix_at(sax, sx * env_ad(n_sx, 0.025, 0.07), d, 0.85)
    s["instruments/saxophone"] = sax

    # 11. Maracas (Crisp rhythmic Cha-Cha-Cha-Cha shakes)
    maracas = np.zeros(int(0.74 * SR))
    for d in [0.0, 0.14, 0.28, 0.44]:
        n_mr = int(0.11 * SR)
        sh = biquad_bandpass(pink_noise(n_mr), 3800.0, q=1.3) * env_perc(n_mr, 0.012, 0.032)
        mix_at(maracas, sh, d, 0.95)
    s["instruments/maracas"] = maracas

    # 12. Violin (Sweet singing bowed strings)
    violin = np.zeros(int(0.86 * SR))
    for d, dur, f in [(0.04, 0.28, 440.0), (0.34, 0.48, 659.25)]:
        t_vl = t_axis(dur)
        n_vl = len(t_vl)
        f_vl = np.full(n_vl, f) + 6.5 * np.sin(2 * math.pi * 6.0 * t_vl)
        vl = biquad_lowpass(glottal_wave(f_vl, harmonics=12), 2800.0) * env_ad(n_vl, 0.07, 0.12)
        mix_at(violin, vl, d, 0.85)
    s["instruments/violin"] = violin

    # 13. Harp (Golden ascending glissando)
    harp = np.zeros(int(0.92 * SR))
    for i, f in enumerate([261.63, 329.63, 392.0, 523.25, 659.25, 783.99]):
        mix_at(harp, tone_karplus_guitar(f, 0.54), i * 0.075, 0.78)
    s["instruments/harp"] = harp

    # --- E. NATURE & ENVIRONMENT (12) ---
    # 1. Sun
    sun = np.zeros(int(0.84 * SR))
    for i, f in enumerate([261.63, 329.63, 392.0, 523.25, 659.25]):
        mix_at(sun, tone_piano(f, 0.54), i * 0.06, 0.7)
    s["nature/sun"] = sun

    # 2. Moon
    moon = np.zeros(int(0.86 * SR))
    for i, f in enumerate([659.25, 523.25, 783.99]):
        mix_at(moon, tone_bell(f, 0.55), i * 0.16, 0.8)
    s["nature/moon"] = moon

    # 3. Stars
    stars = np.zeros(int(0.80 * SR))
    for i, f in enumerate([783.99, 1046.5, 1174.66, 1567.98]):
        mix_at(stars, tone_bell(f, 0.42), i * 0.08, 0.75)
    s["nature/stars"] = stars

    # 4. Clouds
    clouds = np.zeros(int(0.74 * SR))
    puff = biquad_lowpass(pink_noise(int(0.55 * SR)), 580.0) * env_ad(int(0.55 * SR), 0.10, 0.24)
    mix_at(clouds, puff, 0.0, 0.75)
    mix_at(clouds, tone_xylophone(523.25, 0.38), 0.06, 0.65)
    mix_at(clouds, tone_xylophone(659.25, 0.42), 0.22, 0.65)
    s["nature/clouds"] = clouds

    # 5. Rainbow
    rainbow = np.zeros(int(0.92 * SR))
    for i, f in enumerate([523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5]):
        mix_at(rainbow, tone_xylophone(f, 0.40), i * 0.065, 0.75)
    s["nature/rainbow"] = rainbow

    # 6. Flowers
    flowers = np.zeros(int(0.80 * SR))
    for i, f in enumerate([392.0, 493.88, 587.33, 783.99]):
        mix_at(flowers, tone_bell(f, 0.52), i * 0.08, 0.75)
    s["nature/flowers"] = flowers

    # 7. Butterflies
    bflies = np.zeros(int(0.78 * SR))
    for i, f in enumerate([659.25, 783.99, 659.25, 880.0, 1046.5]):
        mix_at(bflies, tone_xylophone(f, 0.30), i * 0.075, 0.8)
    s["nature/butterflies"] = bflies

    # 8. Birds (Nature)
    nbirds = np.zeros(int(0.74 * SR))
    for d, f0, f1 in [(0.02, 1750, 2450), (0.18, 2100, 1650), (0.36, 1950, 2680)]:
        ch = sine_sweep(0.14, f0, f1, vib_hz=24, vib_depth=75) * env_ad(int(0.14 * SR), 0.01, 0.04)
        mix_at(nbirds, ch, d, 0.9)
    s["nature/birds"] = nbirds

    # 9. Rain
    rain = np.zeros(int(0.92 * SR))
    shower = biquad_bandpass(pink_noise(int(0.88 * SR)), 1150.0, q=0.9) * env_ad(int(0.88 * SR), 0.12, 0.28)
    mix_at(rain, shower, 0.0, 0.55)
    for d, f in [(0.05, 620), (0.20, 840), (0.36, 700), (0.52, 980)]:
        plip = sine_sweep(0.08, f, f * 1.45) * env_perc(int(0.08 * SR), 0.004, 0.025)
        mix_at(rain, plip, d, 0.75)
    s["nature/rain"] = rain

    # 10. Lightning (Gentle sparkle + cozy soft distant rumble)
    light = np.zeros(int(0.92 * SR))
    zap = sine_sweep(0.18, 980.0, 380.0) * env_perc(int(0.18 * SR), 0.005, 0.07)
    rumble = biquad_lowpass(pink_noise(int(0.74 * SR)), 210.0) * env_ad(int(0.74 * SR), 0.10, 0.32)
    mix_at(light, zap, 0.0, 0.65)
    mix_at(light, rumble, 0.14, 0.95)
    s["nature/lightning"] = light

    # 11. Ocean Waves (Soothing surf swell)
    n_oc = int(0.98 * SR)
    t_oc = t_axis(0.98)
    swell = np.sin(math.pi * t_oc / 0.98) ** 1.3
    surf = biquad_lowpass(pink_noise(n_oc), 850.0) * swell
    foam = biquad_bandpass(pink_noise(n_oc), 1650.0, q=1.1) * (swell ** 2.2)
    s["nature/ocean-waves"] = surf + 0.4 * foam

    # 12. Snowflakes (Frosty crystalline chime)
    snow = np.zeros(int(0.84 * SR))
    for i, f in enumerate([1046.5, 1318.5, 1567.98, 2093.0]):
        mix_at(snow, tone_bell(f, 0.48), i * 0.095, 0.7)
    s["nature/snowflakes"] = snow

    # --- F. EVERYDAY OBJECTS (12) ---
    # 1. Ball (Double rubbery bounce)
    ball = np.zeros(int(0.68 * SR))
    for d, f0, f1 in [(0.02, 165, 480), (0.30, 210, 560)]:
        b = sine_sweep(0.22, f0, f1) * env_perc(int(0.22 * SR), 0.005, 0.09)
        mix_at(ball, b, d, 0.95)
    s["objects/ball"] = ball

    # 2. Balloon (Airy float stretch + cheerful pop!)
    balloon = np.zeros(int(0.76 * SR))
    sq = sine_sweep(0.32, 580, 920, vib_hz=18, vib_depth=35) * env_ad(int(0.32 * SR), 0.03, 0.08)
    pop = (sine_sweep(0.08, 320, 80) + 0.6 * biquad_bandpass(pink_noise(int(0.08 * SR)), 1100, q=1.0)) * env_perc(int(0.08 * SR), 0.002, 0.025)
    mix_at(balloon, sq, 0.04, 0.65)
    mix_at(balloon, pop, 0.42, 1.0)
    s["objects/balloon"] = balloon

    # 3. Clock (Crisp Tick-Tock-Tick-Tock)
    clock = np.zeros(int(0.84 * SR))
    for i, d in enumerate([0.0, 0.22, 0.44, 0.66]):
        f = 1150.0 if i % 2 == 0 else 860.0
        tick = (
            sine_sweep(0.06, f, f * 0.7)
            + 0.4 * biquad_bandpass(pink_noise(int(0.06 * SR)), f * 1.4, q=2.5)
        ) * env_perc(int(0.06 * SR), 0.002, 0.016)
        mix_at(clock, tick, d, 0.95)
    s["objects/clock"] = clock

    # 4. Hand Bell (Ring-a-ling-a-ling!)
    hbell = np.zeros(int(0.76 * SR))
    for d, f in [(0.0, 1046.5), (0.16, 1174.66), (0.32, 1046.5)]:
        mix_at(hbell, tone_bell(f, 0.44), d, 0.85)
    s["objects/hand-bell"] = hbell

    # 5. Carrot (Crisp vegetable Crunch-Crunch!)
    carrot = np.zeros(int(0.62 * SR))
    for d in [0.02, 0.22]:
        n_cr = int(0.14 * SR)
        cr = biquad_bandpass(pink_noise(n_cr), 1850.0, q=1.0) * env_perc(n_cr, 0.004, 0.04)
        snap = sine_sweep(0.07, 480, 180) * env_perc(int(0.07 * SR), 0.002, 0.02)
        mix_at(carrot, cr, d, 0.95)
        mix_at(carrot, snap, d, 0.55)
    s["objects/carrot"] = carrot

    # 6. Apple (Juicy Chomp-Crunch!)
    apple = np.zeros(int(0.62 * SR))
    for d in [0.02, 0.22]:
        n_ap = int(0.15 * SR)
        ch = biquad_bandpass(pink_noise(n_ap), 1450.0, q=0.9) * env_perc(n_ap, 0.005, 0.045)
        bite = sine_sweep(0.08, 360, 140) * env_perc(int(0.08 * SR), 0.002, 0.025)
        mix_at(apple, ch, d, 0.95)
        mix_at(apple, bite, d, 0.65)
    s["objects/apple"] = apple

    # 7. Banana (Cheerful slide whistle peel!)
    banana = np.zeros(int(0.68 * SR))
    sl = sine_sweep(0.24, 340, 880) * env_ad(int(0.24 * SR), 0.015, 0.06)
    sl2 = sine_sweep(0.22, 880, 523.25) * env_ad(int(0.22 * SR), 0.015, 0.08)
    mix_at(banana, sl, 0.03, 0.85)
    mix_at(banana, sl2, 0.28, 0.85)
    s["objects/banana"] = banana

    # 8. Milk Bottle (Gentle bubbly Glug-Glug-Glug!)
    milk = np.zeros(int(0.76 * SR))
    for i, d in enumerate([0.05, 0.24, 0.44]):
        f = 280 + i * 55
        glug = sine_sweep(0.14, f, f * 2.1) * env_ad(int(0.14 * SR), 0.012, 0.04)
        mix_at(milk, glug, d, 0.95)
    s["objects/milk-bottle"] = milk

    # 9. Toy Train (Wooden whistle + wooden track clack)
    ttrain = np.zeros(int(0.82 * SR))
    for d, dur in [(0.04, 0.14), (0.26, 0.34)]:
        t_tt = t_axis(dur)
        w = (np.sin(2 * math.pi * 587.33 * t_tt) + 0.7 * np.sin(2 * math.pi * 739.99 * t_tt)) * env_ad(len(t_tt), 0.015, 0.05)
        mix_at(ttrain, biquad_lowpass(w, 1650.0), d, 0.85)
    for d in [0.06, 0.20, 0.42, 0.56]:
        clack = sine_sweep(0.05, 680, 420) * env_perc(int(0.05 * SR), 0.002, 0.012)
        mix_at(ttrain, clack, d, 0.5)
    s["objects/toy-train"] = ttrain

    # 10. Teddy Bear (Sweet plush squeeze + cozy chime)
    teddy = np.zeros(int(0.74 * SR))
    sq1 = sine_sweep(0.16, 620, 960) * env_ad(int(0.16 * SR), 0.02, 0.05)
    mix_at(teddy, sq1, 0.04, 0.75)
    mix_at(teddy, tone_bell(523.25, 0.44), 0.24, 0.75)
    mix_at(teddy, tone_bell(659.25, 0.44), 0.34, 0.75)
    s["objects/teddy-bear"] = teddy

    # 11. Football (Soft kick thump + bounce + cheer chime)
    fball = np.zeros(int(0.68 * SR))
    kick = sine_sweep(0.16, 145, 58) * env_perc(int(0.16 * SR), 0.003, 0.055)
    bounce = sine_sweep(0.18, 190, 420) * env_perc(int(0.18 * SR), 0.005, 0.07)
    mix_at(fball, kick, 0.02, 1.0)
    mix_at(fball, bounce, 0.24, 0.8)
    mix_at(fball, tone_xylophone(783.99, 0.34), 0.30, 0.6)
    s["objects/football"] = fball

    # 12. Bubble Wand (Rising bubbly Bloop-Pop-Pop!)
    wand = np.zeros(int(0.82 * SR))
    for i, (d, f) in enumerate([(0.04, 380), (0.20, 520), (0.36, 680), (0.52, 880)]):
        bloop = sine_sweep(0.11, f, f * 1.95) * env_perc(int(0.11 * SR), 0.005, 0.038)
        mix_at(wand, bloop, d, 0.9)
    s["objects/bubble-wand"] = wand

    # 13. Toothbrush (Rhythmic Brush-Brush-Brush!)
    tbrush = np.zeros(int(0.78 * SR))
    for d in [0.02, 0.22, 0.42]:
        n_tb = int(0.16 * SR)
        sw = biquad_bandpass(pink_noise(n_tb), 2400.0, q=1.3) * env_ad(n_tb, 0.025, 0.045)
        mix_at(tbrush, sw, d, 0.9)
    mix_at(tbrush, tone_bell(783.99, 0.30), 0.46, 0.45)
    s["objects/toothbrush"] = tbrush

    # 14. Umbrella (Springy Pop Open! + gentle chime)
    umb = np.zeros(int(0.74 * SR))
    upop = sine_sweep(0.18, 220, 680) * env_perc(int(0.18 * SR), 0.004, 0.06)
    mix_at(umb, upop, 0.03, 0.9)
    mix_at(umb, tone_xylophone(659.25, 0.34), 0.22, 0.7)
    mix_at(umb, tone_xylophone(783.99, 0.36), 0.32, 0.7)
    s["objects/umbrella"] = umb

    # 15. Cup (Gentle Sip-Sip glug)
    cup = np.zeros(int(0.72 * SR))
    for i, d in enumerate([0.04, 0.28]):
        f = 340 + i * 70
        sip = sine_sweep(0.16, f, f * 2.0) * env_ad(int(0.16 * SR), 0.015, 0.05)
        mix_at(cup, sip, d, 0.9)
    s["objects/cup"] = cup

    # 16. Book (Crisp page Flip-Flap + magic storybook chime)
    book = np.zeros(int(0.76 * SR))
    for d in [0.02, 0.22]:
        n_pg = int(0.12 * SR)
        pg = biquad_bandpass(pink_noise(n_pg), 1900.0, q=1.1) * env_ad(n_pg, 0.015, 0.04)
        mix_at(book, pg, d, 0.85)
    for i, f in enumerate([523.25, 659.25, 783.99]):
        mix_at(book, tone_bell(f, 0.32), 0.36 + i * 0.08, 0.65)
    s["objects/book"] = book

    # 17. Spoon (Bright Clink-Clink-Ting!)
    spoon = np.zeros(int(0.72 * SR))
    for d, f in [(0.0, 1174.66), (0.18, 1318.5), (0.36, 1567.98)]:
        mix_at(spoon, tone_bell(f, 0.36), d, 0.85)
    s["objects/spoon"] = spoon

    # 18. Bath Rubber Duck (Classic double Squeak! Squeak!)
    rduck = np.zeros(int(0.68 * SR))
    for d in [0.02, 0.28]:
        sq = (
            sine_sweep(0.16, 980, 1460)
            + 0.35 * sine_sweep(0.16, 1960, 2920)
        ) * env_ad(int(0.16 * SR), 0.015, 0.045)
        mix_at(rduck, sq, d, 0.9)
    s["objects/rubber-duck"] = rduck

    return s


def main() -> None:
    sounds = build_all_sounds()
    print(f"Generating {len(sounds)} local WAV sound assets into {SOUNDS_DIR}...")
    for rel_key, samples in sorted(sounds.items()):
        out_path = SOUNDS_DIR / f"{rel_key}.wav"
        rms, peak, dur_ms = save_wav(out_path, samples)
        assert peak <= 0.85, f"Peak too high in {rel_key}: {peak}"
        assert rms >= 0.03, f"RMS too quiet/silent in {rel_key}: {rms}"
    print(f"Successfully generated and validated all {len(sounds)} WAV assets.")


if __name__ == "__main__":
    main()
