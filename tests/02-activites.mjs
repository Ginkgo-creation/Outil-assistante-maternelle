// Vérifie le sous-onglet « Activités » (étape 1 : sans photo).
import { chromium } from 'playwright';
import { URL_APP, CAPTURES, preparerCaptures, SRC } from './lib/env.mjs';
const URL = URL_APP;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');
const base = (extra = {}) => ({ ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'observations', ...extra });

const browser = await chromium.launch();
let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(`try { localStorage.setItem('am_outil_v3', ${JSON.stringify(JSON.stringify(state))}); } catch (e) {}`);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  return { ctx, page, errs };
}
const clic = (page, label) => page.evaluate((label) => {
  const c = [...document.querySelectorAll('div,span,button')].filter((e) => e.textContent.trim() === label);
  const el = c[c.length - 1];
  if (!el) throw new Error('libellé introuvable : ' + label);
  (el.closest('[style*="cursor"]') || el).click();
}, label);
const txt = (page) => page.evaluate(() => document.body.innerText);
const stock = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));

// ---------- 1. les deux sous-onglets ----------
console.log('--- 1. Sous-onglets');
{
  const { page, errs, ctx } = await ouvre(base());
  const t0 = await txt(page);
  ok('l\'onglet s\'appelle « Observations & activités »', /Observations & activités/.test(t0));
  ok('les deux sous-onglets sont là', /Repères/.test(t0) && /Activités/.test(t0));
  ok('« Repères » est affiché par défaut', /tranche de repères/i.test(t0));
  await clic(page, 'Activités');
  await page.waitForTimeout(400);
  const t1 = await txt(page);
  ok('bascule vers Activités', /Aucune activité pour l'instant/.test(t1), JSON.stringify(t1.slice(0, 60)));
  ok('les repères ne sont plus affichés', !/tranche de repères/i.test(t1));
  ok('les pastilles enfants restent visibles', /LM/.test(t1) && /TB/.test(t1));
  ok('le sous-onglet est mémorisé', (await stock(page)).obsTab === 'activites');
  await page.screenshot({ path: SHOTS + '/act-vide.png' });
  await clic(page, 'Repères');
  await page.waitForTimeout(400);
  ok('retour aux repères', /tranche de repères/i.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 2. créer et remplir une activité ----------
console.log('\n--- 2. Créer une activité');
{
  const { page, errs, ctx } = await ouvre(base({ obsTab: 'activites' }));
  await clic(page, 'Nouvelle activité');
  await page.waitForTimeout(400);
  // innerText restitue le texte tel qu'affiché : ces titres sont en majuscules
  // par CSS (text-transform), d'où les comparaisons insensibles à la casse.
  ok('l\'éditeur s\'ouvre', /type d'activité/i.test(await txt(page)));
  const st1 = await stock(page);
  ok('l\'activité est créée pour l\'enfant sélectionné', (st1.activites.lea || []).length === 1);
  // Date LOCALE, comme l'application : toISOString() donnerait la veille en
  // début de nuit (UTC+2 l'été), et le test échouerait une fois par jour.
  const auj = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  ok('elle porte la date du jour', st1.activites.lea[0].date === auj, st1.activites.lea[0].date);
  ok('le champ photos existe et est vide', Array.isArray(st1.activites.lea[0].photos) && st1.activites.lea[0].photos.length === 0);

  await clic(page, 'Dessin');
  await page.waitForTimeout(300);
  ok('catégorie « dessin » retenue', (await stock(page)).activites.lea[0].categorie === 'dessin');

  await page.locator('input[type="text"]').first().fill('Son premier bonhomme');
  await page.locator('textarea').first().fill('Léa a dessiné un bonhomme têtard avec des bras. Très fière de le montrer.');
  await page.waitForTimeout(400);
  const a = (await stock(page)).activites.lea[0];
  ok('titre enregistré', a.titre === 'Son premier bonhomme', JSON.stringify(a.titre));
  ok('description enregistrée', /bonhomme têtard/.test(a.description));
  await page.screenshot({ path: SHOTS + '/act-editeur.png' });

  await clic(page, 'Terminé');
  await page.waitForTimeout(400);
  const t = await txt(page);
  ok('retour à la liste', /1 activité enregistrée/i.test(t), JSON.stringify((t.match(/\d+ ACTIVIT[^\n]*/i) || [])[0]));
  ok('la carte affiche le titre', /Son premier bonhomme/.test(t));
  ok('la carte affiche un aperçu', /bonhomme têtard/.test(t));
  ok('la carte affiche la catégorie', /Dessin/.test(t));
  await page.screenshot({ path: SHOTS + '/act-liste.png' });
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 3. cloisonnement par enfant ----------
console.log('\n--- 3. Chaque enfant a ses activités');
{
  const s = base({ obsTab: 'activites' });
  s.activites = {
    lea: [{ id: 'a1', date: '2026-06-12', categorie: 'dessin', titre: 'Dessin de Léa', description: 'x', photos: [] }],
    tom: [{ id: 'a2', date: '2026-06-11', categorie: 'sortie', titre: 'Parc avec Tom', description: 'y', photos: [] }],
  };
  const { page, ctx } = await ouvre(s);
  ok('activité de Léa visible', /Dessin de Léa/.test(await txt(page)));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('span')].find((s) => s.textContent.trim() === 'TB');
    el.closest('[style*="cursor"]').click();
  });
  await page.waitForTimeout(400);
  const t = await txt(page);
  ok('en changeant d\'enfant, on voit celles de Tom', /Parc avec Tom/.test(t));
  ok('et plus celles de Léa', !/Dessin de Léa/.test(t));
  await ctx.close();
}

// ---------- 4. suppression ----------
console.log('\n--- 4. Suppression');
{
  const s = base({ obsTab: 'activites' });
  s.activites = { lea: [{ id: 'a1', date: '2026-06-12', categorie: 'dessin', titre: 'À supprimer', description: 'x', photos: [] }] };
  const { page, ctx } = await ouvre(s);
  page.on('dialog', (d) => d.accept());
  await page.click('[aria-label="Supprimer cette activité"]');
  await page.waitForTimeout(500);
  ok('l\'activité est supprimée', ((await stock(page)).activites.lea || []).length === 0);
  ok('la liste redevient vide', /Aucune activité/.test(await txt(page)));
  await ctx.close();
}

// ---------- 5. enfant sans date de naissance, et base vide ----------
console.log('\n--- 5. Cas limites');
{
  const s = base({ obsTab: 'activites' });
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, dateNaissance: '' } : e));
  const { page, ctx } = await ouvre(s);
  const t = await txt(page);
  ok('sans date de naissance, les activités marchent quand même', /Aucune activité pour l'instant/.test(t));
  ok('et l\'avertissement des repères ne s\'affiche pas', !/Renseignez la date de naissance/.test(t));
  await ctx.close();
}
{
  const { page, errs, ctx } = await ouvre(base({ obsTab: 'activites', enfants: [], selChild: null, saisie: {}, paye: {} }));
  const t = await txt(page);
  ok('base vide : message clair, pas de plantage', /Ajoutez d'abord un enfant/.test(t), JSON.stringify(t.slice(0, 80)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 6. persistance ----------
console.log('\n--- 6. Persistance');
{
  const s = base({ obsTab: 'activites' });
  s.activites = { lea: [{ id: 'a1', date: '2026-05-04', categorie: 'cuisine', titre: 'Gâteau au yaourt', description: 'Elle a versé la farine.', photos: [] }] };
  const { page, ctx } = await ouvre(s);
  ok('activité relue depuis la sauvegarde', /Gâteau au yaourt/.test(await txt(page)));
  ok('date affichée en français', /4 mai 2026/.test(await txt(page)));
  await ctx.close();
}
{
  const s = base({ obsTab: 'activites' });
  delete s.activites;   // sauvegarde antérieure à la fonctionnalité
  const { page, errs, ctx } = await ouvre(s);
  ok('ancienne sauvegarde sans « activites » : pas de plantage', /Aucune activité/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
