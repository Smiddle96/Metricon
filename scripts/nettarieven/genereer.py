#!/usr/bin/env python3
"""Nettarieven regionale netbeheerders elektriciteit uit de tarievenbladen van de ACM.

Bron: per netbeheerder en jaar publiceert de ACM bij het tarievenbesluit een
Excel-bestand "tarievenblad-<netbeheerder>-elektriciteit-<jaar>.xlsx" met de
maximale transporttarieven per netvlak. Dit script haalt die bestanden op (in
het geheugen, er wordt niets opgeslagen), leest de transporttarieven en de
deelmarktgrenzen uit en schrijft src/lib/netkosten/tarieven-data.ts.

Alleen de Python-standaardbibliotheek, zodat het overal draait:
    python3 scripts/nettarieven/genereer.py            # alle jaren
    python3 scripts/nettarieven/genereer.py --tot 2028 # nieuw jaar erbij

Een nieuw jaar toevoegen: --tot verhogen en het script opnieuw draaien. Het
publicatiepad van de ACM wordt per bestand opgezocht op de besluitpagina.
"""
import argparse, io, json, re, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ACM = "https://www.acm.nl"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
RNS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"

# code in de app -> (slug bij de ACM, weergavenaam, jaren)
NETBEHEERDERS = {
    "liander": ("liander", "Liander", None),
    "enexis": ("enexis", "Enexis", None),
    "stedin": ("stedin", "Stedin", None),
    "westland": ("westland", "Westland Infra", None),
    "coteq": ("coteq", "Coteq", None),
    "rendo": ("rendo", "RENDO", None),
    "enduris": ("enduris", "Enduris", (2020, 2021)),  # sinds 2022 onderdeel van Stedin
}


def haal(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Metricon nettarieven"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def zoek_bestand(slug: str, jaar: int) -> str | None:
    """Pad van het tarievenblad op de besluitpagina van de ACM."""
    try:
        html = haal(f"{ACM}/nl/publicaties/tarievenbesluit-{slug}-elektriciteit-{jaar}").decode("utf-8", "replace")
        m = re.search(r'href="([^"]*tarievenblad[^"]*\.xlsx)"', html)
        if m:
            return m.group(1)
    except Exception:
        pass
    # Soms staat het bestand niet als link op de pagina; probeer het vaste pad.
    pad = f"/system/files/documents/tarievenblad-{slug}-elektriciteit-{jaar}.xlsx"
    try:
        haal(ACM + pad)
        return pad
    except Exception:
        return None


# ---------------------------------------------------------------- xlsx lezen
def kolom(ref: str) -> int:
    n = 0
    for ch in re.match(r"[A-Z]+", ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1


def lees_bladen(data: bytes) -> list[tuple[str, list[list]]]:
    z = zipfile.ZipFile(io.BytesIO(data))
    gedeeld = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            gedeeld.append("".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    doel = {r.get("Id"): r.get("Target") for r in rels}
    bladen = []
    for s in wb.find("m:sheets", NS):
        pad = doel[s.get(RNS)].lstrip("/")
        pad = pad if pad.startswith("xl/") else "xl/" + pad
        rijen = []
        for row in ET.fromstring(z.read(pad)).iter(f"{{{NS['m']}}}row"):
            cellen = {}
            for c in row.findall("m:c", NS):
                t, v = c.get("t"), c.find("m:v", NS)
                if t == "inlineStr":
                    waarde = "".join(x.text or "" for x in c.iter(f"{{{NS['m']}}}t"))
                elif v is None:
                    continue
                elif t == "s":
                    waarde = gedeeld[int(v.text)]
                elif t in ("str", "e"):
                    waarde = v.text
                elif t == "b":
                    waarde = v.text == "1"
                else:
                    waarde = float(v.text)
                    if waarde.is_integer():
                        waarde = int(waarde)
                cellen[kolom(c.get("r"))] = waarde
            if cellen:
                rijen.append([cellen.get(i) for i in range(max(cellen) + 1)])
        bladen.append((s.get("name"), rijen))
    return bladen


# ---------------------------------------------------------------- uitlezen
def netvlak(sectie: str) -> str | None:
    s = re.sub(r"\s+", " ", sectie)
    zes = "600" if "600 uur" in s else ""
    if "HS (110-150" in s: return "HS" + zes
    if "TS (25-50" in s: return "TS" + zes
    if "Trafo HS+TS/MS" in s: return "HSMS" + zes
    if "MS (1-20 kV) - Transport" in s or "MS-Transport" in s: return "MST"
    if "MS (1-20 kV) - Distributie" in s: return "MSD"
    if "MS (1-20 kV)" in s: return "MS"
    if "Trafo MS/LS" in s: return "MSLS"
    if s.startswith("Afnemers LS"): return "LS"
    return None


def component(regel: str, eenheid: str) -> str | None:
    r = regel.lower()
    if r.startswith("vastrecht"): return "vastrecht"          # EUR/jaar
    if "gecontracteerd" in r: return "kwContract"             # EUR/kW/jaar
    if "kw max" in r and "week" in eenheid: return "kwMaxWeek"  # EUR/kW/week
    if "kw max" in r: return "kwMax"                          # EUR/kW/maand
    if "kwh" in r and "laag" in r: return "kwhLaag"           # EUR/kWh
    if "kwh" in r: return "kwhNormaal"                        # EUR/kWh
    return None


def transporttarieven(rijen: list[list]) -> dict:
    tcol = ucol = None
    sectie, blok, uit = None, None, {}
    for cellen in rijen:
        if tcol is None and "Tarief" in cellen and "Eenheid" in cellen:
            tcol = cellen.index("Tarief")
            ucol = min((i for i, c in enumerate(cellen) if c == "Eenheid"), key=lambda i: abs(i - tcol))
            continue
        tekst = [c for c in cellen if isinstance(c, str) and c.strip()]
        if not tekst:
            continue
        label = tekst[0].strip()
        if label.startswith("Rekenvol"):
            blok = "anders" if re.search(r"Aansluit|Eenmalig|Periodiek", label) else "transport"
            continue
        if blok != "transport" or tcol is None:
            continue
        eenheid = cellen[ucol] if ucol < len(cellen) else None
        if not (isinstance(eenheid, str) and eenheid.startswith("EUR")):
            if not re.match(r"^[A-D]\. |^\(", label):
                sectie = label
            continue
        tarief = cellen[tcol] if tcol < len(cellen) else None
        nv, comp = netvlak(sectie or ""), component(label, eenheid)
        if nv and comp and isinstance(tarief, (int, float)):
            uit.setdefault(nv, {})[comp] = round(float(tarief), 6)
    # Lege sjabloonregels (alle tarieven 0) vallen weg.
    uit = {nv: c for nv, c in uit.items() if any(v != 0 for v in c.values())}
    # "MS en MS-Distributie" is één deelmarkt: zonder aparte MS-regel geldt de distributieregel.
    if "MSD" in uit and "MS" not in uit:
        uit["MS"] = uit.pop("MSD")
    uit.pop("MSD", None)
    return uit


def deelmarktgrenzen(rijen: list[list]) -> dict:
    uit = {}
    for cellen in rijen:
        tekst = [str(c).strip() for c in cellen if c is not None and str(c).strip()]
        if len(tekst) == 2 and tekst[0].startswith("Afnemers"):
            nv = netvlak(tekst[0].replace("MS-Transport", "- Transport").replace("MS en MS-Distributie", ""))
            grens = re.sub(r"\s+", " ", tekst[1])
            if nv and not re.fullmatch(r"(?i)n\.?v\.?t\.?|ingaande 2009 n\.v\.t\.", grens):
                uit.setdefault(nv, grens)
    return uit


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--van", type=int, default=2020)
    ap.add_argument("--tot", type=int, default=2027)
    ap.add_argument("--uit", default=str(Path(__file__).resolve().parents[2] / "src/lib/netkosten/tarieven-data.ts"))
    a = ap.parse_args()

    tarieven, grenzen, bronnen = {}, {}, {}
    for code, (slug, naam, jaren) in NETBEHEERDERS.items():
        for jaar in range(a.van, a.tot + 1):
            if jaren and not (jaren[0] <= jaar <= jaren[1]):
                continue
            pad = zoek_bestand(slug, jaar)
            if not pad:
                print(f"  geen tarievenblad: {naam} {jaar}", file=sys.stderr)
                continue
            bladen = lees_bladen(haal(ACM + pad))
            t = transporttarieven(bladen[0][1])
            if not t:
                print(f"  geen tarieven gelezen: {naam} {jaar}", file=sys.stderr)
                continue
            tarieven.setdefault(code, {})[jaar] = t
            bronnen.setdefault(code, {})[jaar] = ACM + pad
            g = next((deelmarktgrenzen(r) for n, r in bladen if "grenzen" in n.lower()), {})
            if g:
                grenzen[code] = {"jaar": jaar, "grenzen": g}
            print(f"  {naam} {jaar}: {', '.join(sorted(t))}", file=sys.stderr)

    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    Path(a.uit).write_text(
        "// Gegenereerd door scripts/nettarieven/genereer.py. Niet met de hand wijzigen.\n"
        "// Bron: tarievenbladen bij de tarievenbesluiten elektriciteit van de ACM (maximale\n"
        "// transporttarieven per netvlak, excl. btw). Eenheden: vastrecht EUR/jaar,\n"
        "// kwContract EUR/kW/jaar, kwMax EUR/kW/maand, kwMaxWeek EUR/kW/week, kwh EUR/kWh.\n\n"
        'import type { NetbeheerderCode, Netvlak, Tariefset } from "./typen";\n\n'
        f"export const NAMEN: Record<NetbeheerderCode, string> = {js({k: v[1] for k, v in NETBEHEERDERS.items()})};\n\n"
        f"export const TARIEVEN: Partial<Record<NetbeheerderCode, Record<number, Partial<Record<Netvlak, Tariefset>>>>> = {js(tarieven)};\n\n"
        f"export const GRENZEN: Partial<Record<NetbeheerderCode, {{ jaar: number; grenzen: Partial<Record<Netvlak, string>> }}>> = {js(grenzen)};\n\n"
        f"export const BRONNEN: Partial<Record<NetbeheerderCode, Record<number, string>>> = {js(bronnen)};\n",
        encoding="utf-8",
    )
    print(f"Geschreven: {a.uit}", file=sys.stderr)


if __name__ == "__main__":
    main()
