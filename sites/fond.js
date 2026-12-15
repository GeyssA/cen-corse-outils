/*
 * Fond « Plan » : fond vectoriel OpenFreeMap (données OpenStreetMap), relief ombré et courbes de niveau de l'IGN.
 * Une palette par thème. Renvoie un style MapLibre.
 */
window.CEN_FOND = function (theme) {
  "use strict";

  var C = theme === "dark" ? {
    terre: "#36403b", foret: "#344a3e", herbe: "#3a473e", culture: "#3e463c", sable: "#4a4637", humide: "#2b403f", roche: "#363d3a", bati: "#4b5651",
    eau: "#1a2c36", cours: "#3d6073", relief: 0.6, courbes: 0.35,
    route: "#6d7a74", bord: "#222a27", petite: "#55615b", sentier: "#77847d", limite: "#74827b",
    texte: "#d5ded9", discret: "#a6b2ac", halo: "#222a27", mer: "#7fa8bb", sommet: "#cdb595"
  } : {
    terre: "#f7f4ed", foret: "#dfe9d0", herbe: "#ebefdc", culture: "#f4f0dd", sable: "#f4e8c6", humide: "#d9e9e2", roche: "#ece8e0", bati: "#e3dacd",
    eau: "#c3dfe9", cours: "#92c3d6", relief: 0.62, courbes: 0.42,
    route: "#ffffff", bord: "#cfc3ae", petite: "#ffffff", sentier: "#b39f80", limite: "#a89fae",
    texte: "#36434b", discret: "#6a757b", halo: "#fbf9f4", mer: "#4b86a0", sommet: "#8a6a45"
  };

  function ign(couche, jeu, style, max) {
    return {
      type: "raster", tileSize: 256, maxzoom: max, bounds: [8.4, 41.3, 9.7, 43.1], attribution: '© <a href="https://www.ign.fr/">IGN</a>',
      tiles: ["https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=" + couche + "&STYLE=" + style +
        "&TILEMATRIXSET=" + jeu + "&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}"]
    };
  }
  // Valeur qui grandit avec le zoom : z(8, 1, 14, 4) vaut 1 au zoom 8 et 4 au zoom 14
  function z() { return ["interpolate", ["linear"], ["zoom"]].concat([].slice.call(arguments)); }
  function classe() { return ["match", ["get", "class"], [].slice.call(arguments), true, false]; }
  function aplat(id, couche, filtre, couleur, options) {
    return Object.assign({ id: id, type: "fill", source: "osm", "source-layer": couche, filter: filtre, paint: { "fill-color": couleur, "fill-antialias": false } }, options);
  }
  function ligne(id, couche, filtre, peinture, options) {
    return Object.assign({ id: id, type: "line", source: "osm", "source-layer": couche, filter: filtre, layout: { "line-cap": "round", "line-join": "round" }, paint: peinture }, options);
  }
  var NOM = ["coalesce", ["get", "name:fr"], ["get", "name"]];
  function texte(id, couche, filtre, mise, couleur, options) {
    return Object.assign({
      id: id, type: "symbol", source: "osm", "source-layer": couche, filter: filtre,
      layout: Object.assign({ "text-field": NOM, "text-font": ["Noto Sans Regular"], "text-max-width": 8 }, mise),
      paint: { "text-color": couleur, "text-halo-color": C.halo, "text-halo-width": 1.4, "text-halo-blur": 0.4 }
    }, options);
  }

  // À l'échelle de l'île, ces villes sont déjà nommées par les repères des sites
  var LIBRE = ["any", [">=", ["zoom"], 8], ["!", ["in", ["get", "name"], ["literal", ["Ajaccio", "Porto-Vecchio", "Propriano"]]]]];
  var GRANDES = classe("motorway", "trunk", "primary"), MOYENNES = classe("secondary", "tertiary"), PETITES = classe("minor", "service");

  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      relief: ign("ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW", "PM_0_15", "estompage_grayscale", 15),
      courbes: ign("ELEVATION.CONTOUR.LINE", "PM_6_18", "normal", 18)
    },
    layers: [
      { id: "terre", type: "background", paint: { "background-color": C.terre } },
      aplat("culture", "landcover", classe("farmland"), C.culture),
      aplat("herbe", "landcover", classe("grass"), C.herbe),
      aplat("foret", "landcover", classe("wood"), C.foret),
      aplat("roche", "landcover", classe("rock"), C.roche),
      aplat("humide", "landcover", classe("wetland"), C.humide),
      aplat("sable", "landcover", classe("sand"), C.sable),
      { id: "relief", type: "raster", source: "relief", paint: { "raster-opacity": C.relief, "raster-fade-duration": 0 } },
      { id: "courbes", type: "raster", source: "courbes", minzoom: 12.5, paint: { "raster-opacity": z(12.5, 0, 13.5, C.courbes), "raster-fade-duration": 0 } },
      aplat("eau", "water", ["!=", ["get", "brunnel"], "tunnel"], C.eau, { paint: { "fill-color": C.eau } }),
      ligne("cours", "waterway", ["!=", ["get", "brunnel"], "tunnel"], { "line-color": C.cours, "line-width": z(9, 0.4, 13, 1, 17, 3) }, { minzoom: 9 }),
      aplat("bati", "building", ["has", "render_height"], C.bati, { minzoom: 14, paint: { "fill-color": C.bati, "fill-opacity": z(14, 0, 15, 1) } }),
      ligne("limite", "boundary", ["all", ["==", ["get", "maritime"], 0], ["<=", ["get", "admin_level"], 8]], { "line-color": C.limite, "line-width": 0.9, "line-opacity": 0.6, "line-dasharray": [4, 2, 1, 2] }, { minzoom: 9, layout: {} }),
      ligne("sentier", "transportation", classe("path", "track"), { "line-color": C.sentier, "line-width": z(13, 0.7, 17, 1.8), "line-dasharray": [2.5, 1.8] }, { minzoom: 13, layout: {} }),
      ligne("petite-bord", "transportation", PETITES, { "line-color": C.bord, "line-width": z(13, 1.4, 17, 8) }, { minzoom: 13 }),
      ligne("moyenne-bord", "transportation", MOYENNES, { "line-color": C.bord, "line-width": z(9, 0.9, 13, 3.2, 17, 11) }, { minzoom: 9 }),
      ligne("grande-bord", "transportation", GRANDES, { "line-color": C.bord, "line-width": z(7, 1.3, 13, 5, 17, 15) }),
      ligne("petite", "transportation", PETITES, { "line-color": C.petite, "line-width": z(13, 0.6, 17, 6) }, { minzoom: 13 }),
      ligne("moyenne", "transportation", MOYENNES, { "line-color": C.route, "line-width": z(10, 0.4, 13, 1.9, 17, 9) }, { minzoom: 10 }),
      ligne("grande", "transportation", GRANDES, { "line-color": C.route, "line-width": z(8, 0.5, 13, 3.4, 17, 12.5) }, { minzoom: 8 }),
      ligne("rail", "transportation", classe("rail"), { "line-color": C.discret, "line-width": 0.9, "line-opacity": 0.7, "line-dasharray": [6, 3] }, { minzoom: 11, layout: {} }),

      texte("nom-cours", "waterway", ["has", "name"], { "symbol-placement": "line", "text-font": ["Noto Sans Italic"], "text-size": 11.5, "symbol-spacing": 420 }, C.mer, { minzoom: 13 }),
      texte("nom-eau", "water_name", ["==", ["geometry-type"], "Point"], { "text-font": ["Noto Sans Italic"], "text-size": z(8, 11, 13, 13.5), "text-letter-spacing": 0.04 }, C.mer, { minzoom: 8 }),
      texte("sommet", "mountain_peak", ["has", "name"], {
        "text-field": ["format", "▲\n", { "font-scale": 0.75 }, NOM, {}, ["case", ["has", "ele"], ["concat", "\n", ["to-string", ["get", "ele"]], " m"], ""], { "font-scale": 0.86 }],
        "text-size": 11, "symbol-sort-key": ["-", 0, ["coalesce", ["get", "ele"], 0]]
      }, C.sommet, { minzoom: 11 }),
      texte("hameau", "place", classe("hamlet", "suburb", "quarter", "neighbourhood", "isolated_dwelling"), { "text-size": z(12, 10.5, 16, 13) }, C.discret, { minzoom: 12.5 }),
      texte("village", "place", classe("village"), { "text-size": z(10, 10.5, 15, 15) }, C.texte, { minzoom: 10 }),
      texte("ville", "place", ["all", classe("town"), LIBRE], { "text-size": z(7, 11, 14, 18) }, C.texte, { minzoom: 7 }),
      texte("cite", "place", ["all", classe("city"), LIBRE], { "text-size": z(6, 12, 13, 21), "text-font": ["Noto Sans Bold"] }, C.texte)
    ]
  };
};
