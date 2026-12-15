/* Arbre des compétences du CEN Corse : arbre radial, carte de la structure, liste des compétences, équipe.
   L'état des lieux arrêté est dans arbre-data.js. Le mode « Modifier les notes » permet de l'ajuster
   dans ce navigateur (localStorage) et de renvoyer le résultat avec « Copier le tri ». */
(() => {
  const DATA = window.CEN_ARBRE;
  const KEY = 'cen-arbre-competences-v2';
  const KEY_V1 = 'cen-arbre-competences-v1';
  const NS = 'http://www.w3.org/2000/svg';

  // maîtrise par la structure, de 0 à 10 : repères communs pour noter de la même façon
  const ECHELLE = [
    [0, 0, 'Personne ne sait faire en interne'],
    [1, 3, 'Notions : on dépend de l\'extérieur'],
    [4, 6, 'On sait faire, avec des limites'],
    [7, 8, 'Solide : on est autonomes'],
    [9, 10, 'Référence, reconnue à l\'extérieur'],
  ];
  const repere = (n) => (n == null ? 'Pas encore notée' : ECHELLE.find(([a, b]) => n >= a && n <= b)[2]);
  const TXT_APPUI = 'On peut y contribuer ou y être associés, sans vocation à la développer : hors de nos missions, pas un laboratoire, pas les infrastructures, ou une autre structure en a la charge. Ne compte pas dans la note.';
  const NIVEAUX = [
    { n: 0, label: 'Non', aide: 'Pas cette compétence' },
    { n: 1, label: 'Notions', aide: 'Connaît les bases, a besoin d\'appui' },
    { n: 2, label: 'Autonome', aide: 'Le fait seul·e, de bout en bout' },
    { n: 3, label: 'Référent·e', aide: 'Expert·e : forme les autres, fait référence à l\'extérieur' },
  ];
  const TIERS = {
    or: { nom: 'or', a: '#f6e6a6', b: '#d1a640' },
    argent: { nom: 'argent', a: '#eef2f4', b: '#a9b6bf' },
    bronze: { nom: 'bronze', a: '#f0cba6', b: '#b97a48' },
    vide: { nom: 'à compléter', a: '#9aa8b2', b: '#6b7a85' },
  };
  const palier = (g) => (g == null ? 'vide' : g >= 75 ? 'or' : g >= 65 ? 'argent' : 'bronze');

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const initiales = (nom) => { const p = String(nom).trim().split(/[\s-]+/).filter(Boolean); return ((p[0]?.[0] || '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
  const pluriel = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;

  // ------------------------------------------------------------------ état local (mode Modifier, équipe)

  function charger() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { o = null; }
    if (!o) {
      // reprise de l'ancienne version : on garde les personnes, les commentaires et les ajouts ;
      // les notes, elles, sont désormais arrêtées dans arbre-data.js
      let v1 = null;
      try { v1 = JSON.parse(localStorage.getItem(KEY_V1) || 'null'); } catch { v1 = null; }
      o = v1 ? { notes: v1.notes || {}, ajouts: v1.ajouts || [], personnes: v1.personnes || [] } : {};
      if (v1) { try { localStorage.setItem(KEY, JSON.stringify(o)); localStorage.removeItem(KEY_V1); } catch { /* stockage indisponible */ } }
    }
    return { maitrise: {}, ecartes: {}, priorites: {}, appuis: {}, notes: {}, ajouts: [], personnes: [], ...o };
  }
  const etat = charger();
  const ui = { vue: 'arbre', mode: 'maitrise', sel: null, personne: null, filtre: 'tous', recherche: '', edition: false };
  function sauver() {
    const { maitrise, ecartes, priorites, appuis, notes, ajouts, personnes } = etat;
    try { localStorage.setItem(KEY, JSON.stringify({ maitrise, ecartes, priorites, appuis, notes, ajouts, personnes })); }
    catch { annonce('Impossible d\'enregistrer dans ce navigateur.'); }
  }

  // ------------------------------------------------------------------ modèle

  let domaines = [], toutes = [], parId = new Map();
  function construire() {
    domaines = DATA.domaines.map((d) => ({
      ...d,
      // valeurs arrêtées dans arbre-data.js : note, "appui" ou "x", puis "!" pour une priorité
      branches: d.branches.map((b) => ({ nom: b.nom, comp: b.comp.map(([nom, src, v, p]) => ({
        id: slug(`${d.id}-${nom}`), nom, src, branche: b.nom,
        n0: typeof v === 'number' ? v : null, x0: v === 'x', a0: v === 'appui', p0: p === '!',
      })) })),
    }));
    for (const a of etat.ajouts) {
      const d = domaines.find((x) => x.id === a.dom); if (!d) continue;
      const b = d.branches.find((x) => x.nom === a.branche); if (!b) continue;
      b.comp.push({ id: a.id, nom: a.nom, src: 'u', branche: b.nom, n0: null, x0: false, a0: false, p0: false });
    }
    domaines.forEach((d) => d.branches.forEach((b) => b.comp.forEach((c) => { c.dom = d; })));
    toutes = domaines.flatMap((d) => d.branches.flatMap((b) => b.comp));
    parId = new Map(toutes.map((c) => [c.id, c]));
  }
  // une valeur posée dans ce navigateur l'emporte sur celle de arbre-data.js
  const lire = (table, c, defaut) => (Object.prototype.hasOwnProperty.call(etat[table], c.id) ? etat[table][c.id] : defaut);
  const ecarte = (c) => !!lire('ecartes', c, c.x0);
  const appui = (c) => !ecarte(c) && !!lire('appuis', c, c.a0);
  const note = (c) => (ecarte(c) || appui(c) ? null : lire('maitrise', c, c.n0));
  const prio = (c) => !ecarte(c) && !appui(c) && !!lire('priorites', c, c.p0);
  const etatC = (c) => (ecarte(c) ? 'ecarte' : appui(c) ? 'appui' : note(c) == null ? 'anoter' : 'note');
  const notee = (c) => note(c) != null;
  const visible = (c) => ui.edition || !ecarte(c);
  const retenue = (c) => notee(c) || prio(c);

  function poser(table, c, v, defaut) { if (v === defaut) delete etat[table][c.id]; else etat[table][c.id] = v; }
  function definirNote(c, n) {
    const v = note(c) === n ? null : n; // recliquer la même note l'efface
    poser('ecartes', c, false, c.x0);
    poser('appuis', c, false, c.a0);
    poser('maitrise', c, v, c.n0);
    sauver();
  }
  function basculer(quoi, c) {
    if (quoi === 'ecarte') poser('ecartes', c, !ecarte(c), c.x0);
    if (quoi === 'appui') { const v = !appui(c); poser('ecartes', c, false, c.x0); poser('appuis', c, v, c.a0); }
    if (quoi === 'prio') { const v = !prio(c); poser('ecartes', c, false, c.x0); poser('appuis', c, false, c.a0); poser('priorites', c, v, c.p0); }
    sauver();
  }

  // notes par domaine, sur 100 comme une carte de joueur : moyenne des compétences notées
  function bilanDomaine(d) {
    const cs = d.branches.flatMap((b) => b.comp);
    const ns = cs.filter(notee);
    const moy = ns.length ? ns.reduce((s, c) => s + note(c), 0) / ns.length : null;
    return { d, cs, notees: ns, appuis: cs.filter(appui).length, prios: cs.filter(prio), moy, v: moy == null ? null : Math.round(moy * 10) };
  }
  function bilanGlobal() {
    const doms = domaines.map(bilanDomaine);
    const avec = doms.filter((x) => x.moy != null);
    const g = avec.length ? Math.round((avec.reduce((s, x) => s + x.moy, 0) / avec.length) * 10) : null;
    return { doms, g, palier: palier(g), notees: toutes.filter(notee).length, appuis: toutes.filter(appui).length };
  }

  function couverture(c) {
    const gens = etat.personnes.map((p) => ({ p, n: p.niveaux?.[c.id] || 0, envie: !!p.envies?.[c.id] }));
    return {
      gens: gens.filter((g) => g.n > 0).sort((a, b) => b.n - a.n),
      auto: gens.filter((g) => g.n >= 2).length, ref: gens.filter((g) => g.n === 3).length,
      notions: gens.filter((g) => g.n === 1).length,
      envies: gens.filter((g) => g.envie),
    };
  }
  // diagnostic d'une compétence au regard de l'équipe
  function diagnostic(c) {
    if (!etat.personnes.length) return null;
    const k = couverture(c);
    if (k.auto >= 2) return { cle: 'solide', label: 'Solide', aide: 'Au moins deux personnes autonomes' };
    if (k.auto === 1) return { cle: 'fragile', label: 'Fragile', aide: 'Une seule personne autonome : savoir à transmettre' };
    if (retenue(c)) {
      if (k.notions || k.envies.length) return { cle: 'relais', label: 'À développer', aide: 'Personne d\'autonome, mais des bases ou des envies en interne' };
      return { cle: 'manque', label: 'Manque', aide: 'Personne ne la maîtrise en interne' };
    }
    return { cle: 'absent', label: '—', aide: 'Personne d\'autonome' };
  }

  // ------------------------------------------------------------------ navigation

  const VUES = ['arbre', 'carte', 'competences', 'equipe'];
  const ANCIENNES = { trier: 'competences', synthese: 'equipe' };
  function aller(vue) {
    ui.vue = vue;
    document.querySelectorAll('[data-vue]').forEach((b) => b.setAttribute('aria-selected', b.dataset.vue === vue));
    document.querySelectorAll('.panneau-vue').forEach((p) => (p.hidden = p.id !== `vue-${vue}`));
    rendre();
    history.replaceState(null, '', `#${vue}`);
  }
  function rendre() {
    construire();
    document.body.classList.toggle('edition', ui.edition);
    const b = $('#bouton-edition');
    b.textContent = ui.edition ? 'Terminer' : 'Modifier les notes';
    b.classList.toggle('plein', ui.edition);
    b.setAttribute('aria-pressed', ui.edition);
    $('#bandeau-edition').hidden = !ui.edition;
    if (ui.vue === 'arbre') rendreArbre();
    if (ui.vue === 'carte') rendreCarte();
    if (ui.vue === 'competences') rendreCompetences();
    if (ui.vue === 'equipe') rendreEquipe();
  }

  // ------------------------------------------------------------------ petites pièces communes

  const barre = (c) => `<span class="bn-piste"><span style="width:${(note(c) ?? 0) * 10}%"></span></span>`;
  // jauge cliquable 0-10 (mode Modifier) : la barre se remplit jusqu'à la note
  function jauge(c, grand = false) {
    const n = note(c);
    const segs = [];
    for (let k = 10; k >= 1; k--) segs.push(`<button type="button" role="radio" class="${n != null && k <= n ? 'on' : ''}" aria-checked="${n === k}" data-note="${k}" data-id="${c.id}" title="${k} / 10 : ${esc(repere(k))}" aria-label="${k} sur 10"></button>`);
    return `<span class="jauge${grand ? ' grand' : ''}" role="radiogroup" aria-label="Maîtrise de « ${esc(c.nom)} », de 0 à 10">
      <button type="button" role="radio" class="j0${n === 0 ? ' on' : ''}" aria-checked="${n === 0}" data-note="0" data-id="${c.id}" title="0 : ${esc(repere(0))}">0</button>
      <span class="jsegs">${segs.join('')}</span>
      <b class="jval">${n == null ? '–' : n}</b>
    </span>`;
  }
  const boutonsEtat = (c, libelles = false) => `
    <button type="button" class="b-et b-prio" aria-pressed="${prio(c)}" data-prio="${c.id}" title="Priorité : à acquérir ou à renforcer">★${libelles ? '<span>Priorité</span>' : ''}</button>
    <button type="button" class="b-et b-appui" aria-pressed="${appui(c)}" data-appui="${c.id}" title="En appui : on y contribue, sans vocation à la développer (hors note)">◐${libelles ? '<span>En appui</span>' : ''}</button>
    <button type="button" class="b-et b-ecarte" aria-pressed="${ecarte(c)}" data-ecarte="${c.id}" title="Pas pour nous : masquée de l'arbre">✕${libelles ? '<span>Pas pour nous</span>' : ''}</button>`;
  function clicNotation(e) {
    const j = e.target.closest('[data-note]');
    if (j) { definirNote(parId.get(j.dataset.id), +j.dataset.note); return true; }
    for (const quoi of ['prio', 'appui', 'ecarte']) {
      const b = e.target.closest(`[data-${quoi}]`);
      if (b) { basculer(quoi, parId.get(b.dataset[quoi])); return true; }
    }
    return false;
  }

  // ================================================================== ARBRE

  const R = { centre: 62, dom: 140, br: 318, feuille: 432, clade: 676 };
  const J0 = R.br + 8, J1 = R.feuille - 7; // étendue de la jauge sur chaque tige
  const VB_H = 1470;
  let vb = null; // viewBox courant, toujours au rapport du cadre (carré, ou écran entier)

  const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
  const deg = (a) => (a * 180) / Math.PI;
  function arc(r, a0, a1) {
    const [x0, y0] = pol(r, a0), [x1, y1] = pol(r, a1);
    return `M${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  function rayon(r0, r1, a) { const [x0, y0] = pol(r0, a), [x1, y1] = pol(r1, a); return `M${x0.toFixed(1)},${y0.toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}`; }
  const raccourci = (s, n = 36) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1) > 20 ? s.lastIndexOf(' ', n - 1) : n - 1) + '…');

  const rapport = () => { const r = $('#dessin-arbre').getBoundingClientRect(); return r.width && r.height ? r.width / r.height : 1; };
  const poserVB = () => $('#dessin-arbre').setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  function cadrer(cx, cy, h) { const k = rapport(); vb = { x: cx - (h * k) / 2, y: cy - h / 2, w: h * k, h }; poserVB(); }
  const toutVoir = () => cadrer(0, 0, VB_H);

  function disposition() {
    const GAP_D = 2.4, GAP_B = 0.7;
    for (const d of domaines) d.bs = d.branches.filter((b) => (b.vis = b.comp.filter(visible)).length);
    const doms = domaines.filter((d) => d.bs.length);
    const unites = doms.reduce((s, d) => s + d.bs.reduce((t, b) => t + b.vis.length, 0) + GAP_D + (d.bs.length - 1) * GAP_B, 0);
    const u = (2 * Math.PI) / unites;
    let t = GAP_D / 2;
    for (const d of doms) {
      d.bs.forEach((b, i) => {
        if (i) t += GAP_B;
        b.vis.forEach((c) => { c.a = (t + 0.5) * u; t += 1; });
        b.a0 = b.vis[0].a; b.a1 = b.vis[b.vis.length - 1].a;
        b.a = (b.a0 + b.a1) / 2;
      });
      d.a0 = d.bs[0].a; d.a1 = d.bs[d.bs.length - 1].a;
      d.a = (d.a0 + d.a1) / 2;
      d.f0 = d.bs[0].a0; d.f1 = d.bs[d.bs.length - 1].a1;
      t += GAP_D;
    }
    return doms;
  }

  function rendreArbre() {
    const doms = disposition();
    if (!vb) toutVoir(); else poserVB();
    const equipe = ui.mode === 'equipe' && etat.personnes.length > 0;
    $('#modes').hidden = !etat.personnes.length;
    const q = norm(ui.recherche.trim());
    const B = bilanGlobal();
    let h = '<defs>';
    doms.forEach((d) => {
      // arcs pour le nom des domaines, à l'endroit en haut comme en bas
      const bas = d.a > Math.PI / 2 && d.a < (3 * Math.PI) / 2;
      const r = R.clade + (bas ? 30 : 20);
      const [x0, y0] = pol(r, bas ? d.f1 + 0.2 : d.f0 - 0.2), [x1, y1] = pol(r, bas ? d.f0 - 0.2 : d.f1 + 0.2);
      h += `<path id="clade-${d.id}" d="M${x0},${y0}A${r},${r} 0 0 ${bas ? 0 : 1} ${x1},${y1}"/>`;
    });
    h += '</defs>';
    h += `<g class="reperes">${[R.dom, R.br, R.feuille].map((r) => `<circle r="${r}"/>`).join('')}</g>`;

    for (const d of doms) {
      h += `<g class="dom" data-dom="${d.id}" style="--c:var(--d${d.couleur})">`;
      h += `<path class="l l-tronc" d="${rayon(R.centre, R.dom, d.a)}"/>`;
      if (d.bs.length > 1) h += `<path class="l l-tronc" d="${arc(R.dom, d.a0, d.a1)}"/>`;
      for (const b of d.bs) {
        h += `<path class="l l-branche" d="${rayon(R.dom, R.br, b.a)}"/>`;
        if (b.vis.length > 1) h += `<path class="l l-branche" d="${arc(R.br, b.a0, b.a1)}"/>`;
        const gauche = b.a > Math.PI;
        const rot = deg(b.a) - 90 + (gauche ? 180 : 0);
        const [mx, my] = pol((R.dom + R.br) / 2 + 6, b.a);
        h += `<text class="t-branche" transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${rot.toFixed(1)})" text-anchor="middle" dy="0.35em">${esc(raccourci(b.nom, 30))}</text>`;
        for (const c of b.vis) {
          const et = etatC(c);
          const n = note(c);
          const k = couverture(c);
          const vise = q && norm(c.nom + ' ' + b.nom + ' ' + d.nom).includes(q);
          const cls = ['f', `et-${et}`, q ? (vise ? 'vise' : 'pale') : '', ui.sel === c.id ? 'sel' : ''].join(' ');
          const [lx, ly] = pol(R.feuille, c.a);
          const gaucheF = c.a > Math.PI;
          const rotF = deg(c.a) - 90 + (gaucheF ? 180 : 0);
          const [tx, ty] = pol(R.feuille + 11, c.a);
          let tige, marque = '';
          if (equipe) {
            tige = `<path class="l l-feuille" d="${rayon(R.br, R.feuille, c.a)}"/>`;
            const rr = k.auto ? 3.2 + 2.6 * Math.sqrt(k.auto) : k.notions ? 2.6 : 2;
            const trou = retenue(c) && !k.auto;
            marque = `<circle class="m-eq ${k.auto ? 'plein' : k.notions ? 'notions' : 'vide'} ${trou ? 'trou' : ''} ${k.ref ? 'ref' : ''}" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${rr.toFixed(1)}"/>`;
          } else if (et === 'appui') {
            tige = `<path class="l-appui" d="${rayon(R.br, R.feuille - 4, c.a)}"/>`;
            marque = `<circle class="m-pt appui" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.6"/>`;
          } else {
            // la tige de la feuille sert de jauge : remplie de la branche vers le nom, selon la note sur 10
            tige = `<path class="l l-feuille" d="${rayon(R.br, J0, c.a)}"/>`;
            if (et !== 'ecarte') tige += `<path class="j-fond ${et === 'anoter' ? 'vide' : ''}" d="${rayon(J0, J1, c.a)}"/>`;
            if (n > 0) tige += `<path class="j-plein" d="${rayon(J0, J0 + ((J1 - J0) * n) / 10, c.a)}"/>`;
            if (et === 'ecarte') marque = `<path class="m-pt croix" d="M${lx - 3},${ly - 3}l6,6m0,-6l-6,6"/>`;
            else if (prio(c)) marque = `<circle class="m-pt prio" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4"/>`;
          }
          const suffixe = equipe && k.auto ? ` <tspan class="nb">${k.auto}</tspan>` : '';
          const lib = et === 'ecarte' ? 'pas pour nous' : et === 'appui' ? 'en appui, hors note' : n == null ? 'pas encore notée' : `maîtrise ${n} sur 10`;
          h += `<g class="${cls}" data-id="${c.id}" tabindex="0" role="button" aria-label="${esc(c.nom)} — ${lib}${prio(c) ? ', priorité' : ''}">
            ${tige}
            <path class="zone" d="${rayon(R.br + 20, R.feuille + 250, c.a)}"/>
            ${marque}
            <text class="t-feuille" transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(${rotF.toFixed(1)})" text-anchor="${gaucheF ? 'end' : 'start'}" dy="0.34em">${esc(raccourci(c.nom))}${suffixe}</text>
          </g>`;
        }
      }
      h += `<path class="clade" d="${arc(R.clade, d.f0 - 0.012, d.f1 + 0.012)}"/>`;
      h += `<text class="t-dom" data-zoom="${d.id}"><textPath href="#clade-${d.id}" startOffset="50%" text-anchor="middle">${esc(d.nom)}</textPath></text>`;
      h += `</g>`;
    }
    h += `<g class="coeur"><circle r="${R.centre}"/>
      <text y="-10" class="c1">CEN Corse</text>
      <text y="12" class="c2">${B.g != null ? `${B.g}/100` : `${toutes.filter(visible).length} compétences`}</text>
      <text y="27" class="c3">${B.g != null ? `carte ${TIERS[B.palier].nom}` : ''}</text></g>`;
    $('#dessin-arbre').innerHTML = h;

    // légende : seulement ce qui est présent à l'écran
    const presents = new Set(doms.flatMap((d) => d.bs.flatMap((b) => b.vis.map(etatC))));
    const auMoinsUnePrio = doms.some((d) => d.bs.some((b) => b.vis.some(prio)));
    $('#legende').innerHTML = equipe
      ? `<span><svg width="22" height="16"><circle cx="11" cy="8" r="6" class="lg-plein"/></svg>Taille : nombre de personnes autonomes ou référentes</span>
         <span><svg width="16" height="16"><circle cx="8" cy="8" r="2.6" class="lg-notions"/></svg>Seulement des notions</span>
         <span><svg width="16" height="16"><circle cx="8" cy="8" r="4.5" class="lg-trou"/></svg>Notée, sans personne autonome</span>`
      : [
        `<span><svg width="46" height="12"><path d="M2,6H44" class="lg-jfond"/><path d="M2,6H30" class="lg-jplein"/></svg>Maîtrise par la structure, de 0 à 10</span>`,
        auMoinsUnePrio ? `<span><svg width="16" height="16"><circle cx="8" cy="8" r="4" class="lg-prio"/></svg>Priorité : à acquérir ou à renforcer</span>` : '',
        presents.has('appui') ? `<span><svg width="46" height="12"><path d="M2,6H40" class="lg-appui"/><circle cx="42" cy="6" r="2.4" class="lg-appui-pt"/></svg>En appui, hors note</span>` : '',
        presents.has('anoter') ? `<span><svg width="46" height="12"><path d="M2,6H44" class="lg-jvide"/></svg>Pas encore notée</span>` : '',
        presents.has('ecarte') ? `<span><svg width="16" height="16"><path d="M5,5l6,6m0,-6l-6,6" class="lg-ecarte"/></svg>Pas pour nous</span>` : '',
      ].join('');
    rendreFiche();
  }

  function zoomer(f, px, py) {
    const nh = Math.min(VB_H * 1.1, Math.max(260, vb.h / f));
    const k = nh / vb.h;
    if (px == null) { px = vb.x + vb.w / 2; py = vb.y + vb.h / 2; }
    vb = { x: px - (px - vb.x) * k, y: py - (py - vb.y) * k, w: vb.w * k, h: nh };
    poserVB();
  }
  function zoomDomaine(id) {
    const d = domaines.find((x) => x.id === id); if (!d || d.f0 == null) return;
    const pts = [];
    for (let a = d.f0; a <= d.f1; a += 0.05) pts.push(pol(R.feuille + 215, a), pol(R.dom, a));
    pts.push(pol(R.clade + 40, d.a));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs) + 80, hh = Math.max(...ys) - Math.min(...ys) + 80;
    cadrer((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, Math.max(hh, w / rapport()));
  }

  function brancherArbre() {
    const svg = $('#dessin-arbre');
    const cadre = $('.arbre-cadre');
    const tip = $('#bulle');
    const pt = (e) => { const r = svg.getBoundingClientRect(); return [vb.x + ((e.clientX - r.left) / r.width) * vb.w, vb.y + ((e.clientY - r.top) / r.height) * vb.h]; };
    svg.addEventListener('wheel', (e) => {
      // la molette seule fait défiler la page, sauf en plein écran
      if (!e.ctrlKey && !e.metaKey && document.fullscreenElement !== cadre && !cadre.classList.contains('plein-fenetre')) return;
      e.preventDefault(); const [x, y] = pt(e); zoomer(e.deltaY < 0 ? 1.18 : 1 / 1.18, x, y);
    }, { passive: false });
    let drag = null;
    svg.addEventListener('pointerdown', (e) => { if (e.target.closest('.f, [data-zoom]')) return; drag = { x: e.clientX, y: e.clientY, vb: { ...vb }, moved: false }; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', (e) => {
      if (drag) {
        const r = svg.getBoundingClientRect(); const k = vb.w / r.width;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        vb = { ...drag.vb, x: drag.vb.x - dx * k, y: drag.vb.y - dy * k };
        poserVB();
        svg.classList.add('glisse');
        return;
      }
      const g = e.target.closest('.f');
      if (!g) { tip.hidden = true; svg.classList.remove('survol'); svg.querySelectorAll('.chemin').forEach((x) => x.classList.remove('chemin')); return; }
      const c = parId.get(g.dataset.id);
      svg.classList.add('survol');
      svg.querySelectorAll('.chemin').forEach((x) => x !== g && x !== g.closest('.dom') && x.classList.remove('chemin'));
      g.classList.add('chemin'); g.closest('.dom').classList.add('chemin');
      const n = note(c), et = etatC(c);
      tip.innerHTML = `<b>${esc(c.nom)}</b><span>${esc(c.dom.court)} › ${esc(c.branche)}</span>
        <span class="tip-st">${et === 'ecarte' ? 'Pas pour nous' : et === 'appui' ? 'En appui, hors note' : n == null ? 'Pas encore notée' : `<b>${n}</b>/10 · ${esc(repere(n))}`}${prio(c) ? ' · ★ priorité' : ''}</span>`;
      tip.hidden = false;
      const box = cadre.getBoundingClientRect();
      const x = Math.min(e.clientX - box.left + 14, box.width - 260), y = e.clientY - box.top + 14;
      tip.style.transform = `translate(${x}px, ${y}px)`;
    });
    svg.addEventListener('pointerup', () => {
      const d = drag; drag = null; svg.classList.remove('glisse');
      if (d && d.moved) return;
      if (d && !d.moved && ui.sel) { ui.sel = null; rendreArbre(); }
    });
    svg.addEventListener('pointerleave', () => { tip.hidden = true; svg.classList.remove('survol'); });
    svg.addEventListener('click', (e) => {
      const z = e.target.closest('[data-zoom]'); if (z) { zoomDomaine(z.dataset.zoom); return; }
      const g = e.target.closest('.f'); if (!g) return;
      ui.sel = g.dataset.id; rendreArbre();
    });
    svg.addEventListener('keydown', (e) => { const g = e.target.closest('.f'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ui.sel = g.dataset.id; rendreArbre(); } });
    $('#zoom-plus').addEventListener('click', () => zoomer(1.35));
    $('#zoom-moins').addEventListener('click', () => zoomer(1 / 1.35));
    $('#zoom-reset').addEventListener('click', toutVoir);
    document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      ui.mode = b.dataset.mode;
      document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      rendreArbre();
    }));
    $('#chercher').addEventListener('input', (e) => { ui.recherche = e.target.value; rendreArbre(); });

    // plein écran : tout l'écran pour l'arbre, recadré pour occuper toute la hauteur.
    // Si le navigateur refuse le vrai plein écran, l'arbre couvre au moins toute la fenêtre.
    const plein = $('#plein-ecran');
    const estPlein = () => document.fullscreenElement === cadre || cadre.classList.contains('plein-fenetre');
    const changement = () => {
      if (document.fullscreenElement === cadre) cadre.classList.remove('plein-fenetre');
      const on = estPlein();
      plein.setAttribute('aria-pressed', on);
      plein.querySelector('span').textContent = on ? 'Quitter' : 'Plein écran';
      document.body.classList.toggle('arbre-plein', on);
      requestAnimationFrame(toutVoir);
    };
    const pleinFenetre = (on) => { cadre.classList.toggle('plein-fenetre', on); changement(); };
    plein.addEventListener('click', () => {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (cadre.classList.contains('plein-fenetre')) { pleinFenetre(false); return; }
      const demande = cadre.requestFullscreen || cadre.webkitRequestFullscreen;
      try {
        const p = demande ? demande.call(cadre) : Promise.reject(new Error('indisponible'));
        if (p && p.catch) p.catch(() => pleinFenetre(true));
        // certains navigateurs intégrés ne répondent jamais : on couvre alors la fenêtre
        setTimeout(() => { if (!document.fullscreenElement) pleinFenetre(true); }, 700);
      } catch { pleinFenetre(true); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cadre.classList.contains('plein-fenetre')) pleinFenetre(false); });
    document.addEventListener('fullscreenchange', changement);
    document.addEventListener('webkitfullscreenchange', changement);
    window.addEventListener('resize', () => { if (estPlein() && vb) cadrer(vb.x + vb.w / 2, vb.y + vb.h / 2, vb.h); });
  }

  // fiche d'une compétence, par-dessus l'arbre
  function rendreFiche() {
    const p = $('#fiche');
    const c = ui.sel && parId.get(ui.sel);
    p.hidden = !c;
    if (!c) { p.innerHTML = ''; return; }
    const k = couverture(c);
    const n = note(c), et = etatC(c);
    p.style.setProperty('--c', `var(--d${c.dom.couleur})`);
    const lecture = et === 'note'
      ? `<div class="note-fiche">${barre(c)}<b>${n}</b><small>/10</small></div><p class="repere">${esc(repere(n))}</p>`
      : `<p class="repere">${et === 'appui' ? `<b>En appui.</b> ${esc(TXT_APPUI)}` : et === 'ecarte' ? 'Pas pour nous : masquée de l\'arbre.' : 'Pas encore notée.'}</p>`;
    const edition = `<div class="notation">${jauge(c, true)}</div>
      <p class="repere">${et === 'appui' ? 'En appui : hors note.' : et === 'ecarte' ? 'Pas pour nous : masquée de l\'arbre.' : esc(repere(n))}</p>
      <div class="etats">${boutonsEtat(c, true)}</div>
      <textarea id="commentaire" rows="2" placeholder="Commentaire : formation possible, partenaire qui sait faire…">${esc(etat.notes[c.id] || '')}</textarea>`;
    p.innerHTML = `
      <button class="fermer" aria-label="Fermer la fiche">×</button>
      <p class="fil"><i></i>${esc(c.dom.nom)} › ${esc(c.branche)}</p>
      <h3>${esc(c.nom)}</h3>
      ${ui.edition ? edition : lecture}
      ${!ui.edition && prio(c) ? '<p class="prio-fiche">★ Priorité : à acquérir ou à renforcer</p>' : ''}
      ${!ui.edition && etat.notes[c.id] ? `<p class="commentaire">${esc(etat.notes[c.id])}</p>` : ''}
      ${etat.personnes.length ? `<h4>Dans l'équipe</h4>${k.gens.length ? `<ul class="gens">${k.gens.map((g) => `<li><span class="av">${esc(initiales(g.p.nom))}</span><span>${esc(g.p.nom)}</span><span class="niv n${g.n}">${NIVEAUX[g.n].label}</span></li>`).join('')}</ul>` : '<p class="discret">Personne n\'a indiqué cette compétence.</p>'}${k.envies.length ? `<p class="discret">Envie de progresser : ${k.envies.map((g) => esc(g.p.nom)).join(', ')}</p>` : ''}` : ''}`;
    p.querySelector('.fermer').addEventListener('click', () => { ui.sel = null; rendreArbre(); });
    p.onclick = (e) => { if (clicNotation(e)) rendreArbre(); };
    p.querySelector('#commentaire')?.addEventListener('change', (e) => { const v = e.target.value.trim(); if (v) etat.notes[c.id] = v; else delete etat.notes[c.id]; sauver(); });
  }

  // ================================================================== CARTE DE LA STRUCTURE
  // une carte de joueur : note globale, octogone des huit domaines, statistiques par domaine.
  // Couleurs et polices écrites en dur dans le SVG pour pouvoir l'exporter en image.

  const CW = 360, CH = 560;
  // carte rectangulaire aux coins arrondis : rien ne peut déborder sur des bords en biais
  const FORME = 'M38,8H322Q352,8 352,38V522Q352,552 322,552H38Q8,552 8,522V38Q8,8 38,8Z';
  // emblème du CEN Corse, chargé une fois en data URL pour que l'export PNG le garde
  let EMBLEME = null;
  fetch('../assets/embleme-cen.png').then((r) => (r.ok ? r.blob() : Promise.reject()))
    .then((b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }))
    .then((u) => { EMBLEME = u; if (ui.vue === 'carte') rendreCarte(); })
    .catch(() => {});
  const nomCarte = (d) => d.court.split(' & ')[0];
  const POL = { serif: "'Source Serif 4', Georgia, serif", sans: "'DM Sans', 'Segoe UI', system-ui, sans-serif", mono: "'JetBrains Mono', Consolas, monospace" };
  const couleurDom = (d) => getComputedStyle(document.documentElement).getPropertyValue(`--d${d.couleur}`).trim();
  const f1 = (x) => x.toFixed(1);

  function svgCarte(B) {
    const T = TIERS[B.palier];
    const cx = 180, cy = 250, RR = 68;
    const ang = (i) => (i * Math.PI) / 4; // huit axes, départ en haut, sens horaire, dans l'ordre de l'arbre
    const pt = (i, v) => { const [x, y] = pol((RR * v) / 100, ang(i)); return [cx + x, cy + y]; };
    const octo = (v) => `M${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => pt(i, v).map(f1).join(',')).join('L')}Z`;
    const txt = (x, y, s, attrs = '') => `<text x="${f1(x)}" y="${f1(y)}" ${attrs}>${s}</text>`;
    const mois = new Date().toLocaleDateString('fr-FR', { month: '2-digit', year: 'numeric' }).replace('/', ' · ');

    let topo = '';
    for (let k = 1; k <= 10; k++) {
      const r0 = 24 * k, pts = [];
      for (let j = 0; j <= 90; j++) {
        const a = (j / 90) * 2 * Math.PI;
        const r = r0 * (1 + 0.07 * Math.sin(3 * a + k * 0.7) + 0.04 * Math.sin(5 * a - k));
        pts.push(`${f1(268 + r * Math.cos(a))},${f1(118 + r * Math.sin(a) * 0.78)}`);
      }
      topo += `<path d="M${pts.join('L')}Z"/>`;
    }

    let h = `<defs>
      <linearGradient id="cf-fond" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#1a3a5c"/><stop offset=".55" stop-color="#11263a"/><stop offset="1" stop-color="#0d1b27"/></linearGradient>
      <linearGradient id="cf-bord" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.a}"/><stop offset=".5" stop-color="${T.b}"/><stop offset="1" stop-color="${T.a}"/></linearGradient>
      <clipPath id="cf-clip"><path d="${FORME}"/></clipPath></defs>
      <path d="${FORME}" fill="url(#cf-fond)"/>
      <g clip-path="url(#cf-clip)" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="1">${topo}</g>
      <path d="${FORME}" fill="none" stroke="url(#cf-bord)" stroke-width="3"/>
      <path d="${FORME}" transform="translate(180 280) scale(.95) translate(-180 -280)" fill="none" stroke="${T.a}" stroke-opacity=".3" stroke-width="1.05"/>`;

    // en-tête : note globale à gauche, bande CEN et palier à droite
    h += txt(40, 86, B.g ?? '–', `font-family="${POL.serif}" font-weight="600" font-size="62" fill="${T.a}"`);
    h += txt(43, 108, 'CEN', `font-family="${POL.mono}" font-weight="600" font-size="14" letter-spacing="2.2" fill="#ffffff"`);
    // l'écusson du club : l'emblème du CEN sur une pastille blanche
    h += `<rect x="41" y="119" width="40" height="44" rx="9" fill="#ffffff"/>`;
    if (EMBLEME) h += `<image href="${EMBLEME}" x="47" y="123" width="28" height="36" preserveAspectRatio="xMidYMid meet"/>`;
    h += `<rect x="262" y="28" width="31" height="4" fill="#78b01c"/><rect x="293" y="28" width="19" height="4" fill="#2f6fd0"/><rect x="312" y="28" width="6" height="4" fill="#d9781a"/>`;
    h += txt(318, 52, `CARTE ${T.nom.toUpperCase()}`, `text-anchor="end" font-family="${POL.mono}" font-size="10" letter-spacing="1.6" fill="${T.a}"`);
    h += txt(318, 68, mois, `text-anchor="end" font-family="${POL.mono}" font-size="10" fill="#8fa0ab"`);
    h += txt(318, 84, `${B.notees} COMPÉTENCES`, `text-anchor="end" font-family="${POL.mono}" font-size="9" letter-spacing=".8" fill="#8fa0ab"`);

    // octogone : grille, rayons, polygone des notes, sommets à la couleur du domaine
    h += [25, 50, 75, 100].map((v) => `<path d="${octo(v)}" fill="none" stroke="#ffffff" stroke-opacity="${v === 100 ? 0.3 : 0.12}" stroke-width="1"/>`).join('');
    h += B.doms.map((_, i) => `<path d="M${cx},${cy}L${pt(i, 100).map(f1).join(',')}" stroke="#ffffff" stroke-opacity=".1" stroke-width="1"/>`).join('');
    if (B.g != null) {
      h += `<path d="M${B.doms.map((x, i) => pt(i, x.v ?? 0).map(f1).join(',')).join('L')}Z" fill="${T.a}" fill-opacity=".22" stroke="${T.a}" stroke-width="2" stroke-linejoin="round"/>`;
      h += B.doms.map((x, i) => (x.v == null ? '' : `<circle cx="${f1(pt(i, x.v)[0])}" cy="${f1(pt(i, x.v)[1])}" r="4.4" fill="${couleurDom(x.d)}" stroke="#11263a" stroke-width="2"><title>${esc(x.d.nom)} : ${x.v}/100</title></circle>`)).join('');
    } else {
      h += txt(cx, cy + 4, 'à noter', `text-anchor="middle" font-family="${POL.mono}" font-size="11" letter-spacing="1" fill="#8fa0ab"`);
    }
    // étiquettes des sommets, assez près de l'octogone pour rester dans la carte
    h += B.doms.map((x, i) => {
      const [lx, ly] = pt(i, ((RR + 13) / RR) * 100);
      const sx = Math.sin(ang(i)), sy = -Math.cos(ang(i));
      const anc = Math.abs(sx) < 0.2 ? 'middle' : sx > 0 ? 'start' : 'end';
      const dy = sy < -0.5 ? -1 : sy > 0.5 ? 11 : 5;
      return `<text x="${f1(lx)}" y="${f1(ly + dy)}" text-anchor="${anc}"><title>${esc(x.d.nom)}</title><tspan font-family="${POL.sans}" font-weight="700" font-size="13.5" fill="#ffffff">${x.v ?? '–'}</tspan><tspan dx="3.5" font-family="${POL.mono}" font-size="9.5" letter-spacing=".4" fill="#b8c6cf">${esc(x.d.code)}</tspan></text>`;
    }).join('');

    // nom et statistiques, comme au dos d'une carte de joueur
    h += txt(180, 392, 'CEN Corse', `text-anchor="middle" font-family="${POL.serif}" font-weight="600" font-size="26" fill="#ffffff"`);
    h += txt(180, 409, 'Conservatoire d\'espaces naturels de Corse', `text-anchor="middle" font-family="${POL.sans}" font-size="10.5" fill="#b8c6cf"`);
    h += `<path d="M56,421H304" stroke="${T.b}" stroke-opacity=".7" stroke-width="1"/><path d="M182,426V492" stroke="${T.b}" stroke-opacity=".45" stroke-width="1"/>`;
    B.doms.forEach((x, i) => {
      const col = i < 4 ? 0 : 1, row = i % 4;
      const x0 = col ? 194 : 44, y = 438 + row * 17; // carré, nom, puis note calée à droite de la colonne
      h += txt(x0 + 126, y, x.v ?? '–', `text-anchor="end" font-family="${POL.sans}" font-weight="700" font-size="13.5" fill="#ffffff"`);
      h += `<rect x="${x0}" y="${y - 8}" width="6" height="6" rx="1.5" fill="${couleurDom(x.d)}"/>`;
      h += txt(x0 + 11, y, esc(nomCarte(x.d)), `data-max="88" font-family="${POL.sans}" font-size="11.5" fill="#d5dee4"`);
    });
    h += `<path d="${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const [x, y] = pol(6, ang(i) + Math.PI / 8); return `${i ? 'L' : 'M'}${f1(180 + x)},${f1(525 + y)}`; }).join('')}Z" fill="none" stroke="${T.a}" stroke-opacity=".7" stroke-width="1.2"/>`;
    return h;
  }

  function rendreCarte() {
    const B = bilanGlobal();
    const T = TIERS[B.palier];
    $('#carte-svg').innerHTML = svgCarte(B);
    // si la police de repli est plus large, on resserre le nom pour qu'il tienne dans sa colonne
    $('#carte-svg').querySelectorAll('[data-max]').forEach((t) => { const m = +t.dataset.max; if (t.getComputedTextLength() > m) { t.setAttribute('textLength', m); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } });
    $('#carte-svg').setAttribute('aria-label', `Carte de la structure : note globale ${B.g ?? 'non calculée'} sur 100. ${B.doms.map((x) => `${x.d.nom} ${x.v ?? 'non noté'}`).join(', ')}.`);
    $('#carte-resume').innerHTML = B.g == null
      ? 'Aucune compétence n\'est notée.'
      : `<b>${B.g}/100</b>, carte <b>${T.nom}</b>. Moyenne des huit domaines ; chaque domaine est la moyenne de ses compétences notées, sur 100. Les ${B.appuis} compétences « en appui » ne comptent pas.`;
    const extremes = (x) => {
      const ns = [...x.notees].sort((a, b) => note(b) - note(a));
      const fort = ns[0], faible = [...ns].reverse().find((c) => c !== fort && note(c) < note(fort));
      return { fort, faible };
    };
    const cel = (c) => (c ? `${esc(c.nom)} <span class="t-n">${note(c)}</span>` : '<span class="discret">—</span>');
    $('#carte-detail').innerHTML = `<table class="t-carte"><thead><tr><th>Domaine</th><th>Note</th><th>Point fort</th><th>Le plus faible</th></tr></thead><tbody>
      ${B.doms.map((x) => {
        const { fort, faible } = extremes(x);
        return `<tr style="--c:var(--d${x.d.couleur})">
          <td><span class="dom-pt"></span><b class="code">${esc(x.d.code)}</b> ${esc(x.d.court)}</td>
          <td><div class="barre-note"><span class="bn-piste"><span style="width:${x.v ?? 0}%"></span></span><b>${x.v ?? '–'}</b></div></td>
          <td>${cel(fort)}</td><td>${cel(faible)}</td></tr>`;
      }).join('')}</tbody></table>`;
    const prios = B.doms.flatMap((x) => x.prios);
    $('#carte-prios').innerHTML = prios.length
      ? `<ul class="prios">${prios.map((c) => `<li style="--c:var(--d${c.dom.couleur})"><i></i><span>${esc(c.nom)}</span><small>${note(c) ?? '–'}/10</small></li>`).join('')}</ul>`
      : '<p class="discret">Aucune priorité marquée.</p>';
  }

  async function exporterCarte() {
    const svg = $('#carte-svg').cloneNode(true);
    svg.setAttribute('xmlns', NS); svg.setAttribute('width', CW); svg.setAttribute('height', CH);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const k = 3, cv = document.createElement('canvas');
    cv.width = CW * k; cv.height = CH * k;
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    cv.toBlob((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = `carte-structure-cen-corse-${new Date().toISOString().slice(0, 10)}.png`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  }

  // ================================================================== COMPÉTENCES (liste par domaine)

  function rendreCompetences() {
    const FILTRES = {
      tous: ['Toutes', () => true],
      fortes: ['Points forts', (c) => note(c) >= 7],
      faibles: ['Points faibles', (c) => notee(c) && note(c) <= 3],
      prio: ['★ Priorités', prio],
      appui: ['En appui', appui],
      ...(ui.edition ? { anoter: ['À noter', (c) => etatC(c) === 'anoter'], ecarte: ['Écartées', ecarte] } : {}),
    };
    if (!FILTRES[ui.filtre]) ui.filtre = 'tous';
    const garde = (c) => visible(c) && FILTRES[ui.filtre][1](c);
    $('#echelle').hidden = !ui.edition;
    $('#echelle').innerHTML = ECHELLE.map(([a, b, t]) => `<span><b>${a === b ? a : `${a}–${b}`}</b> ${esc(t)}</span>`).join('') + '<span><b>◐</b> en appui, hors note</span>';
    $('#filtres').innerHTML = Object.entries(FILTRES).map(([k, [l, g]]) => `<button aria-pressed="${ui.filtre === k}" data-filtre="${k}">${l} <span>${toutes.filter((c) => visible(c) && g(c)).length}</span></button>`).join('');
    // dans la liste : les deux naturalistes côte à côte en tête, géomatique en bas avec sciences & recherche
    const ORDRE_LISTE = ['faune', 'flore', 'gestion', 'com', 'projets', 'foncier', 'sciences', 'geo'];
    const rang = (d) => { const i = ORDRE_LISTE.indexOf(d.id); return i < 0 ? 99 : i; };
    $('#liste-comp').innerHTML = [...domaines].sort((a, b) => rang(a) - rang(b)).map((d) => {
      const branches = d.branches.map((b) => {
        const lignes = b.comp.filter(garde);
        if (!lignes.length && !(ui.edition && ui.filtre === 'tous')) return '';
        return `<div class="branche"><h4>${esc(b.nom)}</h4>
          ${lignes.map((c) => ligneComp(c)).join('')}
          ${ui.edition && ui.filtre === 'tous' ? `<form class="ajout" data-dom="${d.id}" data-branche="${esc(b.nom)}"><input placeholder="+ Ajouter une compétence" aria-label="Ajouter une compétence à ${esc(b.nom)}"></form>` : ''}
        </div>`;
      }).join('');
      if (!branches.trim()) return '';
      const bd = bilanDomaine(d);
      return `<section class="dom-carte" style="--c:var(--d${d.couleur})">
        <header><i></i><h3>${esc(d.nom)}</h3><span class="dom-note"><b>${bd.v ?? '–'}</b><small>/100</small></span></header>
        ${branches}</section>`;
    }).join('') || '<p class="discret">Aucune compétence dans ce filtre.</p>';
  }
  function ligneComp(c) {
    const et = etatC(c);
    const nom = `<span class="nom">${esc(c.nom)}${prio(c) ? '<span class="etoile" title="Priorité : à acquérir ou à renforcer">★</span>' : ''}${ui.edition && c.src === 'u' ? `<button class="suppr" data-suppr="${c.id}" title="Retirer cet ajout">×</button>` : ''}</span>`;
    if (ui.edition) return `<div class="ligne edit et-${et}">${nom}<span class="ctl">${jauge(c)}${boutonsEtat(c)}</span></div>`;
    if (et === 'appui') return `<div class="ligne et-appui">${nom}<span class="tag-appui" title="${esc(TXT_APPUI)}">en appui</span></div>`;
    return `<div class="ligne et-${et}">${nom}${barre(c)}<b class="val">${note(c) ?? '–'}</b></div>`;
  }
  function brancherCompetences() {
    $('#filtres').addEventListener('click', (e) => { const b = e.target.closest('[data-filtre]'); if (b) { ui.filtre = b.dataset.filtre; rendreCompetences(); } });
    $('#liste-comp').addEventListener('click', (e) => {
      if (clicNotation(e)) { const y = window.scrollY; rendre(); window.scrollTo(0, y); return; }
      const s = e.target.closest('[data-suppr]');
      if (s) { const id = s.dataset.suppr; etat.ajouts = etat.ajouts.filter((a) => a.id !== id); for (const t of ['maitrise', 'ecartes', 'priorites', 'appuis']) delete etat[t][id]; sauver(); rendre(); }
    });
    $('#liste-comp').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target; const nom = f.querySelector('input').value.trim(); if (!nom) return;
      const id = slug(`${f.dataset.dom}-${nom}`);
      if (parId.has(id)) { f.querySelector('input').value = ''; return; }
      etat.ajouts.push({ id, dom: f.dataset.dom, branche: f.dataset.branche, nom });
      sauver(); const y = window.scrollY; rendre(); window.scrollTo(0, y);
    });
  }

  // ================================================================== ÉQUIPE (état des lieux et synthèse)

  const resumePers = (p) => { const n = Object.values(p.niveaux || {}); return `${p.poste ? `${esc(p.poste)} · ` : ''}${n.filter((x) => x === 3).length} réf. · ${n.filter((x) => x === 2).length} auto.`; };
  function listePersonnes() {
    $('#personnes').innerHTML = etat.personnes.map((p) => `<button class="pers ${p.id === ui.personne ? 'on' : ''}" data-pers="${p.id}"><span class="av">${esc(initiales(p.nom))}</span>
      <span><b>${esc(p.nom)}</b><small>${resumePers(p)}</small></span></button>`).join('') || '<p class="discret">Personne pour l\'instant.</p>';
  }
  function rendreEquipe() {
    const P = etat.personnes;
    if (ui.personne && !P.find((p) => p.id === ui.personne)) ui.personne = null;
    if (!ui.personne && P.length) ui.personne = P[0].id;
    listePersonnes();
    const p = P.find((x) => x.id === ui.personne);
    const ed = $('#editeur');
    if (!p) {
      ed.innerHTML = `<div class="ed-vide"><h3>Qui sait faire quoi ?</h3><ol>
        <li>Chacun·e se positionne sur les compétences : notions, autonome ou référent·e, et ses envies d'apprendre.</li>
        <li>Chacun·e exporte sa fiche et l'envoie à la personne qui centralise, qui les importe ici.</li>
        <li>L'arbre et la synthèse montrent alors les savoirs solides, ceux qui reposent sur une seule personne, et les manques.</li></ol>
        <p class="discret">Les fiches restent dans ce navigateur : rien n'est publié en ligne.</p></div>`;
    } else {
      const lignes = (d) => d.branches.flatMap((b) => b.comp).filter((c) => !ecarte(c));
      ed.innerHTML = `
        <div class="ed-tete">
          <span class="av grand">${esc(initiales(p.nom))}</span>
          <div class="ed-id"><input class="ed-nom" value="${esc(p.nom)}" aria-label="Nom"><input class="ed-poste" value="${esc(p.poste || '')}" placeholder="Poste" aria-label="Poste"></div>
          <div class="ed-act"><button class="btn" data-exp-pers>Exporter la fiche</button><button class="btn fantome" data-suppr-pers>Supprimer</button></div>
        </div>
        <div class="ed-aide">${NIVEAUX.slice(1).map((n) => `<span><b class="niv n${n.n}">${n.label}</b> ${n.aide}</span>`).join('')}<span><b class="coeur-ic">♥</b> envie d'apprendre</span></div>
        ${domaines.map((d) => `<details class="ed-dom" style="--c:var(--d${d.couleur})"><summary><i></i>${esc(d.nom)}<span>${lignes(d).filter((c) => (p.niveaux?.[c.id] || 0) >= 2).length} autonome(s)</span></summary>
          ${lignes(d).map((c) => {
            const n = p.niveaux?.[c.id];
            return `<div class="ed-ligne"><span class="ed-c">${esc(c.nom)}<small>${esc(c.branche)}</small></span>
              <span class="seg niv-seg">${NIVEAUX.map((x) => `<button aria-pressed="${n === x.n}" data-niv="${x.n}" data-c="${c.id}" title="${x.aide}">${x.label}</button>`).join('')}</span>
              <button class="envie" aria-pressed="${!!p.envies?.[c.id]}" data-envie="${c.id}" title="Envie d'apprendre ou de progresser">♥</button></div>`;
          }).join('')}</details>`).join('')}`;
    }
    rendreSyntheseEquipe();
  }

  function rendreSyntheseEquipe() {
    const P = etat.personnes;
    const zone = $('#equipe-synthese');
    zone.hidden = !P.length;
    if (!P.length) return;
    const diag = toutes.filter(retenue).map((c) => ({ c, d: diagnostic(c), k: couverture(c) }));
    const n = (cle) => diag.filter((x) => x.d?.cle === cle).length;
    $('#syn-kpi').innerHTML = `
      <div class="kpi k-ok"><span>Savoirs solides</span><b>${n('solide')}</b><small>au moins 2 personnes autonomes</small></div>
      <div class="kpi k-fragile"><span>Savoirs fragiles</span><b>${n('fragile')}</b><small>une seule personne autonome</small></div>
      <div class="kpi k-manque"><span>Manques</span><b>${n('manque') + n('relais')}</b><small>personne d'autonome</small></div>`;
    const liste = (cle, vide) => {
      const xs = diag.filter((x) => x.d?.cle === cle || (cle === 'manque' && x.d?.cle === 'relais'));
      if (!xs.length) return `<p class="discret">${vide}</p>`;
      return `<ul class="vig">${xs.map(({ c, k }) => `<li style="--c:var(--d${c.dom.couleur})"><i></i><span><b>${esc(c.nom)}</b><small>${
        cle === 'fragile' ? `seul·e autonome : ${esc(k.gens.find((g) => g.n >= 2)?.p.nom || '')}`
          : [k.notions ? `${pluriel(k.notions, 'personne a', 'personnes ont')} des notions` : '', k.envies.length ? `envie : ${k.envies.map((g) => esc(g.p.nom)).join(', ')}` : ''].filter(Boolean).join(' · ') || 'à recruter, former ou trouver chez un partenaire'
      }</small></span></li>`).join('')}</ul>`;
    };
    $('#syn-fragiles').innerHTML = liste('fragile', 'Aucun savoir ne repose sur une seule personne.');
    $('#syn-manques').innerHTML = liste('manque', 'Chaque compétence notée a au moins une personne autonome.');
    $('#syn-matrice').innerHTML = `<div class="matrice-defil"><table class="matrice"><thead><tr><th class="mc">Compétence</th>${P.map((p) => `<th class="mp" title="${esc(p.nom)}"><span>${esc(p.nom)}</span></th>`).join('')}<th class="md">Diagnostic</th></tr></thead>
      <tbody>${domaines.map((d) => {
        const rows = diag.filter((x) => x.c.dom === d);
        if (!rows.length) return '';
        return `<tr class="m-dom" style="--c:var(--d${d.couleur})"><td colspan="${P.length + 2}"><i></i>${esc(d.nom)}</td></tr>` + rows.map(({ c, d: dg }) => `<tr>
          <td class="mc"><span class="m-note" title="Maîtrise par la structure">${note(c) ?? '–'}</span>${esc(c.nom)}</td>
          ${P.map((p) => { const v = p.niveaux?.[c.id] || 0; const e = p.envies?.[c.id]; return `<td class="cell v${v}" title="${esc(p.nom)} : ${NIVEAUX[v].label}${e ? ' · envie de progresser' : ''}">${v ? v : ''}${e ? '<i>♥</i>' : ''}</td>`; }).join('')}
          <td class="md"><span class="diag d-${dg.cle}" title="${esc(dg.aide)}">${dg.label}</span></td></tr>`).join('');
      }).join('')}</tbody></table></div>
      <p class="discret legende-m"><span class="m-note">7</span> maîtrise par la structure · <span class="cell v1">1</span> notions <span class="cell v2">2</span> autonome <span class="cell v3">3</span> référent·e <span class="coeur-ic">♥</span> envie de progresser</p>`;
  }

  function brancherEquipe() {
    $('#form-pers').addEventListener('submit', (e) => {
      e.preventDefault();
      const nom = $('#np-nom').value.trim(); if (!nom) return;
      const p = { id: slug(nom) + '-' + Date.now().toString(36), nom, poste: $('#np-poste').value.trim(), niveaux: {}, envies: {} };
      etat.personnes.push(p); ui.personne = p.id; sauver();
      $('#np-nom').value = ''; $('#np-poste').value = '';
      rendre();
    });
    $('#personnes').addEventListener('click', (e) => { const b = e.target.closest('[data-pers]'); if (b) { ui.personne = b.dataset.pers; rendreEquipe(); } });
    const ed = $('#editeur');
    ed.addEventListener('click', (e) => {
      const p = etat.personnes.find((x) => x.id === ui.personne); if (!p) return;
      const b = e.target.closest('[data-niv]');
      if (b) {
        p.niveaux = p.niveaux || {};
        const n = +b.dataset.niv;
        if (p.niveaux[b.dataset.c] === n) delete p.niveaux[b.dataset.c]; else p.niveaux[b.dataset.c] = n;
        sauver();
        b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b && p.niveaux[b.dataset.c] === n));
        listePersonnes(); rendreSyntheseEquipe(); return;
      }
      const h = e.target.closest('[data-envie]');
      if (h) { p.envies = p.envies || {}; if (p.envies[h.dataset.envie]) delete p.envies[h.dataset.envie]; else p.envies[h.dataset.envie] = true; sauver(); h.setAttribute('aria-pressed', !!p.envies[h.dataset.envie]); rendreSyntheseEquipe(); return; }
      if (e.target.closest('[data-suppr-pers]')) {
        if (!confirm(`Supprimer la fiche de ${p.nom} de ce navigateur ?`)) return;
        etat.personnes = etat.personnes.filter((x) => x !== p); ui.personne = null; sauver(); rendre(); return;
      }
      if (e.target.closest('[data-exp-pers]')) telecharger({ type: 'cen-competences', version: 2, personnes: [p] }, `competences-${slug(p.nom)}.json`);
    });
    ed.addEventListener('change', (e) => {
      const p = etat.personnes.find((x) => x.id === ui.personne); if (!p) return;
      if (e.target.matches('.ed-nom')) { p.nom = e.target.value.trim() || p.nom; sauver(); listePersonnes(); }
      if (e.target.matches('.ed-poste')) { p.poste = e.target.value.trim(); sauver(); listePersonnes(); }
    });
  }

  // ================================================================== import / export / tri

  function telecharger(obj, nom) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
    a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exporterTout() {
    const { maitrise, ecartes, priorites, appuis, notes, ajouts, personnes } = etat;
    telecharger({ type: 'cen-competences', version: 2, date: new Date().toISOString().slice(0, 10), maitrise, ecartes, priorites, appuis, notes, ajouts, personnes }, `competences-cen-corse-${new Date().toISOString().slice(0, 10)}.json`);
  }
  async function importer(files) {
    let nP = 0;
    for (const f of files) {
      try {
        const o = JSON.parse(await f.text());
        if (o.type !== 'cen-competences') throw new Error('format inconnu');
        if (o.version >= 2) for (const t of ['maitrise', 'ecartes', 'priorites', 'appuis']) if (o[t]) Object.assign(etat[t], o[t]);
        if (o.notes) Object.assign(etat.notes, o.notes);
        for (const a of o.ajouts || []) if (!etat.ajouts.some((x) => x.id === a.id)) etat.ajouts.push(a);
        for (const p of o.personnes || []) {
          const i = etat.personnes.findIndex((x) => x.id === p.id || norm(x.nom) === norm(p.nom));
          if (i >= 0) etat.personnes[i] = { ...p, id: etat.personnes[i].id }; else etat.personnes.push(p);
          nP++;
        }
      } catch (e) { alert(`${f.name} : fichier illisible (${e.message}).`); }
    }
    sauver(); rendre();
    annonce(`Import : ${pluriel(nP, 'fiche', 'fiches')}.`);
  }
  // le tri complet, lisible et facile à reporter dans arbre-data.js
  function texteTri() {
    const B = bilanGlobal();
    const ligne = (c) => {
      const et = etatC(c);
      const v = et === 'ecarte' ? ' ✕' : et === 'appui' ? ' ◐' : note(c) == null ? ' –' : String(note(c)).padStart(2);
      return `  ${v} ${prio(c) ? '★' : ' '} ${c.nom}${c.src === 'u' ? ' [ajout]' : ''}${etat.notes[c.id] ? `  // ${etat.notes[c.id]}` : ''}`;
    };
    const out = [
      `ARBRE DES COMPÉTENCES DU CEN CORSE · tri du ${new Date().toLocaleDateString('fr-FR')}`,
      'Maîtrise par la structure de 0 à 10 · ★ priorité · ◐ en appui (hors note) · ✕ pas pour nous · – pas encore notée',
      '',
      `CARTE DE LA STRUCTURE : ${B.g ?? '–'}/100${B.g != null ? ` (carte ${TIERS[B.palier].nom})` : ''} · ${B.notees} compétences notées · ${B.appuis} en appui`,
      B.doms.map((x) => `${x.d.code} ${x.v ?? '–'}`).join(' · '),
    ];
    for (const x of B.doms) {
      out.push('', `${x.d.nom.toUpperCase()} · ${x.v ?? '–'}/100`);
      for (const b of x.d.branches) out.push(` ${b.nom}`, ...b.comp.map(ligne));
    }
    return out.join('\n');
  }
  async function copierTri() {
    try { await navigator.clipboard.writeText(texteTri()); annonce('Le tri est copié : collez-le dans la conversation.'); }
    catch {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([texteTri()], { type: 'text/plain;charset=utf-8' }));
      a.download = 'tri-competences-cen-corse.txt'; a.click();
    }
  }
  function annonce(t) {
    const el = $('#annonce'); el.textContent = t; el.classList.add('vu');
    clearTimeout(annonce.t); annonce.t = setTimeout(() => el.classList.remove('vu'), 3200);
  }

  // ================================================================== démarrage

  function demarrer() {
    document.querySelectorAll('[data-vue]').forEach((b) => b.addEventListener('click', () => aller(b.dataset.vue)));
    brancherArbre(); brancherCompetences(); brancherEquipe();
    $('#bouton-edition').addEventListener('click', () => { ui.edition = !ui.edition; rendre(); });
    $('#exporter').addEventListener('click', exporterTout);
    $('#importer').addEventListener('change', (e) => { importer([...e.target.files]); e.target.value = ''; });
    document.querySelectorAll('[data-copier-tri]').forEach((b) => b.addEventListener('click', copierTri));
    $('#carte-png').addEventListener('click', () => exporterCarte().catch(() => annonce('Export impossible dans ce navigateur.')));
    const v = location.hash.slice(1);
    aller(VUES.includes(v) ? v : ANCIENNES[v] || 'arbre');
  }
  demarrer();
})();
