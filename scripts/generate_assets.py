#!/usr/bin/env python3
"""PH Golf Tour — PWA / app icon generator (Pillow + numpy).

Run from the project root:  python3 scripts/generate_assets.py

Design: country-club crest on a deep fairway-emerald gradient (#1C523B → #123B2A
→ #082017) with subtle mowing stripes and a top-left sun glow. A brass double
ring frames a linen golf pennant on a brass flagstick, a dimpled linen golf
ball and the cup. All artwork is original procedural geometry.

Outputs (public/):
  icon-192.png, icon-512.png, icon-1024.png   rounded-square, purpose "any"
  icon-maskable-192.png, icon-maskable-512.png full-bleed, art inside safe zone
  apple-touch-icon.png (180×180, opaque, full-bleed)
  icon-64.png                                  small browser icon
and src/app/icon.png (Next.js App Router favicon).
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
APP_DIR = ROOT / "src" / "app"
ICON_DIR = PUBLIC / "icons"
ICON_DIR.mkdir(parents=True, exist_ok=True)
APP_DIR.mkdir(parents=True, exist_ok=True)

MASTER = 2048

BRASS = (184, 142, 56, 255)          # #B88E38
BRASS_BRIGHT = (212, 174, 92, 255)   # #D4AE5C
BRASS_DARK = (128, 95, 32, 255)
LINEN = (245, 241, 230, 255)         # #F5F1E6
LINEN_SHADE = (214, 206, 186, 255)
DEEP = (6, 22, 16, 255)
SHADOW = (0, 0, 0, 255)


def make_background(size: int) -> Image.Image:
    """Diagonal fairway-emerald gradient + soft sun glow + subtle mow stripes."""
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / (size - 1)
    t = np.clip(0.35 * xx + 0.65 * yy, 0.0, 1.0)

    c_top = np.array([30, 88, 63], dtype=np.float32)   # #1E583F
    c_mid = np.array([18, 59, 42], dtype=np.float32)   # #123B2A
    c_bot = np.array([8, 31, 22], dtype=np.float32)    # #081F16

    a = np.clip(t / 0.52, 0.0, 1.0)[..., None]
    b = np.clip((t - 0.52) / 0.48, 0.0, 1.0)[..., None]
    rgb = (c_top * (1 - a) + c_mid * a) * (1 - b) + c_bot * b

    # Soft sunlit glow from the top-left.
    glow = np.exp(-(((xx - 0.26) ** 2 + (yy - 0.18) ** 2) / (2 * 0.30**2)))
    rgb = rgb + glow[..., None] * np.array([46, 72, 50], dtype=np.float32)

    # Subtle fairway mowing stripes (diagonal, wide).
    stripes = 0.5 + 0.5 * np.sin((xx * 0.55 + yy * 0.95) * math.pi * 5.0)
    rgb = rgb + (stripes[..., None] - 0.5) * 7.0

    # Gentle vignette toward the bottom-right.
    vig = np.clip(((xx - 0.5) ** 2 + (yy - 0.5) ** 2) ** 0.5, 0.0, 1.0)
    rgb = rgb * (1.0 - 0.16 * vig[..., None])

    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    return Image.fromarray(rgb, "RGB").convert("RGBA")


def rounded_mask(size: int, radius_ratio: float = 0.225) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    r = int(size * radius_ratio)
    # Supersample the mask edge a little by drawing at 2x and downscaling.
    big = Image.new("L", (size * 2, size * 2), 0)
    bd = ImageDraw.Draw(big)
    bd.rounded_rectangle((0, 0, size * 2 - 1, size * 2 - 1), radius=r * 2, fill=255)
    mask = big.resize((size, size), Image.LANCZOS)
    return mask


def draw_art(canvas: Image.Image, scale: float) -> None:
    """Draw the crest centered on `canvas`; scale 1.0 = standard, ~0.76 = maskable."""
    S = canvas.size[0]
    cx = cy = S / 2.0
    unit = S * scale

    def pt(u: float, v: float) -> tuple[float, float]:
        return (cx + u * unit, cy + v * unit)

    # ---- shadow layer for the whole emblem ----
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    ring_r = 0.355 * unit
    ring_w = int(0.024 * unit)
    sd.ellipse(
        (cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r),
        outline=(0, 0, 0, 190),
        width=ring_w,
    )
    spire = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    pd = ImageDraw.Draw(spire)
    # flag pole
    pole_half = 0.011 * unit
    px = cx + 0.062 * unit
    pd.rectangle((px - pole_half, cy - 0.215 * unit, px + pole_half, cy + 0.215 * unit), fill=(0, 0, 0, 190))
    # pennant
    pd.polygon(
        [pt(0.062, -0.200), pt(0.285, -0.118), pt(0.062, -0.036)],
        fill=(0, 0, 0, 190),
    )
    # ball
    bx, by = pt(-0.125, 0.155)
    br = 0.102 * unit
    pd.ellipse((bx - br, by - br, bx + br, by + br), fill=(0, 0, 0, 190))
    # hole
    hx, hy = pt(0.062, 0.222)
    pd.ellipse((hx - 0.115 * unit, hy - 0.034 * unit, hx + 0.115 * unit, hy + 0.034 * unit), fill=(0, 0, 0, 190))

    shadow = Image.alpha_composite(shadow, spire)
    shadow = shadow.filter(ImageFilter.GaussianBlur(int(0.018 * unit)))
    shadow = shadow.transform(
        shadow.size, Image.AFFINE, (1, 0, -int(0.006 * unit), 0, 1, -int(0.016 * unit))
    )
    canvas.alpha_composite(shadow)

    art = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(art)

    # ---- brass double ring ----
    r_out = 0.355 * unit
    d.ellipse(
        (cx - r_out, cy - r_out, cx + r_out, cy + r_out),
        outline=BRASS,
        width=int(0.024 * unit),
    )
    # highlight arc along the top-left of the ring
    r_hi = r_out - 0.024 * unit * 0.5
    d.arc(
        (cx - r_hi, cy - r_hi, cx + r_hi, cy + r_hi),
        start=196,
        end=292,
        fill=BRASS_BRIGHT,
        width=int(0.008 * unit),
    )
    r_in = 0.318 * unit
    d.ellipse(
        (cx - r_in, cy - r_in, cx + r_in, cy + r_in),
        outline=(245, 241, 230, 150),
        width=max(2, int(0.0055 * unit)),
    )

    # ---- cup (hole) ----
    hx, hy = pt(0.062, 0.222)
    hrx, hry = 0.112 * unit, 0.033 * unit
    d.ellipse((hx - hrx, hy - hry, hx + hrx, hy + hry), fill=DEEP)
    d.ellipse(
        (hx - hrx, hy - hry, hx + hrx, hy + hry),
        outline=BRASS_BRIGHT,
        width=max(2, int(0.008 * unit)),
    )
    # inner rim highlight
    d.arc(
        (hx - hrx * 0.86, hy - hry * 0.86, hx + hrx * 0.86, hy + hry * 0.86),
        start=200,
        end=340,
        fill=(245, 241, 230, 110),
        width=max(2, int(0.006 * unit)),
    )

    # ---- flagstick ----
    pole_w = 0.019 * unit
    px_top = cy - 0.215 * unit
    px_bot = cy + 0.215 * unit
    d.rounded_rectangle(
        (px - pole_w / 2, px_top, px + pole_w / 2, px_bot),
        radius=pole_w / 2,
        fill=BRASS,
    )
    d.rectangle(
        (px - pole_w * 0.16, px_top + pole_w, px - pole_w * 0.04, px_bot - pole_w),
        fill=BRASS_BRIGHT,
    )
    # finial ball
    fr = 0.024 * unit
    fx, fy = px, cy - 0.222 * unit
    d.ellipse((fx - fr, fy - fr, fx + fr, fy + fr), fill=BRASS_BRIGHT)
    d.ellipse((fx - fr * 0.45, fy - fr * 0.5, fx - fr * 0.05, fy - fr * 0.1), fill=(255, 240, 205, 210))

    # ---- pennant (linen, with a folded shade facet) ----
    top = pt(0.062, -0.195)
    tip = pt(0.292, -0.112)
    bot = pt(0.062, -0.029)
    d.polygon([top, tip, bot], fill=LINEN)
    # folded lower facet
    mid_tip = (tip[0] * 0.90 + top[0] * 0.10, tip[1] * 0.90 + bot[1] * 0.10)
    fold = pt(0.062, -0.098)
    d.polygon([bot, mid_tip, fold], fill=LINEN_SHADE)
    # tiny brass emblem stripe on the flag
    d.line([pt(0.088, -0.128), pt(0.215, -0.112)], fill=BRASS, width=max(2, int(0.011 * unit)))

    # ---- golf ball with dimples ----
    bx, by = pt(-0.125, 0.155)
    br = 0.102 * unit
    d.ellipse((bx - br, by - br, bx + br, by + br), fill=LINEN)
    # subtle bottom-right shade crescent
    shade = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    shd = ImageDraw.Draw(shade)
    shd.ellipse((bx - br, by - br, bx + br, by + br), fill=(150, 142, 120, 150))
    shd.ellipse(
        (bx - br * 0.94 - br * 0.10, by - br * 0.94 - br * 0.12, bx + br * 0.94 - br * 0.10, by + br * 0.94 - br * 0.12),
        fill=(0, 0, 0, 0),
    )
    shade = shade.filter(ImageFilter.GaussianBlur(int(0.012 * unit)))
    # clip shade to the ball circle
    clip = Image.new("L", (S, S), 0)
    ImageDraw.Draw(clip).ellipse((bx - br, by - br, bx + br, by + br), fill=255)
    art.paste(Image.alpha_composite(art, shade), (0, 0), Image.composite(clip, Image.new("L", (S, S), 0), clip))
    d = ImageDraw.Draw(art)

    # dimples on a hex grid inside the ball
    dimple = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dimple)
    step = 0.044 * unit
    row = 0
    v = -br * 0.86
    while v <= br * 0.86:
        u = -br * 0.86 + (step / 2 if row % 2 else 0)
        while u <= br * 0.86:
            if math.hypot(u, v) <= br * 0.78:
                r = 0.0085 * unit
                dd.ellipse((bx + u - r, by + v - r, bx + u + r, by + v + r), fill=(200, 192, 170, 235))
            u += step
        v += step * 0.87
        row += 1
    ball_clip = Image.new("L", (S, S), 0)
    ImageDraw.Draw(ball_clip).ellipse((bx - br, by - br, bx + br, by + br), fill=255)
    art.alpha_composite(Image.composite(dimple, Image.new("RGBA", (S, S), (0, 0, 0, 0)), ball_clip))
    d = ImageDraw.Draw(art)

    # specular highlight
    d.ellipse(
        (bx - br * 0.62, by - br * 0.66, bx - br * 0.20, by - br * 0.28),
        fill=(255, 253, 246, 225),
    )

    # small brass tee peg under the ball
    d.polygon(
        [pt(-0.168, 0.258), pt(-0.082, 0.258), pt(-0.125, 0.312)],
        fill=BRASS,
    )
    d.line([pt(-0.150, 0.263), pt(-0.125, 0.292)], fill=BRASS_BRIGHT, width=max(2, int(0.006 * unit)))

    canvas.alpha_composite(art)


def render(size: int, *, full_bleed: bool, art_scale: float) -> Image.Image:
    master = make_background(MASTER)
    draw_art(master, art_scale)
    if not full_bleed:
        mask = rounded_mask(MASTER, 0.225)
        out = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
        out.paste(master, (0, 0), mask)
        master = out
    return master.resize((size, size), Image.LANCZOS)


def save(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)}  {path.stat().st_size:,} bytes")


def main() -> None:
    # Rounded-square icons ("any")
    master_any = render(MASTER, full_bleed=False, art_scale=1.0)
    for s in (1024, 512, 192, 64):
        img = master_any if s == MASTER else master_any.resize((s, s), Image.LANCZOS)
        save(img, PUBLIC / f"icon-{s}.png")

    # Full-bleed maskable icons with artwork reduced into the 80% safe zone.
    master_mask = render(MASTER, full_bleed=True, art_scale=0.76)
    for s in (512, 192):
        save(master_mask.resize((s, s), Image.LANCZOS), PUBLIC / f"icon-maskable-{s}.png")

    # Apple touch icon: 180×180 opaque full-bleed.
    master_apple = render(MASTER, full_bleed=True, art_scale=0.88).convert("RGB")
    save(master_apple.resize((180, 180), Image.LANCZOS), PUBLIC / "apple-touch-icon.png")

    # Next.js App Router favicon source.
    save(master_any.resize((192, 192), Image.LANCZOS), APP_DIR / "icon.png")

    # Mirror a copy under public/icons/ too, so both /icon-192.png and
    # /icons/icon-192.png resolve for older installs.
    for s in (192, 512):
        save((master_any if s == MASTER else master_any.resize((s, s), Image.LANCZOS)), ICON_DIR / f"icon-{s}.png")
    save(master_mask.resize((512, 512), Image.LANCZOS), ICON_DIR / "icon-maskable-512.png")
    save(master_apple.resize((180, 180), Image.LANCZOS), ICON_DIR / "apple-touch-icon.png")


if __name__ == "__main__":
    main()
