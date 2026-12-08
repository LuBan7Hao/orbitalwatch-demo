"""Generate a simple procedural Earth texture (equirectangular) for the demo."""
import math
import random
from PIL import Image, ImageDraw

random.seed(42)
W, H = 1024, 512
img = Image.new("RGB", (W, H), (12, 42, 92))
draw = ImageDraw.Draw(img)

# Latitude bands for ocean shading
for y in range(H):
    lat = abs(y / H - 0.5) * 2
    shade = int(18 * lat)
    r = max(0, 12 - shade // 3)
    g = max(0, 42 - shade // 2)
    b = max(30, 92 - shade)
    draw.line([(0, y), (W, y)], fill=(r, g, b))

# Rough continent blobs (lon, lat, radius_x, radius_y) in degrees
continents = [
    (-100, 45, 55, 30), (-120, 30, 20, 18), (-60, -15, 28, 38),
    (15, 5, 30, 35), (25, 50, 40, 22), (80, 25, 32, 28),
    (110, -5, 25, 18), (135, -25, 20, 14), (-45, 72, 25, 10),
]

def to_xy(lon, lat):
    x = (lon + 180) / 360 * W
    y = (90 - lat) / 180 * H
    return x, y

for clon, clat, rx, ry in continents:
    cx, cy = to_xy(clon, clat)
    pts = []
    for i in range(36):
        a = i / 36 * 2 * math.pi
        jitter = random.uniform(0.7, 1.25)
        px = cx + math.cos(a) * rx / 360 * W * jitter
        py = cy + math.sin(a) * ry / 180 * H * jitter
        pts.append((px, py))
    draw.polygon(pts, fill=(46, 104, 58))

# Polar ice caps
draw.rectangle([(0, 0), (W, 24)], fill=(225, 235, 245))
draw.rectangle([(0, H - 24), (W, H)], fill=(225, 235, 245))

# Light cloud streaks
for _ in range(120):
    x = random.randint(0, W)
    y = random.randint(0, H)
    w = random.randint(20, 90)
    h = random.randint(3, 10)
    draw.ellipse([(x, y), (x + w, y + h)], fill=(190, 200, 215))

img.save("public/textures/earth/earth.jpg", quality=85)
print("wrote public/textures/earth/earth.jpg", img.size)
