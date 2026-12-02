"""Bündelt die Datendateien zu data/data.js, damit die Seite auch ohne Webserver
(per Doppelklick auf index.html) funktioniert.

Aufruf:  python tools/build_data.py

Quellen:   data/markets.json  – Märkte, Kategorien
           data/prices.json   – Preisbeobachtungen, Quellen, Verbraucherpreisindex
           data/images.json   – lizenzierte Fotos (Wikimedia Commons)
Ergebnis:  data/data.js       – window.WW_DATA = {...}
"""
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def check(markets, images, prices):
    ids = {m["id"] for m in markets["markets"]}
    cats = {c["id"] for c in markets["categories"]}
    problems = []
    for m in markets["markets"]:
        if not m.get("geo"):
            problems.append(f'{m["id"]}: keine Koordinaten (python tools/geocode.py ausführen)')
        if m["category"] not in cats:
            problems.append(f'{m["id"]}: unbekannte Kategorie {m["category"]}')
        for t in m.get("tags", []):
            if t not in cats:
                problems.append(f'{m["id"]}: unbekannter Tag {t}')
        for img in m.get("images", []):
            if img not in images:
                problems.append(f'{m["id"]}: Bild {img} fehlt in images.json')
    for o in prices["observations"]:
        if o["m"] not in ids:
            problems.append(f'Preis: unbekannter Markt {o["m"]}')
        for s in (o["src"] if isinstance(o["src"], list) else [o["src"]]):
            if s not in prices["sources"]:
                problems.append(f'Preis: unbekannte Quelle {s}')
        if o["p"] not in {p["id"] for p in prices["products"]}:
            problems.append(f'Preis: unbekanntes Produkt {o["p"]}')
    return problems


def main():
    markets, prices, images = load("markets.json"), load("prices.json"), load("images.json")
    problems = check(markets, images, prices)
    for p in problems:
        print("WARNUNG:", p)
    bundle = {
        "meta": markets["meta"],
        "categories": markets["categories"],
        "markets": markets["markets"],
        "images": images,
        "prices": prices,
        "built": date.today().isoformat(),
    }
    js = "/* Automatisch erzeugt von tools/build_data.py – bitte die JSON-Dateien bearbeiten. */\n"
    js += "window.WW_DATA = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (DATA / "data.js").write_text(js, encoding="utf-8")
    print(f'data/data.js geschrieben: {len(markets["markets"])} Märkte, '
          f'{len(prices["observations"])} Preiswerte, {len(images)} Fotos, {len(js) // 1024} KB')


if __name__ == "__main__":
    main()
