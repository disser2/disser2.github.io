# -*- coding: utf-8 -*-
"""Erzeugt ../laender.js: Umrisse der 16 Bundeslaender als SVG-Pfade plus die
Zuordnung jedes Taufnamens zu einem Bundesland (bzw. Ausland/ueberregional).

Geodaten: deutschlandGeoJSON (isellsoap), Bundeslaender in mittlerer Aufloesung:
  curl -sL -o laender.geo.json \
    https://raw.githubusercontent.com/isellsoap/deutschlandGeoJSON/main/2_bundeslaender/3_mittel.geo.json
  python make_laender.py laender.geo.json

Die Zuordnung (LAND unten) richtet sich nach dem Namensgeber, nicht nach dem
Taufort. Neue Taufnamen hier eintragen - das Skript bricht ab, wenn in data.js
ein Eintrag ohne Zuordnung steht.
"""
import io, json, math, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NAMES = {
    "BW": "Baden-Württemberg", "BY": "Bayern", "BE": "Berlin", "BB": "Brandenburg",
    "HB": "Bremen", "HH": "Hamburg", "HE": "Hessen", "MV": "Mecklenburg-Vorpommern",
    "NI": "Niedersachsen", "NW": "Nordrhein-Westfalen", "RP": "Rheinland-Pfalz",
    "SL": "Saarland", "SN": "Sachsen", "ST": "Sachsen-Anhalt", "SH": "Schleswig-Holstein",
    "TH": "Thüringen",
}
# Nicht-deutsche Ziele: Laendercode -> Name
AUSLAND = {"AT": "Österreich", "BE": "Belgien", "CH": "Schweiz", "DK": "Dänemark",
           "FR": "Frankreich", "NL": "Niederlande"}

# Taufname-ID -> Bundesland, "A:<Land>" fuer Ausland, "X" fuer ueberregional
LAND = {
    # Baden-Wuerttemberg
    **dict.fromkeys("""aalen baden-baden baden-wuerttemberg biosphaerengebiet-schwaebische-alb bruchsal
        crailsheim ellwangen esslingen-am-neckar freiburg-im-breisgau friedrichshafen gaeu hegau
        heidelberg horb-am-neckar karlsruhe konstanz mannheim naturpark-schoenbuch oberer-neckar
        offenburg pforzheim ravensburg remstal reutlingen schwaebisch-hall singen-hohentwiel
        stuttgart tuttlingen ulm vaihingen-an-der-enz villingen-schwenningen weil-am-rhein""".split(), "BW"),
    # Bayern
    **dict.fromkeys("""allgaeu ansbach aschaffenburg augsburg bamberg coburg dillingen-a-d-donau erlangen
        freilassing freistaat-bayern fuerth garmisch-partenkirchen hof ingolstadt landshut lichtenfels
        markt-holzkirchen memmingen mittenwald murnau-am-staffelsee muehldorf-a-inn muenchen
        nationalpark-bayerischer-wald neu-ulm noerdlingen nuernberg passau plattling regensburg
        rosenheim roedental traunstein treuchtlingen tutzing weilheim-i-ob wuerzburg""".split(), "BY"),
    "berlin": "BE",
    # Brandenburg
    **dict.fromkeys("""brandenburg-an-der-havel cottbus-chosebuz eberswalde elsterwerda falkenberg-elster
        fontanestadt-neuruppin frankfurt-oder jueterbog luebbenau-spreewald nauen potsdam prenzlau
        rathenow rheinsberg templin wittenberge""".split(), "BB"),
    "bremen": "HB", "bremerhaven": "HB",
    "freie-und-hansestadt-hamburg": "HH", "knuffingen": "HH",   # Miniatur Wunderland
    # Hessen
    **dict.fromkeys("""bad-hersfeld bebra darmstadt frankfurt-am-main fulda geisenheim-rheingau gelnhausen
        giessen hanau heppenheim-bergstrasse heusenstamm kassel lahntal limburg-an-der-lahn marburg
        neu-isenburg oberursel-taunus offenbach-am-main ruedesheim-am-rhein waldecker-land
        wehrheim-taunus wetterau wiesbaden""".split(), "HE"),
    # Mecklenburg-Vorpommern
    **dict.fromkeys("""bergen-auf-ruegen guestrow hansestadt-greifswald hansestadt-rostock
        hansestadt-stralsund hansestadt-wismar ludwigslust mecklenburgische-ostseekueste neubrandenburg
        neustrelitz ostseebad-binz ostseebad-heringsdorf ostseebad-warnemuende schwerin
        waren-mueritz""".split(), "MV"),
    # Niedersachsen
    **dict.fromkeys("""braunschweig celle goslar goettingen hannover hildesheim jever lueneburg
        nationalpark-niedersaechsisches-wattenmeer oldenburg-oldb osnabrueck uelzen
        wolfsburg""".split(), "NI"),
    # Nordrhein-Westfalen
    **dict.fromkeys("""aachen altenbeken bad-oeynhausen bergisch-gladbach bielefeld bochum bonn
        castrop-rauxel dortmund duisburg duesseldorf essen euregio-maas-rhein gelsenkirchen
        guetersloh hagen hamm-westf hansestadt-warburg herford krefeld koeln leverkusen
        metropole-ruhr minden moenchengladbach muelheim-an-der-ruhr muenster-westf
        nordrhein-westfalen oberhausen paderborn recklinghausen rheinland ruhr schwerte-ruhr
        siegburg siegen solingen wuppertal""".split(), "NW"),
    # Rheinland-Pfalz
    **dict.fromkeys("""andernach bingen-am-rhein frankenthal-pfalz kaiserslautern koblenz linz-am-rhein
        ludwigshafen-am-rhein mainz montabaur neustadt-an-der-weinstrasse rheinland-pfalz trier
        worms""".split(), "RP"),
    **dict.fromkeys("homburg-saar neunkirchen saarbruecken st-ingbert".split(), "SL"),
    # Sachsen
    **dict.fromkeys("""bautzen-budysin delitzsch dresden dresden-elbland freistaat-sachsen goerlitz
        leipzig leipziger-neuseenland meissen nationalpark-saechsische-schweiz oschatz pirna
        plauen-vogtland riesa torgau zwickau""".split(), "SN"),
    # Sachsen-Anhalt
    **dict.fromkeys("""bitterfeld bitterfeld-wolfen bodetal dessau halle-saale lutherstadt-wittenberg
        magdeburg magdeburger-boerde naumburg-saale quedlinburg stendal""".split(), "ST"),
    # Schleswig-Holstein
    **dict.fromkeys("""bad-oldesloe flensburg hansestadt-luebeck itzehoe kiel
        nationalpark-schleswig-holsteinisches-wattenmeer neumuenster rendsburg schleswig-holstein
        timmendorfer-strand travemuende westerland-sylt""".split(), "SH"),
    # Thueringen
    **dict.fromkeys("""altenburg arnstadt eisenach erfurt gotha ilmenau jena meiningen
        muehlhausen-thueringen saalfeld-saale sonneberg weimar""".split(), "TH"),
    # Ausland
    **dict.fromkeys("innsbruck linz salzburg steiermark wien".split(), "A:AT"),
    "brussel-bruxelles": "A:BE",
    **dict.fromkeys("basel chur interlaken matterhorn schaffhausen zuerich zuerichsee".split(), "A:CH"),
    **dict.fromkeys("kbenhavn arhus".split(), "A:DK"),
    **dict.fromkeys("forbach-lorraine paris".split(), "A:FR"),
    **dict.fromkeys("amsterdam arnhem".split(), "A:NL"),
    # ueberregional (mehrere Laender / ganz Deutschland / Person)
    **dict.fromkeys("bundesrepublik-deutschland europa-europe martin-luther spree".split(), "X"),
}

# Label-Positionen (lon, lat) fuer Laender, deren Flaechenschwerpunkt ungeschickt liegt;
# "out": Label ausserhalb mit Fuehrungslinie zum Schwerpunkt
LABEL_FIX = {
    "BB": {"pos": (13.95, 52.05)},
    "NI": {"pos": (9.55, 52.75)},
    "HH": {"pos": (10.95, 53.80), "out": True},
    "HB": {"pos": (8.05, 53.33), "out": True},
    "BE": {"pos": (13.40, 52.51)},
    "SL": {"pos": (6.95, 49.38)},
    "SH": {"pos": (9.75, 54.25)},
    "HE": {"pos": (9.0, 50.6)},
    "BW": {"pos": (9.1, 48.55)},
}

W = 400.0              # Breite des viewBox
PAD = 6.0
LAT0 = 51.2            # Bezugsbreite fuer die Projektion
KX = math.cos(math.radians(LAT0))
TOL = 0.55             # Douglas-Peucker-Toleranz in px
MIN_AREA = 6.0         # kleinere Inseln (px^2) weglassen


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * (px - ax) - dx * (py - ay)) / L
            if d > best:
                best, bi = d, i
        if best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def area(r):
    return 0.5 * sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))


def centroid(r):
    A = area(r) or 1e-9
    cx = cy = 0.0
    for i in range(len(r)):
        x0, y0 = r[i - 1]; x1, y1 = r[i]
        c = x0 * y1 - x1 * y0
        cx += (x0 + x1) * c; cy += (y0 + y1) * c
    return cx / (6 * A), cy / (6 * A)


def main(src):
    gj = json.load(io.open(src, encoding="utf-8"))
    feats = []
    for f in gj["features"]:
        code = f["properties"]["id"].split("-")[1]
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        feats.append((code, polys))

    lons = [p[0] for _, ps in feats for poly in ps for ring in poly for p in ring]
    lats = [p[1] for _, ps in feats for poly in ps for ring in poly for p in ring]
    x0, x1 = min(lons) * KX, max(lons) * KX
    y0, y1 = min(lats), max(lats)
    s = (W - 2 * PAD) / (x1 - x0)
    H = round((y1 - y0) * s + 2 * PAD)

    def proj(lon, lat):
        return (PAD + (lon * KX - x0) * s, PAD + (y1 - lat) * s)

    out = []
    for code, polys in sorted(feats):
        d, best = [], (0, None)
        for poly in polys:
            for k, ring in enumerate(poly):
                pts = [proj(*p) for p in ring]
                # geschlossenen Ring am entferntesten Punkt teilen, sonst kollabiert DP
                m = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
                r = dp(pts[:m + 1], TOL)[:-1] + dp(pts[m:], TOL)
                if len(r) < 4 or abs(area(r)) < MIN_AREA:
                    continue
                if k == 0 and abs(area(r)) > best[0]:
                    best = (abs(area(r)), r)
                d.append("M" + "L".join("%.1f,%.1f" % p for p in r[:-1]) + "Z")
        fix = LABEL_FIX.get(code, {})
        cx, cy = centroid(best[1])
        lx, ly = proj(*fix["pos"]) if "pos" in fix else (cx, cy)
        item = {"code": code, "name": NAMES[code], "d": "".join(d),
                "lx": round(lx, 1), "ly": round(ly, 1)}
        if fix.get("out"):
            item["ax"], item["ay"] = round(cx, 1), round(cy, 1)
        out.append(item)

    # Zuordnung gegen data.js pruefen
    ids = re.findall(r'^  "id": "([^"]+)"', io.open(os.path.join(root, "data.js"), encoding="utf-8").read(), re.M)
    missing = [i for i in ids if i not in LAND]
    extra = [i for i in LAND if i not in ids]
    if missing or extra:
        sys.exit("Zuordnung unvollstaendig. Fehlend: %s  Unbekannt: %s" % (missing, extra))

    js = ("// Automatisch generiert von tools/make_laender.py - nicht von Hand bearbeiten.\n"
          "// Umrisse: deutschlandGeoJSON (isellsoap), vereinfacht. Zuordnung: Namensgeber.\n"
          "const LAENDER_MAP = " + json.dumps({"w": W, "h": H, "laender": out}, ensure_ascii=False) + ";\n"
          "const AUSLAND = " + json.dumps(AUSLAND, ensure_ascii=False) + ";\n"
          "const LAND_OF = " + json.dumps({i: LAND[i] for i in ids}, ensure_ascii=False) + ";\n")
    io.open(os.path.join(root, "laender.js"), "w", encoding="utf-8", newline="\n").write(js)
    print("laender.js geschrieben: %d Laender, %d Zuordnungen, %.1f KB, viewBox %dx%d"
          % (len(out), len(ids), len(js.encode("utf-8")) / 1024, W, H))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "laender.geo.json")
