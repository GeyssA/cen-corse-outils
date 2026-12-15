(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var donnees = window.CEN_SITES;
  var sites = donnees.sites;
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
  function surface(s) {
    if (s.surface == null) return "";
    return s.surface < 1 ? nombre(Math.round(s.surface * 100) * 100, 0) + " m²" : nombre(s.surface, 1) + " ha";
  }

  /* ---------- Carte ---------- */
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var carte = null;
  var CORSE = [[41.33, 8.5], [43.03, 9.6]];
  var SEUIL = 14;     // à partir de ce zoom, le contour remplace le point
  var contours = {};  // code -> contour affiché
  var points = {};    // code -> point ou groupe de points qui le porte
  var visibles = {};  // codes retenus par la recherche
  var choisi = null;
  var reperes, fonds, zonages, horsPlan;
  // Emprise du Plan IGN autour de la Corse : au-delà, les tuiles sont blanches
  var EMPRISE_PLAN = [[43.27, 9.82], [41.2, 9.585], [41.265, 8.31], [41.965, 8.37], [42.1, 6], [43.27, 6]];

  function ign(couche, jeu, format, options) {
    return L.tileLayer(
      "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=" + couche +
      "&STYLE=normal&TILEMATRIXSET=" + jeu + "&FORMAT=image/" + format +
      "&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
      Object.assign({ maxZoom: 19, attribution: '© <a href="https://www.ign.fr/">IGN</a>' }, options)
    );
  }

  function creerCarte() {
    carte = L.map("carte", { zoomControl: false, minZoom: 7, maxZoom: 19, zoomSnap: 0.5, maxBounds: [[40.6, 6.8], [43.8, 11.3]] });
    L.control.zoom({ position: "bottomright", zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(carte);
    L.control.scale({ position: "bottomleft", imperial: false }).addTo(carte);
    carte.attributionControl.setPrefix(false);

    fonds = {
      plan: ign("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", "PM_0_19", "png", { className: "fond-plan", bounds: [[41, 6.5], [43.9, 10]] }),
      photo: ign("ORTHOIMAGERY.ORTHOPHOTOS", "PM", "jpeg", {}),
      relief: ign("IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW", "PM_0_18", "png", { className: "fond-relief", maxNativeZoom: 18 })
    };
    var inpn = { opacity: 0.55, maxNativeZoom: 16, zIndex: 5, attribution: '<a href="https://inpn.mnhn.fr/">INPN</a>' };
    zonages = {
      natura: L.layerGroup([ign("Patrinat_SIC", "PM_6_16", "png", inpn), ign("Patrinat_ZPS", "PM_6_16", "png", inpn)]),
      znieff: ign("Patrinat_ZNIEFF1", "PM_6_16", "png", inpn)
    };
    fonds.plan.addTo(carte);
    horsPlan = L.polygon([[[38, 2], [46, 2], [46, 16], [38, 16]], EMPRISE_PLAN], {
      stroke: false, fillOpacity: 1, interactive: false, className: "hors-plan", pane: "tilePane", renderer: L.svg({ pane: "tilePane", padding: 1 })
    }).addTo(carte);
    reperes = L.layerGroup().addTo(carte);
    voirCorse();
    carte.on("zoomend", dessinerReperes);
  }

  function voirCorse() {
    if (carte) carte.fitBounds(CORSE, { paddingTopLeft: [0, carte.getSize().x < 600 ? 46 : 0] });
  }

  function style(code, fort) {
    var c = projets[parCode[code].projet].couleur;
    return { color: c, weight: fort ? 4 : 2.5, fillColor: c, fillOpacity: fort ? 0.34 : 0.22 };
  }

  function ajouterContours(collection) {
    var ajoutes = [];
    ((collection && collection.features) || []).forEach(function (f) {
      var code = f && f.properties && f.properties.code;
      var s = parCode[code];
      if (!s || !f.geometry || !/^(Multi)?Polygon$/.test(f.geometry.type)) return;
      if (s.surface == null) s.surface = Number(f.properties.surface_ha);
      s.localise = true;
      ajoutes.push(code);
      if (!carte) return;
      if (contours[code]) carte.removeLayer(contours[code]);
      contours[code] = L.geoJSON(f, { style: style(code, false) })
        .on("click", function () { ouvrir(code); })
        .on("mouseover", function () { survoler(code, true); })
        .on("mouseout", function () { survoler(code, false); })
        .addTo(carte);
    });
    return ajoutes;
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
      var b = contours[code].getBounds();
      var ll = proche ? L.latLng(b.getNorth(), b.getCenter().lng) : b.getCenter();
      var px = carte.latLngToLayerPoint(ll);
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
      var m = L.marker(ll, {
        keyboard: !proche,
        interactive: !proche,
        alt: noms.join(", "),
        icon: L.divIcon({
          className: "repere" + (seul ? "" : " groupe-sites"),
          html: proche ? "" : '<i style="--c:' + couleur + '">' + (seul ? "" : p.codes.length) + "</i>",
          iconSize: proche ? [0, 0] : [30, 30]
        })
      });
      m.bindTooltip(noms.map(esc).join("<br>"), {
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
    return sansAccents([s.nom, s.secteur, s.milieu, s.description, s.cadre, p.nom, p.titre,
      s.especes.join(" "), s.actions.join(" "),
      (s.zonages || []).map(function (z) { return z.join(" "); }).join(" ")].join(" "));
  }

  function lister() {
    var mots = sansAccents($("recherche").value).trim().split(/\s+/).filter(Boolean);
    var retenus = sites.filter(function (s) {
      return mots.every(function (m) { return s.texte.indexOf(m) !== -1; });
    });
    visibles = {};
    retenus.forEach(function (s) { visibles[s.code] = true; });

    $("liste").innerHTML = donnees.projets.map(function (p) {
      var l = retenus.filter(function (s) { return s.projet === p.id; });
      if (!l.length) return "";
      return '<section class="groupe"><h2><span class="pastille" style="--c:' + p.couleur + '"></span>' + esc(p.nom) + "</h2><ul>" +
        l.map(function (s) {
          return '<li><button class="site" type="button" data-code="' + s.code + '"><b>' + esc(s.nom) + '</b><span class="ha">' + surface(s) +
            '</span><span class="ou">' + esc(s.secteur) + " · " + esc(s.milieu) + (s.localise ? "" : " · non localisé") + "</span></button></li>";
        }).join("") + "</ul></section>";
    }).join("");

    var sans = retenus.filter(function (s) { return !s.localise; }).length;
    $("compte").textContent = retenus.length + (retenus.length > 1 ? " sites" : " site") +
      (mots.length ? " sur " + sites.length : "") +
      (sans ? ", dont " + sans + (sans > 1 ? " non localisés" : " non localisé") : "");
    $("vide").hidden = retenus.length > 0;
    dessinerReperes();
  }

  /* ---------- Fiche ---------- */
  var FLECHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  function puces(l) { return '<ul class="puces">' + l.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }

  function zonage(z) {
    var url = "https://inpn.mnhn.fr/" + (/^FR/.test(z[0]) ? "site/natura2000/" : "zone/znieff/") + z[0];
    var part = z[3] >= 95 ? "tout le site" : z[3] < 5 ? "en limite" : z[3] + " % du site";
    return esc(z[2]) + ' : <a href="' + url + '" target="_blank" rel="noopener">' + esc(z[1]) + '</a> <span class="part">(' + part + ")</span>";
  }

  function fiche(s) {
    var p = projets[s.projet];
    var h = '<button class="revenir" type="button" id="revenir">' + FLECHE + "Tous les sites</button>";
    h += '<h2 tabindex="-1">' + esc(s.nom) + '</h2><p class="lieu">' + esc(s.secteur) + "</p>";
    h += '<p class="recit">' + esc(s.description) + "</p>";
    if (!s.localise) h += '<p class="avis">L\'emplacement de ce site n\'est pas diffusé.</p>';

    var voisins = sites.filter(function (x) { return x.projet === s.projet && x !== s; });
    h += '<section class="projet" style="--c:' + p.couleur + '"><h3><span class="pastille"></span>' + esc(p.titre) + "</h3><p>" + esc(p.texte) + "</p>";
    if (voisins.length) {
      h += '<p class="voisins">Même projet : ' + voisins.map(function (v) {
        return '<button type="button" data-code="' + v.code + '">' + esc(v.nom) + "</button>";
      }).join(", ") + "</p>";
    }
    h += "</section>";

    h += '<dl class="reperes">' + [
      ["Milieu", s.milieu],
      ["Surface", s.nonLocalise ? "environ " + surface(s) : surface(s) + " (mesurée sur le contour)"],
      ["Altitude", s.altitude],
      ["Cadre", s.cadre],
      ["Accès", s.acces]
    ].filter(function (l) { return l[1]; }).map(function (l) {
      return "<dt>" + l[0] + "</dt><dd>" + esc(l[1]) + "</dd>";
    }).join("") + "</dl>";

    h += "<h3>Suivis et gestion</h3>" + puces(s.actions.map(esc));
    if (s.especes.length) h += "<h3>Espèces</h3>" + puces(s.especes.map(esc));
    if (s.zonages) {
      h += "<h3>Natura 2000 et ZNIEFF</h3>";
      h += s.zonages.length ? puces(s.zonages.map(zonage)) : '<p class="sans-zonage">Aucun zonage sur le site.</p>';
    }
    return h + '<p class="sources">Sources : ' + esc(s.sources.join(" ; ")) + ".</p>";
  }

  function ouvrir(code, sansHistorique) {
    var s = parCode[code];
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
    if (carte) { if (s.localise) cadrer([code]); else voirCorse(); }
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

  function suivreAdresse() {
    var code = location.hash.slice(1);
    if (Object.prototype.hasOwnProperty.call(parCode, code)) { if (code !== choisi) ouvrir(code, true); }
    else if (choisi) fermer(true);
  }

  /* ---------- Démarrage ---------- */
  if (window.L) creerCarte();
  else $("carte").innerHTML = '<p style="padding:80px 24px">La carte n\'a pas pu être chargée. Les fiches restent consultables.</p>';

  ajouterContours(window.CEN_CONTOURS);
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
  window.addEventListener("popstate", suivreAdresse);

  $("couches").addEventListener("change", function (e) {
    if (!carte) return;
    var v = e.target.value;
    if (e.target.name === "fond") {
      Object.keys(fonds).forEach(function (k) { if (k !== v) carte.removeLayer(fonds[k]); });
      fonds[v].addTo(carte);
      if (v === "plan") horsPlan.addTo(carte); else carte.removeLayer(horsPlan);
      $("carte").classList.toggle("mer", v === "plan");
    } else if (e.target.checked) zonages[v].addTo(carte);
    else carte.removeLayer(zonages[v]);
  });

  // Contours non diffusés : lus dans le navigateur, jamais envoyés
  $("fichier").addEventListener("change", function () {
    var champ = this;
    var f = champ.files[0];
    if (!f) return;
    f.text().then(function (t) {
      var n = ajouterContours(JSON.parse(t)).length;
      $("message").textContent = n
        ? n + (n > 1 ? " sites ajoutés" : " site ajouté") + " à la carte, pour cette visite seulement."
        : "Aucun site connu dans ce fichier.";
      lister();
    }).catch(function () {
      $("message").textContent = "Ce fichier n'a pas pu être lu : il faut un GeoJSON de contours.";
    }).then(function () { champ.value = ""; });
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
    });
    window.addEventListener("storage", function (e) {
      if (e.key === "proview.theme" && (e.newValue === "light" || e.newValue === "dark")) appliquer(e.newValue);
    });
  })();

  suivreAdresse();
})();
