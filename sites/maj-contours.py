"""Régénère sites/contours.js et les exports SIG depuis la couche du foncier géré par le CEN Corse.

    py sites/maj-contours.py <foncier_cen_corse.gpkg>

La couche a un polygone par site et un champ « code » (celui de sites.js). Pour ajouter ou corriger
un site : modifier la couche dans QGIS, compléter la fiche dans sites.js, puis relancer ce script.

Calculs, refaits à chaque passage :
- surface géodésique sur l'ellipsoïde GRS80 (le Lambert-93 surestime les surfaces d'environ 0,4 % en Corse) ;
- surface par commune (contours de geo.api.gouv.fr) ;
- part du site en Natura 2000, en arrêté de protection de biotope et en ZNIEFF (couches INPN de la Géoplateforme).

Exports, dans sites/export/ : sites-cen-corse.gpkg et sites-cen-corse-shp.zip, avec deux couches chacun,
sites_en_gestion et sites_hors_gestion. Contours non simplifiés, en Lambert-93 (EPSG:2154) ; attributs tirés de sites.js.
Pour refaire seulement les exports après une retouche des fiches :

    py sites/maj-contours.py <foncier_cen_corse.gpkg> --exports

Dépendances : geopandas, pandas, pyproj. Il faut une connexion internet, sauf avec --exports.
"""
import http.client
import io
import json
import pathlib
import re
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile

import geopandas as gpd
import pandas as pd
import shapely
from pyproj import Geod

ICI = pathlib.Path(__file__).resolve().parent
GRS80 = Geod(ellps="GRS80")
ZONAGES = [  # couche INPN, libellé, préfixe de la fiche INPN
    ("patrinat_sic:sic", "Natura 2000 (ZSC)", "site/natura2000/"),
    ("patrinat_zps:zps", "Natura 2000 (ZPS)", "site/natura2000/"),
    ("patrinat_apb:apb", "Arrêté de protection de biotope", "espace/protege/"),
    ("patrinat_znieff1:znieff1", "ZNIEFF 1", "zone/znieff/"),
    ("patrinat_znieff2:znieff2", "ZNIEFF 2", "zone/znieff/"),
]

# Noms écrits en capitales ou sans accents à l'INPN
NOMS = {
    "940030996": "Zone humide et plage du Rizzanese, plage de Portigliolo",
    "940031016": "Plages de Cala Piscona, Cappiciolo et de Campitella",
    "940014122": "Station d'Anchusa crispa de la baie de Canella",
    "940030815": "Stations botaniques de l'anse de Favone",
    "940030580": "Digue d'Aspretto",
    "940004224": "Crêtes et hauts versants du massif de Bavella",
    "940004247": "Crêtes et hauts versants asylvatiques du massif de l'Incudine",
    "940030848": "Stations à Silene velutina et à Rouya polygama du golfe de Porto-Vecchio",
    "940004101": "Suberaie et stations à Tortue d'Hermann de Porto-Vecchio",
    "940004086": "Étang et zone humide de Diana",
    "940004095": "Étang et zone humide d'Arasu",
    "940030776": "Îles de Pinarellu et Roscana",
    "940031087": "Agrosystème d'Afa-Appietto",
    "FR3800914": "Embouchure du Rizzanese",
    "FR3800579": "Îlots de Stagnolu et Ziglione",
    "FR3800540": "Îlot de Cornuta",
    "FR3800580": "Îlot de Roscana",
    "FR9400604": "Station d'Anchusa crispa de Cannella",
}


def lire(url, essais=5):
    for n in range(essais):  # le service de l'IGN coupe parfois les grosses réponses
        try:
            with urllib.request.urlopen(url, timeout=180) as r:
                return gpd.read_file(io.BytesIO(r.read()))
        except (http.client.IncompleteRead, OSError):
            if n == essais - 1:
                raise
            time.sleep(3)


def zonage(couche):
    q = {
        "SERVICE": "WFS", "VERSION": "2.0.0", "REQUEST": "GetFeature", "TYPENAMES": couche, "count": 5000,
        "outputFormat": "application/json", "srsName": "EPSG:2154", "BBOX": "41.3,8.5,43.1,9.7,urn:ogc:def:crs:EPSG::4326",
    }
    g = lire("https://data.geopf.fr/wfs/ows?" + urllib.parse.urlencode(q)).set_crs(2154, allow_override=True)
    g["geometry"] = g.geometry.make_valid()
    return g


def communes():
    url = "https://geo.api.gouv.fr/departements/{}/communes?format=geojson&geometry=contour&fields=nom,code"
    g = pd.concat([lire(url.format(d)) for d in ("2A", "2B")], ignore_index=True)
    return g.set_crs(4326, allow_override=True).to_crs(2154)


def hectares(geom_wgs84):
    return abs(GRS80.geometry_area_perimeter(geom_wgs84)[0]) / 1e4


def lire_js(nom):
    """Objet JavaScript affecté à window.… dans sites.js ou contours.js."""
    texte = (ICI / nom).read_text(encoding="utf-8")
    chaine = r'"(?:\\.|[^"\\])*"'
    texte = re.sub(chaine + r"|/\*.*?\*/", lambda m: m[0] if m[0][0] == '"' else "", texte, flags=re.S)
    texte = re.sub(chaine + r"|(\w+)\s*:", lambda m: f'"{m[1]}":' if m[1] else m[0], texte)
    return json.loads(texte[texte.index("{"):texte.rindex("}") + 1])


def exporter(l93):
    """Écrit le GeoPackage et le Shapefile zippé. Noms de champs de dix caractères au plus, pour le .shp."""
    donnees = lire_js("sites.js")
    projets = {p["id"]: p["titre"] for p in donnees["projets"]}
    calculs = {f["properties"]["code"]: f["properties"] for f in lire_js("contours.js")["features"]}
    cadres = {
        "convention": "convention de gestion", "dpm": "occupation du domaine public maritime",
        "ore": "obligation réelle environnementale", "inconnu": "à préciser",
    }
    formes = dict(zip(l93.code, l93.geometry))
    lignes = []
    for s in donnees["sites"]:
        c = calculs[s["code"]]
        forme = formes[s["code"]]
        lignes.append({
            "code": s["code"],
            "nom": s["nom"],
            "statut": donnees["statuts"][s["statut"]]["court"] if "statut" in s else "en gestion",
            "commune": ", ".join(n for n, _ in c["communes"]),
            "projet": projets[s["projet"]],
            "milieu": s["milieu"],
            "cadre": cadres[s["maitrise"]],
            "debut": s.get("debut"),
            "fin": s.get("fin"),
            "surf_ha": c["ha"],
            "decl_ha": s["declaree"],
            "prot_pct": round(100 * c["protege"]),
            "znieff_pct": round(100 * c["inventorie"]),
            "a_verifier": s.get("averifier"),
            "geometry": forme if forme.geom_type == "MultiPolygon" else shapely.MultiPolygon([forme]),
        })
    g = gpd.GeoDataFrame(lignes, crs=2154).astype({"debut": "Int32", "fin": "Int32", "prot_pct": "int32", "znieff_pct": "int32"})
    couches = {"sites_en_gestion": g[g.statut == "en gestion"], "sites_hors_gestion": g[g.statut != "en gestion"]}

    dossier = ICI / "export"
    dossier.mkdir(exist_ok=True)
    gpkg = dossier / "sites-cen-corse.gpkg"
    gpkg.unlink(missing_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for nom, couche in couches.items():
            couche.to_file(gpkg, layer=nom, driver="GPKG", engine="pyogrio")
            couche.to_file(pathlib.Path(tmp) / f"{nom}.shp", encoding="UTF-8", engine="pyogrio")
        with zipfile.ZipFile(dossier / "sites-cen-corse-shp.zip", "w", zipfile.ZIP_DEFLATED) as z:
            for f in sorted(pathlib.Path(tmp).iterdir()):
                z.write(f, f.name)
    print("export : " + ", ".join(f"{nom} ({len(c)} sites, {c.surf_ha.sum():.1f} ha)" for nom, c in couches.items()))


def main():
    options = sys.argv[2:]
    if len(sys.argv) < 2 or options not in ([], ["--exports"]):
        raise SystemExit(__doc__)
    sites = gpd.read_file(sys.argv[1])
    assert sites.code.is_unique, "Un seul polygone (ou multipolygone) par code"
    l93 = sites.to_crs(2154)
    l93["geometry"] = l93.geometry.make_valid()
    if options:
        return exporter(l93)
    wgs = l93.to_crs(4326)
    com = communes()
    couches = [(nom, pre, zonage(c)) for c, nom, pre in ZONAGES]

    entites = []
    for code, plan, sphere in zip(l93.code, l93.geometry, wgs.geometry):
        ha = hectares(sphere)

        # Un site de bord de mer déborde des limites communales : le reste va à la commune la plus proche
        parts = {}
        for c in com[com.intersects(plan)].itertuples():
            parts[c.nom] = plan.intersection(c.geometry).area / plan.area
        if not parts:
            parts[com.loc[com.distance(plan).idxmin(), "nom"]] = 1.0
        parts = {n: p for n, p in parts.items() if p >= 0.01 or len(parts) == 1}
        total = sum(parts.values())
        liste = sorted(([n, round(ha * p / total, 3)] for n, p in parts.items()), key=lambda x: -x[1])

        zones, forts, inventaires = [], [], []
        for nom, prefixe, g in couches:
            for z in g[g.intersects(plan)].itertuples():
                inter = plan.intersection(z.geometry)
                part = 100 * inter.area / plan.area
                if part < 1:
                    continue
                identifiant = z.id_mnhn
                zones.append([prefixe + str(identifiant), NOMS.get(str(identifiant), z.nom_site.strip()), nom, round(part)])
                (inventaires if "ZNIEFF" in nom else forts).append(inter)
        fort = shapely.union_all(forts) if forts else shapely.Polygon()
        tout = shapely.union_all(forts + inventaires) if forts + inventaires else shapely.Polygon()
        entites.append({
            "type": "Feature",
            "properties": {
                "code": code,
                "ha": round(ha, 4),
                "communes": liste,
                "zonages": zones,
                "protege": round(fort.area / plan.area, 4),
                "inventorie": round((tout.area - fort.area) / plan.area, 4),
            },
            "geometry": shapely.geometry.mapping(
                shapely.set_precision(gpd.GeoSeries([plan.simplify(0.3)], crs=2154).to_crs(4326).iloc[0], 1e-6)
            ),
        })
        print(f"{code:6} {ha:9.3f} ha  {', '.join(n for n, _ in liste):40} "
              f"protégé {fort.area / plan.area:4.0%}  ZNIEFF seule {(tout.area - fort.area) / plan.area:4.0%}")

    texte = json.dumps({"type": "FeatureCollection", "features": entites}, ensure_ascii=False, separators=(",", ":"))
    texte = texte.replace('{"type":"Feature",', '\n{"type":"Feature",')
    (ICI / "contours.js").write_text(
        "/* Généré par maj-contours.py, ne pas modifier à la main. WGS84 ; surfaces géodésiques en hectares. */\n"
        f"window.CEN_CONTOURS = {texte};\n",
        encoding="utf-8",
    )
    print(f"contours.js : {len(entites)} sites, {sum(e['properties']['ha'] for e in entites):.1f} ha")
    exporter(l93)


if __name__ == "__main__":
    main()
