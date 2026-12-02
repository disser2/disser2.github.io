"""Ergänzt fehlende Koordinaten in data/markets.json über OpenStreetMap Nominatim.

Aufruf:  python tools/geocode.py          (nur Märkte ohne "geo")
         python tools/geocode.py --all    (alle neu geokodieren)

Nominatim-Nutzungsregeln: max. 1 Anfrage/Sekunde, eindeutiger User-Agent.
Treffer außerhalb des Kölner Stadtgebiets werden verworfen.
"""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / "data" / "markets.json"
UA = "KoelnerWeihnachtswelt/1.0 (statische Website, Datenpflege)"
# Bounding box Köln (lon_min, lat_max, lon_max, lat_min)
VIEWBOX = "6.77,51.09,7.17,50.83"


def lookup(q):
    params = dict(q=q, format="json", limit=1, viewbox=VIEWBOX, bounded=1, countrycodes="de")
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "de"})
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    time.sleep(1.2)
    if not res:
        return None
    return {"lat": round(float(res[0]["lat"]), 6), "lng": round(float(res[0]["lon"]), 6)}, res[0]["display_name"]


def main():
    redo = "--all" in sys.argv
    data = json.loads(FILE.read_text(encoding="utf-8"))
    for m in data["markets"]:
        if m.get("geo") and not redo:
            continue
        queries = [m.get("q") or m["address"], m["address"], f'{m["district"]}, Köln']
        hit = None
        for q in queries:
            try:
                hit = lookup(q)
            except Exception as e:  # noqa: BLE001
                print("  Fehler:", e)
                time.sleep(3)
                hit = None
            if hit:
                if q != queries[0]:
                    m["approx"] = True
                break
        if hit:
            m["geo"], label = hit
            print(f'{m["id"]:<26} {m["geo"]["lat"]:.5f}, {m["geo"]["lng"]:.5f}  <- {label[:90]}')
        else:
            print(f'{m["id"]:<26} KEIN TREFFER')
    FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
