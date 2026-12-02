"""Edit the Seattle shoot photos so they look better on the posters.

Steps per photo: upscale with Lanczos, gentle auto levels, lift shadows,
soft S-curve, vibrance, a little warmth, then sharpen.
Usage: python3 tools/grade.py   (reads photos/new, writes photos/new-edit)
"""
import glob
import os

import numpy as np
from PIL import Image, ImageFilter

SRC = os.path.join(os.path.dirname(__file__), "..", "photos", "new")
DST = os.path.join(os.path.dirname(__file__), "..", "photos", "new-edit")
os.makedirs(DST, exist_ok=True)


def grade(im: Image.Image) -> Image.Image:
    # 1. upscale so the long side covers a 1920px poster
    w, h = im.size
    s = max(1440 / w, 1920 / h, 1.0)
    if s > 1:
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255.0

    # 2. gentle auto levels (half strength, per channel, so colours stay true)
    out = np.empty_like(a)
    for c in range(3):
        lo, hi = np.percentile(a[..., c], [0.6, 99.6])
        st = np.clip((a[..., c] - lo) / max(hi - lo, 1e-3), 0, 1)
        out[..., c] = 0.5 * a[..., c] + 0.5 * st
    a = out

    # 3. lift shadows, keep highlights
    lum = a.mean(axis=2, keepdims=True)
    lift = 0.18 * (1 - lum) ** 3
    a = np.clip(a + lift, 0, 1)

    # 4. soft S-curve for contrast
    a = a + 0.10 * np.sin((a - 0.5) * np.pi) * (a * (1 - a)) * 4
    a = np.clip(a, 0, 1)

    # 5. vibrance: push muted colours more than strong ones
    mx, mn = a.max(axis=2, keepdims=True), a.min(axis=2, keepdims=True)
    sat = mx - mn
    lum = a.mean(axis=2, keepdims=True)
    a = lum + (a - lum) * (1 + 0.32 * (1 - sat))

    # 6. a little warmth (golden autumn light)
    a[..., 0] *= 1.025
    a[..., 2] *= 0.97
    a = np.clip(a, 0, 1)

    im = Image.fromarray((a * 255 + 0.5).astype(np.uint8))
    # 7. sharpen
    return im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))


for f in sorted(glob.glob(os.path.join(SRC, "*.jpg"))):
    im = Image.open(f).convert("RGB")
    grade(im).save(os.path.join(DST, os.path.basename(f)), quality=92)
    print("edited", os.path.basename(f))
