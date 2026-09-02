// Filtre de période des activités : liste affichée et cahier imprimé.
import { chromium } from 'playwright';
import { URL_APP, CAPTURES, preparerCaptures, SRC } from './lib/env.mjs';
const URL = URL_APP;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');

const browser = await chromium.launch();
let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

// Activités réparties sur deux années et trois mois
const ACTIVITES = [
  { id: 'a1', date: '2025-11-20', categorie: 'lecture', titre: 'Comptine des doigts', description: 'x', photos: [] },
  { id: 'a2', date: '2026-05-04', categorie: 'cuisine', titre: 'Gâteau au yaourt', description: 'x', photos: [] },
  { id: 'a3', date: '2026-06-12', categorie: 'dessin', titre: 'Son premier bonhomme', description: 'x', photos: [] },
  { id: 'a4', date: '2026-06-20', categorie: 'sortie', titre: 'Le parc aux canards', description: 'x', photos: [] },
];
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'observations',
  obsTab: 'activites', selChild: 'lea', actMois: '2026-06',
  activites: { lea: ACTIVITES.map((a) => ({ ...a })) }, ...extra,
});

async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { ctx, page, errs };
}
const txt = (page) => page.evaluate(() => document.body.innerText);
const stock = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
const clic = (page, label) => page.evaluate((label) => {
  const c = [...document.querySelectorAll('div,span,button')].filter((e) => e.textContent.trim() === label);
  const el = c[c.length - 1];
  if (!el) throw new Error('libellé introuvable : ' + label);
  (el.closest('[style*="cursor"]') || el).click();
}, label);
const titresVisibles = (t) => ACTIVITES.filter((a) => t.includes(a.titre)).map((a) => a.id);

// ---------- 1. « Tout » par défaut ----------
console.log('--- 1. Filtre « Tout »');
{
  const { page, errs, ctx } = await ouvre(base());
  const t = await txt(page);
  ok('les trois boutons de période sont là', /Tout/.test(t) && /Année/.test(t) && /Mois/.test(t));
  ok('les 4 activités sont affichées', titresVisibles(t).length === 4, titresVisibles(t).join(','));
  ok('pas de navigateur de période', !/‹|Période précédente/.test(t) && await page.locator('[aria-label="Période précédente"]').count() === 0);
  ok('le compte ne mentionne pas de période', /4 activités enregistrées/i.test(t), (t.match(/\d+ ACTIVIT[^\n]*/i) || [])[0]);
  ok("le bouton imprime tout", /Imprimer tout le cahier de vie/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 2. filtre par mois ----------
console.log('\n--- 2. Filtre « Mois »');
{
  const { page, errs, ctx } = await ouvre(base());
  await clic(page, 'Mois');
  await page.waitForTimeout(400);
  let t = await txt(page);
  ok('le navigateur apparaît', await page.locator('[aria-label="Période précédente"]').count() === 1);
  ok('il affiche le mois courant du filtre', /Juin 2026/.test(t), (t.match(/Juin[^\n]*|Mai[^\n]*/) || [])[0]);
  ok('seules les 2 activités de juin restent', titresVisibles(t).join(',') === 'a3,a4', titresVisibles(t).join(','));
  ok('le compte le dit', /2 activités en juin 2026/i.test(t), (t.match(/\d+ ACTIVIT[^\n]*/i) || [])[0]);
  ok("le bouton d'impression suit la période", /Imprimer le cahier · juin 2026/.test(t));
  await page.screenshot({ path: SHOTS + '/filtre-mois.png' });

  await page.click('[aria-label="Période précédente"]');
  await page.waitForTimeout(400);
  t = await txt(page);
  ok('mois précédent : mai 2026', /Mai 2026/.test(t) && titresVisibles(t).join(',') === 'a2', titresVisibles(t).join(','));

  await page.click('[aria-label="Période précédente"]');
  await page.waitForTimeout(400);
  t = await txt(page);
  ok('avril 2026 : aucune activité, et on le dit', /Aucune activité en avril 2026/.test(t) && /4 au total/.test(t),
    (t.match(/Aucune activité[^\n]*/) || [])[0]);
  ok('un raccourci « Voir toutes les activités » est proposé', /Voir toutes les activités/.test(t));
  await page.screenshot({ path: SHOTS + '/filtre-vide.png' });

  await clic(page, 'Voir toutes les activités');
  await page.waitForTimeout(400);
  ok('le raccourci ramène tout', titresVisibles(await txt(page)).length === 4);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 3. filtre par année ----------
console.log('\n--- 3. Filtre « Année »');
{
  const { page, ctx } = await ouvre(base());
  await clic(page, 'Année');
  await page.waitForTimeout(400);
  let t = await txt(page);
  ok('2026 affichée', /^2026$/m.test(t), (t.match(/^20\d\d$/m) || [])[0]);
  ok('les 3 activités de 2026', titresVisibles(t).join(',') === 'a2,a3,a4', titresVisibles(t).join(','));
  await page.click('[aria-label="Période précédente"]');
  await page.waitForTimeout(400);
  t = await txt(page);
  ok('année précédente : 2025', /^2025$/m.test(t));
  ok("seule l'activité de 2025", titresVisibles(t).join(',') === 'a1', titresVisibles(t).join(','));
  ok('le compte le dit', /1 activité en 2025/i.test(t), (t.match(/\d+ ACTIVIT[^\n]*/i) || [])[0]);
  await ctx.close();
}

// ---------- 4. le filtre est mémorisé ----------
console.log('\n--- 4. Mémorisation');
{
  const { page, ctx } = await ouvre(base());
  await clic(page, 'Mois');
  await page.waitForTimeout(400);
  await page.click('[aria-label="Période précédente"]');
  await page.waitForTimeout(400);
  const st = await stock(page);
  ok('la période est enregistrée', st.actPeriode === 'mois' && st.actMois === '2026-05', st.actPeriode + ' / ' + st.actMois);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  ok('elle est retrouvée au rechargement', /Mai 2026/.test(await txt(page)));
  await ctx.close();
}

// ---------- 5. une activité créée reste visible ----------
console.log('\n--- 5. Création avec un filtre actif');
{
  // filtre sur un mois ancien : la nouvelle activité est datée d'aujourd'hui
  const { page, ctx } = await ouvre(base({ actPeriode: 'mois', actMois: '2025-11' }));
  ok('on est bien sur novembre 2025', /Novembre 2025/.test(await txt(page)));
  await clic(page, 'Nouvelle activité');
  await page.waitForTimeout(500);
  await clic(page, 'Terminé');
  await page.waitForTimeout(500);
  const t = await txt(page);
  const moisDuJour = new Date().toISOString().slice(0, 7);
  const st = await stock(page);
  ok('le filtre a suivi la nouvelle activité', st.actMois === moisDuJour, st.actMois + ' (attendu ' + moisDuJour + ')');
  ok('la nouvelle activité est visible', /Jeu libre/.test(t), JSON.stringify(t.slice(0, 60)));
  ok('la période affichée est celle du jour', new RegExp(String(new Date().getFullYear())).test(t));
  await ctx.close();
}

// ---------- 6. le cahier imprimé suit le filtre ----------
console.log('\n--- 6. Cahier imprimé');
{
  const { page, errs, ctx } = await ouvre(base());
  await clic(page, 'Mois');
  await page.waitForTimeout(400);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    clic(page, 'Imprimer le cahier · juin 2026'),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  const t = await popup.evaluate(() => document.body.innerText);
  ok('seules les activités de juin sont imprimées', titresVisibles(t).join(',') === 'a3,a4', titresVisibles(t).join(','));
  ok('la période imprimée est le mois', /Juin 2026 · 2 activités/.test(t), (t.match(/Juin[^\n]*/) || [])[0]);
  await popup.close();

  // période vide : message clair, pas de fenêtre
  await page.click('[aria-label="Période précédente"]');
  await page.click('[aria-label="Période précédente"]');
  await page.waitForTimeout(400);
  ok('le bouton disparaît si la période est vide', !/Imprimer le cahier/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 7. sauvegarde antérieure ----------
console.log('\n--- 7. Sauvegarde antérieure');
{
  const s = base();
  delete s.actPeriode; delete s.actMois;
  const { page, errs, ctx } = await ouvre(s);
  const st = await stock(page);
  ok('valeurs par défaut appliquées', st.actPeriode === 'tout' && /^\d{4}-\d{2}$/.test(st.actMois), st.actPeriode + ' / ' + st.actMois);
  ok('toutes les activités sont visibles', titresVisibles(await txt(page)).length === 4);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
