"""Régénère sites/contours.js depuis la couche des sites gérés du CEN Corse.

    py sites/maj-contours.py <couche.shp> <table.csv> [--prive <fichier.geojson>]

- <couche.shp> : contours, avec le champ SITE_CEN (code du site)
- <table.csv>  : table de la même couche (séparateur « ; », cp1252), champs id_site_cen et non_diffusion

Les sites marqués non_diffusion = 1 ne sont JAMAIS écrits dans contours.js, qui est public.
Avec --prive, leurs contours partent dans un fichier à part, à garder hors du dépôt : la carte
sait l'ouvrir dans le navigateur, sans rien envoyer en ligne.

Dépendances : geopandas, pandas.
"""
import argparse
import json
import pathlib

import geopandas as gpd
import pandas as pd
import shapely

ICI = pathlib.Path(__file__).resolve().parent


def entite(ligne):
    geom = shapely.set_precision(ligne.geometry, 1e-5)  # environ 1 m
    return {
        "type": "Feature",
        "properties": {"code": ligne.SITE_CEN, "surface_ha": round(ligne.ha, 2)},
        "geometry": shapely.geometry.mapping(geom),
    }


def main():
    p = argparse.ArgumentParser()
    p.add_argument("couche")
    p.add_argument("table")
    p.add_argument("--prive")
    a = p.parse_args()

    g = gpd.read_file(a.couche)
    g["ha"] = g.to_crs(2154).area / 1e4
    g = g.to_crs(4326)
    t = pd.read_csv(a.table, sep=";", encoding="cp1252", dtype=str)
    marque = dict(zip(t["id_site_cen"], t["non_diffusion"]))

    inconnus = sorted(set(g.SITE_CEN) - set(marque))
    if inconnus:
        raise SystemExit(f"Sites absents de la table, diffusion inconnue : {inconnus}")

    # Vide ou 0 : diffusable. Toute autre valeur : on ne publie pas.
    prive = g.SITE_CEN.map(lambda c: pd.notna(marque[c]) and marque[c].strip() not in ("", "0"))

    def collection(df):
        return {"type": "FeatureCollection", "features": [entite(l) for l in df.itertuples()]}

    texte = json.dumps(collection(g[~prive]), ensure_ascii=False, separators=(",", ":"))
    texte = texte.replace('{"type":"Feature",', '\n{"type":"Feature",')
    (ICI / "contours.js").write_text(
        "/* Généré par maj-contours.py, ne pas modifier à la main. WGS84, précision 1 m. */\n"
        f"window.CEN_CONTOURS = {texte};\n",
        encoding="utf-8",
    )
    print(f"contours.js : {(~prive).sum()} sites")
    print(f"non diffusés, laissés de côté : {', '.join(g.SITE_CEN[prive])}")
    if a.prive:
        pathlib.Path(a.prive).write_text(json.dumps(collection(g[prive]), ensure_ascii=False), encoding="utf-8")
        print(f"contours non diffusés : {a.prive}")


if __name__ == "__main__":
    main()
