"""Build the site's image assets from the supplied originals.

Run with the project venv:  .venv/bin/python scripts/process_images.py

- Logo: the supplied Firefly.png is the emblem plus wordmark on solid white. We cut out the
  emblem, remove the white background with a colour-to-alpha pass (so anti-aliased edges stay
  clean on dark backgrounds), and also keep a full logo for light contexts / social cards.
- Founder photo: resized and recompressed as JPEG.
- Lichen screenshots/photos: copied from the Lichen site repo (already optimised there).
"""
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"
LOGO_SRC = Path("/home/jon/Downloads/Firefly.png")
PHOTO_SRC = Path("/home/jon/Downloads/jon-wheway_9kQfVW6.jpg")
LICHEN_IMAGES = Path("/home/jon/lichen/lichen-website/assets/images")

EMBLEM_BOX = (495, 68, 911, 518)   # emblem only, measured from the non-white bbox + 10px pad
FULL_BOX = (238, 68, 1172, 655)    # emblem + wordmark


def white_to_alpha(img: Image.Image) -> Image.Image:
    """Key out the white background by brightness, keeping coloured pixels fully opaque.

    A pure colour-to-alpha pass makes the logo's saturated colours partly transparent, which
    looks muddy on the dark hero. Instead: pixels whose darkest channel is below ~205 stay
    opaque; near-white pixels ramp to transparent (anti-aliased edge), and edge pixels are
    unpremultiplied so they don't carry a white fringe.
    """
    img = img.convert("RGB")
    out = Image.new("RGBA", img.size)
    src = img.load()
    dst = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b = src[x, y]
            m = min(r, g, b)
            a = max(0.0, min(1.0, (250 - m) / 45))
            if a == 0:
                dst[x, y] = (0, 0, 0, 0)
            elif a == 1:
                dst[x, y] = (r, g, b, 255)
            else:
                # remove the white contribution from blended edge pixels
                un = lambda c: max(0, min(255, round((c - 255 * (1 - a)) / a)))
                dst[x, y] = (un(r), un(g), un(b), round(a * 255))
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    logo = Image.open(LOGO_SRC)

    emblem = white_to_alpha(logo.crop(EMBLEM_BOX))
    big = emblem.copy()
    big.thumbnail((360, 400), Image.LANCZOS)
    big.save(OUT / "emblem.webp", quality=90, method=6)
    emblem.resize((96, 104), Image.LANCZOS).save(OUT / "emblem-96.png", optimize=True)

    full = logo.crop(FULL_BOX).convert("RGB")
    full.thumbnail((900, 900))
    full.save(OUT / "logo-full.jpg", quality=88, optimize=True)

    # Social card 1200x630: full logo centred on white
    card = Image.new("RGB", (1200, 630), (255, 255, 255))
    f = logo.crop(FULL_BOX).convert("RGB")
    f.thumbnail((1000, 540))
    card.paste(f, ((1200 - f.width) // 2, (630 - f.height) // 2))
    card.save(OUT / "og-card.jpg", quality=85, optimize=True)

    # Favicons from the emblem, padded square
    sq = Image.new("RGBA", (emblem.height, emblem.height), (0, 0, 0, 0))
    sq.paste(emblem, ((emblem.height - emblem.width) // 2, 0), emblem)
    sq.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png", optimize=True)
    sq.save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    photo = Image.open(PHOTO_SRC).convert("RGB")
    photo.thumbnail((900, 900))
    photo.save(OUT / "jon-wheway.webp", quality=82, method=6)

    for name in ["step-1-monitor.png", "step-2-control.png", "step-3-automate.png",
                 "step-4-optimise.png", "hero-grower-tablet.jpg"]:
        shutil.copy2(LICHEN_IMAGES / name, OUT / f"lichen-{name}")

    for p in sorted(OUT.iterdir()):
        print(f"{p.stat().st_size // 1024:>5} KB  {p.name}")


if __name__ == "__main__":
    main()
