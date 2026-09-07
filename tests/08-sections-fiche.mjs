// Sections repliables de la fiche enfant.
import { chromium } from 'playwright';
import { URL_APP, CAPTURES, preparerCaptures, SRC } from './lib/env.mjs';
const URL = URL_APP;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');
const browser = await chromium.launch();
let ko = 0;
const ok = (n, c, d = '') => { if (!c) ko++; console.log((c ? '\u2713 ' : '\u2717 ') + n + (d ? '   ' + d : '')); };
// ⚠️ **Le thème est fixé à « neutre ».** La frise de saison (§5.12 bis) ajoute
// 80 px en fin d'écran : sans l'épingler, cette suite passerait hors saison et
// tomberait en décembre, alors que la fiche n'aurait pas bougé d'un pixel.
// C'est le même défaut que celui rencontré sur la suite 6.
//
// Ce que la suite mesure est le gain des sections repliables — la hauteur de la
// fiche elle-même. Le décor qui vient APRÈS tout le contenu n'entre pas dans ce
// budget.
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)),
  onboarded: true,
  screen: 'fiche',
  selChild: 'lea',
  theme: 'neutre',
  ...extra,
});
async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  if (state) await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
const stock = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
const hauteur = (p) => p.evaluate(() => {
  const sc = [...document.querySelectorAll('div')].find((e) => e.scrollHeight > e.clientHeight + 100);
  return sc ? sc.scrollHeight : 0;
});
const clicTitre = (p, titre) => p.evaluate((t) => {
  const el = [...document.querySelectorAll('div')].find((e) => e.children.length === 0
    && e.textContent.trim().toLowerCase().startsWith(t.toLowerCase()));
  if (!el) throw new Error('titre introuvable : ' + t);
  el.closest('[style*="cursor"]').click();
}, titre);

console.log('--- 1. Ce qui est ouvert au depart');
{
  const { page, errs, ctx } = await ouvre(base());
  const t = await txt(page);
  ok('les noms des parents sont visibles', /Nom du papa/.test(t) && /T\u00e9l\u00e9phone/.test(t));
  ok('les allergies sont visibles', /Allergies \/ r\u00e9gime/.test(t));
  ok('l etat civil est replie', !/Date de naissance/.test(t));
  ok('le contrat est replie', !/D\u00e9but de contrat/.test(t));
    ok('la remuneration est repliee', !/Heures prévues sur l/.test(t));
  ok('le suivi du paiement est replie', !/D\u00e9j\u00e0 pay\u00e9/.test(t));
  ok('les neuf titres restent affiches',
    ['\u00e9tat civil', 'contexte familial', 'sant\u00e9 & suivi', 'rythmes', 'contrat', 'r\u00e9mun\u00e9ration',
      'param\u00e8tres de paie', 'suivi des heures', 'suivi du paiement']
      .every((x) => t.toLowerCase().includes(x)));
  ok('le salaire mensualise reste toujours visible', /Salaire mensualis\u00e9 net \(fixe\)/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await page.screenshot({ path: SHOTS + '/fiche-repliee.png', fullPage: true });
  await ctx.close();
}

console.log('\n--- 2. Les resumes remplacent le contenu');
{
  const { page, ctx } = await ouvre(base());
  const t = await txt(page);
  ok('l etat civil resume l age', /2 ans \d+ mois/.test(t));
  ok('le contrat resume les heures', /42h30\/sem\./.test(t), (t.match(/[\d]+h\d+\/sem\.[^\n]*/) || [])[0]);
  ok('la remuneration resume le montant', /\u20ac\/mois/.test(t));
  ok('les rythmes resument le sommeil', /1 sieste/.test(t), (t.match(/[^\n]*sieste[^\n]*/) || [])[0]);
  ok('la paie resume les personnalisations', /1 valeur personnalis\u00e9e/.test(t));
  ok('le paiement resume le reste', /Solde r\u00e9gl\u00e9|Reste /.test(t));
  await ctx.close();
}

console.log('\n--- 3. Plier et deplier');
{
  const { page, errs, ctx } = await ouvre(base());
  const avant = await hauteur(page);
  await clicTitre(page, 'Contrat');
  await page.waitForTimeout(350);
  ok('un appui deplie', /D\u00e9but de contrat/.test(await txt(page)));
  const apres = await hauteur(page);
  ok('la page s allonge', apres > avant, avant + ' -> ' + apres);
  await clicTitre(page, 'Contrat');
  await page.waitForTimeout(350);
  ok('un second appui replie', !/D\u00e9but de contrat/.test(await txt(page)));
  await clicTitre(page, 'Sant\u00e9 & suivi');
  await page.waitForTimeout(350);
  ok('une section ouverte au depart se replie aussi', !/Allergies \/ r\u00e9gime/.test(await txt(page)));
  ok('le repli economise de la place', (await hauteur(page)) < avant, String(await hauteur(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

console.log('\n--- 4. Le choix est enregistre');
{
  const { page, ctx } = await ouvre(base());
  await clicTitre(page, 'R\u00e9mun\u00e9ration');
  await page.waitForTimeout(400);
  const st = await stock(page);
  ok('il est ecrit dans le stockage', st.ficheSections && st.ficheSections.remuneration === true,
    JSON.stringify(st.ficheSections));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
    ok('il survit au rechargement', /Heures prévues sur l/.test(await txt(page)));
  await ctx.close();
}

console.log('\n--- 5. Fiche a peine creee');
{
  const s = base();
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, dateNaissance: '' } : e));
  const { page, ctx } = await ouvre(s);
  ok('l etat civil s ouvre tant que la naissance manque', /Date de naissance/.test(await txt(page)));
  await ctx.close();
}

console.log('\n--- 6. Renvoi depuis le cahier de vie');
{
  const s = base({
    screen: 'observations', obsTab: 'activites', selAct: 'a1',
    ficheSections: { sante: false },
    activites: { lea: [{ id: 'a1', date: '2026-06-12', categorie: 'dessin', titre: 'T', description: 'x', photos: [] }] },
  });
  const { page, errs, ctx } = await ouvre(s);
  await page.evaluate(() => {
    const e = [...document.querySelectorAll('div')]
      .filter((d) => d.textContent.trim() === "Ouvrir la fiche de l'enfant").pop();
    if (!e) throw new Error('lien introuvable');
    e.click();
  });
  await page.waitForTimeout(1200);
  const t = await txt(page);
  ok('la sante est depliee malgre le choix inverse', /Autorisation photo des parents/.test(t));
  ok('le consentement l est aussi', /Lu et approuv\u00e9/.test(t));
  ok('et la ligne est surlignee', await page.evaluate(() => {
    const lab = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Autorisation photo des parents');
    const e = lab && lab.closest('[style*="box-shadow"]');
    return !!e && /rgb\(255, 246, 223\)/.test(getComputedStyle(e).backgroundColor);
  }));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

console.log('\n--- 7. Gain de place');
{
  const { page, ctx } = await ouvre(base());
  const h = await hauteur(page);
  // Avant les sections repliables : 4 339 px, soit 5,1 écrans.
  ok('la fiche tient en moins de trois ecrans', h < 844 * 3,
    h + ' px (' + (h / 844).toFixed(1) + ' ecrans), decor de saison exclu');
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les verifications passent.' : ko + ' verification(s) en echec.'));
process.exit(ko ? 1 : 0);
