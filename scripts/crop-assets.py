import json
import math
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
DESIGN_DIR = ROOT / "design-reference"
OUT_DIR = ROOT / "src" / "assets"
QA_DIR = ROOT / "qa"

PALETTE_REFS = {
    "cream": [
        (251, 243, 236),
        (253, 247, 241),
        (246, 235, 221),
        (254, 250, 246),
        (255, 252, 248),
    ],
    "light": [
        (255, 255, 255),
        (252, 250, 246),
        (248, 247, 244),
        (245, 251, 249),
    ],
    "mint-cream": [
        (251, 243, 236),
        (254, 250, 246),
        (166, 243, 227),
        (178, 245, 231),
        (195, 246, 234),
        (210, 247, 237),
        (228, 248, 242),
    ],
    "lilac-cream": [
        (251, 243, 236),
        (254, 250, 246),
        (220, 203, 247),
        (228, 214, 248),
        (237, 226, 248),
        (244, 234, 246),
    ],
    "lilac-cream-all": [
        (251, 243, 236),
        (254, 250, 246),
        (220, 203, 247),
        (228, 214, 248),
        (237, 226, 248),
        (244, 234, 246),
        (213, 193, 245),
    ],
}


def remove_background_flood(img: Image.Image, mode: str, threshold: float) -> Image.Image:
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.float32)
    h, w, _ = arr.shape
    rgb = arr[:, :, :3]

    if mode == "top-strip-mint":
        # Only remove background above y=52 (where sunglasses pop above the mint banner)
        refs = np.array(PALETTE_REFS["mint-cream"] + [(220, 203, 247)], dtype=np.float32)
        diffs = rgb[:, :, None, :] - refs[None, None, :, :]
        min_dist = np.min(np.sqrt(np.sum(diffs * diffs, axis=-1)), axis=-1)
        is_bg = (min_dist <= threshold) & (np.arange(h)[:, None] < 54)
        visited = np.zeros((h, w), dtype=bool)
        q = deque()
        for x in range(w):
            if is_bg[0, x]:
                visited[0, x] = True
                q.append((0, x))
        while q:
            cy, cx = q.popleft()
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < 54 and 0 <= nx < w and not visited[ny, nx] and is_bg[ny, nx]:
                    visited[ny, nx] = True
                    q.append((ny, nx))
        alpha = np.where(visited, 0, arr[:, :, 3]).astype(np.uint8)
        alpha_img = Image.fromarray(alpha, "L").filter(ImageFilter.GaussianBlur(radius=0.6))
        out = arr.astype(np.uint8)
        out[:, :, 3] = np.array(alpha_img)
        return Image.fromarray(out, "RGBA")

    refs = np.array(PALETTE_REFS.get(mode, PALETTE_REFS["cream"]), dtype=np.float32)
    diffs = rgb[:, :, None, :] - refs[None, None, :, :]
    min_dist = np.min(np.sqrt(np.sum(diffs * diffs, axis=-1)), axis=-1)

    if mode in ("light", "lilac-cream-all"):
        alpha = np.clip((min_dist - threshold * 0.55) / max(threshold * 0.75, 1.0), 0.0, 1.0)
        out = arr.copy()
        out[:, :, 3] = np.minimum(arr[:, :, 3], alpha * 255.0)
        return Image.fromarray(out.astype(np.uint8), "RGBA")

    is_bg_candidate = (min_dist <= threshold) | (arr[:, :, 3] < 10)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.where(visited, 0, arr[:, :, 3]).astype(np.uint8)
    alpha_img = Image.fromarray(alpha, "L").filter(ImageFilter.GaussianBlur(radius=0.8))

    out = arr.astype(np.uint8)
    out[:, :, 3] = np.array(alpha_img)
    return Image.fromarray(out, "RGBA")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "scripts" / "assets.json", "r", encoding="utf-8") as f:
        spec = json.load(f)

    cache: dict[str, Image.Image] = {}
    thumbs: list[tuple[str, Image.Image]] = []

    for item in spec["assets"]:
        src_rel = item["source"]
        if src_rel not in cache:
            cache[src_rel] = Image.open(DESIGN_DIR / src_rel).convert("RGBA")

        src_img = cache[src_rel]
        x1, y1, x2, y2 = item["box"]
        cropped = src_img.crop((x1, y1, x2, y2)).copy()

        # Clear any stray rectangles before bg removal
        if item.get("clearRects"):
            arr = np.array(cropped)
            for rx1, ry1, rx2, ry2 in item["clearRects"]:
                arr[ry1:ry2, rx1:rx2, :] = 0
            cropped = Image.fromarray(arr, "RGBA")

        if item.get("removeBg"):
            cropped = remove_background_flood(
                cropped,
                mode=item["removeBg"],
                threshold=float(item.get("threshold", 24)),
            )

        upscale = int(item.get("upscale", 1))
        if upscale > 1:
            new_size = (cropped.width * upscale, cropped.height * upscale)
            cropped = cropped.resize(new_size, Image.Resampling.LANCZOS)
            if cropped.mode == "RGBA":
                r, g, b, a = cropped.split()
                rgb_sharp = Image.merge("RGB", (r, g, b)).filter(
                    ImageFilter.UnsharpMask(radius=1.0, percent=65, threshold=3)
                )
                r2, g2, b2 = rgb_sharp.split()
                cropped = Image.merge("RGBA", (r2, g2, b2, a))

        fmt = item.get("format", "webp").lower()
        out_path = OUT_DIR / f"{item['name']}.{fmt}"
        if fmt == "webp":
            cropped.convert("RGB").save(out_path, "WEBP", quality=92, method=6)
        else:
            cropped.save(out_path, "PNG", optimize=True)

        thumbs.append((item["name"], cropped))

    # Build a contact sheet
    cols = 6
    cell_w, cell_h = 260, 190
    rows = math.ceil(len(thumbs) / cols)
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (235, 228, 240))
    draw = ImageDraw.Draw(sheet)

    for idx, (name, im) in enumerate(thumbs):
        r = idx // cols
        c = idx % cols
        ox, oy = c * cell_w, r * cell_h
        draw.rectangle([ox + 4, oy + 4, ox + cell_w - 4, oy + cell_h - 24], fill=(220, 232, 228), outline=(180, 180, 180))
        im_copy = im.copy()
        im_copy.thumbnail((cell_w - 16, cell_h - 36), Image.Resampling.LANCZOS)
        px = ox + (cell_w - im_copy.width) // 2
        py = oy + 8 + (cell_h - 36 - im_copy.height) // 2
        if im_copy.mode == "RGBA":
            sheet.paste(im_copy, (px, py), im_copy.split()[3])
        else:
            sheet.paste(im_copy, (px, py))
        draw.text((ox + 8, oy + cell_h - 20), name, fill=(20, 30, 30))

    sheet.save(QA_DIR / "assets-contact-sheet.png")
    print(f"Processed {len(thumbs)} assets successfully.")


if __name__ == "__main__":
    main()
