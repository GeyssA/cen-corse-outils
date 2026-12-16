/*
 * Recherche d'un lieu sur la carte : sites du CEN, noms de lieux de l'IGN (lieux.js, chargé au premier usage)
 * et adresses (service de géocodage de la Géoplateforme, limité à la Corse).
 *
 * Un nom se retrouve sans accent, à partir du début de ses mots, et sous ses formes corse ou toscane :
 * « barcagio », « Barcaggio » et « Barcaghju » donnent le même lieu.
 */
window.CEN_RECHERCHE = function (carte, sites, statuts, outils) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var champ = $("lieu"), liste = $("lieux-liste"), panneau = $("lieux-resultats"), info = $("lieux-info");
  var esc = outils.esc;
  var MAX = 12;
  var ADRESSES = "https://data.geopf.fr/geocodage/completion/?terr=2A,2B&type=StreetAddress&maximumResponses=8&text=";

  /* ---------- Comparaison des noms ---------- */
  var PETITS = Object.create(null);
  "a u i e o di da de du des d la le les l lu li et en sur sous aux au in ou dell all ld".split(" ").forEach(function (m) { PETITS[m] = true; });

  // Même pliage que cle() dans maj-lieux.py
  function plier(s) {
    return outils.sansAccents(s).replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ")
      .replace(/gh?j|gh/g, "g").replace(/chj/g, "ch").replace(/j/g, "i").replace(/o/g, "u").replace(/([a-z])\1/g, "$1")
      .replace(/(g|ch)i(?=[aeu])/g, "$1") // Aghione, Aghjone ; Vecchio, Vechju
      .split(" ").filter(function (m) { return m && !PETITS[m]; });
  }

  // Mots que l'on emploie l'un pour l'autre, selon qu'on parle français ou corse
  var PAREILS = Object.create(null);
  ["pointe punta", "col bocca foce", "ile ilot isula isulottu", "lac lavu lago", "tour torra torre", "golfe golfu", "mont monte monti",
    "plage spiaggia marina", "etang stagnu stagnolu", "source fontaine funtana", "eglise ghjesgia", "chapelle cappella",
    "pont ponte", "cap capu capo", "foret furesta", "saint san santu", "sainte santa"
  ].forEach(function (g) {
    var mots = plier(g);
    mots.forEach(function (m) { PAREILS[m] = mots.filter(function (x) { return x !== m; }); });
  });

  // Mots facultatifs : « plage de Favone » trouve Favone, même si l'IGN n'y nomme pas de plage
  var FACULTATIFS = Object.create(null);
  plier("plage village hameau ville commune quartier lieu dit site").forEach(function (m) { FACULTATIFS[m] = true; });

  // Distance d'édition entre q et le début de m, abandonnée au-delà de max
  function ecart(q, m, max) {
    if (m.length < q.length - max) return max + 1;
    m = m.slice(0, q.length + max);
    var avant = [], ligne, i, j, mini;
    for (j = 0; j <= m.length; j++) avant[j] = j;
    for (i = 1; i <= q.length; i++) {
      ligne = [i];
      mini = i;
      for (j = 1; j <= m.length; j++) {
        ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + (q[i - 1] === m[j - 1] ? 0 : 1));
        if (ligne[j] < mini) mini = ligne[j];
      }
      if (mini > max) return max + 1;
      avant = ligne;
    }
    return Math.min.apply(null, avant);
  }

  /* ---------- Index ---------- */
  var lieux = [];   // { nom, nature, commune, lat, lng, rang, importance, zoom, autres, code }
  var mots = Object.create(null); // mot -> [numéro du lieu, poids, …]
  var lexique = []; // les mots, triés

  function indexer(l) {
    var i = lieux.push(l) - 1;
    var poids = Object.create(null);
    function ajouter(m, p) { if (!(poids[m] >= p)) poids[m] = p; }
    plier(l.nom).forEach(function (m) {
      ajouter(m, 1);
      (PAREILS[m] || []).forEach(function (x) { ajouter(x, 0.8); });
    });
    l.autres.forEach(function (a) { plier(a).forEach(function (m) { ajouter(m, 0.9); }); });
    plier(l.nature).forEach(function (m) { ajouter(m, 0.6); });
    plier(l.commune).forEach(function (m) { ajouter(m, 0.5); });
    Object.keys(poids).forEach(function (m) {
      (mots[m] = mots[m] || []).push(i, poids[m]);
    });
  }

  function indexerSites() {
    sites.forEach(function (s) {
      var c = s.partie ? s.partie.b.getCenter() : { lat: 0, lng: 0 };
      indexer({
        nom: s.nom, nature: s.statut ? "Site du CEN, " + statuts[s.statut].court : "Site géré par le CEN", commune: s.secteur,
        lat: c.lat, lng: c.lng, rang: s.statut ? 11 : 13, importance: 1, zoom: 16, autres: [], code: s.code
      });
    });
  }

  function indexerLieux(d) {
    d.lieux.split("\n").forEach(function (ligne) {
      var c = ligne.split("|"), n = d.natures[c[1]];
      indexer({
        nom: c[0], nature: n[0], commune: d.communes[c[2]], lat: (410000 + +c[3]) / 1e4, lng: (80000 + +c[4]) / 1e4,
        rang: n[1], importance: +c[5], zoom: n[2], autres: c[6] ? c[6].split("~") : []
      });
    });
  }

  var chargement = null, etat = "attente"; // attente, pret, echec
  function charger() {
    if (chargement) return;
    chargement = document.createElement("script");
    chargement.src = "lieux.js";
    chargement.onload = function () {
      indexerSites();
      indexerLieux(window.CEN_LIEUX);
      delete window.CEN_LIEUX;
      lexique = Object.keys(mots).sort();
      etat = "pret";
      if (document.activeElement === champ) chercher();
    };
    chargement.onerror = function () {
      chargement.remove();
      chargement = null; // nouvel essai à la prochaine saisie
      etat = "echec";
      if (document.activeElement === champ) chercher();
    };
    document.head.appendChild(chargement);
  }

  // Premier rang du lexique à partir de m
  function rangDe(m) {
    var a = 0, b = lexique.length;
    while (a < b) { var c = (a + b) >> 1; if (lexique[c] < m) a = c + 1; else b = c; }
    return a;
  }

  // Pour un mot cherché : la meilleure note de chaque lieu
  function noter(q, approche) {
    var notes = new Float32Array(lieux.length);
    function retenir(m, valeur) {
      var l = mots[m];
      for (var k = 0; k < l.length; k += 2) if (l[k + 1] * valeur > notes[l[k]]) notes[l[k]] = l[k + 1] * valeur;
    }
    function debuts(d) {
      for (var i = rangDe(d); i < lexique.length && lexique[i].indexOf(d) === 0; i++) {
        retenir(lexique[i], lexique[i] === d ? 1 : 0.65 + 0.2 * d.length / lexique[i].length);
      }
    }
    debuts(q);
    if (/(g|ch)i$/.test(q)) debuts(q.slice(0, -1)); // « barcaggi », en route vers Barcaggio
    var max = /\d/.test(q) || q.length < 4 ? 0 : q.length < 7 ? 1 : 2;
    if (approche && max) {
      lexique.forEach(function (m) {
        var e = ecart(q, m, max);
        if (e <= max) retenir(m, 0.6 - 0.15 * e - 0.01 * Math.min(10, Math.abs(m.length - q.length)));
      });
    }
    return notes;
  }

  // Part du nom, ou d'une autre graphie, couverte par les mots cherchés : « scandola » vaut mieux que « cala scandola »
  function couvrir(l, qs) {
    return Math.max.apply(null, [l.nom].concat(l.autres).map(function (nom) {
      var m = plier(nom);
      return m.filter(function (x) { return qs.some(function (q) { return x.indexOf(q) === 0; }); }).length / (m.length || 1);
    }));
  }

  function trouver(texte, approche) {
    var qs = plier(texte);
    if (!qs.length || qs.join("").length < 2) return [];
    var seuls = qs.every(function (q) { return FACULTATIFS[q]; });
    var notes = qs.map(function (q) { return noter(q, approche); });
    var vue = carte && carte.getZoom() >= 11 ? carte.getCenter() : null;
    var res = [];
    for (var i = 0; i < lieux.length; i++) {
      var somme = 0;
      for (var k = 0; k < notes.length; k++) {
        var n = notes[k][i];
        if (!n && (seuls || !FACULTATIFS[qs[k]])) { somme = 0; break; }
        somme += n;
      }
      if (!somme) continue;
      var l = lieux[i];
      var note = 10 * somme / notes.length + 4 * couvrir(l, qs) + 0.4 * l.rang + 0.35 * (6 - l.importance);
      // Entre homonymes, celui que l'on a sous les yeux d'abord
      if (vue) note += 1.5 / (1 + Math.hypot((l.lat - vue.lat) * 111, (l.lng - vue.lng) * 82) / 8);
      res.push({ lieu: l, note: note });
    }
    return res.sort(function (a, b) { return b.note - a.note; }).slice(0, MAX).map(function (r) { return r.lieu; });
  }

  /* ---------- Adresses ---------- */
  var minuterie = null, requete = null, adresses = []; // requete : présente tant que la réponse est attendue
  function oublierAdresses() {
    clearTimeout(minuterie);
    if (requete) requete.abort();
    requete = null;
    adresses = [];
  }
  function chercherAdresses(texte) {
    oublierAdresses();
    if (texte.length < 4) return;
    var r = requete = new AbortController();
    minuterie = setTimeout(function () {
      fetch(ADRESSES + encodeURIComponent(texte), { signal: r.signal }).then(function (x) { return x.ok ? x.json() : { results: [] }; }).then(function (d) {
        if (r !== requete) return;
        requete = null;
        adresses = d.results.filter(function (a) { return a.kind === "street" || a.kind === "housenumber"; }).slice(0, 4).map(function (a) {
          var rue = a.fulltext.slice(0, a.fulltext.lastIndexOf(","));
          return { nom: rue || a.fulltext, nature: "Adresse", commune: (a.zipcode + " " + a.city).trim(), lat: a.y, lng: a.x, importance: 6, zoom: a.kind === "housenumber" ? 18 : 17, autres: [] };
        });
        afficher();
      }).catch(function () { if (r === requete) { requete = null; afficher(); } }); // sans réseau, les lieux suffisent
    }, 250);
  }

  /* ---------- Liste de résultats ---------- */
  var trouves = [], proches = false, options = [], actif = -1;
  var repere = null; // l'épingle du lieu choisi
  var validee = false; // Entrée tapée avant l'arrivée des résultats

  function chercher() {
    var t = champ.value.trim();
    $("lieu-effacer").hidden = !champ.value && !repere;
    if (!t) { oublierAdresses(); fermer(); return; }
    charger();
    trouves = etat === "pret" ? trouver(t, false) : [];
    proches = etat === "pret" && !trouves.length && !/\d/.test(t);
    if (proches) trouves = trouver(t, true);
    actif = -1;
    chercherAdresses(t);
    afficher();
  }

  function ligne(l, i) {
    // Trouvé sous une autre graphie : elle est rappelée
    var q = plier(champ.value);
    var nom = plier(l.nom).join(" ");
    var autre = q.every(function (m) { return (" " + nom).indexOf(" " + m) !== -1; }) ? null :
      l.autres.find(function (a) { var p = " " + plier(a).join(" "); return q.some(function (m) { return p.indexOf(" " + m) !== -1 && (" " + nom).indexOf(" " + m) === -1; }); });
    return '<li role="option" id="lieu-' + i + '" aria-selected="false" data-i="' + i + '"' + (l.code ? ' class="cen"' : "") + "><b>" + esc(l.nom) + "</b><span>" +
      [l.nature, l.nature === "Commune" ? "" : l.commune, autre ? "aussi « " + autre + " »" : ""].filter(Boolean).map(esc).join(" · ") + "</span></li>";
  }

  function afficher() {
    var t = champ.value.trim();
    if (!t || document.activeElement !== champ) return;
    var garde = actif >= 0 ? options[actif] : null;
    // Un numéro dans la saisie : c'est une adresse que l'on cherche
    options = /^\d/.test(t) ? adresses.concat(trouves) : trouves.concat(adresses);
    liste.innerHTML = options.map(ligne).join("");
    var message = "";
    if (etat === "attente") message = "Chargement des lieux de Corse…";
    else if (etat === "echec") message = "La liste des lieux n'a pas pu être chargée. Vérifiez la connexion, puis reprenez la saisie.";
    else if (!options.length) message = requete ? "" : plier(t).join("").length < 2 ? "Continuez à écrire…" : "Aucun lieu trouvé en Corse pour « " + t + " ».";
    else if (proches && trouves.length) message = "Pas de nom identique. Les plus proches :";
    info.textContent = message;
    info.hidden = !message;
    panneau.hidden = !message && !options.length;
    champ.setAttribute("aria-expanded", String(!panneau.hidden));
    activer(garde ? options.indexOf(garde) : -1);
    if (validee && options.length && etat !== "attente") choisir(options[0]);
  }

  function activer(i) {
    actif = i;
    Array.prototype.forEach.call(liste.children, function (li, k) { li.setAttribute("aria-selected", String(k === i)); });
    if (i >= 0) {
      champ.setAttribute("aria-activedescendant", "lieu-" + i);
      liste.children[i].scrollIntoView({ block: "nearest" });
    } else champ.removeAttribute("aria-activedescendant");
  }

  function fermer() {
    panneau.hidden = true;
    champ.setAttribute("aria-expanded", "false");
    activer(-1);
  }

  /* ---------- Lieu choisi ---------- */
  function retirer() {
    if (repere) repere.remove();
    repere = null;
  }

  function choisir(l) {
    retirer();
    validee = false;
    oublierAdresses();
    champ.value = l.nom;
    $("lieu-effacer").hidden = false;
    champ.blur();
    fermer();
    if (l.code) { outils.ouvrir(l.code); return; }
    if (!carte) return;
    repere = L.marker([l.lat, l.lng], {
      interactive: false, keyboard: false, zIndexOffset: 1000, alt: l.nom, attribution: l.nature === "Adresse" ? "Adresse : BAN" : "Lieu : IGN",
      icon: L.divIcon({
        className: "epingle", iconSize: [30, 38], iconAnchor: [15, 37],
        html: '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 36.5C9 28 3 21.5 3 14a12 12 0 0 1 24 0c0 7.5-6 14-12 22.5z"/><circle cx="15" cy="14" r="4.5"/></svg>'
      })
    }).bindTooltip("<b>" + esc(l.nom) + "</b><span>" + esc(l.nature === "Commune" ? l.nature : l.nature + " · " + l.commune) + "</span>", {
      permanent: true, direction: "top", offset: [0, -40], className: "nom-lieu", opacity: 1
    }).addTo(carte);
    // Un lieu majeur est souvent étendu (archipel, golfe, grande vallée) : on le regarde de plus loin
    var zoom = l.nature === "Commune" ? l.zoom : l.zoom - Math.max(0, 3 - l.importance);
    if (outils.reduit) carte.setView([l.lat, l.lng], zoom, { animate: false });
    else carte.flyTo([l.lat, l.lng], zoom, { duration: 1.1 });
  }

  /* ---------- Gestes ---------- */
  champ.addEventListener("focus", function () { charger(); champ.select(); });
  champ.addEventListener("input", function () { validee = false; chercher(); });
  champ.addEventListener("click", function () { if (panneau.hidden && champ.value.trim() && !repere) chercher(); });
  champ.addEventListener("keydown", function (e) {
    var n = options.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (panneau.hidden) chercher();
      else if (n) activer(e.key === "ArrowDown" ? (actif + 1) % n : (actif <= 0 ? n : actif) - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!panneau.hidden && n) choisir(options[Math.max(0, actif)]);
      else validee = etat === "attente" || requete !== null;
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (!panneau.hidden) fermer();
      else effacer();
    }
  });
  champ.addEventListener("blur", function () { validee = false; fermer(); });
  // Le clic ne doit pas retirer le curseur du champ avant d'avoir choisi
  panneau.addEventListener("mousedown", function (e) { e.preventDefault(); });
  liste.addEventListener("click", function (e) {
    var li = e.target.closest("[data-i]");
    if (li) choisir(options[+li.dataset.i]);
  });

  function effacer() {
    retirer();
    champ.value = "";
    chercher();
  }
  $("lieu-effacer").addEventListener("mousedown", function (e) { e.preventDefault(); });
  $("lieu-effacer").addEventListener("click", function () { effacer(); champ.focus(); });

  // Ctrl+K, comme la barre de recherche de QGIS
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k" && !$("atelier").hidden) {
      e.preventDefault();
      champ.focus();
    }
  });

  return {
    chercher: function (texte) {
      champ.focus();
      champ.value = texte;
      chercher();
    }
  };
};
