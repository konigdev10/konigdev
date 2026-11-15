#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KoniGDeV — Intro TikTok en motion design (1080x1920, 30 fps, ~13 s).

Kinetic typography aux couleurs du site : charbon profond, trame fine,
lettres chromées, révélations derrière masques, cascade — le même
langage que le preloader du portfolio.

Usage :
    python3 render.py [fonts_dir] [frames_dir] [out_dir]
Puis encoder :
    ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -crf 18 \
        -pix_fmt yuv420p -movflags +faststart out/konigdev-tiktok-intro.mp4
"""

import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ------------------------------------------------------------------ config
W, H = 1080, 1920
FPS = 30
DURATION = 20.0
N_FRAMES = int(DURATION * FPS)

HOME = os.path.expanduser("~")
FONTS_DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HOME, "tmp/tiktok/fonts")
FRAMES_DIR = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HOME, "tmp/tiktok/frames")
OUT_DIR = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HOME, "tmp/tiktok/out")

FONT_DISPLAY = os.path.join(FONTS_DIR, "ArchivoBlack-Regular.ttf")
FONT_MONO = os.path.join(FONTS_DIR, "IBMPlexMono-Regular.ttf")
FONT_MONO_MED = os.path.join(FONTS_DIR, "IBMPlexMono-Medium.ttf")
FONT_MONO_BOLD = os.path.join(FONTS_DIR, "IBMPlexMono-SemiBold.ttf")
FONT_SANS = os.path.join(FONTS_DIR, "Poppins-SemiBold.ttf")

BG_TOP = (10, 11, 13)      # #0A0B0D
BG_BOT = (19, 21, 25)      # #131519
GRID_GAP = 72

# Chrome (diagonal), stops du hero du site
CHROME_STOPS = [
    (0.00, (255, 255, 255)),
    (0.22, (226, 232, 240)),
    (0.45, (148, 163, 184)),
    (0.64, (255, 255, 255)),
    (0.84, (100, 116, 139)),
    (1.00, (51, 65, 85)),
]

CX = W // 2
SAFE_TOP = 150
SAFE_BOTTOM = 1545   # zone captions/boutons TikTok au-dessous
MAX_W = 820          # largeur max du contenu (évite la colonne de droite)

# ------------------------------------------------------------------ easings
def clamp01(t: float) -> float:
    return 0.0 if t < 0 else (1.0 if t > 1 else t)

def ease_out_expo(t: float) -> float:
    t = clamp01(t)
    return 1.0 if t >= 1 else 1 - math.pow(2, -10 * t)

def ease_out_cubic(t: float) -> float:
    t = clamp01(t)
    return 1 - math.pow(1 - t, 3)

def ease_out_back(t: float, s: float = 1.9) -> float:
    t = clamp01(t)
    t -= 1
    return t * t * ((s + 1) * t + s) + 1

def ease_in_out(t: float) -> float:
    t = clamp01(t)
    return 4 * t * t * t if t < 0.5 else 1 - math.pow(-2 * t + 2, 3) / 2

# ------------------------------------------------------------------ caches
_font_cache = {}
_text_cache = {}
_chrome_cache = {}

def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    key = (path, size)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(path, size)
    return _font_cache[key]

def fit_size(text: str, path: str, max_w: int, start: int, minimum: int = 28) -> int:
    size = start
    while size > minimum:
        f = font(path, size)
        if f.getlength(text) <= max_w:
            break
        size -= 2
    return size

def text_img(text: str, path: str, size: int, fill, tracking: float = 0.0) -> Image.Image:
    """Rendu d'un texte dans sa propre image RGBA (mise en cache)."""
    key = (text, path, size, tuple(fill), tracking)
    if key in _text_cache:
        return _text_cache[key]

    f = font(path, size)
    pad = size
    if tracking <= 0:
        w = int(f.getlength(text)) + pad * 2
        ascent, descent = f.getmetrics()
        h = ascent + descent + pad * 2
        img = Image.new("RGBA", (max(w, 2), max(h, 2)), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.text((pad, pad), text, font=f, fill=fill)
    else:
        widths = [f.getlength(ch) for ch in text]
        w = int(sum(widths) + tracking * (len(text) - 1)) + pad * 2
        ascent, descent = f.getmetrics()
        h = ascent + descent + pad * 2
        img = Image.new("RGBA", (max(w, 2), max(h, 2)), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        x = float(pad)
        for ch, cw in zip(text, widths):
            d.text((x, pad), ch, font=f, fill=fill)
            x += cw + tracking
    _text_cache[key] = img
    return img

def diag_gradient(w: int, h: int) -> Image.Image:
    """Dégradé diagonal chromé (même rendu que les lettres du hero)."""
    img = Image.new("RGB", (max(w, 2), max(h, 2)))
    px = img.load()
    for y in range(img.height):
        vy = y / max(img.height - 1, 1)
        for x in range(img.width):
            t = (x / max(img.width - 1, 1) + vy) / 2
            for i in range(len(CHROME_STOPS) - 1):
                a, ca = CHROME_STOPS[i]
                b, cb = CHROME_STOPS[i + 1]
                if a <= t <= b:
                    k = (t - a) / (b - a)
                    px[x, y] = tuple(int(ca[j] + (cb[j] - ca[j]) * k) for j in range(3))
                    break
    return img

def chrome_img(text: str, path: str, size: int, tracking: float = 0.0) -> Image.Image:
    """Texte rempli avec le dégradé chromé de la marque."""
    key = ("chrome", text, path, size, tracking)
    if key in _chrome_cache:
        return _chrome_cache[key]

    white = text_img(text, path, size, (255, 255, 255, 255), tracking)
    mask = white.getchannel("A")
    grad = diag_gradient(white.width, white.height).convert("RGBA")
    out = Image.composite(grad, Image.new("RGBA", white.size, (0, 0, 0, 0)), mask)
    _chrome_cache[key] = out
    return out

def with_alpha(img: Image.Image, alpha: float) -> Image.Image:
    a = int(max(0, min(255, alpha)))
    if a >= 255:
        return img
    if a <= 0:
        return Image.new("RGBA", img.size, (0, 0, 0, 0))
    out = img.copy()
    out.putalpha(out.getchannel("A").point(lambda v: (v * a) // 255))
    return out

def rise_masked(letter: Image.Image, progress: float) -> Image.Image:
    """Lettre qui monte derrière un masque (comme le preloader du site)."""
    p = ease_out_expo(progress)
    gsize = (letter.width, letter.height + int(letter.height * 0.08))
    group = Image.new("RGBA", gsize, (0, 0, 0, 0))
    y = int((1 - p) * letter.height * 1.12) + int(letter.height * 0.08)
    group.paste(letter, (0, y), letter)
    return group

def paste_center(dst: Image.Image, layer: Image.Image, cx: float, cy: float,
                 alpha: float = 255.0, scale: float = 1.0, dx: int = 0, dy: int = 0,
                 rotate: float = 0.0):
    if scale != 1.0:
        nw = max(int(layer.width * scale), 2)
        nh = max(int(layer.height * scale), 2)
        layer = layer.resize((nw, nh), Image.LANCZOS)
    if rotate != 0.0:
        layer = layer.rotate(rotate, expand=True, resample=Image.BICUBIC)
    if alpha < 250:
        layer = with_alpha(layer, alpha)
    dst.alpha_composite(layer, (int(cx - layer.width / 2 + dx), int(cy - layer.height / 2 + dy)))

# ------------------------------------------------------------------ fond
def build_background() -> Image.Image:
    img = Image.new("RGB", (W, H))
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        c = tuple(int(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3))
        for x in range(W):
            px[x, y] = c

    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, W + GRID_GAP, GRID_GAP):
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 9), width=1)
    for y in range(0, H + GRID_GAP, GRID_GAP):
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 9), width=1)

    # halo doux au centre-haut
    halo = Image.new("L", (W, H), 0)
    hd = ImageDraw.Draw(halo)
    hd.ellipse((W // 2 - 420, 180 - 380, W // 2 + 420, 180 + 380), fill=26)
    halo = halo.filter(ImageFilter.GaussianBlur(120))
    img.paste(Image.new("RGB", (W, H), (255, 255, 255)), (0, 0), halo)
    return img

def build_grains(count: int = 3) -> list:
    grains = []
    rnd = random.Random(2007)
    for _ in range(count):
        small = Image.effect_noise((W // 4, H // 4), 22).resize((W, H), Image.BILINEAR)
        grains.append(small)
    return grains

BACKGROUND = build_background()
GRAINS = build_grains()

# ------------------------------------------------------------------ scènes
def scene_hook(t: float, am: float, dst: Image.Image):
    if t < 0.2:
        return
    p = ease_out_cubic((t - 0.2) / 0.5)
    paste_center(dst, text_img("// AVANT DE CONTINUER", FONT_MONO_MED, 32, (255, 255, 255, 150), 5),
                 CX, 560, alpha=255 * p * am, dy=int((1 - p) * 22))

    if t >= 0.55:
        p1 = ease_out_back((t - 0.55) / 0.45)
        img = text_img("NE SCROLLE", FONT_DISPLAY, 132, (255, 255, 255, 255))
        paste_center(dst, img, CX, 760, alpha=255 * clamp01((t - 0.55) / 0.12) * am,
                     scale=1.5 - 0.5 * p1, rotate=-4 + 4 * p1)
    if t >= 0.78:
        p1 = ease_out_back((t - 0.78) / 0.45)
        img = text_img("PAS.", FONT_DISPLAY, 132, (255, 255, 255, 255))
        paste_center(dst, img, CX, 915, alpha=255 * clamp01((t - 0.78) / 0.12) * am,
                     scale=1.5 - 0.5 * p1, rotate=3 - 3 * p1)

    if t >= 1.25:
        p = ease_out_expo((t - 1.25) / 0.5)
        paste_center(dst, text_img("5 secondes.", FONT_SANS, 62, (255, 255, 255, 235)),
                     CX, 1080, alpha=255 * p * am, dy=int((1 - p) * 26))
    if t >= 1.6:
        p = ease_out_cubic((t - 1.6) / 0.5)
        paste_center(dst, text_img("c'est tout ce que je demande.", FONT_MONO_MED, 34, (255, 255, 255, 150)),
                     CX, 1165, alpha=255 * p * am, dy=int((1 - p) * 16))

def staggered_word(dst, word: str, font_path: str, size: int, cy: float,
                   t0: float, t: float, am: float, chrome: bool = False,
                   step: float = 0.075, tracking: float = 4.0):
    """Mot dont les lettres montent une à une derrière leur masque."""
    f = font(font_path, size)
    widths = [f.getlength(ch) for ch in word]
    total = sum(widths) + tracking * (len(word) - 1)
    x = CX - total / 2
    for i, ch in enumerate(word):
        if ch == " ":
            x += widths[i] + tracking
            continue
        lt = (t - t0 - i * step) / 0.55
        if lt <= 0:
            x += widths[i] + tracking
            continue
        base = chrome_img(ch, font_path, size, 0) if chrome else \
            text_img(ch, font_path, size, (255, 255, 255, 255), 0)
        g = rise_masked(base, lt)
        a = clamp01(lt * 3) * am
        paste_center(dst, with_alpha(g, int(255 * a)), x + widths[i] / 2, cy)
        x += widths[i] + tracking

def scene_identity(t: float, am: float, dst: Image.Image):
    if t < 0.1:
        return
    p = ease_out_cubic((t - 0.1) / 0.5)
    paste_center(dst, text_img("JE SUIS", FONT_MONO_BOLD, 34, (255, 255, 255, 140), 10),
                 CX, 585, alpha=255 * p * am, dy=int((1 - p) * 20))

    staggered_word(dst, "ESDRAS", FONT_DISPLAY, 178, 775, 0.35, t, am, chrome=True)
    if t >= 0.95:
        p = ease_out_expo((t - 0.95) / 0.5)
        paste_center(dst, text_img("THYCHEL MBOULOUKOUE", FONT_MONO_BOLD, 38, (255, 255, 255, 215), 2),
                     CX, 940, alpha=255 * p * am, dy=int((1 - p) * 18))
    if t >= 1.15:
        p = ease_out_cubic((t - 1.15) / 0.45)
        paste_center(dst, text_img("alias", FONT_MONO_MED, 30, (255, 255, 255, 115)),
                     CX, 1015, alpha=255 * p * am)

    staggered_word(dst, "KONIGDEV", FONT_DISPLAY, 128, 1130, 1.45, t, am, chrome=True, step=0.05)

    if t >= 2.25:
        p = ease_out_cubic((t - 2.25) / 0.5)
        paste_center(dst, text_img("@konig.dev — partout", FONT_MONO_MED, 32, (255, 255, 255, 120)),
                     CX, 1265, alpha=255 * p * am, dy=int((1 - p) * 14))

def work_row(dst, index: str, title: str, sub: str, cy: float, t0: float,
             t: float, am: float):
    if t < t0:
        return
    p = ease_out_expo((t - t0) / 0.6)
    dx = int((1 - p) * 70)
    a = clamp01((t - t0) / 0.25) * am

    paste_center(dst, text_img(index, FONT_MONO_BOLD, 30, (255, 255, 255, 120), 3),
                 205, cy - 52, alpha=255 * a, dx=dx)
    size = fit_size(title, FONT_DISPLAY, 640, 88)
    paste_center(dst, text_img(title, FONT_DISPLAY, size, (255, 255, 255, 255)),
                 590, cy, alpha=255 * a, dx=dx, scale=1 + (1 - p) * 0.04)
    paste_center(dst, text_img(sub, FONT_MONO_MED, 30, (255, 255, 255, 130)),
                 590, cy + 66, alpha=255 * a * clamp01((t - t0 - 0.12) / 0.3), dx=dx)

    # soulignement qui se dessine
    pd = ease_in_out((t - t0 - 0.3) / 0.45)
    if pd > 0:
        lw = int(560 * pd)
        d = ImageDraw.Draw(dst, "RGBA")
        d.line([(590 - lw / 2, cy + 106), (590 + lw / 2, cy + 106)], fill=(255, 255, 255, 40), width=2)

def scene_work(t: float, am: float, dst: Image.Image):
    if t < 0.1:
        return
    p = ease_out_cubic((t - 0.1) / 0.5)
    paste_center(dst, text_img("CE QUE JE CONSTRUIS", FONT_MONO_BOLD, 34, (255, 255, 255, 140), 8),
                 CX, 590, alpha=255 * p * am, dy=int((1 - p) * 20))

    work_row(dst, "01", "SITES WEB", "Next.js · Vitrines · Portails", 780, 0.45, t, am)
    work_row(dst, "02", "APPS MOBILES", "Flutter · Android & iOS", 980, 0.9, t, am)
    work_row(dst, "03", "AUTOMATISATION IA", "Agents · n8n · Mistral", 1180, 1.35, t, am)

def pill(dst, label: str, cy: float, t0: float, t: float, am: float, alt: int):
    if t < t0:
        return
    p = ease_out_back((t - t0) / 0.5)
    a = clamp01((t - t0) / 0.15) * am
    img = text_img(label, FONT_MONO_BOLD, 42, (255, 255, 255, 240), 3)
    w = img.width - 0  # padding déjà inclus
    box = Image.new("RGBA", (w + 10, img.height - 0), (0, 0, 0, 0))
    d = ImageDraw.Draw(box, "RGBA")
    d.rounded_rectangle((0, int(img.height * 0.18), box.width - 1, box.height - int(img.height * 0.18)),
                        radius=(box.height - int(img.height * 0.36)) // 2,
                        fill=(255, 255, 255, 14), outline=(255, 255, 255, 70), width=2)
    box.alpha_composite(img, (5, 0))
    paste_center(dst, box, CX, cy, alpha=255 * a, scale=0.72 + 0.28 * p,
                 rotate=(2 if alt % 2 else -2) * (1 - p))

def scene_proof(t: float, am: float, dst: Image.Image):
    if t < 0.1:
        return
    p = ease_out_cubic((t - 0.1) / 0.5)
    paste_center(dst, text_img("EN BREF", FONT_MONO_BOLD, 34, (255, 255, 255, 140), 10),
                 CX, 600, alpha=255 * p * am, dy=int((1 - p) * 18))
    pill(dst, "RÉPONSE EN −24H", 790, 0.35, t, am, 0)
    pill(dst, "CODE 100% À TOI", 960, 0.6, t, am, 1)
    pill(dst, "IA + FULL-STACK", 1130, 0.85, t, am, 2)

def scene_cta(t: float, am: float, dst: Image.Image):
    if t < 0.1:
        return
    if t >= 0.15:
        p = ease_out_back((t - 0.15) / 0.45)
        img = text_img("TON PROJET", FONT_DISPLAY, 120, (255, 255, 255, 255))
        paste_center(dst, img, CX, 770, alpha=255 * clamp01((t - 0.15) / 0.12) * am,
                     scale=1.4 - 0.4 * p)
    if t >= 0.42:
        img = chrome_img("MÉRITE DU SOLIDE.", FONT_DISPLAY, fit_size("MÉRITE DU SOLIDE.", FONT_DISPLAY, MAX_W, 96))
        paste_center(dst, img, CX, 925, alpha=255 * clamp01((t - 0.42) / 0.12) * am,
                     scale=1.25 - 0.25 * ease_out_back((t - 0.42) / 0.45))

    if t >= 0.85:
        p = ease_out_back((t - 0.85) / 0.5)
        a = clamp01((t - 0.85) / 0.15) * am
        label = text_img("PARLONS-EN  →", FONT_DISPLAY, 46, (10, 11, 13, 255), 2)
        btn_w, btn_h = 560, 130
        box = Image.new("RGBA", (btn_w, btn_h), (0, 0, 0, 0))
        d = ImageDraw.Draw(box, "RGBA")
        d.rounded_rectangle((0, 0, btn_w - 1, btn_h - 1), radius=btn_h // 2, fill=(255, 255, 255, 255))
        box.alpha_composite(label, ((btn_w - label.width) // 2, (btn_h - label.height) // 2))
        paste_center(dst, box, CX, 1150, alpha=255 * a, scale=0.7 + 0.3 * p)

        # anneau pulsé qui invite au swipe (compact, autour du bouton)
        pulse = (t - 0.85) % 1.1 / 1.1
        r = int(150 + pulse * 130)
        alpha_ring = int(80 * (1 - pulse))
        d2 = ImageDraw.Draw(dst, "RGBA")
        d2.ellipse((CX - r, 1150 - r, CX + r, 1150 + r), outline=(255, 255, 255, alpha_ring), width=3)

    if t >= 1.2:
        p = ease_out_cubic((t - 1.2) / 0.5)
        paste_center(dst, text_img("lien en bio", FONT_MONO_MED, 34, (255, 255, 255, 130)),
                     CX, 1300, alpha=255 * p * am, dy=int((1 - p) * 12))

# (début, fin, fonction) — calé sur la voix-off de KONIGDEV (prise réelle,
# voice/u1..u5.wav — voir scripts/tiktok-voix-mix.sh)
SCENES = [
    (0.00, 2.80, scene_hook),
    (2.80, 7.90, scene_identity),
    (7.90, 11.65, scene_work),
    (11.65, 15.80, scene_proof),
    (15.80, 20.00, scene_cta),
]

TRANS = 0.30  # durée d'un fondu enchaîné aux frontières

def scene_alpha(t: float, start: float, end: float) -> float:
    if t < start + TRANS:
        return ease_out_cubic((t - start) / TRANS)
    if t > end - TRANS:
        return ease_out_cubic((end - t) / TRANS)
    return 1.0

def sweep_progress(t: float) -> float:
    """Position de la ligne de balayage aux frontières de scènes (-1 = absent)."""
    for start, _, _ in SCENES[1:]:
        span = 0.36
        if start - span / 2 <= t <= start + span / 2:
            return (t - (start - span / 2)) / span
    return -1.0

# ------------------------------------------------------------------ habillage
def draw_chrome(img: Image.Image, t: float):
    d = ImageDraw.Draw(img, "RGBA")

    # barre du haut : pastille + nom
    cx, cy = 108, 100
    d.ellipse((cx - 11, cy - 11, cx + 11, cy + 11), outline=(255, 255, 255, 160), width=2)
    d.ellipse((cx - 4, cy - 4, cx + 4, cy + 4), fill=(255, 255, 255, 220))
    d.text((132, cy), "konig.dev", font=font(FONT_MONO_MED, 30), fill=(255, 255, 255, 175),
           anchor="lm")
    d.text((W - 120, cy), "BRAZZAVILLE · UTC+1", font=font(FONT_MONO_MED, 22),
           fill=(255, 255, 255, 90), anchor="rm")

    # progression de la vidéo
    x0, x1, y = 140, W - 140, 1580
    d.line([(x0, y), (x1, y)], fill=(255, 255, 255, 30), width=3)
    p = clamp01(t / DURATION)
    xh = x0 + (x1 - x0) * p
    d.line([(x0, y), (xh, y)], fill=(255, 255, 255, 220), width=3)
    d.ellipse((xh - 6, y - 6, xh + 6, y + 6), fill=(255, 255, 255, 255))

def render():
    os.makedirs(FRAMES_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    sample = os.environ.get("SAMPLE_T")
    if sample:
        for i, ts in enumerate(sample.split(",")):
            t = float(ts)
            f = int(t * FPS)
            frame = render_frame(f, t)
            frame.convert("RGB").save(os.path.join(OUT_DIR, f"sample_{i}_t{t:.2f}.png"))
            print(f"[sample] t={t:.2f} ok", flush=True)
        return

    for f in range(N_FRAMES):
        t = f / FPS
        frame = render_frame(f, t)
        frame.convert("RGB").save(os.path.join(FRAMES_DIR, f"{f:04d}.png"), compress_level=1)
        if f % 60 == 0:
            print(f"[render] {f}/{N_FRAMES} frames", flush=True)

    print("[render] terminé", flush=True)

def render_frame(f: int, t: float) -> Image.Image:
    frame = BACKGROUND.copy().convert("RGBA")

    # grain animé (cycle de 3 trames)
    g = GRAINS[f % len(GRAINS)]
    frame = Image.blend(frame, Image.merge("RGBA", (g, g, g, Image.new("L", (W, H), 255))), 0.05)

    # contenu des scènes actives
    for start, end, fn in SCENES:
        if start - TRANS <= t <= end + TRANS:
            layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            fn(t - start, scene_alpha(t, start, end), layer)
            frame.alpha_composite(layer)

    # flash d'impact du hook
    if 0.70 <= t <= 0.95:
        a = int(30 * (1 - ease_out_cubic((t - 0.70) / 0.25)))
        frame.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, a)))

    # ligne de balayage entre les scènes
    sp = sweep_progress(t)
    if sp >= 0:
        x = int(-80 + (W + 160) * ease_in_out(sp))
        d = ImageDraw.Draw(frame, "RGBA")
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 200), width=4)
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dg = ImageDraw.Draw(glow)
        dg.line([(x, 0), (x, H)], fill=(255, 255, 255, 90), width=22)
        glow = glow.filter(ImageFilter.GaussianBlur(10))
        frame.alpha_composite(glow)

    # fondu d'ouverture
    if t < 0.3:
        frame.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, int(255 * (1 - t / 0.3)))))

    draw_chrome(frame, t)
    return frame

if __name__ == "__main__":
    render()
