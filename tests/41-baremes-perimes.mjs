// Les barèmes ont-ils manqué la revalorisation du 1ᵉʳ janvier ?
//
// Le SMIC et le minimum garanti sont revalorisés chaque 1ᵉʳ janvier. Si le
// barème le plus récent de l'application est antérieur au 1ᵉʳ janvier de
// l'année en cours, les minimums comparés au taux et à l'entretien sont
// périmés — et leurs avertissements peuvent se taire à tort. L'application le
// dit, dans les rappels et dans les Réglages.
//
// ⚠️ Ce que la suite garde :
//   1. la bascule tombe exactement au 1ᵉʳ janvier, en heure LOCALE ;
//   2. rien en démo, rien quand les barèmes sont à jour — une base livrée ne
//      produit aucun rappel (suite 23) ;
//   3. l'avertissement ne modifie rien.
//
// La date est fixée : `aujourdhuiISO` remplacé sur l'instance pour la logique,
// l'horloge de Playwright pour l'écran.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';

const { initialState } = await import(SRC + '/data/seed.js');
const bar = await import(SRC + '/data/baremes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const dernier = bar.BAREMES.reduce((a, b) => (b.depuis > a.depuis ? b : a));
// Le premier 1ᵉʳ janvier où le barème est en retard. Une revalorisation
// anticipée (novembre, décembre) tient lieu de celle du 1ᵉʳ janvier suivant :
// on saute alors une année.
const anDernier = +dernier.depuis.slice(0, 4);
const anticipe = dernier.depuis >= anDernier + bar.ANTICIPATION_DEPUIS;
const anneeSuivante = anDernier + (anticipe ? 2 : 1);
const JANVIER = anneeSuivante + '-01-01';
const VEILLE = (anneeSuivante - 1) + '-12-31';

console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

console.log('\n--- 1. La règle');
ok('le jour même du dernier barème : à jour', bar.etatBaremes(dernier.depuis).perime === false);
ok('la veille du 1ᵉʳ janvier suivant : à jour', bar.etatBaremes(VEILLE).perime === false, VEILLE);
ok('le 1ᵉʳ janvier suivant : périmé', bar.etatBaremes(JANVIER).perime === true, JANVIER);
ok('et cela dure', bar.etatBaremes(anneeSuivante + '-09-15').perime === true);
ok('il nomme la date du barème', bar.etatBaremes(JANVIER).libelle === dernier.libelle, dernier.libelle);
// Les deux précédents réels, écrits en dur : 1ᵉʳ novembre 2024 (rien au
// 1ᵉʳ janvier 2025) et 1ᵉʳ décembre 2026, dont le décret anticipe janvier.
ok('une hausse au 1ᵉʳ décembre 2026 couvre le 1ᵉʳ janvier 2027',
  dernier.depuis !== '2026-12-01' || bar.etatBaremes('2027-06-15').perime === false);
ok('mais pas le 1ᵉʳ janvier 2028',
  dernier.depuis !== '2026-12-01' || bar.etatBaremes('2028-01-01').perime === true);

console.log('\n--- 2. Le barème en vigueur se lit en heure locale');
{
  // À 0 h 30 le jour d'entrée en vigueur, `toISOString()` donnait la veille en
  // France — donc l'ancien barème. Ne vaut que dans un fuseau en avance sur UTC.
  const [y, m, j] = dernier.depuis.split('-').map(Number);
  const minuit30 = new Date(y, m - 1, j, 0, 30);
  ok('à 0 h 30 le jour même, le nouveau barème s’applique',
    bar.baremeCourant(minuit30).depuis === dernier.depuis, bar.baremeCourant(minuit30).depuis);
}

/** Une App hors démo au jour donné. */
const app = (jour, demo = false) => {
  const a = creerApp(initialState, (s) => { s.isDemo = demo; s.onboarded = true; });
  a.aujourdhuiISO = () => jour;
  return a;
};
const rappel = (a) => a.rappels().find((r) => r.cle === 'baremes');

console.log('\n--- 3. Dans les rappels');
{
  ok('à jour : aucun rappel', !rappel(app(VEILLE)));
  ok('à jour : aucun texte', app(VEILLE).avertissementBaremes() === '');
  const r = rappel(app(JANVIER));
  ok('périmé : un rappel', !!r);
  ok('de niveau « bientôt », pas une alerte', r?.niveau === 'bientot', r?.niveau);
  ok('qui renvoie à l’écran des barèmes et de leurs sources', r?.ecran === 'baremes', r?.ecran);
  ok('qui date le barème', (r?.detail || '').includes(dernier.libelle), r?.detail);
  ok('et dit où vérifier', /pajemploi\.urssaf\.fr/.test(r?.detail || ''));
  ok('en démo : aucun rappel', !rappel(app(JANVIER, true)));
}

console.log('\n--- 4. Rien ne change');
{
  const a = app(JANVIER);
  const avant = JSON.stringify(a.state);
  const total = a.payBreakdown(a.state.enfants[0], '2026-06').total;
  a.rappels(); a.avertissementBaremes();
  ok('l’état est intact', JSON.stringify(a.state) === avant);
  ok('le total du mois aussi', a.payBreakdown(a.state.enfants[0], '2026-06').total === total, String(total));
}

console.log('\n--- 5. À l’écran, dans les Réglages');
const browser = await chromium.launch();
async function reglages(jour) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(jour + 'T10:00:00'));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL_APP, { waitUntil: 'load' });
  const etat = { ...JSON.parse(JSON.stringify(initialState)), onboarded: true, isDemo: false, screen: 'reglages', reglagesSections: REGLAGES_OUVERTS };
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => /Réglages/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const t = await page.evaluate(() => document.body.innerText);
  await ctx.close();
  return { t, errs };
}
{
  const motif = /probablement dépassés/g;
  const p = await reglages(JANVIER);
  ok('périmé : l’avertissement s’affiche', motif.test(p.t));
  ok('sous les deux minimums', (p.t.match(motif) || []).length === 2, (p.t.match(motif) || []).length + ' fois');
  ok('sans erreur', p.errs.length === 0, p.errs.join(' | '));
  const a = await reglages(VEILLE);
  ok('à jour : rien', !/probablement dépassés/.test(a.t));
}
await browser.close();

console.log(ko ? `\n${ko} échec(s).` : '\nToutes les vérifications passent.');
process.exit(ko ? 1 : 0);
