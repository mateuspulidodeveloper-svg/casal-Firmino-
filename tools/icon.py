"""Gera o ícone do app (peixe + coração sobre o mar) em sketchware/icon.png."""
import math, os
from PIL import Image, ImageDraw

S = 4 * 192  # desenha grande e reduz (bordas suaves)
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
# fundo redondo com degradê do mar
grad = Image.new("RGBA", (S, S))
gd = ImageDraw.Draw(grad)
for y in range(S):
    t = y / S
    c = (int(11 + (39 - 11) * t), int(34 + (161 - 34) * t), int(43 + (144 - 43) * t), 255)
    gd.line([(0, y), (S, y)], fill=c)
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).ellipse([0, 0, S - 1, S - 1], fill=255)
img.paste(grad, (0, 0), mask)
# ondas
for k, yy in enumerate((0.70, 0.80)):
    pts = []
    for x in range(0, S + 1, 8):
        pts.append((x, S * yy + math.sin(x / S * math.pi * 4 + k) * S * 0.02))
    pts += [(S, S), (0, S)]
    wave = Image.new("L", (S, S), 0)
    ImageDraw.Draw(wave).polygon(pts, fill=70 + 40 * k)
    wave = Image.composite(wave, Image.new("L", (S, S), 0), mask)
    img.paste((255, 255, 255, 255), (0, 0), wave.point(lambda v: v // 3))
# peixe
cx, cy = S * 0.46, S * 0.50
d.ellipse([cx - S * 0.25, cy - S * 0.12, cx + S * 0.17, cy + S * 0.12], fill=(245, 247, 247, 255))
d.polygon([(cx + S * 0.13, cy), (cx + S * 0.33, cy - S * 0.13), (cx + S * 0.33, cy + S * 0.13)], fill=(245, 247, 247, 255))
d.ellipse([cx - S * 0.17, cy - S * 0.045, cx - S * 0.11, cy + S * 0.015], fill=(11, 34, 43, 255))
# coração
hx, hy, r = S * 0.70, S * 0.27, S * 0.07
d.ellipse([hx - 2 * r, hy - r, hx, hy + r], fill=(240, 141, 168, 255))
d.ellipse([hx, hy - r, hx + 2 * r, hy + r], fill=(240, 141, 168, 255))
d.polygon([(hx - 2 * r + 4, hy + r * 0.25), (hx + 2 * r - 4, hy + r * 0.25), (hx, hy + 2.3 * r)], fill=(240, 141, 168, 255))
out = os.path.join(os.path.dirname(__file__), "..", "sketchware", "icon.png")
img.resize((192, 192), Image.LANCZOS).save(out)
print("ok", out)
