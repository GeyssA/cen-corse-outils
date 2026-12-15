# Outils du CEN Corse

Page d'accueil qui regroupe les outils numériques du Conservatoire d'espaces naturels de Corse.
Page statique (HTML + un fichier JS), sans compilation : elle se publie telle quelle sur GitHub Pages.

## Ajouter ou modifier un outil

Tout se passe dans `outils.js` :

1. copier un bloc de la liste `outils` ;
2. changer `id`, `section`, `nom`, `accroche`, `lien`, `statut`… (les champs sont décrits en haut du fichier) ;
3. enregistrer et pousser.

- `statut` : `en-ligne`, `beta` ou `en-preparation` (une carte en préparation n'a pas de lien, elle affiche « Bientôt disponible »).
- `depot` (`proprietaire/depot`) et, au besoin, `chemin` : la carte affiche la date du dernier commit, lue sur l'API GitHub.
- Nouvelle famille d'outils : ajouter une entrée dans `sections` (`teinte` : `vert`, `bleu` ou `orange`, les trois couleurs du logo).
- Nouveau pictogramme : ajouter un tracé SVG (grille 24 × 24) dans `ICONES`, dans `index.html`.

## Aperçu local

```powershell
py -m http.server 8795
```

puis ouvrir http://localhost:8795.

## Sites en gestion (`sites/`)

- `sites.js` : les fiches (description, projet, suivis, sources), à modifier à la main.
- `contours.js` : les contours, générés depuis la couche SIG des sites gérés par `maj-contours.py` (mode d'emploi en tête du script).

Le dépôt est public : le script écarte les sites marqués `non_diffusion = 1`, qui apparaissent dans la liste sans être localisés.
Leurs contours peuvent être ouverts depuis un fichier local, dans le navigateur ; ce fichier ne doit jamais être versé ici.
