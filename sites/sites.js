/*
 * Fiches des sites en gestion du CEN Corse.
 * Ce fichier se modifie à la main ; les contours viennent de contours.js (voir maj-contours.py).
 *
 * Dépôt public : pas de nom de propriétaire, de numéro de parcelle, de coût,
 * ni d'emplacement précis d'espèce protégée.
 *
 * Champs d'un site :
 *   code         identifiant du site dans la couche SIG (SITE_CEN)
 *   projet       id d'un projet ci-dessous
 *   secteur      commune, ou secteur large pour un site non localisé
 *   nonLocalise  true : contour non diffusé, le site apparaît dans la liste mais pas sur la carte
 *   surface      en hectares, seulement si le site n'a pas de contour publié
 *   zonages      [code INPN, nom, type, part du site couverte en %] (croisement du contour avec l'INPN)
 *   sources      documents d'où viennent les informations
 */
window.CEN_SITES = {
  projets: [
    {
      id: "buglosse",
      nom: "Buglosse crépue",
      titre: "Conservation de la Buglosse crépue (Anchusa crispa)",
      couleur: "#2f69b8",
      texte: "Plan national d'actions 2023–2026, animé par le CEN Corse, et Fonds vert (2023–2025, reconduit pour 2026–2029). Mise en défens, restauration des dunes, arrachage des plantes envahissantes, comptages chaque année avec le Conservatoire botanique."
    },
    {
      id: "silene",
      nom: "Silène velouté",
      titre: "Stations à Silène velouté de la baie de Porto-Vecchio",
      couleur: "#b23a78",
      texte: "Le CEN Corse intervient depuis 1994 sur sept stations littorales et insulaires à Silène velouté : comptage annuel, lutte contre les plantes envahissantes, sensibilisation. Le projet vise aujourd'hui une protection forte, dans le cadre de la Stratégie nationale pour les aires protégées 2030."
    },
    {
      id: "tenda",
      nom: "Massif de Tenda",
      titre: "Sites en convention du massif de Tenda",
      couleur: "#4f8a10",
      texte: "Deux sites voisins gérés en convention avec leurs propriétaires : un étang et une forêt relictuelle de pins laricio."
    },
    {
      id: "olmo",
      nom: "Olmo – AKUO",
      titre: "Biodiversité des parcs solaires d'Olmo",
      couleur: "#d9781a",
      texte: "Partenariat avec AKUO Corse Énergies, qui finance le plan de gestion mis en œuvre par le CEN Corse : inventaires, entretien des milieux, accueil des scolaires."
    },
    {
      id: "audouin",
      nom: "Goéland d'Audouin",
      titre: "Colonie de Goélands d'Audouin d'Aspretto",
      couleur: "#0f7f86",
      texte: "Suivi et protection de la colonie avec la Marine nationale, dans le cadre du site Natura 2000 et d'une convention avec le ministère des Armées signée en 2022. Suite du programme européen LIFE+ « Défense Nature 2 Mil » (2013–2017)."
    },
    {
      id: "compensation",
      nom: "Mesures compensatoires",
      titre: "Mesures compensatoires",
      couleur: "#6b5a8e",
      texte: "Sites gérés pour compenser, sur la durée, les impacts d'un projet d'aménagement sur des espèces protégées. Le CEN Corse rédige le plan de gestion, le met en œuvre et en suit les effets."
    }
  ],

  sites: [
    {
      code: "PORT", nom: "Portigliolu", projet: "buglosse", secteur: "Propriano",
      milieu: "Littoral, dunes sableuses", altitude: "2 m",
      description: "Cordon dunaire qui borde la plaine du Rizzanese, dans le golfe du Valinco. La Buglosse crépue y est bien présente, avec la sous-espèce valincoana, propre à ce golfe.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Accueil du public et panneaux d'information"],
      cadre: "Autorisation d'occupation du domaine public maritime",
      zonages: [
        ["FR9400594", "Sites à Anchusa crispa de l'embouchure du Rizzanese et d'Olmeto", "Natura 2000 (ZSC)", 100],
        ["940030996", "Zone humide et plage du Rizzanese, plage de Portigliolo", "ZNIEFF 1", 100]
      ],
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "CAPP", nom: "Cappicciolu", projet: "buglosse", secteur: "Olmeto",
      milieu: "Littoral, dunes sableuses", altitude: "1 m",
      description: "Plage d'environ 250 mètres de long sur 10 à 15 mètres de large, nichée dans un creux du socle rocheux. Un fourré à lentisques la sépare du lotissement voisin.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Contrôle et remplacement des panneaux d'information"],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2003",
      zonages: [
        ["FR9400594", "Sites à Anchusa crispa de l'embouchure du Rizzanese et d'Olmeto", "Natura 2000 (ZSC)", 53],
        ["940031016", "Plages de Cala Piscona, Cappiciolo et de Campitella", "ZNIEFF 1", 98]
      ],
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "CANN", nom: "Cannella", projet: "buglosse", secteur: "Sari-Solenzara",
      milieu: "Littoral, dunes sableuses", altitude: "1 m",
      description: "Petite baie au débouché du ruisseau de Cannella. La dune a été fortement remodelée par les aménagements, justement là où pousse la Buglosse crépue.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: [
        "2025 : un escalier qui coupait la population en deux remplacé par un platelage en bois sur pilotis",
        "2025 : grand chantier d'arrachage des figuiers de Barbarie, yuccas, agaves et griffes de sorcière",
        "Comptage annuel de la Buglosse crépue"
      ],
      cadre: "Autorisation d'occupation du domaine public maritime, depuis 2003",
      zonages: [
        ["FR9400604", "Station d'Anchusa crispa de Cannella", "Natura 2000 (ZSC)", 38],
        ["940014122", "Station d'Anchusa crispa de la baie de Canella", "ZNIEFF 1", 36]
      ],
      acces: "Plage ouverte au public, très fréquentée l'été. Rester sur le platelage.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "FAVO", nom: "Favone", projet: "buglosse", secteur: "Sari-Solenzara",
      milieu: "Littoral, dunes sableuses", altitude: "2 m",
      description: "Anse d'environ 500 mètres, entre la rivière de Favone au nord et le ruisseau de Cicolellu au sud. La végétation naturelle des dunes y est très appauvrie par la fréquentation et les aménagements.",
      especes: ["Buglosse crépue", "Panicaut maritime", "Roquette de mer", "Lys de mer"],
      actions: ["Comptage annuel de la Buglosse crépue", "Arrachage des griffes de sorcière", "Accueil du public et panneaux d'information"],
      cadre: "Convention sur le domaine public maritime, mise à jour en 2013",
      zonages: [["940030815", "Stations botaniques de l'anse de Favone", "ZNIEFF 1", 100]],
      acces: "Plage ouverte au public, très fréquentée l'été.",
      sources: ["Livret des sites, 2018", "Rapport d'activité 2025"]
    },
    {
      code: "CASE", nom: "Casetta Bianca", projet: "silene", secteur: "Porto-Vecchio",
      milieu: "Littoral",
      description: "Station littorale à Silène velouté du golfe de Porto-Vecchio, une plante protégée qui ne pousse que sur quelques côtes de Corse et de Sardaigne. Ses effectifs sont comptés depuis 1996.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté", "Lutte contre les griffes de sorcière", "Sensibilisation du public et des scolaires"],
      zonages: [
        ["940030848", "Stations à Silene velutina et à Rouya polygama du golfe de Porto-Vecchio", "ZNIEFF 1", 4],
        ["940004101", "Suberaie et stations à Tortue d'Hermann de Porto-Vecchio", "ZNIEFF 2", 3]
      ],
      acces: "Station fragile : ne pas piétiner la végétation du bord de mer.",
      sources: ["Gestion des sites à Silene velutina, rapport 2022", "Rapport d'activité 2024"]
    },
    {
      code: "PUNT", nom: "Punta Rossa", projet: "silene", secteur: "Porto-Vecchio",
      milieu: "Littoral",
      description: "Deuxième station littorale du golfe de Porto-Vecchio. D'une année à l'autre, l'effectif total varie beaucoup avec le nombre de jeunes plants ; celui des pieds fleuris reste à peu près stable.",
      especes: ["Silène velouté"],
      actions: ["Comptage annuel du Silène velouté", "Lutte contre les plantes envahissantes", "Sensibilisation du public et des scolaires"],
      zonages: [
        ["940030848", "Stations à Silene velutina et à Rouya polygama du golfe de Porto-Vecchio", "ZNIEFF 1", 32],
        ["FR9402010", "Baie de Stagnolu, golfu di Sognu, golfe de Porto-Vecchio", "Natura 2000 (ZSC)", 2]
      ],
      acces: "Station fragile : ne pas piétiner la végétation du bord de mer.",
      sources: ["Gestion des sites à Silene velutina, rapport 2022", "Rapport d'activité 2024"]
    },
    {
      code: "PANT", nom: "Pantano", projet: "tenda", secteur: "Canavaggia",
      milieu: "Zone humide",
      description: "Petit étang installé dans une dépression entre deux vallons, au sud du massif de Tenda, entouré de maquis, de ronciers et d'une saulaie. Il abrite une population isolée de Cistude d'Europe, une tortue d'eau douce.",
      especes: ["Cistude d'Europe", "Héron cendré", "Aigrette garzette", "Martin-pêcheur d'Europe"],
      actions: [
        "Suivi de la Cistude depuis 2020 : capture-marquage-recapture et radio-pistage",
        "Suivi du niveau d'eau par sonde depuis 2020",
        "Inventaires de la faune"
      ],
      cadre: "Convention avec les propriétaires depuis 2016",
      zonages: [],
      acces: "Terrains privés et pâturés, pas d'accès aménagé.",
      sources: ["Suivi du site de l'étang de Pantano, 2022", "Rapport d'activité 2024"]
    },
    {
      code: "VETR", nom: "Vetrice", projet: "tenda", secteur: "Canavaggia",
      milieu: "Forêt montagnarde", altitude: "1 100 m",
      description: "L'une des dernières forêts de pins laricio du massif de Tenda : environ 5 hectares de vieux arbres sur un versant nord, sur un sous-bois de bruyères. Le Pin maritime la concurrence et le risque d'incendie est fort.",
      especes: ["Pin laricio de Corse", "Sittelle corse", "Bec-croisé des sapins", "Pic épeiche"],
      actions: [
        "Débroussaillement des bruyères contre le risque d'incendie, depuis 2012",
        "Cerclage expérimental de pins maritimes au profit du Pin laricio",
        "2024 : suivi des oiseaux, 16 espèces contactées"
      ],
      cadre: "Convention avec le propriétaire depuis 2011",
      zonages: [],
      acces: "Difficile d'accès, pas de sentier aménagé.",
      sources: ["Livret des sites, 2018", "Suivi du site de Vetrice, 2021", "Rapport d'activité 2024"]
    },
    {
      code: "OLMO", nom: "Olmo", projet: "olmo", secteur: "Aghione",
      milieu: "Prairies et zones humides",
      description: "Deux parcs photovoltaïques implantés en 2010 et 2015, séparés par une zone humide traversée par le ruisseau de Variatoghu. Prairies, mares et maquis s'y côtoient ; 4 000 m² sont réservés à la protection et à la découverte de la nature.",
      especes: ["Tortue d'Hermann", "Amphibiens", "Libellules", "Papillons de jour"],
      actions: [
        "Inventaires de la flore, des libellules, des papillons, des amphibiens et des reptiles",
        "Entretien du parcours éducatif ouvert en 2022",
        "2025 : 67 élèves de Ghisonaccia accueillis"
      ],
      cadre: "Plan de gestion 2021–2026, financé par AKUO",
      zonages: [],
      acces: "Site industriel clôturé, visites accompagnées seulement.",
      sources: ["Rapports d'activité 2024 et 2025", "Gestion et suivi du site d'Olmo, 2026"]
    },
    {
      code: "ASPR", nom: "Aspretto", projet: "audouin", secteur: "Ajaccio",
      milieu: "Littoral, jetée portuaire",
      description: "Jetée de la base navale d'Aspretto, où le Goéland d'Audouin niche depuis 1990. La colonie réunit selon les années 70 à 100 % des couples nicheurs de France.",
      especes: ["Goéland d'Audouin"],
      actions: [
        "Suivi de la reproduction chaque année, par le CEN Corse depuis 2021",
        "Baguage et contrôle des oiseaux bagués",
        "Abris à poussins et régulation du Goéland leucophée"
      ],
      cadre: "Convention avec le ministère des Armées, signée en 2022",
      zonages: [
        ["FR9412001", "Colonie de Goélands d'Audouin d'Aspretto/Ajaccio", "Natura 2000 (ZPS)", 97],
        ["940030580", "Digue d'Aspretto", "ZNIEFF 1", 68],
        ["FR9402017", "Golfe d'Ajaccio", "Natura 2000 (ZSC)", 32]
      ],
      acces: "Base militaire, accès interdit au public.",
      sources: ["Bilan de la reproduction du Goéland d'Audouin, 2026"]
    },
    {
      code: "STILL", nom: "Stiletto", projet: "compensation", secteur: "Secteur d'Ajaccio", nonLocalise: true,
      milieu: "Maquis", surface: 36.5,
      description: "Compensation du projet immobilier « Jardins du Stiletto ». La gestion vise une mosaïque de milieux ouverts et boisés, favorable à la Tortue d'Hermann, aux orchidées protégées et aux habitats temporairement humides.",
      especes: ["Tortue d'Hermann", "Sérapias négligé", "Isoète épineux"],
      actions: ["Ouverture du maquis en mosaïque", "Arrachage des agaves et figuiers de Barbarie", "Création et restauration de points d'eau"],
      cadre: "Obligation réelle environnementale de 60 ans, signée en 2021, et convention de gestion de 2025",
      sources: ["Rapports d'activité 2024 et 2025"]
    },
    {
      code: "SANT", nom: "Sant'Angelo", projet: "compensation", secteur: "Secteur d'Ajaccio", nonLocalise: true,
      milieu: "Maquis", surface: 36.5,
      description: "Compensation de la route « Pénétrante Est d'Ajaccio », portée par la Collectivité de Corse. La future route coupera le site en deux : le CEN Corse étudie les déplacements des tortues pour bien placer les passages à faune.",
      especes: ["Tortue d'Hermann"],
      actions: ["Suivi GPS d'une quinzaine de Tortues d'Hermann, prévu au printemps 2026", "Inventaires : insectes, chauves-souris, cours d'eau, végétation", "Chantiers bénévoles et information des usagers"],
      cadre: "Plan de gestion 2024–2029, validé en comité de suivi",
      sources: ["Rapports d'activité 2024 et 2025", "Plan de gestion 2024–2029"]
    },
    {
      code: "LORE", nom: "Loregaz", projet: "compensation", secteur: "Secteur d'Ajaccio", nonLocalise: true,
      milieu: "Maquis et pelouses à orchidées", surface: 20,
      description: "Trois îlots — Loretto, Vignola et Suartello — gérés pour le compte d'ENGIE, en compensation de la station de gaz du Loretto. Ils servent aussi de terrain d'étude à une thèse.",
      especes: ["Tortue d'Hermann", "Sérapias à petites fleurs"],
      actions: ["Inventaires annuels des orchidées protégées et de la Tortue d'Hermann", "Entretien du maquis en mosaïque et des pelouses à orchidées", "Arrachage des ailantes et acacias", "Pose de refuges anti-feu pour la petite faune"],
      cadre: "Gestion depuis 2017",
      sources: ["Rapports d'activité 2024 et 2025"]
    },
    {
      code: "ASIN", nom: "Asinao", projet: "compensation", secteur: "Corse-du-Sud", nonLocalise: true,
      milieu: "Forêt montagnarde", surface: 22,
      description: "Compensation du barrage du Rizzanese, portée par EDF. Le site est géré au profit d'une plante protégée, menacée surtout par la fermeture du milieu.",
      especes: [],
      actions: ["Inventaire complet des stations en 2023", "Maintien de milieux ouverts"],
      cadre: "Convention EDF – commune – CEN Corse et plan de gestion 2023–2033",
      sources: ["Plan de gestion 2023–2033"]
    }
  ]
};
