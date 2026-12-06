"""Lädt die Grenzen der 9 Kölner Stadtbezirke (OpenStreetMap über Nominatim)
und schreibt sie vereinfacht nach data/bezirke.js.

Aufruf:  python tools/bezirke.py
Die Datei wird von der App erst geladen, wenn man die Bezirksgrenzen einschaltet.
"""
import json
import math
import time
import urllib.parse
import urllib.request
from pathlib import Path

UA = {"User-Agent": "weihnachtswelt-map-tool/1.0"}
OUT = Path(__file__).resolve().parent.parent / "data" / "bezirke.js"
# Amtliche Nummerierung der Stadtbezirke
BEZIRKE = ["Innenstadt", "Rodenkirchen", "Lindenthal", "Ehrenfeld", "Nippes",
           "Chorweiler", "Porz", "Kalk", "Mülheim"]
THRESHOLD = 0.00015  # Vereinfachung in Grad (~10–15 m)


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return json.load(r)


def find_relation(name):
    res = get("https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": f"{name}, Köln", "format": "jsonv2", "limit": 10}))
    hits = [r for r in res if r["osm_type"] == "relation" and r["addresstype"] == "city_district"]
    if not hits:
        raise SystemExit(f"Stadtbezirk {name} nicht gefunden")
    return hits[0]["osm_id"]


def rings_of(geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    return [p[0] for p in polys]  # nur Außenringe – Kölner Bezirke haben keine Löcher


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def inside(px, py, ring):
    c = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        if (ay > py) != (by > py) and px < (bx - ax) * (py - ay) / (by - ay) + ax:
            c = not c
    return c


def label_point(ring):
    """Punkt im Inneren mit größtem Abstand zum Rand (Gittersuche, verfeinert)."""
    k = math.cos(math.radians(51))  # Längengrade in Köln ~0.63 so lang wie Breitengrade
    pts = [(x * k, y) for x, y in ring]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    best, step = None, max(max(xs) - min(xs), max(ys) - min(ys)) / 30
    cx0, cy0, span = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, max(max(xs) - min(xs), max(ys) - min(ys))
    for _ in range(4):
        n = int(span / step)
        for i in range(-n, n + 1):
            for j in range(-n, n + 1):
                x, y = cx0 + i * step, cy0 + j * step
                if not inside(x, y, pts):
                    continue
                d = min(seg_dist(x, y, *a, *b) for a, b in zip(pts, pts[1:]))
                if best is None or d > best[0]:
                    best = (d, x, y)
        cx0, cy0, span, step = best[1], best[2], step * 2, step / 6
    return round(best[2], 5), round(best[1] / k, 5)


def main():
    ids = {}
    for name in BEZIRKE:
        ids[name] = find_relation(name)
        time.sleep(1.1)  # Nominatim: max. 1 Anfrage pro Sekunde
    res = get("https://nominatim.openstreetmap.org/lookup?" + urllib.parse.urlencode({
        "osm_ids": ",".join(f"R{i}" for i in ids.values()), "format": "geojson",
        "polygon_geojson": 1, "polygon_threshold": THRESHOLD}))
    by_id = {f["properties"]["osm_id"]: f for f in res["features"]}
    out = []
    for nr, name in enumerate(BEZIRKE, 1):
        f = by_id[ids[name]]
        rings = [[[round(x, 5), round(y, 5)] for x, y in r] for r in rings_of(f["geometry"])]
        main_ring = max(rings, key=len)
        out.append({"nr": nr, "name": name, "osm": ids[name],
                    "label": label_point(main_ring),
                    "rings": [[[y, x] for x, y in r] for r in rings]})  # Leaflet: [lat, lng]
        print(f"{nr} {name}: {sum(len(r) for r in rings)} Punkte")
    js = ("/* Automatisch erzeugt von tools/bezirke.py – nicht von Hand bearbeiten.\n"
          "   Grenzen der Kölner Stadtbezirke, © OpenStreetMap-Mitwirkende (ODbL). */\n"
          "window.WW_BEZIRKE = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    OUT.write_text(js, encoding="utf-8")
    print(f"→ {OUT} ({len(js) // 1024} KB)")


if __name__ == "__main__":
    main()
