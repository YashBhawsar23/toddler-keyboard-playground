"""
Generates crisp, rounded-square playful PWA app icons (192x192 and 512x512)
using pure Python stdlib (zlib + struct) without external image packages.
"""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "public" / "icons"


def write_png(path: Path, width: int, height: int, rgba: bytearray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack("!I", len(data))
            + tag
            + data
            + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba[y * stride : (y + 1) * stride])

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), level=6))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png)


def render_icon(size: int) -> bytearray:
    buf = bytearray(size * size * 4)
    cx = size * 0.5
    cy = size * 0.5
    radius = size * 0.22

    # Draw bright pastel-warm toy tile with golden star in center
    for y in range(size):
        ny = (y / size)
        for x in range(size):
            nx = (x / size)
            # Rounded square signed distance
            dx = abs(x - cx) - (size * 0.44 - radius)
            dy = abs(y - cy) - (size * 0.44 - radius)
            dist = math.hypot(max(dx, 0.0), max(dy, 0.0)) + min(max(dx, dy), 0.0) - radius

            idx = (y * size + x) * 4
            if dist > 1.5:
                buf[idx : idx + 4] = b"\x00\x00\x00\x00"
                continue

            alpha = 255 if dist <= -0.5 else int(max(0.0, min(1.0, (1.5 - dist) / 2.0)) * 255)

            # Warm coral-to-amber playful gradient background
            r = int(255 - 15 * ny)
            g = int(125 + 85 * (1.0 - ny) + 25 * nx)
            b = int(145 + 75 * nx)

            # Inner glowing cream circle
            d_center = math.hypot(x - cx, y - cy)
            if d_center < size * 0.30:
                r, g, b = 255, 250, 232

            # Golden star polygon test
            ang = math.atan2(y - cy, x - cx) + math.pi / 2.0
            # 5-point star radius interpolation
            sector = ((ang % (2 * math.pi)) / (2 * math.pi)) * 10.0
            frac = abs((sector % 2.0) - 1.0)
            star_r = size * (0.11 + 0.14 * frac)
            if d_center < star_r:
                r, g, b = 250, 204, 21

            buf[idx] = max(0, min(255, r))
            buf[idx + 1] = max(0, min(255, g))
            buf[idx + 2] = max(0, min(255, b))
            buf[idx + 3] = alpha
    return buf


def main() -> None:
    for sz in (192, 512):
        pixels = render_icon(sz)
        write_png(ICONS_DIR / f"icon-{sz}.png", sz, sz, pixels)
    print("Generated icon-192.png and icon-512.png")


if __name__ == "__main__":
    main()
