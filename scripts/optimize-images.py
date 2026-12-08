"""
Prepares the Legacy photo archive for the website.

  python scripts/optimize-images.py

- Reads every .jpg/.jpeg/.png in ../Pictures (the originals are never modified)
- Trims the white sponsor strip that the photographers added at the bottom
- Writes two WebP sizes into public/memories/ (thumbs/ = 720px, full = 1800px)
- Writes src/data/memories.json with sizes so the gallery can lay out without jumps
- Copies brand assets from ../assets into public/brand/

Run it again whenever you add photos to the Pictures folder.
"""
import json
import shutil
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent          # legacy-site/
SRC = ROOT.parent / "Pictures"
ASSETS = ROOT.parent / "assets"
OUT = ROOT / "public" / "memories"
THUMBS = OUT / "thumbs"
BRAND = ROOT / "public" / "brand"
MANIFEST = ROOT / "src" / "data" / "memories.json"


def find_band(im: Image.Image) -> int:
    """Return the y where the bottom white strip starts (or the full height if none)."""
    g = im.convert("L")
    w, h = g.size
    step = max(1, w // 160)
    limit = int(h * 0.82)
    y = h - 1
    while y > limit:
        row = sorted(g.getpixel((x, y)) for x in range(0, w, step))
        if row[len(row) // 2] < 235:  # median: logos in the strip don't fool it
            break
        y -= 2
    # only treat it as a band if it is a meaningful strip of near-white rows
    return y + 1 if (h - y) > h * 0.025 else h


def save(im: Image.Image, path: Path, width: int, quality: int):
    copy = im.copy()
    if copy.width > width:
        copy = copy.resize((width, round(copy.height * width / copy.width)), Image.LANCZOS)
    copy.save(path, "WEBP", quality=quality, method=6)
    return copy.size


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    THUMBS.mkdir(parents=True, exist_ok=True)
    BRAND.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    files = sorted(p for p in SRC.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    items = []
    for i, f in enumerate(files, 1):
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        cut = find_band(im)
        trimmed = cut < im.height
        if trimmed:
            im = im.crop((0, 0, im.width, cut))
        name = f"legacy25-{i:03d}.webp"
        w, h = save(im, OUT / name, 1800, 80)
        save(im, THUMBS / name, 720, 74)
        items.append({"id": i, "src": f"/memories/{name}", "thumb": f"/memories/thumbs/{name}", "w": w, "h": h})
        print(f"{f.name} -> {name} ({w}x{h}{', trimmed' if trimmed else ''})")

    MANIFEST.write_text(json.dumps(items, indent=1))

    # brand assets
    for src, dst, width in [
        ("legacy-logo.png", "legacy-logo.webp", 900),
        ("legacy-mark.png", "legacy-mark.webp", 600),
    ]:
        im = Image.open(ASSETS / src)
        if im.width > width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(BRAND / dst, "WEBP", quality=90, method=6)
    mark = Image.open(ASSETS / "legacy-mark.png")
    mark.thumbnail((256, 256))
    mark.save(BRAND / "favicon.png")
    marble = Image.open(ASSETS / "legacy-marble-wide.jpg").convert("RGB")
    marble.save(BRAND / "marble.webp", "WEBP", quality=78, method=6)
    for keep in ["legacy-logo-reveal.mp4", "legacy-social.jpg"]:
        shutil.copy2(ASSETS / keep, BRAND / keep)
    print(f"\n{len(items)} photos ready. Brand assets copied to public/brand/.")


if __name__ == "__main__":
    main()
