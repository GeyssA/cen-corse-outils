/* Vue « Surfaces » : totaux, graphiques et tableau, calculés depuis les contours. */
window.CEN_SURFACES = function (sites, projets, statuts, outils) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var esc = outils.esc, surface = outils.surface;
  var CETTE_ANNEE = new Date().getFullYear();
  var comptes = sites.filter(function (s) { return !s.statut; });      // sites déjà en gestion
  var attente = sites.filter(function (s) { return s.statut === "signature"; });
  var autres = sites.filter(function (s) { return s.statut && s.statut !== "signature"; });
  var total = somme(comptes);

  var MAITRISES = {
    convention: "Convention de gestion",
    dpm: "Occupation du domaine public maritime",
    ore: "Obligation réelle environnementale",
    inconnu: "Cadre à préciser"
  };

  function somme(l, champ) { return l.reduce(function (t, s) { return t + s.ha * (champ ? s[champ] : 1); }, 0); }
  function nb(x, dec) { return x.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function ha(x) { return nb(x, x < 10 ? 1 : 0) + " ha"; }
  function pc(x) { var v = 100 * x; return (v > 0 && v < 1 ? "moins de 1" : nb(v, 0)) + " %"; }
  function pluriel(n, mot) { return n + " " + mot + (n > 1 ? "s" : ""); }
  function noms(l) { return l.map(function (s) { return s.nom; }).join(", "); }

  /* ---------- Chiffre et zonages ---------- */
  function resume() {
    var communes = {};
    comptes.forEach(function (s) { s.communes.forEach(function (c) { communes[c[0]] = 1; }); });
    var tri = comptes.slice().sort(function (a, b) { return a.ha - b.ha; });
    $("s-total").innerHTML = nb(total, 0) + " <small>hectares</small>";
    $("s-phrase").textContent = "gérés par le CEN Corse sur " + comptes.length + " sites et " + Object.keys(communes).length +
      " communes, de " + tri[0].nom + " (" + surface(tri[0].ha) + ") à " + tri[tri.length - 1].nom + " (" + ha(tri[tri.length - 1].ha) + ").";
    $("s-attente").hidden = !attente.length;
    $("s-attente").textContent = attente.length
      ? ha(somme(attente)) + " s'y ajouteront avec " + noms(attente) + ", dont les engagements sont en cours de signature." : "";

    var fort = somme(comptes, "protege"), inv = somme(comptes, "inventorie");
    var parts = [
      ["z1", "Natura 2000 ou arrêté de protection de biotope", fort, "protege"],
      ["z2", "ZNIEFF seulement (inventaire)", inv, "inventorie"],
      ["z3", "Aucun de ces zonages", total - fort - inv, null]
    ];
    $("s-zonage-phrase").textContent = pc(parts[2][2] / total) + " de la surface n'est couverte ni par Natura 2000, ni par un arrêté de protection, ni par une ZNIEFF.";
    $("s-zonage").innerHTML = parts.map(function (p) {
      return '<span class="seg ' + p[0] + '" tabindex="0" style="flex-grow:' + p[2].toFixed(3) + '" data-tip="' +
        esc(p[1] + "\n" + ha(p[2]) + " · " + pc(p[2] / total)) + '" aria-label="' + esc(p[1] + " : " + ha(p[2]) + ", " + pc(p[2] / total)) + '">' +
        (p[2] / total > 0.09 ? "<b>" + pc(p[2] / total) + "</b>" : "") + "</span>";
    }).join("");
    $("s-zonage-legende").innerHTML = parts.map(function (p) {
      return '<li><i class="' + p[0] + '"></i>' + esc(p[1]) + " <span>" + ha(p[2]) + "</span></li>";
    }).join("");
  }

  /* ---------- Silhouettes à la même échelle ---------- */
  // Parties d'un site, en mètres ; celles qui sont éloignées l'une de l'autre sont rapprochées au dessin
  function morceaux(geometrie) {
    var polys = geometrie.type === "Polygon" ? [geometrie.coordinates] : geometrie.coordinates;
    var lat0 = polys[0][0][0][1] * Math.PI / 180;
    var kx = 111320 * Math.cos(lat0), ky = 111130;
    var parts = polys.map(function (p) {
      var b = [Infinity, Infinity, -Infinity, -Infinity];
      var anneaux = p.map(function (a) {
        return a.map(function (c) {
          var x = c[0] * kx, y = -c[1] * ky;
          b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
          return [x, y];
        });
      });
      return { b: b, anneaux: anneaux };
    });
    var groupes = [];
    parts.forEach(function (p) {
      var proches = groupes.filter(function (g) {
        return p.b[0] - g.b[2] < 80 && g.b[0] - p.b[2] < 80 && p.b[1] - g.b[3] < 80 && g.b[1] - p.b[3] < 80;
      });
      var n = { b: p.b.slice(), anneaux: p.anneaux.slice() };
      proches.forEach(function (g) {
        n.b = [Math.min(n.b[0], g.b[0]), Math.min(n.b[1], g.b[1]), Math.max(n.b[2], g.b[2]), Math.max(n.b[3], g.b[3])];
        n.anneaux = n.anneaux.concat(g.anneaux);
        groupes.splice(groupes.indexOf(g), 1);
      });
      groupes.push(n);
    });
    return groupes.sort(function (a, b) { return (b.b[2] - b.b[0]) - (a.b[2] - a.b[0]); });
  }

  function silhouettes() {
    var largeur = $("s-planche").clientWidth;
    var k = largeur < 560 ? 0.115 : 0.16; // pixels par mètre
    $("s-planche").innerHTML = comptes.concat(attente).sort(function (a, b) { return b.ha - a.ha; }).map(function (s) {
      var x = 0, h = 0, jeu = 5, chemins = "";
      var g = morceaux(s.geometrie);
      g.forEach(function (m) { h = Math.max(h, (m.b[3] - m.b[1]) * k); });
      g.forEach(function (m) {
        var dx = x - m.b[0] * k, dy = h - m.b[3] * k;
        chemins += '<path d="' + m.anneaux.map(function (a) {
          return "M" + a.map(function (c) { return (c[0] * k + dx).toFixed(1) + " " + (c[1] * k + dy).toFixed(1); }).join("L") + "Z";
        }).join("") + '"/>';
        x += (m.b[2] - m.b[0]) * k + jeu;
      });
      x -= jeu;
      return '<button type="button" class="forme p-' + s.projet + (s.statut ? " en-attente" : "") + '" data-code="' + s.code + '" title="Voir sur la carte">' +
        '<svg width="' + Math.ceil(x + 4) + '" height="' + Math.ceil(h + 4) + '" viewBox="-2 -2 ' + (x + 4).toFixed(1) + " " + (h + 4).toFixed(1) +
        '" aria-hidden="true">' + chemins + "</svg><b>" + esc(s.nom) + "</b><span>" + surface(s.ha) + (s.statut ? ", à signer" : "") + "</span></button>";
    }).join("");
    $("s-echelle").innerHTML = [1, 10].map(function (n) {
      var c = Math.sqrt(n * 1e4) * k;
      return '<i style="width:' + c.toFixed(1) + "px;height:" + c.toFixed(1) + 'px"></i>' + n + " ha";
    }).join("");
    $("s-projets").innerHTML = Object.keys(projets).filter(function (id) {
      return comptes.concat(attente).some(function (s) { return s.projet === id; });
    }).map(function (id) {
      return '<li class="p-' + id + '"><i></i>' + esc(projets[id].nom) + "</li>";
    }).join("");
  }

  /* ---------- Répartition ---------- */
  var CLES = {
    projet: function (s) { return [[projets[s.projet].nom, 1]]; },
    milieu: function (s) { return [[s.groupe, 1]]; },
    commune: function (s) { return s.communes.map(function (c) { return [c[0], c[1] / s.ha]; }); },
    cadre: function (s) { return [[MAITRISES[s.maitrise], 1]]; }
  };

  function repartition(cle) {
    var t = {};
    comptes.forEach(function (s) {
      CLES[cle](s).forEach(function (c) {
        var l = t[c[0]] || (t[c[0]] = { nom: c[0], ha: 0, sites: [] });
        l.ha += s.ha * c[1];
        l.sites.push(s);
      });
    });
    var lignes = Object.keys(t).map(function (k) { return t[k]; }).sort(function (a, b) { return b.ha - a.ha; });
    $("s-barres").innerHTML = lignes.map(function (l) {
      return '<li tabindex="0" data-tip="' + esc(l.nom + "\n" + pc(l.ha / total) + " de la surface · " + pluriel(l.sites.length, "site") + "\n" + noms(l.sites)) + '">' +
        '<span class="nom-barre">' + esc(l.nom) + '</span><span class="piste"><i style="width:' + (100 * l.ha / lignes[0].ha).toFixed(2) + '%"></i><b>' +
        (l.ha < 1 ? surface(l.ha) : ha(l.ha)) + "</b></span></li>";
    }).join("");
  }

  /* ---------- Surface cumulée ---------- */
  function cumul() {
    var boite = $("s-cumul"), W = Math.max(300, boite.clientWidth), H = W < 480 ? 260 : 400;
    var m = { g: 34, d: 14, h: 18, b: 26 };
    var an0 = Math.min.apply(null, comptes.map(function (s) { return s.debut; }));
    var annees = [], t = 0;
    for (var a = an0; a <= CETTE_ANNEE; a++) {
      var entres = comptes.filter(function (s) { return s.debut === a; });
      var plus = somme(entres);
      t += plus;
      annees.push({ an: a, total: t, plus: plus, entres: entres });
    }
    var pas = total > 300 ? 100 : 50, max = Math.ceil(total / pas) * pas;
    var X = function (v) { return m.g + (v - an0) / (CETTE_ANNEE + 1 - an0) * (W - m.g - m.d); };
    var Y = function (v) { return H - m.b - v / max * (H - m.h - m.b); };
    var d = "M" + X(an0) + " " + Y(0);
    annees.forEach(function (p) { d += "V" + Y(p.total).toFixed(1) + "H" + X(p.an + 1).toFixed(1); });
    var svg = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Surface cumulée des sites actuels, de ' + an0 + " à " + CETTE_ANNEE + '">';
    for (var v = 0; v <= max; v += pas) {
      svg += '<line class="grille" x1="' + m.g + '" x2="' + (W - m.d) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="axe" x="' + (m.g - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + "</text>";
    }
    for (var x = 1995; x <= CETTE_ANNEE; x += W < 480 ? 10 : 5) {
      svg += '<text class="axe" x="' + X(x + 0.5) + '" y="' + (H - 7) + '" text-anchor="middle">' + x + "</text>";
    }
    svg += '<path class="aire" d="' + d + "V" + Y(0) + 'Z"/><path class="ligne" d="' + d + '"/>';
    annees.forEach(function (p) {
      if (p.plus < 15) return;
      var gros = p.entres.slice().sort(function (a, b) { return b.ha - a.ha; })[0];
      svg += '<text class="etiquette" x="' + (X(p.an) - 7).toFixed(1) + '" y="' + (Y(p.total) + 5).toFixed(1) + '" text-anchor="end">' + esc(gros.nom) + "</text>";
    });
    svg += '<line class="curseur" y1="' + m.h + '" y2="' + Y(0) + '" hidden/>';
    annees.forEach(function (p) {
      var tip = p.an + " : " + ha(p.total) + (p.entres.length ? "\n+ " + (p.plus < 1 ? surface(p.plus) : ha(p.plus)) + " : " + noms(p.entres) : "");
      svg += '<rect class="zone" x="' + X(p.an).toFixed(1) + '" y="' + m.h + '" width="' + (X(p.an + 1) - X(p.an)).toFixed(1) + '" height="' + (Y(0) - m.h) + '" data-tip="' + esc(tip) + '" data-x="' + X(p.an + 0.5).toFixed(1) + '"/>';
    });
    boite.innerHTML = svg + "</svg>";
  }

  /* ---------- Durée des engagements ---------- */
  function durees() {
    var an0 = 1990, an1 = 2100;
    var P = function (a) { return (100 * (a - an0) / (an1 - an0)).toFixed(2) + "%"; };
    var l = comptes.slice().sort(function (a, b) { return a.debut - b.debut || (a.fin || 0) - (b.fin || 0); });
    var reperes = "";
    [2000, 2040, 2060, 2080].forEach(function (a) { reperes += '<span class="r' + a + '" style="left:' + P(a) + '">' + a + "</span>"; });
    $("s-durees").innerHTML = '<div class="dur-axe"><div class="dur-piste">' + reperes + '<span class="auj" style="left:' + P(CETTE_ANNEE) + '">' + CETTE_ANNEE + "</span></div></div>" +
      l.map(function (s) {
        var stop = s.fin || CETTE_ANNEE;
        var texte = s.fin ? (s.fin < CETTE_ANNEE ? "échue en " + s.fin : String(s.fin)) : "échéance à préciser";
        var classe = s.fin ? "fixe" : "ouverte";
        return '<div class="dur" tabindex="0" data-tip="' + esc(s.nom + "\n" + (s.cadre || MAITRISES[s.maitrise])) + '"><span class="dur-nom">' + esc(s.nom) + '</span><div class="dur-piste">' +
          '<i class="passe ' + classe + (s.fin && s.fin <= CETTE_ANNEE ? " finie" : "") + '" style="left:' + P(s.debut) + ";width:calc(" + P(Math.min(stop, CETTE_ANNEE)) + " - " + P(s.debut) + ')"></i>' +
          (stop > CETTE_ANNEE ? '<i class="futur" style="left:' + P(CETTE_ANNEE) + ";width:calc(" + P(stop) + " - " + P(CETTE_ANNEE) + ')"></i>' : "") +
          '<em style="left:' + P(Math.max(stop, CETTE_ANNEE)) + '">' + texte + "</em></div></div>";
      }).join("");
  }

  /* ---------- Tableau ---------- */
  var COLONNES = [
    ["nom", "Site", function (s) { return s.nom; }],
    ["commune", "Commune", function (s) { return s.secteur; }],
    ["cadre", "Cadre", function (s) { return MAITRISES[s.maitrise]; }],
    ["debut", "Depuis", function (s) { return s.debut || null; }],
    ["ha", "Mesurée (ha)", function (s) { return s.ha; }],
    ["declaree", "Déclarée (ha)", function (s) { return s.declaree; }],
    ["ecart", "Mesurée / déclarée", function (s) { return s.ha / s.declaree; }]
  ];
  var tri = { cle: "ha", sens: -1 };

  function ecart(r) { return r > 1.15 || r < 0.87 ? "× " + nb(r, r >= 9.5 ? 0 : 1) : "≈"; }
  function dec(x) { return nb(x, 3); }

  function tableau() {
    var col = COLONNES.find(function (c) { return c[0] === tri.cle; });
    var ordre = function (a, b) {
      var x = col[2](a), y = col[2](b);
      if (x == null) return 1;
      if (y == null) return -1;
      return tri.sens * (typeof x === "string" ? x.localeCompare(y, "fr") : x - y);
    };
    var lignes = function (l) {
      return l.slice().sort(ordre).map(function (s) {
        var r = s.ha / s.declaree, e = ecart(r);
        return '<tr><th scope="row"><button type="button" data-code="' + s.code + '">' + esc(s.nom) + "</button></th><td>" + esc(s.secteur) + "</td><td>" +
          esc(MAITRISES[s.maitrise]) + (s.statut ? ", " + esc(statuts[s.statut].court) : "") + '</td><td class="n">' + (s.debut || "–") + '</td><td class="n fort">' + dec(s.ha) +
          '</td><td class="n">' + dec(s.declaree) + '</td><td class="n' + (e === "≈" ? " pareil" : " fort") + '">' + e + "</td></tr>";
      }).join("");
    };
    $("s-table").innerHTML = "<thead><tr>" + COLONNES.map(function (c, i) {
      var actif = c[0] === tri.cle;
      return '<th scope="col"' + (i > 2 ? ' class="n"' : "") + (actif ? ' aria-sort="' + (tri.sens > 0 ? "ascending" : "descending") + '"' : "") +
        '><button type="button" data-tri="' + c[0] + '">' + c[1] + "</button></th>";
    }).join("") + "</tr></thead><tbody>" + lignes(comptes) + '<tr class="somme"><th scope="row">Total en gestion</th><td colspan="3">' + comptes.length +
      ' sites</td><td class="n fort">' + dec(total) + '</td><td class="n">' + dec(comptes.reduce(function (t, s) { return t + s.declaree; }, 0)) +
      '</td><td></td></tr></tbody><tbody class="hors"><tr><th scope="rowgroup" colspan="7">Hors du total</th></tr>' + lignes(attente.concat(autres)) + "</tbody>";
  }

  function verifications() {
    var par = {};
    sites.forEach(function (s) { if (s.averifier) (par[s.averifier] = par[s.averifier] || []).push(s); });
    $("s-verifier").innerHTML = Object.keys(par).sort(function (a, b) { return par[b].length - par[a].length; }).map(function (k) {
      return "<li><b>" + esc(noms(par[k])) + ".</b> " + esc(k) + "</li>";
    }).join("");
  }

  function telecharger() {
    var v = function (x) { return x == null ? "" : typeof x === "number" ? String(x).replace(".", ",") : '"' + String(x).replace(/"/g, '""') + '"'; };
    var lignes = [["Code", "Site", "Commune", "Projet", "Milieu", "Cadre", "Statut", "Début", "Fin", "Surface mesurée (ha)", "Surface déclarée (ha)", "Part protégée (%)", "Part en ZNIEFF seule (%)", "À vérifier"].map(v).join(";")];
    sites.forEach(function (s) {
      lignes.push([s.code, s.nom, s.secteur, projets[s.projet].nom, s.groupe, MAITRISES[s.maitrise], s.statut ? statuts[s.statut].court : s.fin && s.fin < CETTE_ANNEE ? "échu, à renouveler" : "en gestion", s.debut, s.fin,
        s.ha, s.declaree, Math.round(100 * s.protege), Math.round(100 * s.inventorie), s.averifier].map(v).join(";"));
    });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = "sites-cen-corse.csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- Infobulle et gestes ---------- */
  var vue = $("surfaces"), bulle = $("bulle");
  function montrer(el, x, y) {
    bulle.textContent = el.dataset.tip;
    bulle.hidden = false;
    var r = bulle.getBoundingClientRect();
    bulle.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, x - r.width / 2)) + "px";
    bulle.style.top = (y - r.height - 14 < 8 ? y + 18 : y - r.height - 14) + "px";
    var c = vue.querySelector(".curseur");
    if (el.dataset.x && c) { c.setAttribute("x1", el.dataset.x); c.setAttribute("x2", el.dataset.x); c.removeAttribute("hidden"); }
  }
  function cacher() {
    bulle.hidden = true;
    var c = vue.querySelector(".curseur");
    if (c) c.setAttribute("hidden", "");
  }
  vue.addEventListener("pointermove", function (e) {
    var el = e.target.closest("[data-tip]");
    if (el) montrer(el, e.clientX, e.clientY); else cacher();
  });
  vue.addEventListener("pointerleave", cacher);
  vue.addEventListener("scroll", cacher);
  vue.addEventListener("focusin", function (e) {
    if (!e.target.dataset.tip || !e.target.matches(":focus-visible")) return;
    var r = e.target.getBoundingClientRect();
    montrer(e.target, r.left + Math.min(r.width / 2, 200), r.top + 8);
  });
  vue.addEventListener("focusout", cacher);
  vue.addEventListener("click", function (e) {
    var b = e.target.closest("[data-code]");
    if (b) { cacher(); outils.ouvrir(b.dataset.code); return; }
    var t = e.target.closest("[data-tri]");
    if (!t) return;
    var cle = t.dataset.tri;
    tri = { cle: cle, sens: cle === tri.cle ? -tri.sens : /^(ha|declaree|ecart)$/.test(cle) ? -1 : 1 };
    tableau();
    vue.querySelector('[data-tri="' + cle + '"]').focus();
  });
  vue.addEventListener("change", function (e) { if (e.target.name === "par") repartition(e.target.value); });
  $("s-csv").addEventListener("click", telecharger);

  var largeur = 0;
  function mesurer() {
    if (vue.hidden || vue.clientWidth === largeur) return;
    largeur = vue.clientWidth;
    silhouettes();
    cumul();
  }
  resume();
  repartition("projet");
  durees();
  tableau();
  verifications();
  mesurer();
  window.addEventListener("resize", mesurer);
  return { mesurer: mesurer };
};
