# Outils du CEN Corse

Page d'accueil qui regroupe les outils numériques du Conservatoire d'espaces naturels de Corse.
Page statique (HTML + un fichier JS), sans compilation : elle se publie telle quelle sur GitHub Pages.

## Ajouter ou modifier un outil

Tout se passe dans `outils.js` :

1. copier un bloc de la liste `outils` ;
2. changer `id`, `section`, `nom`, `accroche`, `lien`, `statut`… (les champs sont décrits en haut du fichier) ;
3. enregistrer et pousser.

- `statut` : `en-ligne`, `beta` ou `en-preparation` (une carte en préparation n'a pas de lien, elle affiche « Bientôt disponible »).
- `depot` (`proprietaire/depot`) et, au besoin, `chemin` : la carte affiche un lien vers le code source.
- Nouvelle famille d'outils : ajouter une entrée dans `sections` (`teinte` : `vert`, `bleu` ou `orange`, les trois couleurs du logo).
- Nouveau pictogramme : ajouter un tracé SVG (grille 24 × 24) dans `ICONES`, dans `index.html`.

## Aperçu local

```powershell
py -m http.server 8795
```

puis ouvrir http://localhost:8795.

## Sites en gestion (`sites/`)

Carte, fiches, surfaces et couches SIG de tous les terrains gérés par le CEN Corse.

- `sites.js` : les fiches (description, projet, cadre et durée de la maîtrise, suivis, sources), à modifier à la main. Le champ `statut` sort un site des totaux : engagement en cours de signature, simple autorisation, gestion à confirmer ou terminée.
- `contours.js` : les contours et tout ce qui se calcule dessus (surface, communes, zonages). Fichier généré, à ne pas modifier.
- `export/` : les couches proposées au téléchargement (GeoPackage et Shapefile zippé, Lambert-93). Fichiers générés.
- `maj-contours.py` : régénère `contours.js` et `export/` depuis la couche SIG du foncier.
- `app.js` et `surfaces.js` : la carte et la vue « Surfaces ». Les fonds (Relief, Plan, Satellite) sont ceux de la carte des serpentinites.
- `recherche-lieux.js` : la recherche de lieux posée sur la carte (Ctrl+K). Elle réunit les sites du CEN, les noms de lieux de `lieux.js` et les adresses, demandées à la Géoplateforme de l'IGN : le texte saisi lui est donc envoyé.
- `lieux.js` : environ 34 400 noms de lieux de Corse (IGN, BD TOPO), avec leurs autres graphies. Fichier généré par `py sites/maj-lieux.py`, à relancer une ou deux fois par an (deux à cinq minutes, avec la bibliothèque `shapely`).

Après une modification de la couche dans QGIS :

```powershell
py sites/maj-contours.py chemin\vers\foncier_cen_corse.gpkg
```

Après une retouche de `sites.js` seulement, ajouter `--exports` : les couches à télécharger reprennent les fiches, sans refaire les calculs.

La couche attend un polygone par site et un champ `code`, le même que dans `sites.js`. Les surfaces sont géodésiques (ellipsoïde GRS80), donc comparables à une contenance cadastrale ; QGIS en Lambert-93 sans ellipsoïde donne environ 0,4 % de plus en Corse.

Le dépôt est public : ni nom de propriétaire, ni numéro de parcelle, ni coût, ni pointage précis d'espèce protégée.

## Bouton de retour

Chaque outil porte un bouton « Tous les outils » vers la page d'accueil. À prévoir pour tout nouvel outil.
