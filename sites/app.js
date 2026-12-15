(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var donnees = window.CEN_SITES;
  var sites = donnees.sites;
  var statuts = donnees.statuts;
  var projets = {};
  donnees.projets.forEach(function (p) { projets[p.id] = p; });
  var parCode = {};
  sites.forEach(function (s) { parCode[s.code] = s; });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function sansAccents(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function nombre(x, dec) { return x.toLocaleString("fr-FR", { maximumFractionDigits: dec }); }
  function surface(ha) {
    return ha < 1 ? nombre(Math.round(ha * 1000) * 10, 0) + " m²" : nombre(ha, ha < 100 ? 1 : 0) + " ha";
  }
  function enVigueur(l) { return l.filter(function (s) { return !s.statut; }); }
  // Sites montrés avec leur projet : en gestion, ou sur le point de l'être
  function suivi(s) { return !s.statut || s.statut === "signature"; }
  function somme(l) { return l.reduce(function (t, s) { return t + s.ha; }, 0); }

  // Surfaces, communes et zonages calculés par maj-contours.py
  window.CEN_CONTOURS.features.forEach(function (f) {
    var s = parCode[f.properties.code];
    if (!s) return;
    Object.assign(s, f.properties, { geometrie: f.geometry });
    s.secteur = s.communes.map(function (c) { return c[0]; }).join(", ");
  });
  sites = donnees.sites = sites.filter(function (s) { return s.geometrie; });

  // Une couleur par projet, une par thème
  document.head.appendChild(document.createElement("style")).textContent = donnees.projets.map(function (p) {
    return ".p-" + p.id + "{--c:" + p.couleur + "}:root[data-theme=dark] .p-" + p.id + "{--c:" + p.sombre + "}";
  }).join("");

  /* ---------- Carte ---------- */
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var carte = null;
  var CORSE = [[41.33, 8.5], [43.03, 9.6]];
  var SEUIL = 14;     // à partir de ce zoom, le contour remplace le point
  var contours = {};  // code -> contour affiché
  var points = {};    // code -> point ou groupe de points qui le porte
  var visibles = {};  // codes retenus par la recherche
  var choisi = null;
  var GRIS = "#7c8a92";
  var reperes, fonds, zonages;

  function ign(couche, jeu, format, options) {
    return L.tileLayer(
      "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=" + couche +
      "&STYLE=normal&TILEMATRIXSET=" + jeu + "&FORMAT=image/" + format +
      "&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
      Object.assign({ maxZoom: 19, attribution: '© <a href="https://www.ign.fr/">IGN</a>' }, options)
    );
  }

  // Fond dessiné par fond.js ; sans WebGL, le Plan IGN le remplace
  function plan() {
    var gl = null;
    try { gl = window.maplibregl && L.maplibreGL && document.createElement("canvas").getContext("webgl2"); } catch (e) {}
    if (!gl) return ign("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", "PM_0_19", "png", { bounds: [[41, 6.5], [43.9, 10]] });
    return L.maplibreGL({
      style: window.CEN_FOND(document.documentElement.dataset.theme), fadeDuration: 0,
      attributionControl: { customAttribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://openfreemap.org/">OpenFreeMap</a>, © <a href="https://openmaptiles.org/">OpenMapTiles</a>, © <a href="https://www.ign.fr/">IGN</a>' }
    });
  }
  function teinterPlan(theme) {
    if (!fonds || !fonds.plan.getMaplibreMap) return;
    fonds.plan.options.style = window.CEN_FOND(theme);
    if (fonds.plan.getMaplibreMap()) fonds.plan.getMaplibreMap().setStyle(fonds.plan.options.style, { diff: false });
  }

  function creerCarte() {
    carte = L.map("carte", { zoomControl: false, minZoom: 7, maxZoom: 19, zoomSnap: 0.5, maxBounds: [[40.6, 6.8], [43.8, 11.3]] });
    L.control.zoom({ position: "bottomright", zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(carte);
    L.control.scale({ position: "bottomleft", imperial: false }).addTo(carte);
    carte.attributionControl.setPrefix(false);

    fonds = {
      plan: plan(),
      photo: ign("ORTHOIMAGERY.ORTHOPHOTOS", "PM", "jpeg", {}),
      relief: ign("IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW", "PM_0_18", "png", { className: "fond-relief", maxNativeZoom: 18 })
    };
    var inpn = { opacity: 0.55, maxNativeZoom: 16, zIndex: 5, attribution: '<a href="https://inpn.mnhn.fr/">INPN</a>' };
    zonages = {
      natura: L.layerGroup([ign("Patrinat_SIC", "PM_6_16", "png", inpn), ign("Patrinat_ZPS", "PM_6_16", "png", inpn)]),
      znieff: ign("Patrinat_ZNIEFF1", "PM_6_16", "png", inpn)
    };
    fonds.plan.addTo(carte);
    reperes = L.layerGroup().addTo(carte);
    voirCorse();
    carte.on("zoomend", dessinerReperes);
  }

  function voirCorse() {
    if (carte) carte.fitBounds(CORSE, { paddingTopLeft: [0, carte.getSize().x < 600 ? 46 : 0] });
  }

  function style(code, fort) {
    var s = parCode[code], c = suivi(s) ? projets[s.projet].couleur : GRIS;
    return { color: c, weight: (fort ? 4 : 2.5) - (suivi(s) ? 0 : 1), dashArray: s.statut ? "7 6" : null, fillColor: c, fillOpacity: (fort ? 0.34 : 0.22) / (s.statut ? 2 : 1) };
  }

  function ajouterContours() {
    if (!carte) return;
    sites.forEach(function (s) {
      contours[s.code] = L.geoJSON(s.geometrie, { style: style(s.code, false) })
        .on("click", function () { ouvrir(s.code); })
        .on("mouseover", function () { survoler(s.code, true); })
        .on("mouseout", function () { survoler(s.code, false); })
        .addTo(carte);
      // Le repère se pose sur la plus grande partie du site, pas entre deux îlots
      (s.geometrie.type === "Polygon" ? [s.geometrie.coordinates] : s.geometrie.coordinates).forEach(function (p) {
        var b = L.latLngBounds(p[0].map(function (c) { return [c[1], c[0]]; }));
        var t = (b.getNorth() - b.getSouth()) * (b.getEast() - b.getWest());
        if (!s.partie || t > s.partie.taille) s.partie = { taille: t, b: b };
      });
    });
  }

  function dessinerReperes() {
    if (!carte) return;
    reperes.clearLayers();
    points = {};
    var proche = carte.getZoom() >= SEUIL;
    var paquets = [];

    Object.keys(contours).forEach(function (code) {
      if (!visibles[code]) { carte.removeLayer(contours[code]); return; }
      contours[code].addTo(carte);
      var b = parCode[code].partie.b;
      var ll = proche ? L.latLng(b.getNorth(), b.getCenter().lng) : b.getCenter();
      var px = carte.latLngToLayerPoint(ll);
      if (!proche && !suivi(parCode[code])) { petitRepere(code, ll); return; }
      // Les points qui se touchent à l'écran sont réunis
      var p = !proche && paquets.find(function (q) { return q.px.distanceTo(px) < 30; });
      if (!p) { p = { px: px, codes: [], lls: [] }; paquets.push(p); }
      p.codes.push(code);
      p.lls.push(ll);
    });

    paquets.forEach(function (p) {
      var seul = p.codes.length === 1;
      var noms = p.codes.map(function (c) { return parCode[c].nom; });
      var couleurs = p.codes.map(function (c) { return projets[parCode[c].projet].couleur; });
      var couleur = couleurs.every(function (c) { return c === couleurs[0]; }) ? couleurs[0] : "#4a5b68";
      var ll = seul ? p.lls[0] : L.latLngBounds(p.lls).getCenter();
      var aGauche = ll.lng < 9.05;
      // Au-delà de trois sites, seulement le nom de la commune la plus représentée
      var etiquette = noms;
      if (noms.length > 3) {
        var n = {};
        p.codes.forEach(function (c) { var k = parCode[c].communes[0][0]; n[k] = (n[k] || 0) + 1; });
        etiquette = [Object.keys(n).sort(function (a, b) { return n[b] - n[a]; })[0]];
      }
      var m = L.marker(ll, {
        keyboard: !proche,
        interactive: !proche,
        alt: noms.join(", "),
        title: seul ? "" : noms.join(", "),
        icon: L.divIcon({
          className: "repere" + (seul ? "" : " groupe-sites"),
          html: proche ? "" : '<i style="--c:' + couleur + '">' + (seul ? "" : p.codes.length) + "</i>",
          iconSize: proche ? [0, 0] : [30, 30]
        })
      });
      m.bindTooltip(etiquette.map(esc).join("<br>"), {
        permanent: true, className: "nom", opacity: 1,
        direction: proche ? "top" : aGauche ? "left" : "right",
        offset: proche ? [0, -4] : [aGauche ? -14 : 14, 0]
      });
      if (!proche) {
        m.on("click", function () { if (seul) ouvrir(p.codes[0]); else cadrer(p.codes); });
        m.on("mouseover", function () { p.codes.forEach(function (c) { survoler(c, true); }); });
        m.on("mouseout", function () { p.codes.forEach(function (c) { survoler(c, false); }); });
      }
      m.addTo(reperes);
      p.codes.forEach(function (c) { points[c] = m; });
    });
  }

  // Site hors gestion : un point discret, le nom au survol
  function petitRepere(code, ll) {
    points[code] = L.marker(ll, {
      alt: parCode[code].nom, zIndexOffset: -500,
      icon: L.divIcon({ className: "repere petit", html: "<i></i>", iconSize: [20, 20] })
    }).bindTooltip(esc(parCode[code].nom), { className: "nom", direction: "right", offset: [8, 0], opacity: 1 })
      .on("click", function () { ouvrir(code); })
      .on("mouseover", function () { survoler(code, true); })
      .on("mouseout", function () { survoler(code, false); })
      .addTo(reperes);
  }

  function cadrer(codes) {
    var b = L.latLngBounds([]);
    codes.forEach(function (c) { if (contours[c]) b.extend(contours[c].getBounds()); });
    if (!b.isValid()) return;
    var etroit = carte.getSize().x < 600;
    var opt = { padding: etroit ? [30, 50] : [70, 70], maxZoom: 17 };
    if (reduit) carte.fitBounds(b, Object.assign({ animate: false }, opt));
    else carte.flyToBounds(b, Object.assign({ duration: 1.1 }, opt));
  }

  function survoler(code, oui) {
    var li = document.querySelector('.site[data-code="' + code + '"]');
    if (li) li.classList.toggle("survol", oui);
    if (contours[code]) contours[code].setStyle(style(code, oui || code === choisi));
    var el = points[code] && points[code].getElement();
    if (el) el.classList.toggle("survol", oui);
  }

  /* ---------- Liste ---------- */
  function textes(s) {
    var p = projets[s.projet];
    return sansAccents([s.nom, s.secteur, s.milieu, s.description, s.cadre, p.nom, p.titre, s.statut && statuts[s.statut].court,
      s.especes.join(" "), s.actions.join(" "),
      (s.zonages || []).map(function (z) { return z.join(" "); }).join(" ")].join(" "));
  }

  function ligne(s) {
    return '<li><button class="site" type="button" data-code="' + s.code + '"><b>' + esc(s.nom) + '</b><span class="ha">' + surface(s.ha) +
      '</span><span class="ou">' + esc(s.secteur) + " · " + esc(s.milieu) + (s.statut === "signature" ? " · " + statuts.signature.court : "") + "</span></button></li>";
  }
  function groupe(classe, nom, ha, l) {
    return '<section class="groupe ' + classe + '"><h2><span class="pastille"></span>' + esc(nom) + (ha ? '<span class="ha">' + ha + "</span>" : "") +
      "</h2><ul>" + l.map(ligne).join("") + "</ul></section>";
  }

  function lister() {
    var mots = sansAccents($("recherche").value).trim().split(/\s+/).filter(Boolean);
    var retenus = sites.filter(function (s) {
      return mots.every(function (m) { return s.texte.indexOf(m) !== -1; });
    });
    visibles = {};
    retenus.forEach(function (s) { visibles[s.code] = true; });

    $("liste").innerHTML = donnees.projets.map(function (p) {
      var l = retenus.filter(function (s) { return s.projet === p.id && suivi(s); });
      var g = enVigueur(l);
      return l.length ? groupe("p-" + p.id, p.nom, l.length > 1 && g.length ? surface(somme(g)) : "", l) : "";
    }).join("") + Object.keys(statuts).map(function (id) {
      var l = retenus.filter(function (s) { return s.statut === id && !suivi(s); });
      return l.length ? groupe("hors", statuts[id].titre, "", l) : "";
    }).join("");

    var v = enVigueur(retenus), attente = retenus.filter(suivi).length - v.length, autres = retenus.length - v.length - attente;
    $("compte").textContent = v.length + (v.length > 1 ? " sites" : " site") + " en gestion" + (mots.length ? " sur " + enVigueur(sites).length : "") +
      (v.length ? ", " + (somme(v) < 1 ? surface(somme(v)) : nombre(somme(v), somme(v) < 100 ? 1 : 0) + " ha") : "") +
      (attente ? ", " + attente + " en cours de signature" : "") + (autres ? ", " + autres + " hors gestion" : "");
    $("vide").hidden = retenus.length > 0;
    dessinerReperes();
  }

  /* ---------- Fiche ---------- */
  var FLECHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  function puces(l) { return '<ul class="puces">' + l.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }

  function zonage(z) {
    var url = "https://inpn.mnhn.fr/" + z[0];
    var part = z[3] >= 95 ? "tout le site" : z[3] < 5 ? "en limite" : z[3] + " % du site";
    return esc(z[2]) + ' : <a href="' + url + '" target="_blank" rel="noopener">' + esc(z[1]) + '</a> <span class="part">(' + part + ")</span>";
  }

  function fiche(s) {
    var p = projets[s.projet];
    var h = '<button class="revenir" type="button" id="revenir">' + FLECHE + "Tous les sites</button>";
    h += '<h2 tabindex="-1">' + esc(s.nom) + '</h2><p class="lieu">' + esc(s.secteur) + "</p>";
    if (s.statut) h += '<p class="etat">' + esc(statuts[s.statut].texte) + "</p>";
    h += '<p class="recit">' + esc(s.description) + "</p>";

    var voisins = sites.filter(function (x) { return x.projet === s.projet && x !== s; });
    h += '<section class="projet p-' + p.id + '"><h3><span class="pastille"></span>' + esc(p.titre) + "</h3><p>" + esc(p.texte) + "</p>";
    if (voisins.length) {
      h += '<p class="voisins">Même projet : ' + voisins.map(function (v) {
        return '<span><button type="button" data-code="' + v.code + '">' + esc(v.nom) + "</button>";
      }).join(",</span> ") + "</span></p>";
    }
    h += "</section>";

    h += '<dl class="reperes">' + [
      ["Milieu", s.milieu],
      ["Surface", surface(s.ha) + " (mesurée sur le contour)"],
      ["Communes", s.communes.length > 1 ? s.communes.map(function (c) { return c[0] + " " + surface(c[1]); }).join(", ") : ""],
      ["Altitude", s.altitude],
      ["Cadre", s.cadre],
      ["Accès", s.acces]
    ].filter(function (l) { return l[1]; }).map(function (l) {
      return "<dt>" + l[0] + "</dt><dd>" + esc(l[1]) + "</dd>";
    }).join("") + "</dl>";

    h += "<h3>Suivis et gestion</h3>" + puces(s.actions.map(esc));
    if (s.especes.length) h += "<h3>Espèces</h3>" + puces(s.especes.map(esc));
    h += "<h3>Zonages de protection et d'inventaire</h3>";
    h += s.zonages.length ? puces(s.zonages.map(zonage)) : '<p class="sans-zonage">Ni Natura 2000, ni arrêté de protection de biotope, ni ZNIEFF.</p>';
    if (s.averifier) h += '<p class="avis"><b>À vérifier.</b> ' + esc(s.averifier) + "</p>";
    return h + '<p class="sources">Sources : ' + esc(s.sources.join(" ; ")) + ".</p>";
  }

  function ouvrir(code, sansHistorique) {
    var s = parCode[code];
    afficher("carte");
    var avant = choisi;
    choisi = code;
    if (avant) survoler(avant, false);
    survoler(code, false);
    $("vue-fiche").innerHTML = fiche(s);
    $("vue-liste").hidden = true;
    $("vue-fiche").hidden = false;
    $("panneau").scrollTop = 0;
    $("vue-fiche").querySelector("h2").focus({ preventScroll: true });
    document.title = s.nom + " · Sites en gestion · CEN Corse";
    if (!sansHistorique) history.pushState(null, "", "#" + code);
    if (carte) cadrer([code]);
  }

  function fermer(sansHistorique) {
    var avant = choisi;
    choisi = null;
    $("vue-fiche").hidden = true;
    $("vue-liste").hidden = false;
    document.title = "Sites en gestion · CEN Corse";
    if (!sansHistorique) history.pushState(null, "", location.pathname + location.search);
    survoler(avant, false);
    var b = document.querySelector('.site[data-code="' + avant + '"]');
    if (b) b.focus();
    voirCorse();
  }

  /* ---------- Vues ---------- */
  var surfaces = null;
  function afficher(vue) {
    var s = vue === "surfaces";
    if ($("surfaces").hidden !== s) return;
    $("surfaces").hidden = !s;
    $("atelier").hidden = s;
    document.querySelectorAll("[data-vue]").forEach(function (a) {
      if (a.dataset.vue === vue) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (s) {
      document.title = "Surfaces · Sites en gestion · CEN Corse";
      if (surfaces) surfaces.mesurer();
      else surfaces = window.CEN_SURFACES(sites, projets, statuts, { esc: esc, surface: surface, ouvrir: ouvrir });
    } else {
      document.title = "Sites en gestion · CEN Corse";
      if (carte) carte.invalidateSize({ animate: false });
    }
  }

  function suivreAdresse() {
    var code = location.hash.slice(1);
    afficher(code === "surfaces" ? "surfaces" : "carte");
    if (code === "surfaces") return;
    if (Object.prototype.hasOwnProperty.call(parCode, code)) { if (code !== choisi) ouvrir(code, true); }
    else if (choisi) fermer(true);
  }

  /* ---------- Démarrage ---------- */
  if (window.L) creerCarte();
  else $("carte").innerHTML = '<p style="padding:80px 24px">La carte n\'a pas pu être chargée. Les fiches restent consultables.</p>';

  ajouterContours();
  sites.forEach(function (s) { s.texte = textes(s); });
  lister();

  $("recherche").addEventListener("input", lister);
  $("liste").addEventListener("click", function (e) {
    var b = e.target.closest(".site");
    if (b) ouvrir(b.dataset.code);
  });
  ["mouseover", "mouseout"].forEach(function (type) {
    $("liste").addEventListener(type, function (e) {
      var b = e.target.closest(".site");
      if (b) survoler(b.dataset.code, type === "mouseover");
    });
  });
  $("vue-fiche").addEventListener("click", function (e) {
    if (e.target.closest("#revenir")) { fermer(); return; }
    var v = e.target.closest("[data-code]");
    if (v) ouvrir(v.dataset.code);
  });
  $("ensemble").addEventListener("click", voirCorse);
  document.addEventListener("click", function (e) {
    if (!e.target.closest("#exporter summary")) $("exporter").open = false;
  });
  $("exporter").addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    this.open = false;
    this.querySelector("summary").focus();
  });
  window.addEventListener("popstate", suivreAdresse);

  $("couches").addEventListener("change", function (e) {
    if (!carte) return;
    var v = e.target.value;
    if (e.target.name === "fond") {
      Object.keys(fonds).forEach(function (k) { if (k !== v) carte.removeLayer(fonds[k]); });
      fonds[v].addTo(carte);
      $("carte").classList.toggle("mer", v === "plan");
    } else if (e.target.checked) zonages[v].addTo(carte);
    else carte.removeLayer(zonages[v]);
  });

  document.querySelector(".vues").addEventListener("click", function (e) {
    var a = e.target.closest("[data-vue]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.hasAttribute("aria-current")) return;
    if (a.dataset.vue === "surfaces") history.pushState(null, "", "#surfaces");
    else history.pushState(null, "", choisi ? "#" + choisi : location.pathname + location.search);
    suivreAdresse();
    if (a.dataset.vue === "carte" && !choisi) voirCorse();
  });

  /* Thème clair / sombre, partagé avec la page des outils et ProView */
  (function () {
    var bouton = $("theme-switch");
    var racine = document.documentElement;
    function appliquer(t) {
      racine.dataset.theme = t;
      document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#0f1412" : "#f3f5f0";
      bouton.setAttribute("aria-checked", String(t === "dark"));
      bouton.title = t === "dark" ? "Passer en thème clair" : "Passer en thème sombre";
    }
    appliquer(racine.dataset.theme === "dark" ? "dark" : "light");
    bouton.addEventListener("click", function () {
      var t = racine.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("proview.theme", t); } catch (e) {}
      appliquer(t);
      teinterPlan(t);
    });
    window.addEventListener("storage", function (e) {
      if (e.key === "proview.theme" && (e.newValue === "light" || e.newValue === "dark")) { appliquer(e.newValue); teinterPlan(e.newValue); }
    });
  })();

  suivreAdresse();
})();
