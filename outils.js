/*
 * Catalogue des outils du CEN Corse.
 * Pour ajouter un outil : copier un bloc de la liste `outils`, l'adapter, enregistrer, pousser.
 *
 * Champs d'un outil :
 *   id          identifiant court, sans espace
 *   section     id d'une section ci-dessous
 *   nom         nom affiché
 *   accroche    une phrase : à quoi ça sert
 *   description deux ou trois lignes de plus (facultatif)
 *   icone       une clé de ICONES dans index.html : base, registre, terrain, charge, charte, carte, doc
 *   logo        image propre à l'outil (assets/…), affichée à la place du pictogramme (facultatif)
 *   statut      "en-ligne" | "beta" | "en-preparation"
 *   lien        adresse de l'outil (vide si en préparation)
 *   acces       mention courte sur l'accès : "Compte CEN", "Mot de passe partagé"… (facultatif)
 *   liens       autres liens [{ label, url }] (facultatif)
 *   depot       "proprietaire/depot" sur GitHub : affiche la date de dernière mise à jour (facultatif)
 *   chemin      sous-dossier du dépôt à suivre, si l'outil n'en occupe qu'une partie (facultatif)
 *   contenu     liste de ce que l'outil contient ou contiendra (facultatif)
 *   motsCles    mots pour la recherche (facultatif)
 */
window.CEN_OUTILS = {
  sections: [
    {
      id: "donnees",
      num: "01",
      titre: "Données naturalistes",
      intro: "Saisir sur le terrain, consulter, valider.",
      teinte: "vert"
    },
    {
      id: "cartes",
      num: "02",
      titre: "Cartes interactives",
      intro: "Répartitions, sites et parcours, à consulter en ligne.",
      teinte: "vert"
    },
    {
      id: "pilotage",
      num: "03",
      titre: "Pilotage des projets",
      intro: "Plans de charge, temps passés, avancement.",
      teinte: "bleu"
    },
    {
      id: "identite",
      num: "04",
      titre: "Identité & communication",
      intro: "Logo, couleurs, typographies et modèles de documents.",
      teinte: "orange"
    }
  ],

  outils: [
    {
      id: "bdd",
      section: "donnees",
      nom: "Base de données",
      accroche: "Consulter et interroger l'ensemble des observations naturalistes du CEN Corse.",
      description: "Recherche par espèce, commune ou site, cartes, fiches espèces et exports.",
      icone: "base",
      logo: "assets/logo-bdd.svg",
      statut: "en-ligne",
      lien: "https://geyssa.github.io/CEN_CORSE_BDD/",
      acces: "Accès protégé",
      depot: "GeyssA/CEN_CORSE_BDD",
      motsCles: "bdd observations especes taxon carte export supabase"
    },
    {
      id: "registre",
      section: "donnees",
      nom: "Registre de validation",
      accroche: "Vérifier, corriger et valider les données avant leur diffusion.",
      description: "Fiches détaillées, correction de position sur carte, validation en lot, journal des modifications, export CSV.",
      icone: "registre",
      logo: "assets/logo-registre.svg",
      statut: "en-ligne",
      lien: "https://geyssa.github.io/cen-corse-app/",
      acces: "Accès protégé",
      depot: "GeyssA/cen-corse-app",
      chemin: "validation-web",
      motsCles: "validation valider verification qualite journal tracabilite csv"
    },
    {
      id: "terrain",
      section: "donnees",
      nom: "Application terrain",
      accroche: "Saisir ses observations et ses sites directement sur le terrain, avec dictée vocale.",
      icone: "terrain",
      statut: "en-ligne",
      lien: "https://play.google.com/store/apps/details?id=com.cencorse.app",
      liens: [{ label: "iPhone : en cours de validation", url: "" }],
      depot: "GeyssA/cen-corse-app",
      motsCles: "app mobile android iphone saisie terrain observation dictee"
    },
    {
      id: "serpentinites",
      section: "cartes",
      nom: "Flore des serpentinites",
      accroche: "Carte de répartition de la flore des serpentinites en Haute-Corse.",
      description: "Espèces recensées, domaines serpentinitiques, zones amiantifères et sentier du Cap Corse, en sept étapes de Macinaggio à Bastia.",
      icone: "carte",
      logo: "assets/logo-serpentinites.svg",
      statut: "en-ligne",
      lien: "https://geyssa.github.io/Serpentinites_2024_QR/",
      depot: "GeyssA/Serpentinites_2024_QR",
      motsCles: "serpentinites flore botanique carte repartition cap corse sentier amiante haute-corse"
    },
    {
      id: "proview",
      section: "pilotage",
      nom: "ProView — plans de charge",
      accroche: "Suivre l'avancement des projets par rapport au plan de charge annuel.",
      description: "À partir du plan de charge de début d'année (jours prévus par personne et par projet) et des temps saisis dans Eurécia : réalisé contre prévu, projets en retard ou en avance, charge de chacun.",
      icone: "charge",
      logo: "assets/logo-proview.svg",
      statut: "beta",
      lien: "https://geyssa.github.io/ProView/",
      depot: "GeyssA/ProView",
      motsCles: "proview plan de charge eurecia temps jours projets avancement suivi"
    },
    {
      id: "charte",
      section: "identite",
      nom: "Charte graphique",
      accroche: "Tout ce qu'il faut pour produire des documents aux couleurs du CEN Corse.",
      icone: "charte",
      statut: "en-preparation",
      lien: "",
      contenu: [
        "Logo et ses déclinaisons",
        "Couleurs et typographies",
        "Modèle PowerPoint",
        "Modèle Word (rapport, note, courrier)",
        "Signature de courriel",
        "Gabarit de cartes et de figures"
      ],
      motsCles: "charte graphique logo couleurs typographie powerpoint word modele courrier signature"
    }
  ]
};
