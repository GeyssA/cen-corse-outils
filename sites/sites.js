/*
 * Fiches des sites du CEN Corse.
 * Ce fichier se modifie à la main ; contours, surfaces, communes et zonages viennent de
 * contours.js, calculé par maj-contours.py.
 *
 * Dépôt public : pas de nom de propriétaire, de numéro de parcelle, de coût,
 * ni d'emplacement précis d'espèce protégée.
 *
 * Champs d'un site :
 *   code        identifiant du site, le même que dans la couche SIG
 *   projet      id d'un projet ci-dessous
 *   groupe      grand type de milieu, pour les totaux
 *   maitrise    "convention", "dpm" (domaine public maritime), "ore" ou "inconnu"
 *   debut, fin  années de l'engagement ; fin absente si l'échéance n'a pas été retrouvée
 *   declaree    surface en hectares écrite dans les documents, pour comparaison
 *   statut      absent : site en gestion, compté dans les totaux ; sinon une clé de « statuts »
 *   averifier   point à confirmer en interne
 *   sources     documents d'où viennent les informations
 *
 * Sites comptés : ceux de la couche SIG des sites gérés au 31 décembre 2025 (enregistrée en juillet 2026),
 * moins Pantano, dont la gestion s'est arrêtée à cette date, plus Cala Piscona, absente de la couche
 * alors que son AOT court jusqu'en 2028. Pour les sites du domaine public maritime, les contours et les
 * échéances viennent des arrêtés signés et de la couche des AOT du projet flore.
 * Après une modification, relancer maj-contours.py : les exports SIG reprennent ces fiches.
 */
window.CEN_SITES = {
  statuts: {
    signature: {
      court: "en cours de signature",
      texte: "Engagements en cours de signature : le site n'est pas encore compté dans les totaux."
    },
    autorisation: {
      titre: "Autorisation d'intervenir, sans gestion active",
      court: "autorisation sans gestion active",
      texte: "Le CEN Corse garde l'autorisation d'y intervenir pour le Silène velouté, sans y mener de gestion active. Le site n'est pas compté dans les totaux."
    },
    confirmer: {
      titre: "Convention à confirmer",
      court: "à confirmer",
      texte: "Le site n'est pas compté dans les totaux tant que sa gestion n'est pas confirmée."
    },
    terminee: {
      titre: "Gestion terminée",
      court: "gestion terminée",
      texte: "Le CEN Corse ne gère plus ce site. Il reste sur la carte pour mémoire, hors des totaux."
    }
  },

  projets: [
    {
      id: "buglosse",
      nom: "Buglosse crépue",
      titre: "Conservation de la Buglosse crépue (Anchusa crispa)",
      couleur: "#257de0", sombre: "#338ced",
      texte: "Plan national d'actions 2023–2026, animé par le CEN Corse, et Fonds vert (2023–2025, reconduit pour 2026–2029). Mise en défens, restauration des dunes, arrachage des plantes envahissantes, comptages chaque année."
    },
    {
      id: "olmo",
      nom: "Olmo – AKUO",
      titre: "Biodiversité des parcs solaires d'Olmo",
      couleur: "#f47230", sombre: "#e76624",
      texte: "Partenariat avec AKUO Corse Énergies, qui finance le plan de gestion mis en œuvre par le CEN Corse : inventaires, entretien des milieux, accueil des scolaires."
    },
    {
      id: "audouin",
      nom: "Goéland d'Audouin",
      titre: "Colonie de Goélands d'Audouin d'Aspretto",
      couleur: "#00b894", sombre: "#00a888",
      texte: "Suivi et protection de la colonie avec la Marine nationale, dans le cadre du site Natura 2000 et d'une convention avec le ministère des Armées signée en 2022. Suite du programme européen LIFE+ « Défense Nature 2 Mil » (2013–2017)."
    },
    {
      id: "tavignanu",
      nom: "Basse vallée du Tavignanu",
      titre: "Zones humides de la basse vallée du Tavignanu",
      couleur: "#f2a600", sombre: "#d28e05",
      texte: "Un ensemble de prairies humides, de marais et de forêt alluviale, suivi à partir de 2013 en accord avec les propriétaires et les éleveurs."
    },
    {
      id: "silene",
      nom: "Silène velouté",
      titre: "Stations à Silène velouté de la baie de Porto-Vecchio",
      couleur: "#ee7fac", sombre: "#e24d8b",
      texte: "Le CEN Corse intervient depuis 1994 sur sept stations littorales et insulaires à Silène velouté : comptage annuel, lutte contre les plantes envahissantes, sensibilisation. Le projet vise aujourd'hui une protection forte, dans le cadre de la Stratégie nationale pour les aires protégées 2030."
    },
    {
      id: "tenda",
      nom: "Massif de Tenda",
      titre: "Sites en convention du massif de Tenda",
      couleur: "#008a17", sombre: "#0aac23",
      texte: "Deux sites voisins en convention avec leurs propriétaires : une forêt relictuelle de pins laricio et un étang, suivi jusqu'en 2025."
    },
    {
      id: "compensation",
      nom: "Mesures compensatoires",
      titre: "Mesures compensatoires",
      couleur: "#6a4ce2", sombre: "#9887ef",
      texte: "Sites gérés pour compenser, sur la durée, les impacts d'un projet d'aménagement sur des espèces protégées. Le CEN Corse rédige le plan de gestion, le met en œuvre et en suit les effets."
    },
    {
      id: "mines",
      nom: "Mines du Cap Corse",
      titre: "Anciennes mines à chauves-souris du Cap Corse",
      couleur: "#ec4647", sombre: "#eb6263",
      texte: "Deux anciennes mines d'antimoine fermées par des grilles à barreaux horizontaux : les chauves-souris passent, pas les visiteurs. Le CEN Corse y est intervenu à partir de 2005, avec le Groupe Chiroptères Corse."
    }
  ],

  sites: [
    {
      code: "PORT", nom: "Portigliolu", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", debut: 1993, fin: 2019, declaree: 0.56,
      averifier: "Compté parce qu'il figure dans la couche SIG 2025 des sites gérés, mais la dernière AOT retrouvée s'arrêtait en 2019 : gestion à confirmer.",
      milieu: "Littoral, dunes sableuses", altitude: "2 m",
      description: "Cordon dunaire qui borde la plaine du Rizzanese, dans le golfe du Valinco. La Buglosse crépue y est bien présente, avec la sous-espèce valincoana, propre à ce golfe.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Accueil du public et panneaux d'information"],
      cadre: "Autorisation d'occupation du domaine public maritime",
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "CAPP", nom: "Cappicciolu", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", debut: 2003, declaree: 0.03,
      averifier: "Compté parce qu'il figure dans la couche SIG 2025 des sites gérés, mais absent de la liste des AOT en vigueur : gestion à confirmer.",
      milieu: "Littoral, dunes sableuses", altitude: "1 m",
      description: "Plage d'environ 250 mètres de long sur 10 à 15 mètres de large, nichée dans un creux du socle rocheux. Un fourré à lentisques la sépare du lotissement voisin.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Contrôle et remplacement des panneaux d'information"],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2003",
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "CANN", nom: "Cannella", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", debut: 2003, fin: 2029, declaree: 0.1688,
      averifier: "Contour erroné dans la couche SIG 2025 des sites gérés : il ne correspond pas au périmètre de l'AOT en vigueur, repris ici.",
      milieu: "Littoral, dunes sableuses", altitude: "1 m",
      description: "Petite baie au débouché du ruisseau de Cannella. La dune a été fortement remodelée par les aménagements, justement là où pousse la Buglosse crépue.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: [
        "2025 : un escalier qui coupait la population en deux remplacé par un platelage en bois sur pilotis",
        "2025 : grand chantier d'arrachage des figuiers de Barbarie, yuccas, agaves et griffes de sorcière",
        "Comptage annuel de la Buglosse crépue"
      ],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2003 ; deux arrêtés du 4 mars 2025, valables jusqu'au 31 décembre 2029",
      acces: "Plage ouverte au public, très fréquentée l'été. Rester sur le platelage.",
      sources: ["Arrêtés préfectoraux 2025-031S et 2025-032S", "Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "FAVO", nom: "Favone", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", debut: 2003, fin: 2027, declaree: 0.7486,
      averifier: "Contour erroné dans la couche SIG 2025 des sites gérés : il ne correspond pas au périmètre de l'AOT en vigueur, repris ici.",
      milieu: "Littoral, dunes sableuses", altitude: "2 m",
      description: "Anse d'environ 500 mètres, entre la rivière de Favone au nord et le ruisseau de Cicolellu au sud. La végétation naturelle des dunes y est très appauvrie par la fréquentation et les aménagements.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Arrachage des griffes de sorcière", "Accueil du public et panneaux d'information"],
      cadre: "Autorisation d'occupation du domaine public maritime ; deux arrêtés de 2023, valables jusqu'au 31 décembre 2027",
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Arrêtés préfectoraux 2023-116S et 2023-117S", "Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "PISC", nom: "Cala Piscona", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", debut: 2018, fin: 2028, declaree: 0.5517,
      averifier: "Absent de la couche SIG 2025 des sites gérés, compté ici parce que son AOT court jusqu'en 2028.",
      milieu: "Littoral, dunes sableuses",
      description: "Plage peu fréquentée et peu aménagée de la rive nord du golfe du Valinco. La Buglosse crépue y est suivie depuis 2000, avec la sous-espèce valincoana, propre à ce golfe. L'effectif reste faible : 205 pieds en 2020, dont 36 en fleur.",
      especes: ["Buglosse crépue"],
      actions: [
        "Comptage annuel de la Buglosse crépue",
        "2020 : barrière en corde, marches et panneau à l'entrée sud-est, pour canaliser le passage et laisser la dune cicatriser",
        "À traiter : griffes de sorcière, arroche marine et pins maritimes, qui gagnent sur la dune"
      ],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2018 ; arrêté du 15 novembre 2023, valable jusqu'au 31 décembre 2028",
      acces: "Plage ouverte au public. Passer par l'entrée aménagée.",
      sources: ["Arrêté préfectoral 2023-130S", "Gestion des sites à Anchusa crispa du Valinco, rapport 2020"]
    },
    {
      code: "CASE", nom: "Casetta Bianca", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", debut: 1994, fin: 2029, declaree: 0.1118,
      averifier: "Contour erroné dans la couche SIG 2025 des sites gérés : il ne correspond pas au périmètre de l'AOT en vigueur, repris ici.",
      milieu: "Littoral",
      description: "Station littorale à Silène velouté du golfe de Porto-Vecchio, une plante protégée qui ne pousse que sur quelques côtes de Corse et de Sardaigne. Ses effectifs sont comptés depuis 1996.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté", "Lutte contre les griffes de sorcière", "Sensibilisation du public et des scolaires"],
      cadre: "Autorisation d'occupation du domaine public maritime ; arrêté du 4 mars 2025, valable jusqu'au 31 décembre 2029",
      acces: "Station fragile : ne pas piétiner la végétation du bord de mer.",
      sources: ["Arrêté préfectoral 2025-033S", "Gestion des sites à Silene velutina, rapport 2022", "Rapport d'activité 2024"]
    },
    {
      code: "PUNT", nom: "Punta Rossa", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", debut: 1994, fin: 2029, declaree: 0.4109,
      averifier: "Contour erroné dans la couche SIG 2025 des sites gérés : il ne correspond pas au périmètre de l'AOT en vigueur, repris ici.",
      milieu: "Littoral",
      description: "Deuxième station littorale du golfe de Porto-Vecchio. D'une année à l'autre, l'effectif total varie beaucoup avec le nombre de jeunes plants ; celui des pieds fleuris reste à peu près stable.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté", "Lutte contre les plantes envahissantes", "Sensibilisation du public et des scolaires"],
      cadre: "Autorisation d'occupation du domaine public maritime ; arrêté du 4 mars 2025, valable jusqu'au 31 décembre 2029",
      acces: "Station fragile : ne pas piétiner la végétation du bord de mer.",
      sources: ["Arrêté préfectoral 2025-034S", "Gestion des sites à Silene velutina, rapport 2022", "Rapport d'activité 2024"]
    },
    {
      code: "PANT", nom: "Pantano", projet: "tenda",
      groupe: "Zones humides et prairies", maitrise: "convention", statut: "terminee", debut: 2016, fin: 2025, declaree: 3.553,
      averifier: "La couche SIG 2025 ne contient que l'étang (0,21 ha) ; le contour affiché est celui des parcelles qui étaient en convention.",
      milieu: "Zone humide",
      description: "Petit étang installé dans une dépression entre deux vallons, au sud du massif de Tenda, entouré de maquis, de ronciers et d'une saulaie. Il abrite une population isolée de Cistude d'Europe, une tortue d'eau douce.",
      especes: ["Cistude d'Europe", "Héron cendré", "Aigrette garzette", "Martin-pêcheur d'Europe"],
      actions: [
        "Suivi de la Cistude à partir de 2020 : capture-marquage-recapture et radio-pistage",
        "Suivi du niveau d'eau par sonde à partir de 2020",
        "Inventaires de la faune"
      ],
      cadre: "Conventions avec les propriétaires, de 2016 à 2025",
      acces: "Terrains privés et pâturés, pas d'accès aménagé.",
      sources: ["Suivi du site de l'étang de Pantano, 2022", "Rapport d'activité 2024"]
    },
    {
      code: "VETR", nom: "Vetrice", projet: "tenda",
      groupe: "Forêt", maitrise: "convention", debut: 2011, fin: 2021, declaree: 1.88,
      averifier: "Convention de dix ans échue depuis 2021. Le site est compté parce qu'il figure dans la couche SIG 2025 des sites gérés : renouvellement à confirmer.",
      milieu: "Forêt montagnarde", altitude: "1 100 m",
      description: "L'une des dernières forêts de pins laricio du massif de Tenda : environ 5 hectares de vieux arbres sur un versant nord, sur un sous-bois de bruyères. Le Pin maritime la concurrence et le risque d'incendie est fort.",
      especes: ["Pin laricio de Corse", "Sittelle corse", "Bec-croisé des sapins", "Pic épeiche"],
      actions: [
        "Débroussaillement des bruyères contre le risque d'incendie, depuis 2012",
        "Cerclage expérimental de pins maritimes au profit du Pin laricio",
        "2024 : suivi des oiseaux, 16 espèces contactées"
      ],
      cadre: "Convention de dix ans avec le propriétaire, signée en 2011",
      acces: "Difficile d'accès, pas de sentier aménagé.",
      sources: ["Livret des sites, 2018", "Suivi du site de Vetrice, 2021", "Rapport d'activité 2024"]
    },
    {
      code: "OLMO", nom: "Olmo", projet: "olmo",
      groupe: "Zones humides et prairies", maitrise: "convention", debut: 2018, declaree: 20.28,
      milieu: "Prairies et zones humides",
      description: "Deux parcs photovoltaïques implantés en 2010 et 2015, séparés par une zone humide traversée par le ruisseau de Variatoghu. Prairies, mares et maquis s'y côtoient ; 4 000 m² sont réservés à la protection et à la découverte de la nature.",
      especes: ["Tortue d'Hermann", "Amphibiens", "Libellules", "Papillons de jour"],
      actions: [
        "Inventaires de la flore, des libellules, des papillons, des amphibiens et des reptiles",
        "Entretien du parcours éducatif ouvert en 2022",
        "2025 : 67 élèves de Ghisonaccia accueillis"
      ],
      cadre: "Plan de gestion 2021–2026, financé par AKUO",
      acces: "Site industriel clôturé, visites accompagnées seulement.",
      sources: ["Rapports d'activité 2024 et 2025", "Gestion et suivi du site d'Olmo, 2026"]
    },
    {
      code: "ASPR", nom: "Aspretto", projet: "audouin",
      groupe: "Littoral", maitrise: "convention", debut: 2022, fin: 2027, declaree: 1.6,
      averifier: "Compté parce qu'il figure dans la couche SIG 2025 des sites gérés et que la convention court jusqu'en 2027 : maintien en gestion à confirmer.",
      milieu: "Littoral, jetée portuaire",
      description: "Jetée de la base navale d'Aspretto, où le Goéland d'Audouin niche depuis 1990. La colonie réunit selon les années 70 à 100 % des couples nicheurs de France.",
      especes: ["Goéland d'Audouin"],
      actions: [
        "Suivi de la reproduction chaque année, par le CEN Corse depuis 2021",
        "Baguage et contrôle des oiseaux bagués",
        "Abris à poussins et régulation du Goéland leucophée"
      ],
      cadre: "Convention avec le ministère des Armées, signée en 2022",
      acces: "Base militaire, accès interdit au public.",
      sources: ["Bilan de la reproduction du Goéland d'Audouin, 2026"]
    },
    {
      code: "STILL", nom: "Stiletto", projet: "compensation",
      groupe: "Maquis", maitrise: "ore", debut: 2021, fin: 2081, declaree: 29.7466,
      averifier: "Nom interverti avec Loregaz dans la couche SIG 2025, corrigé ici. Le contour compte 6,7 ha de plus que les parcelles de l'ORE.",
      milieu: "Maquis",
      description: "Compensation du projet immobilier « Jardins du Stiletto ». La gestion vise une mosaïque de milieux ouverts et boisés, favorable à la Tortue d'Hermann, aux orchidées protégées et aux habitats temporairement humides.",
      especes: ["Tortue d'Hermann", "Sérapias négligé", "Isoète épineux"],
      actions: ["Ouverture du maquis en mosaïque", "Arrachage des agaves et figuiers de Barbarie", "Création et restauration de points d'eau"],
      cadre: "Obligation réelle environnementale de 60 ans, signée en 2021, et convention de gestion de 2025",
      sources: ["Rapports d'activité 2024 et 2025"]
    },
    {
      code: "SANT", nom: "Sant'Angelo", projet: "compensation",
      groupe: "Maquis", maitrise: "convention", debut: 2020, fin: 2054, declaree: 36,
      averifier: "Obligations réelles environnementales prévues, signature à confirmer.",
      milieu: "Maquis",
      description: "Compensation de la route « Pénétrante Est d'Ajaccio », portée par la Collectivité de Corse. La future route coupera le site en deux : le CEN Corse étudie les déplacements des tortues pour bien placer les passages à faune.",
      especes: ["Tortue d'Hermann"],
      actions: ["Suivi GPS d'une quinzaine de Tortues d'Hermann, prévu au printemps 2026", "Inventaires : insectes, chauves-souris, cours d'eau, végétation", "Chantiers bénévoles et information des usagers"],
      cadre: "Convention avec la Collectivité de Corse signée en 2020 ; plan de gestion 2024–2029",
      sources: ["Rapports d'activité 2024 et 2025", "Plan de gestion 2024–2029"]
    },
    {
      code: "LORE", nom: "Loregaz", projet: "compensation",
      groupe: "Maquis", maitrise: "convention", debut: 2017, fin: 2037, declaree: 22.05,
      averifier: "Nom interverti avec Stiletto dans la couche SIG 2025, corrigé ici.",
      milieu: "Maquis et pelouses à orchidées",
      description: "Trois îlots (Loretto, Vignola et Suartello) gérés pour le compte d'ENGIE, en compensation de la station de gaz du Loretto. Ils servent aussi de terrain d'étude à une thèse.",
      especes: ["Tortue d'Hermann", "Sérapias à petites fleurs"],
      actions: ["Inventaires annuels des orchidées protégées et de la Tortue d'Hermann", "Entretien du maquis en mosaïque et des pelouses à orchidées", "Arrachage des ailantes et acacias", "Pose de refuges anti-feu pour la petite faune"],
      cadre: "Conventions de vingt ans, 2017–2037",
      sources: ["Rapports d'activité 2024 et 2025"]
    },
    {
      code: "ASIN", nom: "Asinao", projet: "compensation",
      groupe: "Forêt", maitrise: "convention", debut: 2012, fin: 2033, declaree: 21.9664,
      milieu: "Forêt montagnarde",
      description: "Compensation du barrage du Rizzanese, portée par EDF. Le site est géré au profit d'une plante protégée, menacée surtout par la fermeture du milieu.",
      especes: [],
      actions: ["Inventaire complet des stations en 2023", "Maintien de milieux ouverts"],
      cadre: "Convention EDF – commune – CEN Corse de 2012, renouvelée pour 2023–2033",
      sources: ["Plan de gestion 2023–2033"]
    },
    {
      code: "CAMP", nom: "Campitellu", projet: "buglosse",
      groupe: "Littoral", maitrise: "dpm", statut: "terminee", debut: 2000, declaree: 0.01,
      averifier: "Date de fin de gestion à préciser : la dernière AOT retrouvée s'arrêtait en 2019.",
      milieu: "Littoral, dunes sableuses", altitude: "1 m",
      description: "Plage d'environ 700 mètres de long. La Buglosse crépue n'y a plus été vue depuis 2000, malgré l'arrachage des griffes de sorcière, la pose de ganivelles et des essais de semis.",
      especes: ["Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Contrôle des panneaux et des mises en défens", "Réflexion sur une réintroduction de la Buglosse crépue"],
      cadre: "Autorisation d'occupation du domaine public maritime, à partir de 2000",
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2024"]
    },
    {
      code: "ZIGL", nom: "Ziglione", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", statut: "autorisation", debut: 2000, fin: 2029, declaree: 0.235,
      milieu: "Îlot rocheux", altitude: "5 m",
      description: "Îlot du golfe de Porto-Vecchio, à 170 mètres de la côte. Le Silène velouté s'y développe bien depuis l'élimination du figuier de Barbarie. Une colonie de hérons s'y est installée : 35 nids comptés en 2022.",
      especes: ["Silène velouté", "Héron garde-bœufs", "Aigrette garzette"],
      actions: ["Comptage annuel du Silène velouté", "Élimination du figuier de Barbarie", "Suivi de la colonie de hérons"],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2000 ; arrêté du 4 mars 2025, valable jusqu'au 31 décembre 2029",
      acces: "Débarquement interdit.",
      sources: ["Arrêté préfectoral 2025-037S", "Livret des sites, 2018", "Gestion des sites à Silene velutina, rapport 2022"]
    },
    {
      code: "STAG", nom: "Stagnolu", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", statut: "autorisation", debut: 2000, fin: 2029, declaree: 0.08,
      milieu: "Îlot rocheux", altitude: "1 m",
      description: "Îlot étroit et allongé du golfe de Porto-Vecchio, à 175 mètres de la côte. C'est lui qui porte la plus grande population de Silène velouté des sept stations suivies, avec quelques pieds albinos.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté", "Surveillance de la fréquentation"],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2000 ; arrêté du 4 mars 2025, valable jusqu'au 31 décembre 2029",
      acces: "Débarquement interdit.",
      sources: ["Arrêté préfectoral 2025-036S", "Livret des sites, 2018", "Gestion des sites à Silene velutina, rapport 2022"]
    },
    {
      code: "ARAS", nom: "Punta d'Arasu", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", statut: "confirmer", declaree: 0.0414,
      averifier: "Inscrite dans la liste des AOT jusqu'en 2029, mais ni arrêté ni convention signés n'ont été retrouvés.",
      milieu: "Littoral",
      description: "Troisième station littorale à Silène velouté, dans le golfe de San Ciprianu. Elle a presque disparu : un seul pied fleuri retrouvé en 2022.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté, depuis 1998"],
      cadre: "Autorisation d'occupation du domaine public maritime, à confirmer",
      acces: "Station fragile : ne pas piétiner la végétation du bord de mer.",
      sources: ["Liste des AOT du projet flore", "Gestion des sites à Silene velutina, rapport 2022"]
    },
    {
      code: "CORN", nom: "Cornuta", projet: "silene",
      groupe: "Littoral", maitrise: "convention", statut: "autorisation", debut: 2000, declaree: 0.06,
      milieu: "Îlot rocheux", altitude: "2 m",
      description: "Îlot du golfe de San Ciprianu, à 350 mètres de la côte. Le Silène velouté en a disparu en 2002 ; une réintroduction tentée en 2017 n'a pas pris.",
      especes: ["Goéland leucophée"],
      actions: ["Recherche annuelle du Silène velouté", "Essais de réintroduction avec le Conservatoire botanique"],
      cadre: "Accord du propriétaire, depuis 2000",
      acces: "Débarquement interdit.",
      sources: ["Livret des sites, 2018", "Gestion des sites à Silene velutina, rapport 2022"]
    },
    {
      code: "ROSC", nom: "Roscana", projet: "silene",
      groupe: "Littoral", maitrise: "dpm", statut: "autorisation", debut: 2000, fin: 2029, declaree: 0.315,
      milieu: "Îlot rocheux", altitude: "8 m",
      description: "Îlot du golfe de Pinarellu, à 900 mètres de la côte. Le Silène velouté y tient avec très peu de pieds (13 en 2022), à côté du Phyllodactyle d'Europe, un petit gecko des îles.",
      especes: ["Silène velouté", "Phyllodactyle d'Europe"],
      actions: ["Comptage annuel du Silène velouté", "Suivi du Phyllodactyle d'Europe depuis 2008", "Limitation du stationnement des oiseaux marins"],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2000 ; arrêté du 4 mars 2025, valable jusqu'au 31 décembre 2029",
      acces: "Débarquement interdit.",
      sources: ["Arrêté préfectoral 2025-035S", "Livret des sites, 2018", "Gestion des sites à Silene velutina, rapport 2022"]
    },
    {
      code: "SIAL", nom: "Sialiccia", projet: "tavignanu",
      groupe: "Zones humides et prairies", maitrise: "convention", statut: "terminee", debut: 2013, declaree: 105.463,
      averifier: "Date de fin de gestion à préciser.",
      milieu: "Ripisylve, prairies humides, marais", altitude: "10 m",
      description: "Prairies, roselières, marais et forêt alluviale à frênes le long de l'Arena, à un kilomètre de l'étang de Diane. Chevaux, brebis et vaches y pâturent.",
      especes: ["Tortue d'Hermann", "Cistude d'Europe", "Martin-pêcheur d'Europe", "Frêne à feuilles étroites"],
      actions: ["Visite annuelle des berges en canoë, sur 14 points", "Suivi des habitats, des oiseaux et des tortues", "Échanges avec les éleveurs sur leurs pratiques"],
      cadre: "Conventions avec les propriétaires à partir de 2013, par périodes de cinq ans",
      acces: "Terrains privés et pâturés, pas d'accès public.",
      sources: ["Livret des sites, 2018", "Suivi du site de Sialiccia, 2023", "Rapport d'activité 2024"]
    },
    {
      code: "SPER", nom: "Spergane", projet: "mines",
      groupe: "Anciennes mines", maitrise: "convention", statut: "terminee", debut: 2013, declaree: 0.32,
      averifier: "Date de fin de gestion à préciser.",
      milieu: "Ancienne mine, chênaie verte", altitude: "20 m",
      description: "Cinq galeries d'une mine d'antimoine exploitée de 1863 à 1919, aujourd'hui gîte du Petit Rhinolophe, une chauve-souris protégée.",
      especes: ["Petit Rhinolophe"],
      actions: ["Contrôle de la grille et du panneau à l'entrée"],
      cadre: "Convention avec la commune à partir de 2013, par périodes de cinq ans",
      acces: "Entrée interdite : gîte à chauves-souris et risque d'accident.",
      sources: ["Livret des sites, 2018", "Mines de Spergane et Guadigliolu, 2022"]
    },
    {
      code: "GUAD", nom: "Guadigliolu", projet: "mines",
      groupe: "Anciennes mines", maitrise: "convention", statut: "terminee", debut: 2005, declaree: 0.0603,
      averifier: "Date de fin de gestion à préciser.",
      milieu: "Ancienne mine",
      description: "Ancienne mine d'antimoine exploitée de 1851 à 1918. Il en reste une galerie inondée d'une centaine de mètres, fréquentée par le Petit Rhinolophe.",
      especes: ["Petit Rhinolophe"],
      actions: ["Contrôle de la grille et du panneau à l'entrée"],
      cadre: "Convention de 2005, puis convention avec le propriétaire à partir de 2012, par périodes de cinq ans",
      acces: "Entrée interdite : gîte à chauves-souris et risque d'accident.",
      sources: ["Livret des sites, 2018", "Mines de Spergane et Guadigliolu, 2022"]
    },
    {
      code: "MURA", nom: "Muratellu", projet: "compensation",
      groupe: "Forêt", maitrise: "convention", statut: "confirmer", debut: 2017, fin: 2037, declaree: 1.6,
      averifier: "Convention signée jusqu'en 2037, mais site absent des couches SIG et du tableau foncier.",
      milieu: "Chênaie verte, affleurements rocheux", altitude: "150 m",
      description: "Compensation d'un programme immobilier à Porto-Vecchio : une parcelle de chênes verts, entourée de terrains où vit la Tortue d'Hermann. L'objectif est d'y ouvrir des milieux qui lui conviennent.",
      especes: ["Tortue d'Hermann (alentours)"],
      actions: ["2018 : premier état des lieux des habitats", "Ouverture du milieu pour la Tortue d'Hermann, prévue par la convention"],
      cadre: "Convention de vingt ans avec le propriétaire et le promoteur, 2017–2037",
      acces: "Terrain privé, pas d'accès public.",
      sources: ["Livret des sites, 2018", "État des lieux de Muratellu, 2018"]
    },
    {
      code: "FIGA", nom: "Figarella", projet: "compensation",
      groupe: "Maquis", maitrise: "ore", statut: "signature", declaree: 88.8,
      averifier: "Dix obligations réelles environnementales de trente ans prévues ; aucune version signée retrouvée en décembre 2026.",
      milieu: "Mosaïque de maquis, pâtures et boisements",
      description: "Deuxième îlot de compensation de la route « Pénétrante Est d'Ajaccio ». Pâturages, prairies de fauche et maquis s'y mêlent : la gestion se construit avec les propriétaires et les éleveurs.",
      especes: ["Tortue d'Hermann"],
      actions: ["État initial écologique", "Plan de gestion 2026–2031, finalisé en novembre 2026"],
      cadre: "Obligations réelles environnementales en cours de signature",
      acces: "Terrains privés, pas d'accès public.",
      sources: ["Rapport d'activité 2024", "Plan de gestion 2026–2031"]
    }
  ]
};
