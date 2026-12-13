"""Zeichnet die App-Icons (Homescreen iPhone/Android) als PNG nach icons/.

Motiv wie das SVG-Favicon in index.html: vier Bücher auf einem Brett.
iOS rundet die Ecken selbst ab und mag keine Transparenz, deshalb ist der
Hintergrund vollflächig. Gezeichnet wird 4-fach überabgetastet und dann
verkleinert, damit die Kanten glatt werden.

    python tools/make_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
SS = 4  # Überabtastung

BG = "#f4ece1"
SHELF = "#b48a63"
SHELF_TOP = "#c9a27c"
# x, y, Breite, Höhe (im 64er-Raster des Favicons), Farbe, Drehung um die untere linke Ecke
# (negativ = nach links gekippt)
BOOKS = [
    (12, 14, 9, 38, "#5b4bc4", 0),
    (22, 10, 11, 42, "#d4507f", 0),
    (34, 16, 8, 36, "#2f8f83", 0),
    (48, 18, 8, 34, "#e3a857", -10),  # lehnt am grünen Band
]


def rot(points, cx, cy, deg):
    import math

    a = math.radians(deg)
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca) for x, y in points]


def tint(hex_col, a=0.62):
    """Helles Band auf dem Rücken: Weiß mit Deckkraft a über der Buchfarbe."""
    r, g, b = (int(hex_col[i:i + 2], 16) for i in (1, 3, 5))
    return tuple(round(c + (255 - c) * a) for c in (r, g, b))


def draw_icon(size, content=0.78):
    """content: Anteil der Kantenlänge, den das Motiv einnimmt (Rest ist Rand)."""
    S = size * SS
    img = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(img)
    # Motiv im Favicon reicht von x 8..56 und y 10..56 → mittig skalieren
    k = S * content / 48
    ox = S / 2 - 32 * k
    oy = S / 2 - 33 * k

    def P(x, y):
        return (ox + x * k, oy + y * k)

    r = 2 * k  # Eckenradius der Buchrücken
    for x, y, w, h, col, deg in BOOKS:
        if deg:
            # gekipptes Buch als Polygon (Ecken nicht gerundet, fällt bei der Größe nicht auf)
            pts = [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)]
            cx, cy = P(x, y + h)
            d.polygon(rot(pts, cx, cy, deg), fill=col)
            # zwei helle Bänder auf dem Rücken
            for by in (y + 5, y + 8, y + h - 9):
                band = [P(x + 1.6, by), P(x + w - 1.6, by), P(x + w - 1.6, by + 1.1), P(x + 1.6, by + 1.1)]
                d.polygon(rot(band, cx, cy, deg), fill=tint(col))
        else:
            d.rounded_rectangle([P(x, y), P(x + w, y + h)], radius=r, fill=col)
            for by in (y + 5, y + 8, y + h - 9):
                d.rectangle([P(x + 1.6, by), P(x + w - 1.6, by + 1.1)], fill=tint(col))
    # Brett
    d.rounded_rectangle([P(8, 52), P(56, 56.5)], radius=1.6 * k, fill=SHELF)
    d.rectangle([P(8.8, 52), P(55.2, 53.4)], fill=SHELF_TOP)
    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    draw_icon(180).save(OUT / "apple-touch-icon.png", optimize=True)
    draw_icon(192).save(OUT / "icon-192.png", optimize=True)
    draw_icon(512).save(OUT / "icon-512.png", optimize=True)
    # maskable: Android schneidet bis zu 20 % weg → Motiv kleiner
    draw_icon(512, content=0.62).save(OUT / "icon-maskable-512.png", optimize=True)
    for p in sorted(OUT.glob("*.png")):
        print(p.relative_to(OUT.parent), p.stat().st_size, "Bytes")


if __name__ == "__main__":
    main()
