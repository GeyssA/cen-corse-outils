"""Régénère sites/lieux.js, l'index des noms de lieux de Corse utilisé par la recherche de la carte.

    py sites/maj-lieux.py

Source : couche « toponymie » de la BD TOPO (IGN, licence ouverte), lue sur la Géoplateforme, et communes de
geo.api.gouv.fr. Un lieu garde toutes ses graphies (IGN, cadastre, Base Adresse Nationale, mairies) : on le
retrouve sous n'importe laquelle. À relancer une ou deux fois par an ; aucune donnée du CEN n'y figure.

Dépendance : shapely. Il faut une connexion internet.
"""
import collections
import datetime
import http.client
import json
import math
import pathlib
import re
import time
import unicodedata
import urllib.parse
import urllib.request

import shapely
from shapely.geometry import shape

ICI = pathlib.Path(__file__).resolve().parent
PAGE = 5000

# Couches où lire le nom avec ses majuscules et son importance (1, majeure, à 6)
CLASSES = [
    "zone_d_habitation", "lieu_dit_non_habite", "detail_orographique", "cours_d_eau", "zone_d_activite_ou_d_interet",
    "detail_hydrographique", "itineraire_autre", "construction_lineaire", "construction_ponctuelle",
    "construction_surfacique", "equipement_de_transport", "parc_ou_reserve", "foret_publique", "plan_d_eau",
    "route_numerotee_ou_nommee", "cimetiere", "transport_par_cable", "aerodrome",
]
IGNOREES = {"Liaison maritime", "Siège d'EPCI", "Carrefour"}

# Libellés à réécrire ; sinon, la nature détaillée quand elle existe, ou la nature
LIBELLES = {
    "Lieu-dit habité": "Lieu-dit", "Lieu-dit non habité": "Lieu-dit", "Quartier urbain": "Quartier", "Ile": "Île",
    "Culte chrétien": "Lieu de culte", "Grange": "Grange ou bergerie", "Civil": "Cimetière", "Militaire": "Cimetière militaire",
    "Militaire étranger": "Cimetière militaire", "Construction": "Construction ancienne", "Science": "Centre de recherche",
    "Site inscrit au titre de la Directive Habitats": "Natura 2000 (ZSC)",
    "Site inscrit au titre de la Directive Oiseaux": "Natura 2000 (ZPS)",
    "Terrain du Conservatoire du Littoral": "Conservatoire du littoral", "Autre forêt publique": "Forêt publique",
    "Itinéraire de randonnée pédestre": "Randonnée", "Route nommée": "Route", "Retenue-barrage": "Retenue",
    "Site acquis ou assimilé des conservatoires d'espaces naturels": "Site d'un conservatoire d'espaces naturels",
    "Bien inscrit sur la liste du patrimoine mondial de l'UNESCO": "Patrimoine mondial de l'UNESCO",
    "Autre établissement d'enseignement": "Enseignement", "Autre service déconcentré de l'Etat": "Service de l'État",
    "Administration centrale de l'Etat": "Service de l'État", "Autre équipement sportif": "Équipement sportif",
    "Divers public ou administratif": "Service public", "Internationale": "Aérodrome", "Nationale": "Aérodrome",
    "Voile": "Club de voile", "Canoë-kayak": "Club de canoë-kayak", "Vierge": "Statue de la Vierge",
    "Centrale photovoltaïque sol ou agrivoltaïque": "Centrale photovoltaïque", "Plate-forme de treuil": "Site de vol libre",
    "Aire de décollage": "Site de vol libre", "Centre de première intervention": "Caserne de pompiers",
    "Centre de secours": "Caserne de pompiers", "Centre de secours principal": "Caserne de pompiers",
    "Bloc rocheux isolé": "Rochers", "Pont isolé": "Pont", "Enseignement primaire": "École", "Aire naturelle": "Camping",
}
GARDER_NATURE = {"Réserve de biosphère", "Construction ponctuelle"}  # nature plus claire que la nature détaillée

# Nature : rang dans les résultats (10 = en tête) et zoom d'arrivée. Le reste : rang 3, zoom 17.
RANGS = [
    (9, 15, "Plage|Île|Presqu'île|Lagune|Lac"),
    (8, 15, "Baie|Cap|Marais|Récif|Isthme|Col|Sommet|Pic|Montagne|Gorge|Cirque|Cascade|Grotte|Retenue|Barrage|Plaine|Embouchure|Dépression"),
    (7, 16, "Lieu-dit"),
    (7, 14, "Réserve naturelle de Corse|Conservatoire du littoral|Site Ramsar|Site d'un conservatoire d'espaces naturels"),
    (6, 14, "Cours d'eau|Vallée|Crête|Versant|Rochers|Escarpement|Espace maritime"),
    (6, 16, "Quartier|Tour|Phare|Refuge gardé|Refuge non gardé|Abri de montagne|Port de plaisance|Port de commerce|Port|Fort|Citadelle|Sémaphore|Point d'eau|Source|Source captée|Dolmen|Menhir"),
    (5, 13, "Natura 2000 (ZSC)|Natura 2000 (ZPS)|Arrêté de protection de biotope|Forêt publique|Bois|Réserve biologique intégrale|Réserve biologique dirigée"),
    (5, 17, "Chapelle|Église|Couvent|Cathédrale|Ruines|Tour ruinée|Église ruinée|Pont|Fontaine|Grange ou bergerie|Bergerie|Lieu de culte"),
    (3, 12, "Parc naturel régional|Réserve de biosphère|Patrimoine mondial de l'UNESCO"),
    (2, 14, "Randonnée|Sentier de découverte|Route"),
    (2, 17, "Résidence|Immeuble|Lotissement"),
]
RANG = {n: (r, z) for r, z, noms in RANGS for n in noms.split("|")}

PETITS = set("a à u i e o di da de du des d la le les l lu li et en sur sous aux au in ou dell all".split())


def ouvrir(url, essais=5):
    for n in range(essais):  # le service de l'IGN coupe parfois les grosses réponses
        try:
            with urllib.request.urlopen(url, timeout=45) as r:
                return r.read()
        except (http.client.IncompleteRead, OSError):
            if n == essais - 1:
                raise
            time.sleep(3)


def wfs(couche, tri, champs=None):
    debut = 0
    while True:
        q = {
            "SERVICE": "WFS", "VERSION": "2.0.0", "REQUEST": "GetFeature", "TYPENAMES": "BDTOPO_V3:" + couche,
            "COUNT": PAGE, "STARTINDEX": debut, "SORTBY": tri, "OUTPUTFORMAT": "application/json",
            "SRSNAME": "EPSG:4326", "BBOX": "41.3,8.4,43.1,9.7,urn:ogc:def:crs:EPSG::4326",
        }
        if champs:
            q["PROPERTYNAME"] = champs  # sans les géométries, lourdes et inutiles ici
        page = json.loads(ouvrir("https://data.geopf.fr/wfs/ows?" + urllib.parse.urlencode(q)))["features"]
        yield from page
        debut += PAGE
        if len(page) < PAGE:
            return


def cle(nom):
    """Forme de comparaison, la même idée que plier() dans recherche-lieux.js : sans accent, variantes corses réunies."""
    s = unicodedata.normalize("NFD", nom.lower().replace("œ", "oe"))
    s = re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c)))
    s = re.sub(r"gh?j|gh", "g", s).replace("chj", "ch").replace("j", "i").replace("o", "u")
    s = re.sub(r"([a-z])\1", r"\1", s)
    s = re.sub(r"(g|ch)i(?=[aeu])", r"\1", s)  # Aghione, Aghjone ; Vecchio, Vechju
    return " ".join(m for m in s.split() if m not in PETITS and m != "ld")


def majuscules(nom):
    """Les graphies secondaires n'existent qu'en minuscules."""
    def mot(m):
        return m[0] if m.start() and m[0] in PETITS else m[0][0].upper() + m[0][1:]
    return re.sub(r"[^\W\d_]+", mot, nom)


def libelle(p):
    nature = p["nature_de_l_objet"] or p["classe_de_l_objet"]
    detail = p["nature_detaillee_de_l_objet"]
    n = detail if detail and nature not in GARDER_NATURE else nature
    if nature == "Construction" and n == "Porte":
        n = nature
    return re.sub(r"^E(?=glise|cole|tablissement|comusée|coulement)", "É", LIBELLES.get(n, n))


def metres(x, y):
    """Plan local, en mètres : assez juste pour des distances de quelques centaines de mètres."""
    return x * 111320 * math.cos(math.radians(42.2)), y * 111130


def communes():
    url = "https://geo.api.gouv.fr/departements/{}/communes?format=geojson&geometry=contour&fields=nom,code,mairie"
    return [f for d in ("2A", "2B") for f in json.loads(ouvrir(url.format(d)))["features"]]


def main():
    noms = {}
    for c in CLASSES:
        avec_rang = c not in ("itineraire_autre", "parc_ou_reserve", "route_numerotee_ou_nommee", "aerodrome")
        for f in wfs(c, "cleabs", "cleabs,toponyme" + (",importance" if avec_rang else "")):
            p = f["properties"]
            if p.get("toponyme"):
                noms[p["cleabs"]] = (" ".join(p["toponyme"].strip(" |'").split()), int(p.get("importance") or 6))
    print(f"{len(noms)} objets nommés")

    objets = {}
    for f in wfs("toponymie", "cleabs_de_l_objet"):
        p = f["properties"]
        graphie = " ".join((p["graphie_du_toponyme"] or "").strip(" |'").split())
        if not graphie or p["nature_de_l_objet"] in IGNOREES or not f["geometry"]:
            continue
        o = objets.setdefault(p["cleabs_de_l_objet"], {"graphies": [], "nature": libelle(p), "xy": f["geometry"]["coordinates"][:2]})
        o["graphies"].insert(0 if p["statut_du_toponyme"] == "Validé" else len(o["graphies"]), graphie)
    print(f"{len(objets)} lieux, {sum(len(o['graphies']) for o in objets.values())} graphies")

    com = communes()
    contours = [shapely.transform(shape(f["geometry"]), lambda c: c * metres(1, 1)) for f in com]
    noms_com = [f["properties"]["nom"] for f in com]
    ids = sorted(objets)
    points = [shapely.Point(metres(*objets[i]["xy"])) for i in ids]
    # Un lieu en mer va à la commune la plus proche, jusqu'à 15 km
    qui, ou = shapely.STRtree(contours).query_nearest(points, max_distance=15000, all_matches=False)
    commune = {ids[q]: (noms_com[c], points[q]) for q, c in zip(qui, ou)}
    sans = len(ids) - len(commune)

    # Le point d'une commune est celui de sa mairie, donc du village, pas le milieu du territoire
    lieux = []
    for f in com:
        nom, mairie = f["properties"]["nom"], f["properties"].get("mairie")
        x, y = mairie["coordinates"] if mairie else shape(f["geometry"]).representative_point().coords[0]
        lieux.append({"nom": nom, "nature": "Commune", "commune": nom, "x": x, "y": y, "imp": 1, "autres": [], "m": None})

    vus = collections.defaultdict(list)
    chefs = {cle(n): n for n in noms_com}
    doublons = 0
    for i, (ville, m) in sorted(commune.items()):
        o = objets[i]
        nom, imp = noms.get(i) or (majuscules(o["graphies"][0]), 6)
        nom = nom[0].upper() + nom[1:]  # l'IGN écrit « les Balcons », « u Pinarellu »
        k = cle(nom)
        if not k:
            k = nom.lower()
        if chefs.get(k) == ville and o["nature"] in ("Lieu-dit", "Quartier"):
            doublons += 1
            continue
        autres = [majuscules(g) for g in o["graphies"]]
        # Le même nom revient souvent deux ou trois fois au même endroit (quartier et lieu-dit, BAN et IGN)
        famille = "lieu" if o["nature"] in ("Lieu-dit", "Quartier") else o["nature"]
        rayon = 3000 if famille in ("Cours d'eau", "Vallée", "Randonnée") else 1e6 if "Réserve de bio" in famille else 600
        jumeau = next((l for l in vus[k, famille, ville] if l["m"].distance(m) < rayon), None)
        if jumeau:
            doublons += 1
            jumeau["autres"] += autres
            jumeau["imp"] = min(imp, jumeau["imp"])
            continue
        l = {"nom": nom, "nature": o["nature"], "commune": ville, "x": o["xy"][0], "y": o["xy"][1], "imp": imp, "autres": autres, "m": m}
        vus[k, famille, ville].append(l)
        lieux.append(l)

    natures = sorted({l["nature"] for l in lieux})
    villes = sorted({l["commune"] for l in lieux})
    ni = {n: i for i, n in enumerate(natures)}
    vi = {n: i for i, n in enumerate(villes)}
    lignes = []
    for l in sorted(lieux, key=lambda l: (vi[l["commune"]], l["nom"], l["x"])):
        deja, autres = {cle(l["nom"])}, []
        for a in l["autres"]:
            if cle(a) and cle(a) not in deja:
                deja.add(cle(a))
                autres.append(a)
        champs = [l["nom"], ni[l["nature"]], vi[l["commune"]], round(l["y"] * 1e4) - 410000, round(l["x"] * 1e4) - 80000, l["imp"]]
        champs += ["~".join(autres)] if autres else []
        ligne = "|".join(map(str, champs))
        assert ligne.count("|") == len(champs) - 1 and "\n" not in ligne, ligne
        lignes.append(ligne)

    rangs = {"Commune": (10, 14), **RANG}
    sortie = {
        "date": datetime.date.today().isoformat(),
        "natures": [[n, *rangs.get(n, (3, 17))] for n in natures],
        "communes": villes,
        "lieux": "\n".join(lignes),
    }
    (ICI / "lieux.js").write_text(
        "/* Généré par maj-lieux.py, ne pas modifier à la main. Noms de lieux : IGN, BD TOPO (licence ouverte).\n"
        "   Un lieu par ligne : nom|nature|commune|latitude|longitude|importance|autres graphies. */\n"
        f"window.CEN_LIEUX = {json.dumps(sortie, ensure_ascii=False, separators=(',', ':'))};\n",
        encoding="utf-8", newline="\n",
    )
    print(f"lieux.js : {len(lieux)} lieux, {doublons} doublons réunis, {sans} hors de Corse")
    inconnues = set(RANG) - set(natures)
    print("natures classées mais absentes :", inconnues or "aucune")
    print(collections.Counter(l["nature"] for l in lieux).most_common(12))


if __name__ == "__main__":
    main()
