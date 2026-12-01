// Les Réglages en sections repliables (§5.6 sexies).
//
// L'écran faisait 5 684 px de défilement ; le thème de saison commençait au
// sixième écran. Chaque bloc se replie désormais derrière un résumé d'une ligne.
//
// ⚠️ Ce que la suite garde :
//   1. **le budget** : l'écran par défaut tient en deux hauteurs de téléphone ;
//   2. **la sauvegarde reste ouverte** au départ — seule protection des données ;
//   3. **un rappel ouvre SA section**, sans quoi « agrément bientôt échu »
//      tomberait sur un bloc replié ;
//   4. **replier ne fait pas taire un avertissement** : le résumé le porte ;
//   5. le choix de l'utilisatrice est enregistré.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';

const { initialState } = await import(SRC + '/data/seed.js');
const { SECTIONS_REGLAGES } = await import(SRC + '/logic/sections.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/** `JJ/MM/AAAA` à N jours d'aujourd'hui. */
function dansNJours(n) {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
}
const hors = (patch) => creerApp(initialState, (s) => { s.isDemo = false; s.onboarded = true; if (patch) patch(s); });

console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

console.log('\n--- 1. Les défauts et la bascule');
{
  const a = hors();
  const ouvertes = SECTIONS_REGLAGES.filter((s) => a.reglageOuvert(s.cle)).map((s) => s.cle);
  ok('seule la sauvegarde est ouverte au départ', ouvertes.join() === 'sauvegarde', ouvertes.join());
  a.basculerReglage('theme');
  ok('déplier une section', a.reglageOuvert('theme') === true);
  ok('le choix est rangé dans l’état enregistré', a.state.reglagesSections.theme === true);
  a.basculerReglage('sauvegarde');
  ok('on peut replier la sauvegarde', a.reglageOuvert('sauvegarde') === false);
  a.setState({ ancre: 'reglages-sauvegarde' });
  ok('une ancre la rouvre de force', a.reglageOuvert('sauvegarde') === true);
  a.basculerReglage('sauvegarde');
  ok('et la refermer oublie l’ancre', a.reglageOuvert('sauvegarde') === false && a.state.ancre === null);
}

console.log('\n--- 2. Chaque rappel ouvre sa section');
{
  const cas = [
    ['agrement', 'identite', (s) => { s.amAgrement = { numero: '31-1', delivrePar: '', obtenu: '', validiteFin: dansNJours(10), capacite: '' }; }],
    ['assurance', 'identite', (s) => { s.amAssurance = { compagnie: 'X', police: '', validiteFin: dansNJours(10) }; }],
    ['entretien', 'indemnites', (s) => { s.reglages.entretien = 1; }],
    ['taux', 'remuneration', (s) => { s.reglages.taux = 1; }],
    ['sauvegarde', 'sauvegarde', (s) => { s.derniereSauvegarde = '2020-01-01T10:00:00.000Z'; }],
  ];
  for (const [cle, section, patch] of cas) {
    const r = hors(patch).rappels().find((x) => x.cle === cle || x.cle.startsWith(cle + '-'));
    ok('« ' + cle + ' » ouvre « ' + section + ' »', r?.ecran === 'reglages' && r?.etat?.ancre === 'reglages-' + section,
      r ? r.ecran + ' / ' + JSON.stringify(r.etat) : 'aucun rappel');
  }
}

console.log('\n--- 3. Replier ne fait pas taire un avertissement');
{
  const { reglagesSectionsVals } = await import(SRC + '/view/parts/reglagesSections.js');
  const vals = (a) => reglagesSectionsVals(a, { st: a.state }).rSecs;
  const sous = vals(hors((s) => { s.reglages.entretien = 1; s.reglages.taux = 1; }));
  ok('entretien sous le minimum : dit dans le résumé', /sous le minimum/.test(sous.indemnites.resume), sous.indemnites.resume);
  ok('taux sous le minimum : dit dans le résumé', /sous le minimum/.test(sous.remuneration.resume), sous.remuneration.resume);
  ok('en encre d’alerte', /#8C2F1C/.test(sous.indemnites.resumeStyle));
  const perime = hors(); perime.aujourdhuiISO = () => '2099-03-01';
  ok('barèmes périmés : dit dans le résumé', /barèmes à revoir/.test(vals(perime).remuneration.resume));
  const sain = vals(hors());
  ok('rien à signaler : pas d’alerte', !/⚠/.test(sain.indemnites.resume + sain.remuneration.resume), sain.remuneration.resume);
  ok('ouverte, une section n’a pas de résumé', sain.sauvegarde.resume === '');
}

console.log('\n--- 4. À l’écran');
const browser = await chromium.launch();
async function ouvre(etat) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL_APP, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  return { ctx, page, errs };
}
const base = (x) => ({ ...JSON.parse(JSON.stringify(initialState)), onboarded: true, isDemo: false, theme: 'neutre', ...x });
{
  const { ctx, page, errs } = await ouvre(base({ screen: 'reglages' }));
  const h = await page.evaluate(() => document.querySelector('.om-screen').scrollHeight);
  ok('l’écran tient en deux hauteurs de téléphone', h <= 2 * 844, h + ' px (5 684 px avant)');
  const entetes = await page.evaluate(() => [...document.querySelectorAll('[data-section^="reglages-"]')]
    .map((e) => ({ cle: e.dataset.section, exp: e.getAttribute('aria-expanded'), role: e.getAttribute('role') })));
  ok('les dix sections ont leur en-tête', entetes.length === SECTIONS_REGLAGES.length, entetes.length + ' en-têtes');
  ok('chacun dit s’il est déplié', entetes.every((e) => e.exp === 'true' || e.exp === 'false'));
  ok('chacun est un bouton', entetes.every((e) => e.role === 'button'));
  const theme = await page.evaluate(() => {
    const zone = document.querySelector('.om-screen');
    const el = document.querySelector('[data-section="reglages-theme"]');
    return el.getBoundingClientRect().top - zone.getBoundingClientRect().top;
  });
  ok('le thème de saison n’est plus au sixième écran', theme < 2 * 844, Math.round(theme) + ' px (4 626 px avant)');
  await page.click('[data-section="reglages-theme"]');
  await page.waitForTimeout(700);
  ok('déplier montre le contenu', /Automatique/.test(await page.evaluate(() => document.body.innerText)));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('et le choix est enregistré', st.reglagesSections && st.reglagesSections.theme === true);
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{
  // Depuis l'écran des rappels : l'agrément échu mène à sa section, ouverte
  // et sous les yeux.
  const { ctx, page } = await ouvre(base({
    screen: 'rappels',
    amAgrement: { numero: '31-1', delivrePar: '', obtenu: '', validiteFin: dansNJours(10), capacite: '' },
  }));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('[role="button"]')].find((x) => /agrément/i.test(x.innerText));
    if (!el) throw new Error('rappel d’agrément introuvable');
    el.click();
  });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const zone = document.querySelector('.om-screen');
    const el = document.querySelector('[data-section="reglages-identite"]');
    const y = el.getBoundingClientRect().top - zone.getBoundingClientRect().top;
    return { exp: el.getAttribute('aria-expanded'), y, h: zone.clientHeight };
  });
  ok('le rappel ouvre « Mon identité professionnelle »', r.exp === 'true');
  ok('et l’amène à l’écran', r.y >= 0 && r.y < r.h, Math.round(r.y) + ' px sur ' + r.h);
  await ctx.close();
}
await browser.close();

console.log(ko ? `\n${ko} échec(s).` : '\nToutes les vérifications passent.');
process.exit(ko ? 1 : 0);
