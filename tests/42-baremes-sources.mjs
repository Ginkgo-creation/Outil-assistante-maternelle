// Barèmes et sources : chaque montant légal porte le texte officiel d'où il
// vient, et l'utilisatrice peut le retrouver depuis l'application.
//
// ⚠️ Ce que la suite garde :
//   1. **aucun montant sans source** — une entrée de `BAREMES` ou de
//      `SMIC_HORAIRE` sans lien, ou avec un lien hors des sites officiels,
//      fait échouer la suite. Une valeur dont on ne peut pas retrouver
//      l'origine ne vaut pas plus qu'une rumeur ;
//   2. **les deux listes concordent** : le SMIC d'une entrée de barème est
//      celui de l'historique à la même date ;
//   3. **l'écran montre ce que l'application utilise**, liens compris, et
//      l'application ne contacte aucun site en l'affichant ;
//   4. **on y arrive** depuis les Réglages, la déclaration de revenus et le
//      rappel, et on revient d'où l'on vient.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins, REGLAGES_OUVERTS } from './lib/app.mjs';

const { initialState } = await import(SRC + '/data/seed.js');
const bar = await import(SRC + '/data/baremes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';

/** Les sites dont un montant légal peut venir. */
const OFFICIELS = ['www.legifrance.gouv.fr', 'travail-emploi.gouv.fr', 'www.urssaf.fr',
  'www.pajemploi.urssaf.fr', 'bofip.impots.gouv.fr', 'www.impots.gouv.fr', 'www.service-public.fr'];
const officiel = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && OFFICIELS.includes(x.host); } catch { return false; } };

console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

console.log('\n--- 1. Aucun montant sans source officielle');
for (const b of bar.BAREMES) {
  const l = b.liens || [];
  ok('barème du ' + b.libelle + ' : au moins un lien', l.length > 0);
  ok('  tous officiels et en https', l.every((x) => officiel(x.url) && x.libelle), l.map((x) => x.url).join(' '));
}
for (const s of bar.SMIC_HORAIRE) {
  const l = s.liens || [];
  ok('SMIC du ' + s.depuis + ' : sourcé officiellement', l.length > 0 && l.every((x) => officiel(x.url)));
}
ok('la règle fiscale est sourcée', officiel(bar.LIENS.bofip80sexies.url));

console.log('\n--- 2. Les listes sont rangées et concordent');
const desc = (t) => t.every((x, i) => i === 0 || t[i - 1].depuis > x.depuis);
ok('BAREMES : le plus récent en tête', desc(bar.BAREMES));
ok('SMIC_HORAIRE : le plus récent en tête', desc(bar.SMIC_HORAIRE));
for (const b of bar.BAREMES.filter((x) => x.smicHoraireBrut != null)) {
  ok('le SMIC du barème du ' + b.libelle + ' est celui de l’historique',
    bar.smicAuJour(b.depuis) === b.smicHoraireBrut, eur(b.smicHoraireBrut) + ' / ' + eur(bar.smicAuJour(b.depuis)));
}
ok('le barème du 1ᵉʳ décembre 2026 est là', bar.BAREMES.some((b) => b.depuis === '2026-12-01'
  && b.smicHoraireBrut === 12.51 && b.minimumGaranti === 4.39));

console.log('\n--- 3. Le rappel y conduit');
{
  const a = creerApp(initialState, (s) => { s.isDemo = false; s.onboarded = true; });
  a.aujourdhuiISO = () => '2099-01-01';
  const r = a.rappels().find((x) => x.cle === 'baremes');
  ok('un barème périmé renvoie vers l’écran des sources', r?.ecran === 'baremes', r?.ecran);
  ok('et le retour ramène aux rappels', r?.etat?.baremesRetour === 'rappels');
}

console.log('\n--- 4. À l’écran');
const browser = await chromium.launch();
async function ouvre(etat) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [], dehors = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('request', (q) => { const h = new URL(q.url()).hostname; if (h !== 'localhost' && h !== '127.0.0.1') dehors.push(q.url()); });
  await page.goto(URL_APP, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2600);
  return { ctx, page, errs, dehors };
}
// Toutes les sections des Réglages ouvertes : on y suit le lien vers les barèmes.
const base = (x) => ({ ...JSON.parse(JSON.stringify(initialState)), onboarded: true, reglagesSections: REGLAGES_OUVERTS, ...x });
const txt = (p) => p.evaluate(() => document.body.innerText);
const cliquer = (page, texte) => page.evaluate((t) => {
  const el = [...document.querySelectorAll('[role="button"], a')].find((x) => (x.getAttribute('aria-label') || x.innerText || '').trim() === t);
  if (!el) throw new Error('introuvable : ' + t);
  el.click();
}, texte);
{
  const { ctx, page, errs, dehors } = await ouvre(base({ screen: 'baremes' }));
  const t = await txt(page);
  const b = bar.baremeCourant();
  ok('l’écran s’affiche', /Barèmes et sources/.test(t));
  ok('il dit que les barèmes sont à jour', /Barèmes à jour/.test(t));
  ok('il date le barème en vigueur', t.includes('En vigueur depuis le ' + b.libelle));
  ok('le SMIC en vigueur', t.includes(eur(b.smicHoraireBrut)));
  ok('le minimum garanti', t.includes(eur(b.minimumGaranti)));
  ok('l’entretien de référence', t.includes(eur(creerApp(initialState).entretienMiniJourneeReference())));
  ok('chaque SMIC de l’historique', bar.SMIC_HORAIRE.every((s) => t.includes(eur(s.valeur))));
  ok('il explique pourquoi rien n’est téléchargé', /ne se connecte à aucun site/.test(t));
  ok('et que les textes officiels font foi', /font foi/.test(t));
  const liens = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => ({
    href: a.href, cible: a.target, rel: a.rel, texte: a.innerText.trim(),
  })));
  const attendus = new Set([...bar.BAREMES.flatMap((x) => x.liens || []), ...bar.SMIC_HORAIRE.flatMap((x) => x.liens || []),
    bar.LIENS.bofip80sexies].map((l) => l.url));
  ok('tous les liens des données sont à l’écran', [...attendus].every((u) => liens.some((l) => l.href === u)),
    attendus.size + ' liens attendus, ' + liens.length + ' affichés');
  ok('chacun s’ouvre dans un nouvel onglet, sans référent', liens.length > 0
    && liens.every((l) => l.cible === '_blank' && /noopener/.test(l.rel) && /noreferrer/.test(l.rel)));
  ok('chacun porte un libellé', liens.every((l) => l.texte.length > 3));
  ok('l’application ne contacte aucun site en l’affichant', dehors.length === 0, dehors.join(' '));
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  await cliquer(page, 'Retour aux réglages');
  await page.waitForTimeout(500);
  ok('le retour mène aux Réglages', /Voir les barèmes et leurs sources officielles/.test(await txt(page)));
  await cliquer(page, 'Voir les barèmes et leurs sources officielles');
  await page.waitForTimeout(500);
  ok('et les Réglages y ramènent', /En vigueur depuis le/.test(await txt(page)));
  await ctx.close();
}
{
  const { ctx, page } = await ouvre(base({ screen: 'impots', impotsAnnee: 2026 }));
  await cliquer(page, 'Voir les barèmes et leurs sources officielles');
  await page.waitForTimeout(500);
  ok('la déclaration de revenus y mène', /En vigueur depuis le/.test(await txt(page)));
  await cliquer(page, 'Retour à la déclaration de revenus');
  await page.waitForTimeout(500);
  ok('et l’on revient à la déclaration', /Ma déclaration de revenus/.test(await txt(page)));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('le chemin de retour n’est pas enregistré', !('baremesRetour' in st));
  await ctx.close();
}
await browser.close();

console.log(ko ? `\n${ko} échec(s).` : '\nToutes les vérifications passent.');
process.exit(ko ? 1 : 0);
