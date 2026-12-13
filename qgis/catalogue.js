/*
 * La trousse QGIS du CEN Corse : extensions, outils natifs, pas-à-pas et flux.
 *
 * Pour ajouter une extension : copier un bloc de `outils`, l'adapter.
 *   id      identifiant court ; pour une extension, son « slug » sur plugins.qgis.org
 *           (la fin de l'adresse https://plugins.qgis.org/plugins/<slug>/)
 *   type    "ext" (extension à installer) | "natif" (déjà dans QGIS) | "flux" (service en ligne)
 *   cat     id d'une catégorie
 *   essentiel  true pour les indispensables
 *   quoi    à quoi ça sert ; cen : un usage concret au CEN ; ou : où le trouver dans QGIS
 *   astuce, compte : facultatifs
 * Les versions et la compatibilité QGIS 4 viennent de index-extensions.js,
 * régénéré par : node qgis/outils/maj-index.js
 */
window.CEN_QGIS = {
  categories: [
    { id: "fonds", nom: "Fonds & référentiels", couleur: 1, resume: "Cartes, photos aériennes et données de référence, en flux ou à télécharger." },
    { id: "coord", nom: "Coordonnées & GPS", couleur: 2, resume: "Convertir, retrouver, échanger des positions." },
    { id: "terrain", nom: "Terrain & saisie", couleur: 3, resume: "Saisir proprement, au bureau comme sur le téléphone." },
    { id: "relief", nom: "Relief & hydrologie", couleur: 4, resume: "MNT, LiDAR, bassins versants, profils, visibilité." },
    { id: "teledec", nom: "Télédétection", couleur: 5, resume: "Images satellite, indices, classification, cartes anciennes." },
    { id: "ecologie", nom: "Écologie & faune", couleur: 6, resume: "Télémétrie, connectivité, paysage, occurrences." },
    { id: "foncier", nom: "Foncier & cadastre", couleur: 7, resume: "Parcelles, propriétaires, historique." },
    { id: "diffusion", nom: "Analyse, diffusion & partage", couleur: 8, resume: "Graphiques, atlas, cartes web, configuration commune." }
  ],

  outils: [
    // ------------------------------------------------------------------ fonds
    {
      id: "flux-geoplateforme", nom: "Flux de la Géoplateforme (IGN)", type: "flux", cat: "fonds", essentiel: true,
      quoi: "Les fonds et données de l'IGN dans QGIS sans rien télécharger : Plan IGN, photos aériennes actuelles, de 1950-1965 et en infrarouge, carte d'État-major, cadastre, pentes, ombrages LiDAR HD. En vecteur : BD TOPO, communes, ZNIEFF, Natura 2000, réserves, sites des CEN.",
      cen: "Le fond de toutes les cartes de terrain et de rapport. Les photos 1950-1965 pour lire l'enfrichement d'une pelouse ou le comblement d'une zone humide.",
      ou: "Explorateur › WMS/WMTS et WFS › Nouvelle connexion (adresses dans « Flux & réglages »)"
    },
    {
      id: "quick_map_services", nom: "QuickMapServices", type: "ext", cat: "fonds",
      quoi: "Des centaines de fonds de carte en deux clics : OpenStreetMap, OpenTopoMap, imagerie satellite, etc.",
      cen: "Un fond topographique rapide pour une carte de situation ; OpenTopoMap en montagne.",
      ou: "Internet › QuickMapServices",
      astuce: "Activer « Get contributed pack » dans ses paramètres pour avoir la liste complète. Vérifier la licence d'un fond avant de le publier."
    },
    {
      id: "french_locator_filter", nom: "French Locator Filter", type: "ext", cat: "fonds", essentiel: true,
      quoi: "Branche la Base Adresse Nationale sur la barre de recherche de QGIS : on tape une adresse ou un lieu-dit, la carte s'y centre.",
      cen: "Retrouver l'adresse d'un propriétaire, un lieu-dit cité dans un courrier ou dans une donnée ancienne.",
      ou: "Barre de recherche en bas à gauche (Ctrl+K)"
    },
    {
      id: "QuickOSM", nom: "QuickOSM", type: "ext", cat: "fonds",
      quoi: "Télécharge des objets OpenStreetMap par requête : sentiers, pistes, clôtures, sources, bâtiments, lignes électriques…",
      cen: "Récupérer les lignes électriques d'un secteur pour une étude de mortalité aviaire, ou les pistes et sentiers autour d'un site.",
      ou: "Vecteur › QuickOSM"
    },
    {
      id: "point_cloud_fr", nom: "PointCloudFR", type: "ext", cat: "fonds",
      quoi: "Télécharge les dalles LiDAR HD de l'IGN qui recoupent une zone d'étude. QGIS lit ensuite les nuages de points en natif (profil, vue 3D).",
      cen: "La structure 3D d'un site : hauteur de la végétation, micro-relief, étagement de la ripisylve.",
      ou: "Boîte à outils › PointCloudFR",
      astuce: "Les fichiers sont lourds : limiter l'emprise au site et à une petite marge."
    },
    {
      id: "geoplateforme", nom: "Géoplateforme", type: "ext", cat: "fonds",
      quoi: "Publier ses propres données comme services hébergés par l'IGN, depuis QGIS, avec un compte cartes.gouv.fr.",
      cen: "Diffuser une couche de référence du CEN (sites gérés, mares…) en flux, que les partenaires chargent directement dans leur SIG.",
      compte: "Compte cartes.gouv.fr"
    },
    {
      id: "ign_espace_collaboratif", nom: "IGN Espace collaboratif", type: "ext", cat: "fonds",
      quoi: "Signaler une erreur dans les données de l'IGN et contribuer aux guichets collaboratifs.",
      cen: "Faire corriger un cours d'eau mal tracé, une mare absente, une piste disparue.",
      compte: "Compte Espace collaboratif IGN"
    },

    // ------------------------------------------------------------------ coordonnées
    {
      id: "latlontools", nom: "Lat Lon Tools", type: "ext", cat: "coord", essentiel: true,
      quoi: "Tout pour les coordonnées : copier celle d'un clic, zoomer sur une coordonnée collée, convertir entre formats (degrés décimaux, degrés-minutes-secondes, UTM, MGRS) et entre systèmes.",
      cen: "Coller la position envoyée par un collègue ou notée sur une fiche papier et la retrouver en une seconde ; donner un point au format que lit son GPS.",
      ou: "Extensions › Lat Lon Tools, et sa barre d'outils"
    },
    {
      id: "natif-reprojection", nom: "Reprojection", type: "natif", cat: "coord", essentiel: true,
      quoi: "QGIS reprojette à la volée : couches en WGS84 et en Lambert 93 se superposent sans rien faire. Pour changer vraiment le système d'une couche : « Reprojeter une couche ».",
      cen: "Passer des relevés GPS (WGS84) en Lambert 93 avant de les verser dans la base ; convertir une vieille couche en Lambert IV Corse.",
      ou: "Boîte à outils › Outils généraux pour les vecteurs › Reprojeter une couche",
      astuce: "Si QGIS propose plusieurs transformations (données anciennes en NTF), choisir celle qui utilise une grille, plus précise, et accepter d'installer la grille."
    },
    {
      id: "shapetools", nom: "Shape Tools", type: "ext", cat: "coord",
      quoi: "Géométrie géodésique : cercles et ellipses de rayon réel, lignes d'azimut et de distance, mesures précises.",
      cen: "Tracer une zone de quiétude de 500 m autour d'une aire ; tracer les relèvements d'un radiopistage pour trianguler la position d'un animal.",
      ou: "Extensions › Shape Tools, et la boîte à outils"
    },
    {
      id: "kmltools", nom: "KML Tools", type: "ext", cat: "coord",
      quoi: "Importe proprement les KML/KMZ (Google Earth, Avenza, Garmin) en éclatant la description en vrais champs.",
      cen: "Récupérer les points d'un partenaire envoyés depuis Google Earth, ou les relevés faits sur Avenza Maps.",
      ou: "Extensions › KML Tools"
    },
    {
      id: "GpxSegmentImporter", nom: "GPX Segment Importer", type: "ext", cat: "coord",
      quoi: "Importe une trace GPX en segments, avec l'heure, la durée et la vitesse de chaque tronçon.",
      cen: "Contrôler un parcours de transect : où l'observateur s'est arrêté, à quelle vitesse il a parcouru le linéaire.",
      ou: "Boîte à outils › GPX Segment Importer"
    },

    // ------------------------------------------------------------------ terrain
    {
      id: "qfieldsync", nom: "QField Sync", type: "ext", cat: "terrain", essentiel: true,
      quoi: "Prépare un projet QGIS pour QField, l'appli de terrain sur téléphone ou tablette : formulaires, fonds hors ligne, synchronisation au retour.",
      cen: "Partir avec les sites, les fonds IGN et un formulaire d'observation prêt, sans réseau ; tout revient dans QGIS au retour.",
      ou: "Extensions › QFieldSync",
      compte: "QFieldCloud facultatif"
    },
    {
      id: "Mergin", nom: "Mergin Maps", type: "ext", cat: "terrain",
      quoi: "L'alternative à QField : projets synchronisés en ligne, appli Mergin Maps, travail à plusieurs sur les mêmes couches avec historique.",
      cen: "Plusieurs agents qui saisissent en même temps sur un même suivi.",
      ou: "Panneau Mergin Maps",
      compte: "Compte Mergin Maps (offre gratuite limitée)"
    },
    {
      id: "natif-formulaires", nom: "Formulaires de saisie", type: "natif", cat: "terrain", essentiel: true,
      quoi: "Chaque couche peut avoir un vrai formulaire : listes de valeurs, cases à cocher, date du jour automatique, photo, champs obligatoires, contraintes.",
      cen: "Imposer la liste des espèces, le protocole et l'observateur ; refuser une date vide ou un effectif négatif. Le même formulaire sert dans QGIS et dans QField.",
      ou: "Propriétés de la couche › Formulaire d'attributs"
    },
    {
      id: "ImportPhotos", nom: "ImportPhotos", type: "ext", cat: "terrain",
      quoi: "Place les photos géolocalisées (téléphone, appareil avec GPS) sur la carte, avec un aperçu au clic.",
      cen: "Retrouver où ont été prises les photos d'un suivi de chantier ou d'une station botanique.",
      ou: "Extensions › ImportPhotos"
    },
    {
      id: "Go2NextFeature3", nom: "Go2NextFeature3", type: "ext", cat: "terrain",
      quoi: "Fait défiler les entités d'une couche une à une, avec zoom automatique.",
      cen: "Valider des observations une par une, contrôler une couche de mares ou de placettes.",
      ou: "Barre d'outils Go2NextFeature"
    },
    {
      id: "MemoryLayerSaver", nom: "Memory Layer Saver", type: "ext", cat: "terrain",
      quoi: "Garde les couches temporaires d'une séance à l'autre.",
      cen: "Ne plus perdre un croquis rapide à la fermeture du projet."
    },

    // ------------------------------------------------------------------ relief & hydrologie
    {
      id: "natif-profil", nom: "Profil d'élévation", type: "natif", cat: "relief", essentiel: true,
      quoi: "Trace un profil le long d'une ligne, sur un MNT ou sur un nuage de points LiDAR, plusieurs couches superposées.",
      cen: "Coupe d'un vallon pour un dossier de restauration, profil d'un transect, hauteur de la végétation le long d'une ripisylve.",
      ou: "Vue › Profil d'élévation"
    },
    {
      id: "natif-grass", nom: "GRASS (traitements intégrés)", type: "natif", cat: "relief", essentiel: true,
      quoi: "Le moteur d'hydrologie et d'analyse raster le plus solide, dans la boîte à outils : bassins versants, réseau hydrographique, accumulation des écoulements, visibilité.",
      cen: "Délimiter le bassin versant d'une zone humide ou d'une mare (voir le pas-à-pas).",
      ou: "Boîte à outils › GRASS",
      astuce: "Fourni avec l'installeur de QGIS. S'il manque dans la boîte à outils, vérifier qu'il est activé dans les extensions installées."
    },
    {
      id: "qct_watershed", nom: "QCT Watershed Delineation", type: "ext", cat: "relief",
      quoi: "Un assistant pour délimiter des bassins versants en deux temps (réseau, puis exutoires), avec WhiteboxTools, TauDEM ou GRASS.",
      cen: "La voie rapide du pas-à-pas « bassin versant », sans enchaîner les outils GRASS à la main.",
      astuce: "Extension récente : contrôler le résultat avec le bassin de la BD TOPO ou les courbes de niveau."
    },
    {
      id: "whitebox_workflows_for_qgis", nom: "Whitebox Workflows", type: "ext", cat: "relief",
      quoi: "Plus de 700 outils pour le relief, l'hydrologie et le LiDAR : comblement des cuvettes, écoulements, indices topographiques.",
      cen: "Calculer l'indice d'humidité topographique (TWI) pour repérer les zones humides potentielles avant une prospection.",
      ou: "Boîte à outils › Whitebox Workflows"
    },
    {
      id: "processing_saga_nextgen", nom: "SAGA NextGen", type: "ext", cat: "relief",
      quoi: "Remet les outils SAGA dans la boîte à outils (ils n'y sont plus d'office) : analyse de terrain, hydrologie, ensoleillement.",
      cen: "Position topographique, ensoleillement potentiel d'un versant pour un habitat d'espèce.",
      ou: "Boîte à outils › SAGA Next Gen",
      astuce: "Il faut aussi SAGA lui-même, fourni par l'installeur OSGeo4W."
    },
    {
      id: "rvt-qgis", nom: "Relief Visualization Toolbox", type: "ext", cat: "relief",
      quoi: "Les visualisations du relief issues de l'archéologie : ciel visible (sky-view factor), ouverture, ombrage multidirectionnel.",
      cen: "Faire apparaître dans un MNT LiDAR les anciennes terrasses, murets, drains, rigoles ou mares comblées avant une restauration.",
      ou: "Boîte à outils › RVT"
    },
    {
      id: "ViewshedAnalysis", nom: "Visibility Analysis", type: "ext", cat: "relief",
      quoi: "Calcule ce qui est visible depuis un ou plusieurs points, selon le relief et la hauteur de l'observateur.",
      cen: "Choisir les postes d'un comptage de rapaces ; montrer ce qu'on verra d'un projet d'aménagement depuis un site.",
      ou: "Boîte à outils › Visibility analysis"
    },

    // ------------------------------------------------------------------ télédétection
    {
      id: "SemiAutomaticClassificationPlugin", nom: "Semi-Automatic Classification (SCP)", type: "ext", cat: "teledec", essentiel: true,
      quoi: "La référence de la télédétection dans QGIS : télécharge Sentinel-2 et Landsat, corrige les images, calcule les indices, classe l'occupation du sol.",
      cen: "Cartographier la reprise du maquis après incendie, suivre la surface en eau d'un étang au fil des saisons.",
      ou: "Menu SCP"
    },
    {
      id: "dzetsaka", nom: "dzetsaka", type: "ext", cat: "teledec",
      quoi: "Classification d'images par apprentissage automatique (forêts aléatoires, SVM…) à partir de quelques polygones d'exemple.",
      cen: "Cartographier les formations végétales d'un site à partir d'une orthophoto ou d'une image Sentinel.",
      ou: "Extensions › dzetsaka"
    },
    {
      id: "Copernicus_Connect", nom: "Copernicus Connect", type: "ext", cat: "teledec",
      quoi: "Charge les données Copernicus de l'Agence européenne pour l'environnement : CORINE Land Cover et couches haute résolution (forêts, prairies, zones humides, imperméabilisation).",
      cen: "Décrire le contexte paysager d'un site, comparer l'occupation du sol entre deux dates."
    },
    {
      id: "SentinelHub", nom: "Sentinel Hub", type: "ext", cat: "teledec",
      quoi: "Affiche les images Sentinel en flux, avec des indices calculés à la volée (végétation, eau, brûlis), sans rien télécharger.",
      cen: "Regarder une image récente d'un site avant une visite ; dater un défrichement.",
      compte: "Compte requis (Copernicus Data Space : gratuit avec quotas)"
    },
    {
      id: "gee_data_catalogs", nom: "Earth Engine Data Catalogs", type: "ext", cat: "teledec",
      quoi: "Parcourt le catalogue de Google Earth Engine et en charge les jeux de données dans QGIS.",
      cen: "Des séries longues (Landsat depuis les années 1980, climat) pour une analyse de tendance.",
      compte: "Compte Google Earth Engine (gratuit pour un usage non commercial)"
    },
    {
      id: "natif-georef", nom: "Géoréférenceur", type: "natif", cat: "teledec",
      quoi: "Cale une image sans coordonnées (carte ancienne, plan scanné, croquis) sur la carte, par points d'appui.",
      cen: "Superposer un ancien plan de gestion, un plan de chantier papier, une carte de répartition scannée.",
      ou: "Couche › Géoréférenceur"
    },

    // ------------------------------------------------------------------ écologie
    {
      id: "processing_trajectory", nom: "Trajectools", type: "ext", cat: "ecologie",
      quoi: "Transforme des points GPS horodatés en trajectoires : vitesses, directions, arrêts, généralisation.",
      cen: "Exploiter les balises GPS : trajets, zones de halte, vitesses de déplacement.",
      ou: "Boîte à outils › Trajectools",
      astuce: "Demande la bibliothèque Python MovingPandas, à installer à part (voir sa documentation)."
    },
    {
      id: "graphab34qgis", nom: "Graphab", type: "ext", cat: "ecologie",
      quoi: "Modélise les réseaux écologiques par les graphes : taches d'habitat, chemins de moindre coût, indices de connectivité.",
      cen: "Repérer continuités et ruptures pour une espèce (trame verte et bleue), choisir le corridor à restaurer en priorité.",
      astuce: "Demande Java. Développé par le laboratoire ThéMA (Besançon)."
    },
    {
      id: "BioDispersal", nom: "BioDispersal", type: "ext", cat: "ecologie",
      quoi: "Calcule des aires de dispersion à partir de cartes de perméabilité du paysage, selon la méthode des continuités écologiques.",
      cen: "Cartographier les continuités pour la cistude ou les amphibiens à l'échelle d'une plaine."
    },
    {
      id: "LecoS", nom: "LecoS", type: "ext", cat: "ecologie",
      quoi: "Métriques de paysage, à la manière de Fragstats : nombre et surface des taches, lisières, diversité.",
      cen: "Mesurer la fragmentation d'un habitat, comparer deux états d'un paysage."
    },
    {
      id: "SpeciesExplorer", nom: "Species Explorer", type: "ext", cat: "ecologie",
      quoi: "Récupère les occurrences d'une espèce depuis GBIF et les affiche sur la carte.",
      cen: "Voir la répartition connue d'une espèce en Corse et autour (Sardaigne, Toscane)."
    },
    {
      id: "inaturalist_extractor", nom: "iNaturalist Extractor", type: "ext", cat: "ecologie",
      quoi: "Extrait les observations iNaturalist d'une emprise.",
      cen: "Compléter la connaissance d'un site par les observations citoyennes, à valider avant tout usage."
    },
    {
      id: "pointsamplingtool", nom: "Point sampling tool", type: "ext", cat: "ecologie",
      quoi: "Ajoute à chaque point les valeurs de plusieurs rasters et couches de polygones (altitude, pente, habitat, commune…).",
      cen: "Enrichir chaque observation de son altitude, de sa pente et de son habitat avant une analyse statistique.",
      astuce: "Pour un seul raster, l'algorithme natif « Prélever des valeurs raster » suffit."
    },
    {
      id: "natif-chaleur", nom: "Carte de chaleur (noyau)", type: "natif", cat: "ecologie",
      quoi: "Carte de densité par estimation de noyau à partir de points, avec rayon et pondération.",
      cen: "Montrer les zones de concentration des observations ou des cas de mortalité.",
      ou: "Boîte à outils › Interpolation › Carte de chaleur",
      astuce: "Le rayon change tout : l'indiquer dans la légende."
    },
    {
      id: "natif-temporel", nom: "Contrôleur temporel", type: "natif", cat: "ecologie",
      quoi: "Anime les couches datées : les données apparaissent au fil du temps, l'animation s'exporte.",
      cen: "Montrer la progression d'une espèce invasive ou l'évolution d'une colonie, année par année.",
      ou: "Vue › Panneaux › Contrôleur temporel"
    },

    // ------------------------------------------------------------------ foncier
    {
      id: "flux-parcellaire", nom: "Parcellaire Express en flux", type: "flux", cat: "foncier", essentiel: true,
      quoi: "Les parcelles cadastrales de toute la France, en WFS sur la Géoplateforme : commune, section, numéro, contenance.",
      cen: "Identifier en un clic les parcelles d'un site, sans rien importer.",
      ou: "WFS Géoplateforme › CADASTRALPARCELS.PARCELLAIRE_EXPRESS:parcelle"
    },
    {
      id: "cadastre", nom: "Cadastre", type: "ext", cat: "foncier", essentiel: true,
      quoi: "Importe les données cadastrales (EDIGEO pour les plans, MAJIC pour les propriétaires), puis cherche une parcelle ou un propriétaire et édite un relevé parcellaire.",
      cen: "Préparer une animation foncière ou une acquisition : qui possède quoi dans le périmètre d'un site.",
      ou: "Menu Cadastre",
      astuce: "Les plans EDIGEO sont en données ouvertes ; les fichiers MAJIC (propriétaires) sont des données personnelles, obtenues sous convention et gardées en interne."
    },
    {
      id: "historique_parcelle", nom: "Historique Parcelle", type: "ext", cat: "foncier",
      quoi: "Retrouve les parcelles disparues (divisions, fusions) grâce à l'historique du cadastre.",
      cen: "Situer une ancienne référence cadastrale citée dans un acte ou une convention."
    },

    // ------------------------------------------------------------------ diffusion
    {
      id: "natif-atlas", nom: "Atlas", type: "natif", cat: "diffusion", essentiel: true,
      quoi: "Une mise en page qui se répète pour chaque entité d'une couche : une fiche par site, par commune, par maille.",
      cen: "Produire d'un coup les fiches de tous les sites d'un plan de gestion, toutes à jour.",
      ou: "Mise en page › Atlas"
    },
    {
      id: "DataPlotly", nom: "Data Plotly", type: "ext", cat: "diffusion", essentiel: true,
      quoi: "Des graphiques (barres, boîtes, nuages de points, séries) liés aux couches, que l'on peut poser dans une mise en page.",
      cen: "Phénologie des observations, effectifs par année, directement dans une fiche d'atlas.",
      ou: "Extensions › Data Plotly"
    },
    {
      id: "GroupStats", nom: "Group Stats", type: "ext", cat: "diffusion",
      quoi: "Des tableaux croisés sur la table attributaire.",
      cen: "Nombre d'observations par espèce et par commune, sans passer par un tableur."
    },
    {
      id: "mask", nom: "Mask", type: "ext", cat: "diffusion",
      quoi: "Grise tout ce qui est hors d'une zone et filtre les étiquettes.",
      cen: "Faire ressortir le site dans une carte de situation ou une fiche d'atlas."
    },
    {
      id: "BivariateRenderer", nom: "Bivariate color polygon renderer", type: "ext", cat: "diffusion",
      quoi: "Cartes bivariées : deux variables croisées dans une seule palette.",
      cen: "Croiser enjeu écologique et pression foncière sur un même territoire."
    },
    {
      id: "qgis2web", nom: "qgis2web", type: "ext", cat: "diffusion",
      quoi: "Exporte une carte QGIS en page web autonome (Leaflet ou OpenLayers), à héberger n'importe où.",
      cen: "Publier une carte simple pour un partenaire ou sur la page des outils, sans serveur cartographique.",
      ou: "Internet › qgis2web"
    },
    {
      id: "lizmap", nom: "Lizmap", type: "ext", cat: "diffusion",
      quoi: "Publie des projets QGIS en cartes web complètes, avec Lizmap Web Client sur un serveur.",
      cen: "Un portail cartographique pour les partenaires, avec droits d'accès.",
      astuce: "Demande un serveur Lizmap, hébergé ou interne."
    },
    {
      id: "Qgis2threejs", nom: "Qgis2threejs", type: "ext", cat: "diffusion",
      quoi: "Exporte une vue 3D (relief et couches) en page web interactive.",
      cen: "Présenter un site en relief en réunion ou à des élus."
    },
    {
      id: "profile_manager", nom: "Profile Manager", type: "ext", cat: "diffusion",
      quoi: "Copie extensions, connexions, favoris et réglages d'un profil QGIS à un autre.",
      cen: "Donner à chaque poste la même configuration CEN (flux, extensions, styles) en quelques clics."
    }
  ],

  recettes: [
    {
      id: "lambert-gps", titre: "Passer de Lambert 93 au GPS (WGS84), et retour", niveau: "Débutant", duree: "2 min",
      resume: "Lambert 93 (EPSG:2154) est la projection officielle en France ; GPS et téléphones donnent du WGS84 (EPSG:4326). QGIS convertit sans extension, il suffit de savoir où cliquer.",
      outils: ["latlontools", "natif-reprojection"],
      etapes: [
        `<b>Lire une position sur la carte</b> : clic droit › <span class="menu">Copier les coordonnées</span>. QGIS la donne dans le système du projet et en WGS84 (degrés décimaux ou degrés-minutes-secondes).`,
        `<b>Retrouver une coordonnée</b> reçue par mail ou notée sur une fiche : Lat Lon Tools › <span class="menu">Zoomer sur une coordonnée</span>, coller « 42.6971, 9.4502 » ou « 1228573 6199088 » en indiquant le système. La carte s'y centre.`,
        `<b>Un tableau de relevés GPS</b> (CSV avec latitude et longitude) : <span class="menu">Couche › Ajouter une couche › Texte délimité</span>, X = longitude, Y = latitude, système <code>EPSG:4326</code>.`,
        `<b>L'enregistrer en Lambert 93</b> : clic droit sur la couche › <span class="menu">Exporter › Sauvegarder les entités sous…</span>, système <code>EPSG:2154</code>, format GeoPackage.`,
        `<b>Garder les deux dans la table</b> : <span class="menu">Boîte à outils › Ajouter les champs X/Y à la couche</span>, une fois en EPSG:2154, une fois en EPSG:4326.`,
        `<b>Une couche entière</b> : <span class="menu">Boîte à outils › Reprojeter une couche</span>.`
      ],
      pieges: [
        `X = longitude, Y = latitude. Inversées, les observations de Bastia atterrissent en Éthiopie : premier réflexe si rien n'apparaît.`,
        `Une virgule décimale (« 42,697 ») ou des degrés-minutes (« 42°41,8' ») ne passent pas dans le texte délimité ; Lat Lon Tools sait les lire.`,
        `Beaucoup de GPS de randonnée affichent de l'UTM zone 32 N (<code>EPSG:32632</code>) : ni du Lambert 93, ni des degrés.`,
        `Données anciennes en Lambert IV Corse (NTF, <code>EPSG:27564</code> ou <code>27574</code>) : à la reprojection, choisir la transformation par grille si QGIS en propose plusieurs.`
      ],
      verifier: `En Corse, Lambert 93 donne X entre 1 150 000 et 1 245 000 environ, Y entre 6 045 000 et 6 235 000. Exemple : Bastia, 42,6971 N 9,4502 E = X 1 228 573, Y 6 199 088.`
    },
    {
      id: "bassin-versant", titre: "Délimiter un bassin versant", niveau: "Intermédiaire", duree: "20 min",
      resume: "Le bassin versant d'une zone humide, d'une mare ou d'un tronçon de cours d'eau : toute la surface dont l'eau ruisselle vers un point, l'exutoire.",
      outils: ["flux-geoplateforme", "natif-grass", "qct_watershed", "whitebox_workflows_for_qgis"],
      etapes: [
        `<b>Regarder s'il existe déjà</b> : la BD TOPO contient les bassins versants topographiques de référence (WFS Géoplateforme, couche <code>BDTOPO_V3:bassin_versant_topographique</code>). Pour un cours d'eau principal, c'est souvent suffisant.`,
        `<b>Un modèle numérique de terrain</b> : RGE ALTI de l'IGN (1 ou 5 m) ou MNT LiDAR HD. Le découper sur la zone avec une bonne marge : <span class="menu">Raster › Extraction › Découper un raster selon une emprise</span>.`,
        `<b>Calculer les écoulements</b> : <span class="menu">Boîte à outils › GRASS › r.watershed</span>. Entrée : le MNT. Taille minimale d'un bassin en nombre de cellules (2 000 cellules de 5 m = 5 ha). Sorties à garder : <i>direction de drainage</i> et <i>segments de cours d'eau</i>.`,
        `<b>Placer l'exutoire</b> : zoomer sur les segments calculés, cliquer sur un pixel <i>du cours d'eau</i> juste à l'aval de la zone étudiée et copier sa coordonnée (clic droit › Copier les coordonnées).`,
        `<b>Délimiter</b> : <span class="menu">GRASS › r.water.outlet</span>, avec la direction de drainage et la coordonnée de l'exutoire. On obtient un raster du bassin.`,
        `<b>Vectoriser</b> : <span class="menu">Raster › Conversion › Polygoniser</span>, puis la surface en hectares dans la calculatrice de champ : <code>$area / 10000</code>.`,
        `<b>Raccourci</b> : l'extension QCT Watershed Delineation enchaîne ces étapes dans un assistant.`
      ],
      pieges: [
        `Exutoire posé à côté du cours d'eau calculé : le bassin fait quelques pixels. Le déplacer sur une cellule du réseau.`,
        `MNT trop grossier (25 m) pour un petit bassin : les crêtes sont mal placées. Sous 1 km², préférer 1 à 5 m.`,
        `Routes, digues et buses détournent l'eau : le bassin topographique n'est pas toujours le bassin réel. Vérifier sur l'orthophoto et sur le terrain.`
      ],
      verifier: `Superposer le résultat aux courbes de niveau ou à l'ombrage LiDAR : la limite doit suivre les crêtes. Comparer au bassin de la BD TOPO quand il existe.`
    },
    {
      id: "parcelles", titre: "Identifier les parcelles et les propriétaires d'un site", niveau: "Débutant", duree: "10 min",
      resume: "Lister les parcelles d'un site (section, numéro, surface) et, pour une animation foncière, leurs propriétaires.",
      outils: ["flux-parcellaire", "french_locator_filter", "cadastre", "historique_parcelle"],
      etapes: [
        `<b>Se placer sur le site</b> : barre de recherche (Ctrl+K) avec French Locator Filter, ou en chargeant le périmètre du site.`,
        `<b>Charger les parcelles</b> : connexion WFS Géoplateforme › <code>CADASTRALPARCELS.PARCELLAIRE_EXPRESS:parcelle</code>, en limitant la requête à l'emprise visible pour ne pas tout télécharger.`,
        `<b>Sélectionner celles du site</b> : <span class="menu">Vecteur › Outils de recherche › Sélection par localisation</span>, prédicat « intersecte » avec le périmètre.`,
        `<b>Les enregistrer</b> : clic droit › <span class="menu">Exporter › Sauvegarder les entités sélectionnées sous…</span> (GeoPackage). La table donne commune, section, numéro et contenance.`,
        `<b>La part de chaque parcelle dans le site</b> : <span class="menu">Vecteur › Outils de géotraitement › Intersection</span>, puis <code>$area</code>.`,
        `<b>Les propriétaires</b> : l'extension Cadastre, avec les fichiers MAJIC de la commune, cherche par parcelle ou par propriétaire et édite un relevé parcellaire.`
      ],
      pieges: [
        `La contenance cadastrale diffère souvent de la surface calculée : la contenance dans un acte, la surface SIG dans une analyse.`,
        `Les propriétaires (MAJIC) sont des données personnelles : accès sous convention, usage limité à la mission, jamais dans un document diffusé.`,
        `Le plan cadastral peut être décalé de plusieurs mètres par rapport à l'orthophoto, surtout en montagne : ne pas recaler une limite à l'œil.`
      ],
      verifier: `La somme des surfaces intersectées doit retomber sur la surface du site, à quelques pour cent près.`
    },
    {
      id: "terrain-qfield", titre: "Préparer une sortie terrain sur téléphone", niveau: "Intermédiaire", duree: "30 min la première fois",
      resume: "Un projet léger, hors ligne, avec un formulaire qui impose les bons champs : la saisie revient propre dans QGIS.",
      outils: ["qfieldsync", "natif-formulaires", "flux-geoplateforme", "Mergin"],
      etapes: [
        `<b>Une couche de saisie</b> en GeoPackage (EPSG:2154) : date, observateur, espèce, effectif, protocole, remarque, photo.`,
        `<b>Le formulaire</b> (<span class="menu">Propriétés › Formulaire d'attributs</span>) : liste de valeurs pour l'espèce et le protocole, date par défaut <code>now()</code>, observateur par défaut, effectif obligatoire et positif, champ photo en « Pièce jointe ».`,
        `<b>Les fonds</b> : orthophoto et Plan IGN de la Géoplateforme. Pour le hors-ligne, QFieldSync les convertit en fond local sur l'emprise choisie.`,
        `<b>Le rôle de chaque couche</b> dans <span class="menu">Propriétés du projet › QField</span> : la couche de saisie en édition hors ligne, les couches de référence en copie.`,
        `<b>Empaqueter</b> : <span class="menu">Extensions › QFieldSync › Empaqueter pour QField</span>, choisir l'emprise, copier le dossier sur le téléphone (ou passer par QFieldCloud).`,
        `<b>Au retour</b> : <span class="menu">Synchroniser depuis QField</span> réintègre les saisies dans la couche d'origine.`
      ],
      pieges: [
        `Tester le formulaire dans QGIS avant de partir : ce qui est mal réglé ici le sera là-bas.`,
        `Le GPS d'un téléphone se trompe de 3 à 10 m sous couvert : garder la précision dans la table, QField la remplit avec <code>@position_horizontal_accuracy</code>.`,
        `Photos : prévoir de la place sur le téléphone et un nom de fichier qui contient la date.`
      ],
      verifier: `Une saisie test au bureau, synchronisée : elle doit revenir avec tous ses champs et sa photo.`
    },
    {
      id: "ndvi", titre: "Calculer un NDVI et suivre la végétation", niveau: "Intermédiaire", duree: "30 min",
      resume: "L'indice de végétation (NDVI) mesure la vigueur de la végétation verte. Utile pour suivre une restauration, un brûlis, un pâturage.",
      outils: ["SemiAutomaticClassificationPlugin", "SentinelHub", "Copernicus_Connect"],
      etapes: [
        `<b>Choisir les dates</b> : une image sans nuage par année, toujours à la même saison. La phénologie pèse plus que tout le reste.`,
        `<b>Télécharger Sentinel-2 niveau 2A</b> (réflectance de surface) : <span class="menu">SCP › Download products</span>, sur l'emprise du site, couverture nuageuse sous 10 %.`,
        `<b>Les bandes utiles</b> : B4 (rouge) et B8 (proche infrarouge), toutes deux à 10 m.`,
        `<b>Le calcul</b> : <span class="menu">Raster › Calculatrice raster</span>, <code>("B8" - "B4") / ("B8" + "B4")</code>. Valeurs de −1 à 1.`,
        `<b>La symbologie</b> : un dégradé d'une seule teinte, du clair au vert foncé, avec les mêmes bornes pour toutes les dates.`,
        `<b>Comparer deux dates</b> : différence <code>NDVI_2026 - NDVI_2020</code>, palette divergente centrée sur 0 (perte, gain).`,
        `<b>Sans téléchargement</b> : Sentinel Hub affiche le NDVI en flux, pour un coup d'œil.`
      ],
      pieges: [
        `Nuages et ombres faussent tout : les masquer avec la bande de classification de scène (SCL) de Sentinel-2.`,
        `Un pixel de 10 m ne dit rien d'une station de quelques mètres carrés : prendre alors l'orthophoto infrarouge (IRC) de l'IGN.`,
        `Le maquis reste vert toute l'année : le NDVI distingue mal maquis et forêt.`
      ],
      verifier: `L'eau doit sortir négative, routes et bâti proches de 0, une forêt dense vers 0,7 ou plus.`
    },
    {
      id: "mailles", titre: "Cartographier des observations par maille", niveau: "Débutant", duree: "10 min",
      resume: "La carte de répartition classique : présence ou nombre d'espèces par maille de 10 × 10 km (grille nationale en Lambert 93, celle de l'INPN), ou de 1 × 1 km pour un atlas local.",
      outils: ["natif-chaleur", "GroupStats", "DataPlotly"],
      etapes: [
        `<b>La grille officielle</b> 10 × 10 km en Lambert 93 se télécharge sur le site de l'INPN : mêmes mailles que les atlas nationaux.`,
        `<b>Ou la créer</b> : <span class="menu">Vecteur › Outils de recherche › Créer une grille</span>, rectangles de 10 000 m, emprise calée sur des multiples de 10 000 (1 150 000 / 6 040 000).`,
        `<b>Compter</b> : <span class="menu">Vecteur › Outils d'analyse › Compter les points dans les polygones</span> donne le nombre d'observations par maille ; avec le champ espèce en « champ de classe », le nombre d'espèces.`,
        `<b>Une seule espèce</b> : filtrer la couche d'observations (clic droit › Filtrer) avant de compter.`,
        `<b>La symbologie</b> : « Gradué », seuils lisibles (1, 2 à 5, 6 à 20, plus de 20), une seule teinte.`,
        `<b>Variante continue</b> : la carte de chaleur montre les zones de concentration plutôt que les mailles.`
      ],
      pieges: [
        `Une maille vide n'est pas une absence : c'est souvent une maille non prospectée. Cartographier aussi l'effort (visites, observateurs par maille).`,
        `Espèces sensibles (aires de rapaces, gîtes de chiroptères) : la maille sert aussi à flouter. Ne jamais diffuser les points.`
      ],
      verifier: `La somme des comptes par maille doit égaler le nombre d'observations (moins celles hors grille, en mer par exemple).`
    },
    {
      id: "atlas", titre: "Produire une fiche par site (atlas)", niveau: "Intermédiaire", duree: "1 h la première fois, puis 1 min",
      resume: "Une mise en page modèle, répétée pour chaque site : carte centrée, titre, tableau et graphique propres à chaque fiche.",
      outils: ["natif-atlas", "mask", "DataPlotly"],
      etapes: [
        `<b>Nouvelle mise en page</b> (<span class="menu">Projet › Nouvelle mise en page</span>), panneau Atlas : cocher « Générer un atlas », couche de couverture = les sites.`,
        `<b>La carte</b> : « Contrôlée par l'atlas », marge de 10 à 20 %.`,
        `<b>Un titre qui change</b> : étiquette avec <code>[% "nom_site" %]</code> ; la date avec <code>[% format_date(now(), 'd MMMM yyyy') %]</code>.`,
        `<b>Un tableau du site</b> : table attributaire de la couche d'observations, filtrée par <code>intersects($geometry, @atlas_geometry)</code>.`,
        `<b>Faire ressortir le site</b> : style par règle avec <code>@atlas_featureid = $id</code>, ou l'extension Mask pour griser l'extérieur.`,
        `<b>Exporter</b> : aperçu avec les flèches de la barre Atlas, puis export PDF, un fichier par fiche ou un seul document.`
      ],
      pieges: [
        `Un site très allongé et un site minuscule n'appellent pas la même échelle : marge en % plutôt qu'échelle fixe.`,
        `Nommer les fichiers par expression, <code>'fiche_' || "code_site"</code>, pour les retrouver.`
      ],
      verifier: `Parcourir les fiches extrêmes : le plus grand site, le plus petit, celui au nom le plus long.`
    },
    {
      id: "profil", titre: "Faire un profil ou un transect", niveau: "Débutant", duree: "5 min",
      resume: "Une coupe du terrain le long d'une ligne, et des stations régulièrement espacées pour un suivi.",
      outils: ["natif-profil", "point_cloud_fr", "pointsamplingtool"],
      etapes: [
        `<b>Tracer la ligne</b> du transect dans une couche (GeoPackage, Lambert 93).`,
        `<b>Le profil</b> : <span class="menu">Vue › Profil d'élévation</span>, capturer la courbe à partir de la ligne, cocher le MNT.`,
        `<b>Avec un nuage LiDAR HD</b> (PointCloudFR), le profil montre aussi la végétation : hauteur de la ripisylve, étagement du maquis.`,
        `<b>Exporter</b> le profil en image, ou en tableau distance-altitude.`,
        `<b>Des stations tous les 50 m</b> : <span class="menu">Boîte à outils › Points le long d'une géométrie</span>, distance 50.`,
        `<b>Leur altitude</b> : <span class="menu">Boîte à outils › Prélever des valeurs raster</span> sur le MNT.`
      ],
      pieges: [
        `Le MNT donne le sol, le MNS le dessus des arbres et des toits : ne pas les confondre.`,
        `Sur une forte pente, une erreur de 1 m en plan fait plusieurs mètres en altitude.`
      ],
      verifier: `Les altitudes aux extrémités doivent correspondre au Plan IGN ou aux courbes de niveau.`
    },
    {
      id: "telemetrie", titre: "Exploiter des données de télémétrie", niveau: "Avancé", duree: "1 h",
      resume: "Des localisations GPS ou VHF horodatées : trajets, vitesses, haltes, domaines vitaux.",
      outils: ["processing_trajectory", "shapetools", "natif-chaleur", "natif-temporel"],
      etapes: [
        `<b>Importer</b> les localisations (CSV de la balise) en EPSG:4326, avec un champ date-heure au format ISO : <code>2026-05-14T06:30:00</code>.`,
        `<b>Reprojeter</b> en Lambert 93 pour mesurer en mètres.`,
        `<b>Trajectoires</b> : Trajectools › <span class="menu">Create trajectories</span> (identifiant de l'individu, champ temps), puis vitesses, directions et détection des arrêts.`,
        `<b>Domaine vital simple</b> (polygone convexe à 100 %) : <span class="menu">Boîte à outils › Géométrie de délimitation minimale</span>, type « Enveloppe convexe », regroupée par individu.`,
        `<b>Zones d'utilisation</b> : carte de chaleur par individu, à interpréter avec prudence.`,
        `<b>Radiopistage VHF</b> : tracer les azimuts relevés depuis deux ou trois points avec Shape Tools ; l'intersection donne la position estimée.`,
        `<b>Animer</b> les déplacements avec le contrôleur temporel.`
      ],
      pieges: [
        `Les balises enregistrent en temps universel (UTC) : l'écrire dans la table.`,
        `Filtrer les localisations aberrantes (vitesse impossible, précision faible) avant tout calcul.`,
        `Les domaines vitaux statistiques (polygone à 95 %, noyaux, ponts browniens) se font mieux sous R (adehabitatHR, amt) : QGIS sert à préparer et à cartographier.`
      ],
      verifier: `Fixer une vitesse maximale plausible pour l'espèce : tout ce qui la dépasse signale une erreur de localisation ou d'horodatage.`
    },
    {
      id: "echantillonnage", titre: "Tirer des points d'échantillonnage", niveau: "Débutant", duree: "10 min",
      resume: "Des points au hasard ou réguliers dans un site ou par habitat, prêts à partir sur le terrain.",
      outils: ["pointsamplingtool", "qfieldsync"],
      etapes: [
        `<b>Aléatoire simple</b> : <span class="menu">Vecteur › Outils de recherche › Points aléatoires dans les polygones</span>, nombre de points et distance minimale entre eux (50 m, par exemple).`,
        `<b>Stratifié par habitat</b> : même outil sur la couche d'habitats, nombre de points défini par une expression, par exemple proportionnel à la surface : <code>round($area / 10000)</code>.`,
        `<b>Systématique</b> : <span class="menu">Vecteur › Outils de recherche › Points réguliers</span>.`,
        `<b>Fixer la graine aléatoire</b> (paramètre avancé) pour pouvoir refaire le même tirage et le décrire dans le protocole.`,
        `<b>Numéroter</b> les points (<code>@row_number</code> dans la calculatrice de champ), leur ajouter altitude ou habitat (Point sampling tool), puis les envoyer sur QField ou les exporter en GPX pour un GPS.`
      ],
      pieges: [
        `Des points tombent dans l'inaccessible (falaise, propriété fermée) : tirer à l'avance des points de remplacement et l'écrire dans le protocole.`,
        `Sans distance minimale, le hasard fait des grappes.`
      ],
      verifier: `Compter les points par strate ; aucun ne doit tomber hors du site ni sous la distance minimale.`
    }
  ],

  flux: [
    { nom: "Fonds raster (WMTS)", type: "WMS/WMTS", url: "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetCapabilities",
      note: "Plan IGN, photos aériennes, photos 1950-1965, infrarouge, carte d'État-major, cadastre, pentes, ombrages LiDAR HD. Le plus rapide pour les fonds." },
    { nom: "Images (WMS raster)", type: "WMS/WMTS", url: "https://data.geopf.fr/wms-r/wms",
      note: "Les images en WMS, pour une impression à échelle libre." },
    { nom: "Données vecteur (WFS)", type: "WFS / OGC API Features", url: "https://data.geopf.fr/wfs/ows",
      note: "Parcelles, BD TOPO (cours d'eau, bassins versants, bâti), communes, ZNIEFF, Natura 2000, réserves, arrêtés de biotope, sites des CEN." }
  ],

  couches: [
    { service: "WMTS", nom: "ORTHOIMAGERY.ORTHOPHOTOS", titre: "Photographies aériennes actuelles" },
    { service: "WMTS", nom: "ORTHOIMAGERY.ORTHOPHOTOS.1950-1965", titre: "Photographies aériennes 1950-1965" },
    { service: "WMTS", nom: "ORTHOIMAGERY.ORTHOPHOTOS.IRC", titre: "Photographies infrarouge couleur (végétation)" },
    { service: "WMTS", nom: "GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", titre: "Plan IGN" },
    { service: "WMTS", nom: "GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40", titre: "Carte de l'État-major (1820-1866)" },
    { service: "WMTS", nom: "IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW", titre: "Ombrage du MNT LiDAR HD" },
    { service: "WMTS", nom: "ELEVATION.SLOPES", titre: "Pentes" },
    { service: "WMTS", nom: "LANDCOVER.CLC18", titre: "CORINE Land Cover 2018" },
    { service: "WFS", nom: "CADASTRALPARCELS.PARCELLAIRE_EXPRESS:parcelle", titre: "Parcelles cadastrales" },
    { service: "WFS", nom: "ADMINEXPRESS-COG.LATEST:commune", titre: "Communes" },
    { service: "WFS", nom: "BDTOPO_V3:cours_d_eau", titre: "Cours d'eau (BD TOPO)" },
    { service: "WFS", nom: "BDTOPO_V3:bassin_versant_topographique", titre: "Bassins versants topographiques" },
    { service: "WFS", nom: "patrinat_znieff1:znieff1", titre: "ZNIEFF de type I" },
    { service: "WFS", nom: "patrinat_znieff2:znieff2", titre: "ZNIEFF de type II" },
    { service: "WFS", nom: "patrinat_sic:sic", titre: "Natura 2000, directive Habitats" },
    { service: "WFS", nom: "patrinat_zps:zps", titre: "Natura 2000, directive Oiseaux" },
    { service: "WFS", nom: "patrinat_apb:apb", titre: "Arrêtés de protection de biotope" },
    { service: "WFS", nom: "patrinat_rnn:rnn", titre: "Réserves naturelles nationales" },
    { service: "WFS", nom: "patrinat_pnr:pnr", titre: "Parcs naturels régionaux" },
    { service: "WFS", nom: "patrinat_cen:cen", titre: "Sites des conservatoires d'espaces naturels" }
  ],

  scr: [
    { code: "EPSG:2154", nom: "RGF93 / Lambert-93", usage: "La projection légale en France. Tout projet et toute donnée du CEN.", unite: "mètres" },
    { code: "EPSG:4326", nom: "WGS 84", usage: "GPS, téléphones, GBIF, iNaturalist, Google Earth.", unite: "degrés" },
    { code: "EPSG:32632", nom: "WGS 84 / UTM zone 32 N", usage: "Affichage fréquent des GPS de randonnée en Corse.", unite: "mètres" },
    { code: "EPSG:3942 · 3943", nom: "RGF93 / CC42 · CC43", usage: "Coniques conformes par zone : plans de géomètres, réseaux, certaines collectivités.", unite: "mètres" },
    { code: "EPSG:27564 · 27574", nom: "NTF (Paris) / Lambert Corse · Lambert IV", usage: "Données anciennes. Reprojeter en Lambert 93 avec la transformation par grille.", unite: "mètres" },
    { code: "EPSG:3035", nom: "ETRS89 / LAEA Europe", usage: "Grilles européennes : rapportages Natura 2000 et directive Habitats.", unite: "mètres" }
  ],

  reglages: [
    `<b>Les nouveaux projets en Lambert 93</b> : <span class="menu">Préférences › Options › SCR et transformations</span>, système par défaut <code>EPSG:2154</code>.`,
    `<b>Les trois connexions Géoplateforme</b> ci-dessous, dans l'Explorateur : clic droit sur « WMS/WMTS » ou « WFS / OGC API Features » › Nouvelle connexion, coller l'adresse.`,
    `<b>Les indispensables</b> : <span class="menu">Extensions › Installer/Gérer les extensions</span>, chercher chaque nom de la liste.`,
    `<b>Des données en GeoPackage</b> plutôt qu'en Shapefile : un seul fichier, plusieurs couches, noms de champs longs, styles enregistrés avec.`,
    `<b>Une configuration commune</b> : un poste bien réglé, puis Profile Manager pour copier extensions et connexions sur les autres.`
  ]
};
