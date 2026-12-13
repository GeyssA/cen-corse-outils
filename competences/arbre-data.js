/*
  Arbre des compétences du CEN Corse : la liste de référence.

  Domaine > branche > compétence. Chaque compétence a une origine :
    a = citée dans la présentation de l'app CEN Corse (expertises de l'équipe)
    d = demandée dans la liste de départ
    p = ajoutée en complément

  État des lieux arrêté le 13/12/2026 : maîtrise par la structure, de 0 à 10.
  Troisième position du tableau :
    7          note de maîtrise sur 10 (compte dans la carte de la structure)
    "appui"    en appui : on peut y contribuer ou y être associé, sans vocation à la
               développer (hors de nos missions, pas un laboratoire, pas les
               infrastructures, une autre structure en a la charge). Hors note.
    "x"        pas pour nous : masquée de l'arbre
  Quatrième position : "!" pour une priorité (à acquérir ou à renforcer).
  Sans valeur : pas encore notée.
  Le « code » de chaque domaine sert à la carte de la structure (octogone).

  Aucune donnée personnelle ici : les niveaux de chacun restent dans le navigateur.
*/
window.CEN_ARBRE = {
  version: "2026-12-13",
  domaines: [
    {
      id: "geo", code: "GÉO", nom: "Géomatique & données", court: "Géomatique", couleur: 1,
      resume: "Cartographier, structurer, analyser et partager la donnée naturaliste.",
      branches: [
        { nom: "SIG & cartographie", comp: [
          ["SIG bureautique (QGIS)", "a", 9],
          ["Cartographie thématique et sémiologie", "d", 8],
          ["Analyse spatiale (zonages, réseaux, connectivité)", "p", 5],
          ["Cartographie des habitats et de la végétation", "a", 4],
          ["Atlas et cartes interactives web", "p", 7],
        ]},
        { nom: "Télédétection", comp: [
          ["Photo-interprétation (orthophotos, historiques)", "d", 6],
          ["Imagerie satellite (Sentinel, Landsat)", "d", 6],
          ["LiDAR et modèles numériques de terrain", "p", 5],
          ["Drone : pilotage (télépilote certifié)", "p", "appui"],
          ["Drone : photogrammétrie et orthomosaïques", "p", "appui"],
          ["Classification d'occupation du sol", "d", "appui"],
        ]},
        { nom: "Bases de données", comp: [
          ["Conception et administration de BDD (PostgreSQL / PostGIS)", "d", 8],
          ["Standards SINP, référentiel TAXREF", "p", 8],
          ["GeoNature et plateformes de données naturalistes", "p", 8],
          ["Validation et qualité des données", "a", 8],
          ["Saisie terrain mobile (QField, applications)", "p", 10],
          ["Diffusion, licences et données ouvertes", "p", 7],
        ]},
        { nom: "Programmation & outils", comp: [
          ["R pour l'analyse de données", "d", 8],
          ["Python et automatisation", "p", 6],
          ["Développement d'outils web", "a", 8],
          ["IA et modèles de langage appliqués", "a", "x"],
          ["Tableaux de bord et visualisation de données", "p", 8],
        ]},
      ],
    },
    {
      id: "faune", code: "FAU", nom: "Naturalistes — faune", court: "Faune", couleur: 2,
      resume: "Reconnaître, inventorier et suivre les animaux de Corse, des vertébrés aux invertébrés.",
      branches: [
        { nom: "Oiseaux", comp: [
          ["Ornithologie : identification à vue et au chant", "a", 10],
          ["Oiseaux nicheurs : suivis et protocoles (STOC, IPA)", "a", 10],
          ["Rapaces et grands rapaces (Gypaète, Balbuzard)", "a", 10],
          ["Oiseaux marins et littoraux", "a", 9],
          ["Migration et hivernants (comptages Wetlands)", "p", 10],
          ["Baguage (programme personnel CRBPO)", "p", "appui"],
        ]},
        { nom: "Reptiles & amphibiens", comp: [
          ["Herpétologie : amphibiens", "a", 10],
          ["Herpétologie : reptiles", "a", 10],
          ["Tortues terrestres et aquatiques (Hermann, Cistude)", "a", 10],
          ["POPAmphibien / POPReptile", "a", 10],
          ["Capture, manipulation et marquage", "a", 10],
        ]},
        { nom: "Mammifères", comp: [
          ["Chiroptères : acoustique et gîtes", "p", "appui"],
          ["Micromammifères (pelotes, piégeage)", "p", "appui"],
          ["Ongulés et grands mammifères (mouflon, cerf)", "p", "appui"],
          ["Mammifères semi-aquatiques", "p", "appui"],
          ["Mammifères marins", "a", "appui"],
        ]},
        { nom: "Milieux aquatiques", comp: [
          ["Poissons d'eau douce", "p", 2],
          ["Macro-invertébrés aquatiques (indices biologiques)", "p", 6],
          ["Crustacés et faune des mares temporaires", "p", 3],
        ]},
        { nom: "Insectes & autres invertébrés", comp: [
          ["Lépidoptères (rhopalocères et hétérocères)", "d", 3],
          ["Odonates", "d", 3],
          ["Orthoptères", "d", 3],
          ["Coléoptères saproxyliques", "d", 3],
          ["Pollinisateurs (abeilles sauvages, syrphes)", "d", "appui"],
          ["Araignées", "p", "appui"],
          ["Mollusques terrestres et aquatiques", "p", "appui"],
        ]},
      ],
    },
    {
      id: "gestion", code: "GES", nom: "Gestion & restauration des milieux", court: "Gestion", couleur: 3,
      resume: "Planifier, conduire et évaluer la gestion des sites, du diagnostic au chantier.",
      branches: [
        { nom: "Planification", comp: [
          ["Plans de gestion", "a", 8],
          ["Évaluation de l'état de conservation", "p", 7],
          ["Suivi et évaluation de l'efficacité de la gestion", "p", 7],
        ]},
        { nom: "Restauration écologique", comp: [
          ["Restauration de zones humides et mares", "d", 4, "!"],
          ["Restauration de cours d'eau et ripisylves", "d", 4, "!"],
          ["Restauration de dunes et milieux littoraux", "p", 2],
          ["Lutte contre les espèces exotiques envahissantes", "a", 4],
          ["Renforcement de populations et translocations", "a", 7],
          ["Génie écologique et végétalisation (semences locales)", "p", 2],
        ]},
        { nom: "Eau & sols", comp: [
          ["Hydrologie et fonctionnement hydraulique", "d", 3],
          ["Hydromorphologie des cours d'eau", "p", 2],
          ["Pédologie et délimitation des zones humides", "p", "appui"],
          ["Qualité de l'eau et physico-chimie", "p", 4],
        ]},
        { nom: "Gestion agro-sylvo-pastorale", comp: [
          ["Pastoralisme et conventions avec les éleveurs", "p", 8],
          ["Gestion forestière et vieux bois", "p", "appui"],
          ["Brûlage dirigé et défense contre les incendies", "p", "appui"],
          ["Agriculture et biodiversité (MAEC, haies)", "a", 9],
        ]},
        { nom: "Chantiers & matériel", comp: [
          ["Conduite de chantier et suivi d'entreprises", "d", 8],
          ["Débroussailleuse et tronçonneuse (certification)", "d", "appui"],
          ["Pose de clôtures, mises en défens, aménagements", "d", 8],
          ["Conduite 4×4, remorque et engins", "d", "x"],
          ["Navigation (permis bateau)", "d", 7],
          ["Travail en hauteur et cordes", "p", "x"],
          ["Secourisme (SST / PSC1)", "p", 2],
          ["Entretien et logistique du matériel scientifique", "d", 8],
        ]},
      ],
    },
    {
      id: "com", code: "COM", nom: "Communication, médiation & réseaux", court: "Communication", couleur: 4,
      resume: "Faire connaître, transmettre, fédérer : du visuel à l'animation de réseaux.",
      branches: [
        { nom: "Création & médias", comp: [
          ["Création de visuels et graphisme", "d", 6],
          ["Respect de la charte graphique et mise en page", "p", 4, "!"],
          ["Photographie naturaliste", "p", 6],
          ["Vidéo et montage", "p", 2],
          ["Infographie et vulgarisation de données", "p", 8],
          ["Signalétique et panneaux d'interprétation", "p", 8],
        ]},
        { nom: "Communication numérique", comp: [
          ["Réseaux sociaux : contenus et calendrier", "d", 7],
          ["Site web et newsletter", "p", 5, "!"],
          ["Relations presse", "p", 7],
          ["Rédaction grand public", "p", 6],
        ]},
        { nom: "Médiation & pédagogie", comp: [
          ["Animation nature scolaire (EEDD)", "a", 8],
          ["Sorties et animations grand public", "a", 10],
          ["Création d'outils pédagogiques", "a", 9],
          ["Conférences et prise de parole", "a", 7],
          ["Formation de professionnels", "a", 7],
          ["Sciences participatives", "p", 6],
          ["Animation de chantiers bénévoles", "p", 5],
        ]},
        { nom: "Réseaux d'acteurs", comp: [
          ["Connaissance des services de l'État (DREAL, DDTM, OFB)", "d", 10],
          ["Connaissance des collectivités (CdC, OEC, communes)", "d", 9],
          ["Liens avec le monde scientifique (université, CBNC, PNRC)", "d", 7, "!"],
          ["Contacts avec les agriculteurs et les éleveurs", "d", 7],
          ["Liens avec chasseurs, pêcheurs et forestiers", "p", 5],
          ["Réseau des CEN et réseaux nationaux", "d", 6],
          ["Animation de réseaux et de groupes de travail", "d", 8],
          ["Concertation et médiation des conflits d'usage", "p", 7],
          ["Langue corse", "p", 4],
          ["Anglais et coopération internationale", "p", 5],
        ]},
      ],
    },
    {
      id: "projets", code: "PRO", nom: "Projets & fonctionnement", court: "Projets", couleur: 5,
      resume: "Monter, financer et piloter les projets ; faire tourner l'association.",
      branches: [
        { nom: "Montage & financements", comp: [
          ["Montage de projets européens (LIFE, Interreg, FEDER)", "a", 9],
          ["Montage de projets régionaux et nationaux (Fonds vert, AMI OFB)", "a", 10],
          ["Réponse aux marchés publics", "p", 10],
          ["Mécénat et financements privés", "p", 8],
        ]},
        { nom: "Pilotage", comp: [
          ["Gestion de projets complexes", "a", 8],
          ["Plan de charge et suivi des temps", "p", 5],
          ["Coordination de partenaires", "p", 8],
          ["Rapportage et bilans aux financeurs", "p", 10],
        ]},
        { nom: "Administration & finances", comp: [
          ["Comptabilité et comptabilité analytique", "a", 7],
          ["Gestion budgétaire et trésorerie", "p", 7],
          ["Ressources humaines et paie", "p", 10],
          ["Management d'équipe", "p", 7],
          ["Achats, assurances et marchés", "p", 7],
        ]},
        { nom: "Vie associative", comp: [
          ["Gouvernance associative (CA, AG, adhérents)", "p", 8],
          ["Mobilisation et accueil de bénévoles", "p", 5, "!"],
          ["Stratégie et projet associatif", "p", 5, "!"],
          ["Accueil et encadrement de stagiaires", "p", 8],
        ]},
      ],
    },
    {
      id: "flore", code: "FLO", nom: "Naturalistes — flore & habitats", court: "Flore", couleur: 6,
      resume: "Connaître la flore insulaire, ses milieux et leur fonctionnement.",
      branches: [
        { nom: "Botanique", comp: [
          ["Flore vasculaire de Corse", "a", 5, "!"],
          ["Flore patrimoniale et endémique", "a", 5, "!"],
          ["Plantes des milieux serpentiniques", "a", 5],
          ["Bryophytes (mousses)", "d", "x"],
          ["Lichens", "d", "x"],
          ["Champignons", "d", "x"],
          ["Algues et characées", "p", "x"],
        ]},
        { nom: "Habitats & écosystèmes", comp: [
          ["Phytosociologie", "p", "appui"],
          ["Habitats d'intérêt communautaire (Natura 2000)", "a", 6],
          ["Mares temporaires méditerranéennes", "p", 4],
          ["Milieux littoraux et dunaires", "p", 3],
          ["Forêts et vieux arbres", "p", 4],
          ["Milieux d'altitude", "p", 4],
          ["Écologie terrestre", "a", 8],
        ]},
        { nom: "Conservation de la flore", comp: [
          ["Suivis démographiques de plantes", "a", 5],
          ["Récolte et conservation de graines", "p", "appui"],
          ["Multiplication et culture conservatoire", "p", "appui"],
        ]},
      ],
    },
    {
      id: "sciences", code: "SCI", nom: "Sciences & recherche", court: "Sciences", couleur: 7,
      resume: "Concevoir des études robustes, analyser, innover et publier.",
      branches: [
        { nom: "Conception d'études", comp: [
          ["Protocoles et plans d'échantillonnage", "d", 8],
          ["Veille et synthèse bibliographique", "p", 7],
          ["Projets de recherche expérimentaux", "a", 6, "!"],
        ]},
        { nom: "Analyse & modélisation", comp: [
          ["Biostatistiques", "a", 8],
          ["Capture-marquage-recapture et dynamique des populations", "p", 7],
          ["Modèles de répartition des espèces", "a"],
          ["Modèles d'occupation et détectabilité", "p", 6],
          ["Analyses multivariées et écologie des communautés", "p", 7],
        ]},
        { nom: "Techniques d'étude", comp: [
          ["Génétique et génétique des populations", "a", "appui"],
          ["ADN environnemental", "p", "appui"],
          ["Bioacoustique : enregistrement et protocoles", "a", "appui"],
          ["Traitement acoustique (tri automatique, BirdNET, Tadarida)", "d", "appui"],
          ["Télémétrie VHF (radiopistage)", "d", 8],
          ["Balises GPS et analyse des déplacements", "d", 4],
          ["Pièges photographiques", "p", 8],
          ["Écomorphologie", "a", "x"],
          ["Écophysiologie", "a", "x"],
        ]},
        { nom: "Santé de la faune", comp: [
          ["Études sanitaires et pathogènes (chytrides…)", "a", "appui"],
          ["Origine de la mortalité de la faune sauvage", "a", 8],
          ["Études de mortalité aviaire (éoliennes, lignes électriques)", "d", 6],
          ["Biosécurité sur le terrain", "p", 7],
        ]},
        { nom: "Valorisation", comp: [
          ["Rédaction scientifique et publication", "p", 7],
          ["Communication en colloque", "d", 6],
          ["Encadrement de stages et de thèses", "p", 8],
        ]},
      ],
    },
    {
      id: "foncier", code: "FON", nom: "Foncier, droit & politiques publiques", court: "Foncier & droit", couleur: 8,
      resume: "Sécuriser les sites et accompagner les politiques publiques de biodiversité.",
      branches: [
        { nom: "Maîtrise foncière", comp: [
          ["Animation foncière et négociation", "a", 7],
          ["Acquisition foncière", "d", 6],
          ["Conventions de gestion et baux", "a", 8],
          ["Obligations réelles environnementales (ORE)", "a", 8],
          ["Recherche cadastrale et enquêtes foncières", "a", 8],
        ]},
        { nom: "Droit de l'environnement", comp: [
          ["Espèces protégées et dérogations", "a", "appui"],
          ["Séquence éviter-réduire-compenser", "a", 7],
          ["Mise en œuvre de mesures compensatoires", "a", 8],
          ["Évaluation des incidences Natura 2000", "p", 7],
          ["Urbanisme et prise en compte de la biodiversité", "p", 7],
        ]},
        { nom: "Politiques publiques", comp: [
          ["Animation Natura 2000 (DOCOB)", "a", 7],
          ["Animation de plans nationaux d'actions (PNA)", "a", 9],
          ["Trame verte, bleue et turquoise", "a", 5],
          ["Stratégie des aires protégées (SNAP)", "a", 5],
          ["Avis et expertise pour les collectivités", "p", 7],
        ]},
      ],
    },
  ],
};
