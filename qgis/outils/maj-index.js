#!/usr/bin/env node
/*
 * Met à jour qgis/index-extensions.js à partir du dépôt officiel des extensions QGIS.
 * Pour chaque extension du catalogue : dernière version stable, date de mise à jour,
 * compatibilité QGIS 4.
 *
 *   node qgis/outils/maj-index.js
 *   node qgis/outils/maj-index.js index-3.40.xml index-4.0.xml   (fichiers déjà téléchargés)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ICI = path.join(__dirname, '..');
const UA = { 'User-Agent': 'cen-corse-outils (catalogue QGIS)' };

async function lireIndex(fichier, qgis) {
  if (fichier) return fs.readFileSync(fichier, 'utf8');
  const r = await fetch(`https://plugins.qgis.org/plugins/plugins.xml?qgis=${qgis}`, { headers: UA });
  if (!r.ok) throw new Error(`plugins.xml ${qgis} : HTTP ${r.status}`);
  return r.text();
}

function analyser(xml) {
  const parSlug = new Map();
  for (const m of xml.matchAll(/<pyqgis_plugin name="([^"]*)" version="([^"]*)" plugin_id="\d+">([\s\S]*?)<\/pyqgis_plugin>/g)) {
    const b = m[3];
    const t = (k) => { const r = b.match(new RegExp(`<${k}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${k}>`)); return r ? r[1].trim() : ''; };
    const slug = (t('download_url').match(/plugins\/([^/]+)\/version/) || [])[1];
    if (!slug || t('experimental') === 'True' || t('deprecated') === 'True') continue;
    const p = { version: m[2].replace(/^v/, ''), maj: t('update_date').slice(0, 10), max: t('qgis_maximum_version'), telechargements: +t('downloads') || 0 };
    const avant = parSlug.get(slug);
    if (!avant || p.maj > avant.maj) parSlug.set(slug, p);
  }
  return parSlug;
}

(async () => {
  const [f3, f4] = process.argv.slice(2);
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ICI, 'catalogue.js'), 'utf8'), ctx);
  const slugs = ctx.window.CEN_QGIS.outils.filter((o) => o.type === 'ext').map((o) => o.id);

  const i3 = analyser(await lireIndex(f3, '3.40'));
  const i4 = analyser(await lireIndex(f4, '4.0'));
  let qgis = '';
  try {
    const v = await (await fetch('https://version.qgis.org/version.txt', { headers: UA })).text();
    qgis = (v.match(/version of QGIS is (\d+(?:\.\d+)+)/) || [])[1] || '';
  } catch { /* hors ligne : on garde vide */ }

  const plugins = {};
  const manquants = [];
  for (const s of slugs) {
    const a = i3.get(s), b = i4.get(s);
    if (!a && !b) { manquants.push(s); continue; }
    const ref = b || a;
    plugins[s] = {
      version: ref.version,
      maj: [a?.maj, b?.maj].filter(Boolean).sort().pop(),
      qgis4: Boolean(b) || parseInt(a.max, 10) >= 4,
      telechargements: Math.max(a?.telechargements || 0, b?.telechargements || 0)
    };
  }
  const sortie = `/* Généré par qgis/outils/maj-index.js depuis plugins.qgis.org : ne pas modifier à la main. */\nwindow.CEN_QGIS_INDEX = ${JSON.stringify({ verifie: new Date().toISOString().slice(0, 10), qgis, plugins }, null, 2)};\n`;
  fs.writeFileSync(path.join(ICI, 'index-extensions.js'), sortie);
  console.log(`${Object.keys(plugins).length} extensions à jour, QGIS ${qgis || '?'}`);
  if (manquants.length) console.log('Introuvables dans le dépôt :', manquants.join(', '));
})().catch((e) => { console.error(e.message); process.exit(1); });
