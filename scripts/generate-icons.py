#!/usr/bin/env python3
"""Generate the site's favicon and Apple touch icon from the brand monogram.

Kept as a script so the icons can be regenerated if the brand name or the
accent colour changes, rather than being opaque binaries in the tree.

    python3 scripts/generate-icons.py
"""

import json
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
ACCENT = (79, 98, 224, 255)  # --a9, the accent fill used across the site
FG = (255, 255, 255, 255)
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
SUPERSAMPLE = 8


def monogram() -> str:
    """First letter of the first and last word — matches buildMonogram()."""
    name = json.loads((ROOT / "data/portfolio.json").read_text())["siteSettings"]["brandName"]
    words = name.split()
    return (words[0][0] + words[-1][0]).upper() if len(words) > 1 else words[0][:2].upper()


def render(size: int, text: str, radius_ratio: float, pad_ratio: float) -> Image.Image:
    """Draw the mark oversampled, then downsample so small sizes stay smooth."""
    big = size * SUPERSAMPLE
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([(0, 0), (big - 1, big - 1)], radius=int(big * radius_ratio), fill=ACCENT)

    # Size the text to the box rather than guessing a point size, so the
    # monogram fills the mark identically at every icon size.
    target = big * (1 - 2 * pad_ratio)
    font = ImageFont.truetype(FONT, big // 2)
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    font = ImageFont.truetype(FONT, max(1, int((big // 2) * target / max(right - left, bottom - top))))

    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    draw.text(((big - (right + left)) / 2, (big - (bottom + top)) / 2), text, font=font, fill=FG)

    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    text = monogram()
    app = ROOT / "src/app"

    sizes = [16, 32, 48, 64, 128, 256]
    render(256, text, 0.22, 0.20).save(
        app / "favicon.ico", sizes=[(s, s) for s in sizes]
    )

    # iOS masks the corners itself, so the touch icon is drawn square and
    # a little tighter to survive that crop.
    render(180, text, 0.0, 0.24).convert("RGB").save(app / "apple-icon.png")

    print(f"wrote favicon.ico ({'/'.join(map(str, sizes))}) and apple-icon.png — monogram {text!r}")


if __name__ == "__main__":
    main()
