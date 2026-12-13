import numpy as np, potrace
from PIL import Image, ImageFilter
im = np.asarray(Image.open("ref.png").convert("RGB")).astype(float)
bg = np.array([242, 0, 173.])
d = np.sqrt(((im - bg) ** 2).sum(-1)) / np.sqrt((bg ** 2).sum())
arte = d > 0.42
def trace(box, nome, escala=2, turd=6):
    x0, y0, x1, y1 = box
    sub = Image.fromarray((arte[y0:y1, x0:x1] * 255).astype(np.uint8)).resize(((x1 - x0) * escala, (y1 - y0) * escala), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(sub) > 128
    Image.fromarray((~a * 255).astype(np.uint8)).save(nome + "_mask.png")
    path = potrace.Bitmap(~a).trace(turdsize=turd, alphamax=1.0, opticurve=True, opttolerance=0.3)
    parts = []
    for c in path:
        s = c.start_point; d = [f"M{s.x/escala+x0:.1f} {s.y/escala+y0:.1f}"]
        for seg in c.segments:
            if seg.is_corner: d.append(f"L{seg.c.x/escala+x0:.1f} {seg.c.y/escala+y0:.1f}L{seg.end_point.x/escala+x0:.1f} {seg.end_point.y/escala+y0:.1f}")
            else: d.append(f"C{seg.c1.x/escala+x0:.1f} {seg.c1.y/escala+y0:.1f} {seg.c2.x/escala+x0:.1f} {seg.c2.y/escala+y0:.1f} {seg.end_point.x/escala+x0:.1f} {seg.end_point.y/escala+y0:.1f}")
        parts.append("".join(d) + "Z")
    open(nome + ".d", "w").write("".join(parts)); print(nome, len(parts), sum(map(len, parts)))
trace((440, 300, 1180, 990), "emblema")
trace((680, 1172, 920, 1224), "ornamento", escala=4, turd=2)
