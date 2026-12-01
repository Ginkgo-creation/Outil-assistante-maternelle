// Compare, écran par écran, l'export d'origine et la version Vite.
//
// ⚠️ **Le critère est le TEXTE affiché, mot pour mot. Les pixels ne le sont
// plus.** La mise au seuil de contraste (§5.8) a changé la couleur d'un texte
// sur tous les écrans sans en déplacer un seul : le relevé de pixels annonce
// désormais 1 à 5 % d'écart partout, y compris là où rien n'a bougé.
//
// Le garder comme critère aurait obligé à inscrire les vingt-deux écrans dans
// ECARTS_VOULUS — et un écran inscrit n'est plus vérifié du tout. La suite
// aurait cessé de servir le jour même où elle avait le plus à dire.
//
// Une comparaison de la géométrie des blocs a été essayée puis abandonnée :
// elle mesure le DOM et non la mise en page. L'original coupe « Total dû en
// 2026 » en deux nœuds de texte là où la version Vite n'en fait qu'un, et
// donne à « Juin 2026 » une boîte de 100 px quand l'autre en fait 346 — deux
// écrans identiques à l'œil et au pixel. Mieux vaut un critère honnête qu'une
// métrique de plus en plus astucieuse.
//
// Ce que la suite garde donc, et qui reste ce pour quoi elle a été écrite :
// **rien n'a changé dans ce qui est écrit à l'écran, sauf là où nous l'avons
// voulu**. Le pourcentage de pixels reste affiché, à titre indicatif : c'est
// lui qui donne d'un coup d'œil l'ampleur d'un changement voulu.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, CAPTURES, preparerCaptures, URL_ORIGINE, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;
const NEW = URL_APP;
const ORIG = URL_ORIGINE;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');
const S = () => JSON.parse(JSON.stringify(initialState));
const withScreen = (screen, extra = {}) => ({ ...S(), onboarded: true, isDemo: true, screen, ...extra });

const CAS = {
  'accueil': withScreen('dashboard'),
  'accueil-annee': withScreen('dashboard', { period: 'annee' }),
  'accueil-semaine': withScreen('dashboard', { period: 'semaine' }),
  'saisie': withScreen('saisie'),
  'saisie-nature': withScreen('saisie', { natureSheetOpen: true, natureSheetDay: 2 }),
  'saisie-picker': withScreen('saisie', { pickerOpen: true, pickerMonth: '2026-06' }),
  'enfants': withScreen('enfants'),
  'fiche': withScreen('fiche', { selChild: 'lea' }),
  'fiche-heure': withScreen('fiche', { timeSheet: { day: 1, field: 'debut' } }),
  'observations': withScreen('observations'),
  'observations-editeur': withScreen('observations', {
    observations: { lea: [{ id: 'o1', date: '2026-06-12', range: '24-30', ageMonths: 28, statuses: { 'autonomie-0': 'acquis', 'dev-1': 'encours', 'langage-2': 'nonobs' }, comments: { 'autonomie-0': 'Mange seule sans aide' }, synthese: 'Bonne progression globale.' }] },
    selObs: 'o1',
  }),
  'recap-sommaire': withScreen('recapHome'),
  'recap-annuel': withScreen('recap'),
  'pajemploi': withScreen('pajemploi'),
  'conges': withScreen('conges'),
  'reglages': withScreen('reglages', { reglagesSections: REGLAGES_OUVERTS }),
  'reglages-options': withScreen('reglages', { reglagesSections: REGLAGES_OUVERTS, optionsJours: { deduireAbsences: true, majoFerieTrav: 25 } }),
  'premier-lancement': { ...S(), onboarded: false },
  'base-vide-enfants': { ...S(), onboarded: true, isDemo: false, enfants: [], saisie: {}, paye: {}, observations: {}, selChild: null, screen: 'enfants' },
  'base-vide-saisie': { ...S(), onboarded: true, isDemo: false, enfants: [], saisie: {}, paye: {}, observations: {}, selChild: null, screen: 'saisie' },
  'base-vide-accueil': { ...S(), onboarded: true, isDemo: false, enfants: [], saisie: {}, paye: {}, observations: {}, selChild: null, screen: 'dashboard' },
};

const browser = await chromium.launch();

async function capture(url, state, file) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(`try { localStorage.setItem('am_outil_v3', ${JSON.stringify(JSON.stringify(state))}); } catch (e) {}`);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push('[' + m.type() + '] ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 10000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector(".am-splash"), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const text = await page.evaluate(() => document.body.innerText);
  const buf = await page.screenshot({ path: file });
  await ctx.close();
  return { text, buf, errs };
}

// diff de pixels via canvas
const diffCtx = await browser.newContext();
const diffPage = await diffCtx.newPage();
async function pixelDiff(fa, fb) {
  const a = 'data:image/png;base64,' + fs.readFileSync(fa).toString('base64');
  const b = 'data:image/png;base64,' + fs.readFileSync(fb).toString('base64');
  return diffPage.evaluate(async ([a, b]) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { size: [ia.width, ia.height, ib.width, ib.height], pct: 100 };
    const c = (img) => { const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; cv.getContext('2d').drawImage(img, 0, 0); return cv.getContext('2d').getImageData(0, 0, img.width, img.height).data; };
    const da = c(ia), db = c(ib);
    let n = 0, worstY = -1, rowMax = 0, rows = {};
    for (let i = 0; i < da.length; i += 4) {
      const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
      if (d > 24) { n++; const y = Math.floor((i / 4) / ia.width); rows[y] = (rows[y] || 0) + 1; if (rows[y] > rowMax) { rowMax = rows[y]; worstY = y; } }
    }
    return { pct: +(100 * n / (da.length / 4)).toFixed(3), diffPixels: n, worstY, worstRow: rowMax, size: [ia.width, ia.height] };
  }, [a, b]);
}

// ---------------------------------------------------------------------------
// Écrans volontairement différents de l'export d'origine.
//
// Cette suite ne dit pas « rien n'a changé » : elle dit « rien n'a changé
// SAUF là où nous l'avons voulu ». Un écran qui dérive sans figurer ici est
// une régression ; un écran qui figure ici et redevient identique signale une
// évolution perdue. Les deux cas font échouer la suite.
//
// Quand une évolution touche un nouvel écran, ajouter son nom ici AVEC la
// raison — c'est la trace de ce qui a été décidé.
// ---------------------------------------------------------------------------
const ECARTS_VOULUS = {
  // Les trois vues de l'accueil portent les cartes « À vérifier », « Ma journée »
  // et « Mes congés ». Elles sont sous la ligne de flottaison : le texte
  // diffère, les pixels visibles non.
  'accueil': 'cartes « À vérifier », « Ma journée » et « Mes congés »',
  'accueil-annee': 'idem',
  'accueil-semaine': 'idem',
  'fiche': 'photos de présentation, noms papa/maman, sections repliables, autorisation photo',
  'fiche-heure': 'idem (même écran, feuille de sélection d\'heure ouverte)',
  'observations': 'onglet devenu « Repères / Activités » (cahier de vie)',
  'observations-editeur': 'idem',
  'recap-sommaire': 'quatrième entrée : la régularisation annuelle',
  'conges': 'les deux méthodes (dixième et maintien de salaire) au lieu du seul dixième,'
    + ' et acquisition comptée par semaines travaillées',
  'reglages': 'prénom de l\'assistante maternelle, modèle d\'autorisation, sauvegarde .zip,'
    + " forme de l'application et thème de saison",
  'reglages-options': 'idem (options des natures de jours ouvertes)',
};

let ko = 0;
const diverge = [];
for (const [nom, state] of Object.entries(CAS)) {
  const fa = path.join(SHOTS, nom + '-orig.png');
  const fb = path.join(SHOTS, nom + '-new.png');
  const A = await capture(ORIG, state, fa);
  const B = await capture(NEW, state, fb);
  const d = await pixelDiff(fa, fb);
  const sameText = A.text === B.text;
  const identique = sameText;
  const voulu = Object.prototype.hasOwnProperty.call(ECARTS_VOULUS, nom);
  if (!identique) diverge.push(nom);

  let flag, note = '';
  if (identique && !voulu) { flag = '\u2713'; }
  else if (!identique && voulu) { flag = '=' ; note = '  \u00e9cart voulu : ' + ECARTS_VOULUS[nom]; }
  else if (identique && voulu) { flag = '\u2717'; ko++; note = "  \u00c9CART VOULU DISPARU : cet \u00e9cran est redevenu identique \u00e0 l'origine"; }
  else { flag = '\u2717'; ko++; note = '  D\u00c9RIVE NON PR\u00c9VUE'; }

  console.log(flag + ' ' + nom.padEnd(22) + ' texte=' + (sameText ? 'identique' : 'DIFFERENT')
    + '  (pixels ' + d.pct + '%, pour information)' + note);
  if (!sameText && !voulu) {
    const la = A.text.split('\n'), lb = B.text.split('\n');
    for (let i = 0; i < Math.max(la.length, lb.length); i++) {
      if (la[i] !== lb[i]) { console.log('    ligne ' + i + ': orig=' + JSON.stringify(la[i]) + ' / new=' + JSON.stringify(lb[i])); break; }
    }
    console.log('    (orig ' + la.length + ' lignes / new ' + lb.length + ' lignes)');
  }
  if (B.errs.length) console.log('    erreurs nouvelle version :', B.errs.slice(0, 3).join(' | ').slice(0, 300));
}
await browser.close();

const identiques = Object.keys(CAS).length - diverge.length;
console.log('');
console.log(identiques + ' écran(s) dont le texte est identique à l\'export d\'origine, '
  + diverge.length + ' écart(s) attendu(s).');
console.log(ko === 0
  ? 'Toutes les v\u00e9rifications passent.'
  : ko + ' v\u00e9rification(s) en \u00e9chec.');
process.exit(ko ? 1 : 0);