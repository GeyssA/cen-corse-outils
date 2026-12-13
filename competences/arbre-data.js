/*
  Arbre des compétences du CEN Corse : la liste de référence.

  Domaine > branche > compétence. Chaque compétence a une origine :
    a = citée dans la présentation de l'app CEN Corse (expertises de l'équipe)
    d = demandée dans la liste de départ
    p = proposée en complément, à trier

  La maîtrise par la structure se note de 0 à 10 dans la page (onglet « Trier et noter »).
  Une fois arrêtée, elle peut être reportée ici, en troisième et quatrième positions :
    ["Nom", "a", 7]        note de maîtrise 7 / 10
    ["Nom", "a", 2, "!"]   note 2 / 10, priorité (à acquérir ou à renforcer)
    ["Nom", "p", "x"]      pas pour nous (écartée)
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
          ["SIG bureautique (QGIS)", "a"],
          ["Cartographie thématique et sémiologie", "d"],
          ["Analyse spatiale (zonages, réseaux, connectivité)", "p"],
          ["Cartographie des habitats et de la végétation", "a"],
          ["Atlas et cartes interactives web", "p"],
        ]},
        { nom: "Télédétection", comp: [
          ["Photo-interprétation (orthophotos, historiques)", "d"],
          ["Imagerie satellite (Sentinel, Landsat)", "d"],
          ["LiDAR et modèles numériques de terrain", "p"],
          ["Drone : pilotage (télépilote certifié)", "p"],
          ["Drone : photogrammétrie et orthomosaïques", "p"],
          ["Classification d'occupation du sol", "d"],
        ]},
        { nom: "Bases de données", comp: [
          ["Conception et administration de BDD (PostgreSQL / PostGIS)", "d"],
          ["Standards SINP, référentiel TAXREF", "p"],
          ["GeoNature et plateformes de données naturalistes", "p"],
          ["Validation et qualité des données", "a"],
          ["Saisie terrain mobile (QField, applications)", "p"],
          ["Diffusion, licences et données ouvertes", "p"],
        ]},
        { nom: "Programmation & outils", comp: [
          ["R pour l'analyse de données", "d"],
          ["Python et automatisation", "p"],
          ["Développement d'outils web", "a"],
          ["IA et modèles de langage appliqués", "a"],
          ["Tableaux de bord et visualisation de données", "p"],
        ]},
      ],
    },
    {
      id: "faune", code: "FAU", nom: "Naturalistes — faune", court: "Faune", couleur: 2,
      resume: "Reconnaître, inventorier et suivre les animaux de Corse, des vertébrés aux invertébrés.",
      branches: [
        { nom: "Oiseaux", comp: [
          ["Ornithologie : identification à vue et au chant", "a"],
          ["Oiseaux nicheurs : suivis et protocoles (STOC, IPA)", "a"],
          ["Rapaces et grands rapaces (Gypaète, Balbuzard)", "a"],
          ["Oiseaux marins et littoraux", "a"],
          ["Migration et hivernants (comptages Wetlands)", "p"],
          ["Baguage (programme personnel CRBPO)", "p"],
        ]},
        { nom: "Reptiles & amphibiens", comp: [
          ["Herpétologie : amphibiens", "a"],
          ["Herpétologie : reptiles", "a"],
          ["Tortues terrestres et aquatiques (Hermann, Cistude)", "a"],
          ["POPAmphibien / POPReptile", "a"],
          ["Capture, manipulation et marquage (PIT-tag)", "a"],
        ]},
        { nom: "Mammifères", comp: [
          ["Chiroptères : acoustique et gîtes", "p"],
          ["Micromammifères (pelotes, piégeage)", "p"],
          ["Ongulés et grands mammifères (mouflon, cerf)", "p"],
          ["Mammifères semi-aquatiques", "p"],
          ["Mammifères marins", "a"],
        ]},
        { nom: "Milieux aquatiques", comp: [
          ["Poissons d'eau douce", "p"],
          ["Macro-invertébrés aquatiques (indices biologiques)", "p"],
          ["Crustacés et faune des mares temporaires", "p"],
        ]},
        { nom: "Insectes & autres invertébrés", comp: [
          ["Lépidoptères (rhopalocères et hétérocères)", "d"],
          ["Odonates", "d"],
          ["Orthoptères", "d"],
          ["Coléoptères saproxyliques", "d"],
          ["Pollinisateurs (abeilles sauvages, syrphes)", "d"],
          ["Araignées", "p"],
          ["Mollusques terrestres et aquatiques", "p"],
        ]},
      ],
    },
    {
      id: "gestion", code: "GES", nom: "Gestion & restauration des milieux", court: "Gestion", couleur: 3,
      resume: "Planifier, conduire et évaluer la gestion des sites, du diagnostic au chantier.",
      branches: [
        { nom: "Planification", comp: [
          ["Plans de gestion (méthode CT88)", "a"],
          ["Évaluation de l'état de conservation", "p"],
          ["Suivi et évaluation de l'efficacité de la gestion", "p"],
        ]},
        { nom: "Restauration écologique", comp: [
          ["Restauration de zones humides et mares", "d"],
          ["Restauration de cours d'eau et ripisylves", "d"],
          ["Restauration de dunes et milieux littoraux", "p"],
          ["Lutte contre les espèces exotiques envahissantes", "a"],
          ["Renforcement de populations et translocations", "a"],
          ["Génie écologique et végétalisation (semences locales)", "p"],
        ]},
        { nom: "Eau & sols", comp: [
          ["Hydrologie et fonctionnement hydraulique", "d"],
          ["Hydromorphologie des cours d'eau", "p"],
          ["Pédologie et délimitation des zones humides", "p"],
          ["Qualité de l'eau et physico-chimie", "p"],
        ]},
        { nom: "Gestion agro-sylvo-pastorale", comp: [
          ["Pastoralisme et conventions avec les éleveurs", "p"],
          ["Gestion forestière et vieux bois", "p"],
          ["Brûlage dirigé et défense contre les incendies", "p"],
          ["Agriculture et biodiversité (MAEC, haies)", "a"],
        ]},
        { nom: "Chantiers & matériel", comp: [
          ["Conduite de chantier et suivi d'entreprises", "d"],
          ["Débroussailleuse et tronçonneuse (certification)", "d"],
          ["Pose de clôtures, mises en défens, aménagements", "d"],
          ["Conduite 4×4, remorque et engins", "d"],
          ["Navigation (permis bateau)", "d"],
          ["Travail en hauteur et cordes", "p"],
          ["Secourisme (SST / PSC1)", "p"],
          ["Entretien et logistique du matériel scientifique", "d"],
        ]},
      ],
    },
    {
      id: "com", code: "COM", nom: "Communication, médiation & réseaux", court: "Communication", couleur: 4,
      resume: "Faire connaître, transmettre, fédérer : du visuel à l'animation de réseaux.",
      branches: [
        { nom: "Création & médias", comp: [
          ["Création de visuels et graphisme", "d"],
          ["Respect de la charte graphique et mise en page", "p"],
          ["Photographie naturaliste", "p"],
          ["Vidéo et montage", "p"],
          ["Infographie et vulgarisation de données", "p"],
          ["Signalétique et panneaux d'interprétation", "p"],
        ]},
        { nom: "Communication numérique", comp: [
          ["Réseaux sociaux : contenus et calendrier", "d"],
          ["Site web et newsletter", "p"],
          ["Relations presse", "p"],
          ["Rédaction grand public", "p"],
        ]},
        { nom: "Médiation & pédagogie", comp: [
          ["Animation nature scolaire (EEDD)", "a"],
          ["Sorties et animations grand public", "a"],
          ["Création d'outils pédagogiques", "a"],
          ["Conférences et prise de parole", "a"],
          ["Formation de professionnels", "a"],
          ["Sciences participatives", "p"],
          ["Animation de chantiers bénévoles", "p"],
        ]},
        { nom: "Réseaux d'acteurs", comp: [
          ["Connaissance des services de l'État (DREAL, DDTM, OFB)", "d"],
          ["Connaissance des collectivités (CdC, OEC, communes)", "d"],
          ["Liens avec le monde scientifique (université, CBNC, PNRC)", "d"],
          ["Contacts avec les agriculteurs et les éleveurs", "d"],
          ["Liens avec chasseurs, pêcheurs et forestiers", "p"],
          ["Réseau des CEN et réseaux nationaux", "d"],
          ["Animation de réseaux et de groupes de travail", "d"],
          ["Concertation et médiation des conflits d'usage", "p"],
          ["Langue corse", "p"],
          ["Anglais et coopération internationale", "p"],
        ]},
      ],
    },
    {
      id: "projets", code: "PRO", nom: "Projets & fonctionnement", court: "Projets", couleur: 5,
      resume: "Monter, financer et piloter les projets ; faire tourner l'association.",
      branches: [
        { nom: "Montage & financements", comp: [
          ["Montage de projets européens (LIFE, Interreg, FEDER)", "a"],
          ["Montage de projets régionaux et nationaux (Fonds vert, AMI OFB)", "a"],
          ["Réponse aux marchés publics", "p"],
          ["Mécénat et financements privés", "p"],
        ]},
        { nom: "Pilotage", comp: [
          ["Gestion de projets complexes", "a"],
          ["Plan de charge et suivi des temps", "p"],
          ["Coordination de partenaires", "p"],
          ["Rapportage et bilans aux financeurs", "p"],
        ]},
        { nom: "Administration & finances", comp: [
          ["Comptabilité et comptabilité analytique", "a"],
          ["Gestion budgétaire et trésorerie", "p"],
          ["Ressources humaines et paie", "p"],
          ["Management d'équipe", "p"],
          ["Achats, assurances et marchés", "p"],
        ]},
        { nom: "Vie associative", comp: [
          ["Gouvernance associative (CA, AG, adhérents)", "p"],
          ["Mobilisation et accueil de bénévoles", "p"],
          ["Stratégie et projet associatif", "p"],
          ["Accueil et encadrement de stagiaires", "p"],
        ]},
      ],
    },
    {
      id: "flore", code: "FLO", nom: "Naturalistes — flore & habitats", court: "Flore", couleur: 6,
      resume: "Connaître la flore insulaire, ses milieux et leur fonctionnement.",
      branches: [
        { nom: "Botanique", comp: [
          ["Flore vasculaire de Corse", "a"],
          ["Flore patrimoniale et endémique", "a"],
          ["Plantes des milieux serpentiniques", "a"],
          ["Bryophytes (mousses)", "d"],
          ["Lichens", "d"],
          ["Champignons", "d"],
          ["Algues et characées", "p"],
        ]},
        { nom: "Habitats & écosystèmes", comp: [
          ["Phytosociologie", "p"],
          ["Habitats d'intérêt communautaire (Natura 2000)", "a"],
          ["Mares temporaires méditerranéennes", "p"],
          ["Milieux littoraux et dunaires", "p"],
          ["Forêts et vieux arbres", "p"],
          ["Milieux d'altitude", "p"],
          ["Écologie terrestre", "a"],
        ]},
        { nom: "Conservation de la flore", comp: [
          ["Suivis démographiques de plantes", "a"],
          ["Récolte et conservation de graines", "p"],
          ["Multiplication et culture conservatoire", "p"],
        ]},
      ],
    },
    {
      id: "sciences", code: "SCI", nom: "Sciences & recherche", court: "Sciences", couleur: 7,
      resume: "Concevoir des études robustes, analyser, innover et publier.",
      branches: [
        { nom: "Conception d'études", comp: [
          ["Protocoles et plans d'échantillonnage", "d"],
          ["Veille et synthèse bibliographique", "p"],
          ["Projets de recherche expérimentaux", "a"],
        ]},
        { nom: "Analyse & modélisation", comp: [
          ["Biostatistiques", "a"],
          ["Capture-marquage-recapture et dynamique des populations", "p"],
          ["Modèles de distribution d'espèces", "a"],
          ["Modèles d'occupation et détectabilité", "p"],
          ["Analyses multivariées et écologie des communautés", "p"],
        ]},
        { nom: "Techniques d'étude", comp: [
          ["Génétique et génétique des populations", "a"],
          ["ADN environnemental", "p"],
          ["Bioacoustique : enregistrement et protocoles", "a"],
          ["Traitement acoustique (tri automatique, BirdNET, Tadarida)", "d"],
          ["Télémétrie VHF (radiopistage)", "d"],
          ["Balises GPS et analyse des déplacements", "d"],
          ["Pièges photographiques", "p"],
          ["Écomorphologie", "a"],
          ["Écophysiologie", "a"],
        ]},
        { nom: "Santé de la faune", comp: [
          ["Études sanitaires et pathogènes (chytrides…)", "a"],
          ["Origine de la mortalité de la faune sauvage", "a"],
          ["Études de mortalité aviaire (éoliennes, lignes électriques)", "d"],
          ["Biosécurité sur le terrain", "p"],
        ]},
        { nom: "Valorisation", comp: [
          ["Rédaction scientifique et publication", "p"],
          ["Communication en colloque", "d"],
          ["Encadrement de stages et de thèses", "p"],
        ]},
      ],
    },
    {
      id: "foncier", code: "FON", nom: "Foncier, droit & politiques publiques", court: "Foncier & droit", couleur: 8,
      resume: "Sécuriser les sites et accompagner les politiques publiques de biodiversité.",
      branches: [
        { nom: "Maîtrise foncière", comp: [
          ["Animation foncière et négociation", "a"],
          ["Acquisition foncière", "d"],
          ["Conventions de gestion et baux", "a"],
          ["Obligations réelles environnementales (ORE)", "a"],
          ["Recherche cadastrale et enquêtes foncières", "a"],
        ]},
        { nom: "Droit de l'environnement", comp: [
          ["Espèces protégées et dérogations", "a"],
          ["Séquence éviter-réduire-compenser", "a"],
          ["Mise en œuvre de mesures compensatoires", "a"],
          ["Évaluation des incidences Natura 2000", "p"],
          ["Urbanisme et prise en compte de la biodiversité", "p"],
        ]},
        { nom: "Politiques publiques", comp: [
          ["Animation Natura 2000 (DOCOB)", "a"],
          ["Animation de plans nationaux d'actions (PNA)", "a"],
          ["Trame verte, bleue et turquoise", "a"],
          ["Stratégie des aires protégées (SNAP)", "a"],
          ["Avis et expertise pour les collectivités", "p"],
        ]},
      ],
    },
  ],
};
