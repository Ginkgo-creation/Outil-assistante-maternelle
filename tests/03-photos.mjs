// Étapes 2 et 3 : photos (IndexedDB) et sauvegarde .zip complète.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, SRC, preparerTelechargements } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const DL = process.argv[2] || preparerTelechargements();
fs.mkdirSync(DL, { recursive: true });
const { initialState } = await import(SRC + '/data/seed.js');
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'observations',
  obsTab: 'activites', ...extra,
});
const UNE_ACTIVITE = { id: 'a1', date: '2026-06-12', categorie: 'dessin', titre: 'Son bonhomme', description: 'Un test.', photos: [] };

const browser = await chromium.launch();
let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await ctx.addInitScript(`try { localStorage.setItem('am_outil_v3', ${JSON.stringify(JSON.stringify(state))}); } catch (e) {}`);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { ctx, page, errs };
}
// Variante SANS script d'initialisation : indispensable pour tester la
// restauration, qui recharge la page — un addInitScript réécrirait localStorage
// juste après et effacerait ce qui vient d'être restauré.
async function ouvreSansSeed(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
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

// Fabrique une vraie image JPEG (rectangle 1200x800, moitié rouge / moitié bleue)
async function fabriquerJpeg(page, w = 1200, h = 800) {
  return page.evaluate(async ([w, h]) => {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.fillStyle = '#e2452a'; c.fillRect(0, 0, w / 2, h);
    c.fillStyle = '#2a56e2'; c.fillRect(w / 2, 0, w / 2, h);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.95));
    const buf = new Uint8Array(await blob.arrayBuffer());
    return [...buf];
  }, [w, h]);
}
async function deposer(page, octets, nom = 'photo.jpg') {
  await page.setInputFiles('input[type="file"][accept="image/*"]', {
    name: nom, mimeType: 'image/jpeg', buffer: Buffer.from(octets),
  });
  await page.waitForTimeout(1500);
}
const photosEnBase = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open('am_photos_v1', 1);
  r.onsuccess = () => {
    const db = r.result;
    const tx = db.transaction('photos', 'readonly');
    const q = tx.objectStore('photos').getAll();
    q.onsuccess = () => res(q.result.map((p) => ({
      id: p.id, w: p.w, h: p.h, taille: p.taille,
      tailleBlob: p.blob.size, tailleVignette: p.vignette.size,
    })));
  };
  r.onerror = () => res([]);
}));

// ---------- 1. import d'une photo ----------
console.log('--- 1. Ajouter une photo à une activité');
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, errs, ctx } = await ouvre(s);
  ok("l'éditeur propose d'ajouter une photo", /Ajouter une photo/.test(await txt(page)));
  const jpeg = await fabriquerJpeg(page);
  console.log('   (image de test : ' + Math.round(jpeg.length / 1024) + ' Ko, 1200×800)');
  await deposer(page, jpeg);

  const enBase = await photosEnBase(page);
  ok('la photo est rangée dans IndexedDB', enBase.length === 1, JSON.stringify(enBase[0]));
  ok('elle est redimensionnée à 1600 px au plus', enBase[0] && enBase[0].w <= 1600 && enBase[0].h <= 1600, enBase[0] && (enBase[0].w + '×' + enBase[0].h));
  ok('une vignette est produite, bien plus légère', enBase[0] && enBase[0].tailleVignette < enBase[0].tailleBlob / 2,
    enBase[0] && (Math.round(enBase[0].tailleVignette / 1024) + ' Ko vs ' + Math.round(enBase[0].tailleBlob / 1024) + ' Ko'));

  const st = await stock(page);
  ok("l'activité référence la photo", (st.activites.lea[0].photos || []).length === 1);
  ok("aucune image n'est écrite dans localStorage",
    !/data:image|\/9j\//.test(JSON.stringify(st)) && JSON.stringify(st).length < 40000,
    Math.round(JSON.stringify(st).length / 1024) + ' Ko de données');
  ok('la vignette est affichée', await page.locator('img').count() >= 1);
  await page.screenshot({ path: DL + '/photo-editeur.png' });
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 2. visionneuse et suppression ----------
console.log('\n--- 2. Visionneuse et suppression');
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, errs, ctx } = await ouvre(s);
  await deposer(page, await fabriquerJpeg(page));
  await page.locator('img').first().click();
  await page.waitForTimeout(600);
  ok('la visionneuse s\'ouvre', /Fermer/.test(await txt(page)));
  ok("l'image pleine taille est chargée", await page.locator('img[style*="74vh"]').count() === 1);
  await page.screenshot({ path: DL + '/photo-visionneuse.png' });
  await clic(page, 'Fermer');
  await page.waitForTimeout(400);
  ok('elle se referme', !/Fermer/.test(await txt(page)));

  page.on('dialog', (d) => d.accept());
  await page.click('[aria-label="Supprimer cette photo"]');
  await page.waitForTimeout(900);
  ok("la photo est retirée de l'activité", ((await stock(page)).activites.lea[0].photos || []).length === 0);
  ok('et effacée d\'IndexedDB', (await photosEnBase(page)).length === 0);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 3. droit à l'image ----------
console.log('\n--- 3. Autorisation parentale');
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, ctx } = await ouvre(s);
  ok('le rappel s\'affiche sans autorisation', /n'ont pas donné d'autorisation photo/.test(await txt(page)));
  await ctx.close();

  const s2 = base(); s2.activites = { lea: [{ ...UNE_ACTIVITE }] }; s2.selAct = 'a1';
  s2.enfants = s2.enfants.map((e) => (e.id === 'lea' ? { ...e, autorisationPhoto: true } : e));
  const b = await ouvre(s2);
  ok('il disparaît une fois l\'autorisation cochée', !/n'ont pas donné d'autorisation photo/.test(await txt(b.page)));
  await b.ctx.close();

  // la case est bien dans la fiche enfant
  const c = await ouvre(base({ screen: 'fiche', selChild: 'lea' }));
  ok('la fiche enfant propose la case', /Autorisation photo des parents/.test(await txt(c.page)));
  await clic(c.page, 'Non');
  await c.page.waitForTimeout(400);
  const enf = (await stock(c.page)).enfants.find((e) => e.id === 'lea');
  ok('la case est enregistrée', enf.autorisationPhoto === true, JSON.stringify(enf.autorisationPhoto));
  await c.ctx.close();
}

// ---------- 4. sauvegarde .zip avec les photos ----------
console.log('\n--- 4. Sauvegarde .zip');
let archive = null;
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, errs, ctx } = await ouvre(s);
  await deposer(page, await fabriquerJpeg(page));
  await deposer(page, await fabriquerJpeg(page, 900, 1400));
  ok('deux photos enregistrées', (await photosEnBase(page)).length === 2);

  await clic(page, 'Réglages');
  await page.waitForTimeout(600);
  ok("l'écran Réglages affiche l'espace occupé", /2 photos · \d+ Ko/.test(await txt(page)), (await txt(page)).match(/\d+ photos? · [^\n]*/)?.[0]);

  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    clic(page, 'Télécharger ma sauvegarde'),
  ]);
  archive = path.join(DL, dl.suggestedFilename());
  await dl.saveAs(archive);
  // La convention de nommage est expliquée à l'écran : sans cette phrase,
  // personne ne sait que le tri par nom donne l'ordre chronologique.
  const tReglages = await txt(page);
  ok('l’écran explique la convention de nommage',
    /porte sa date et son heure/.test(tReglages));
  ok('en disant que le tri par nom suffit',
    /la plus récente arrive en dernier/.test(tReglages));
  ok('et qu’un fichier renommé se restaure quand même',
    /Renommer un fichier ne l’empêche pas/.test(tReglages));

  const nomFichier = dl.suggestedFilename();
  ok('la sauvegarde est une archive .zip', /\.zip$/.test(nomFichier), nomFichier);

  // ⚠️ Le nom porte la date ET l'heure, dans un ordre qui fait qu'un tri
  // alphabétique du dossier Téléchargements donne l'ordre chronologique.
  // C'est la seule chose qui compte le jour où l'on cherche la dernière
  // sauvegarde, et l'heure distingue deux sauvegardes du même jour.
  ok('le nom porte la date puis l’heure',
    /^sauvegarde-assistante-maternelle-\d{4}-\d{2}-\d{2}-\d{4}\.zip$/.test(nomFichier),
    nomFichier);

  // ⚠️ La date est LOCALE, pas UTC : `toISOString()` donnerait la veille en
  // début de nuit l'été, et la sauvegarde paraîtrait plus ancienne qu'elle
  // n'est. On reconstruit donc la date attendue en local.
  const maintenant = new Date();
  const d2 = (n) => String(n).padStart(2, '0');
  const jourAttendu = maintenant.getFullYear() + '-' + d2(maintenant.getMonth() + 1)
    + '-' + d2(maintenant.getDate());
  ok('la date est celle d’aujourd’hui, en heure locale',
    nomFichier.includes('-' + jourAttendu + '-'), jourAttendu);

  // Deux noms se rangent dans l'ordre où ils ont été produits.
  const plusTot = nomFichier.replace(/-(\d{4})\.zip$/, '-0000.zip');
  ok('un tri alphabétique donne l’ordre chronologique',
    plusTot < nomFichier || /-0000\.zip$/.test(nomFichier), plusTot + ' < ' + nomFichier);
  const taille = fs.statSync(archive).size;
  // l'image de test est un aplat, donc tres compressible : le seuil est bas
  ok("elle emporte bien les images", taille > 20000, Math.round(taille / 1024) + ' Ko');
  const { readZip } = await import(SRC + '/lib/zip.js');
  const entrees = readZip(new Uint8Array(fs.readFileSync(archive)));
  const noms = entrees.map((e) => e.name);
  ok('elle contient donnees.json', noms.includes('donnees.json'));
  ok('elle contient les 2 photos et leurs vignettes', noms.filter((n) => /^photos\/.+\.jpg$/.test(n)).length === 4, noms.filter((n) => n !== 'donnees.json').join(', '));
  ok('les images sont bien des JPEG', entrees.filter((e) => /\.jpg$/.test(e.name)).every((e) => e.data[0] === 0xFF && e.data[1] === 0xD8));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 5. restauration de l'archive ----------
console.log('\n--- 5. Restauration');
{
  // appareil « neuf » : aucune donnée, aucune photo
  const { page, errs, ctx } = await ouvreSansSeed(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS, activites: {} }));
  ok('appareil de départ sans photo', (await photosEnBase(page)).length === 0);
  page.on('dialog', (d) => d.accept());
  await page.setInputFiles('input[type="file"][accept*="zip"]', archive);
  await page.waitForTimeout(2500);
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  const enBase = await photosEnBase(page);
  ok('les 2 photos sont restaurées', enBase.length === 2, enBase.length + ' photo(s)');
  const st = await stock(page);
  ok("l'activité et ses photos sont restaurées", (st.activites.lea?.[0]?.photos || []).length === 2, JSON.stringify(st.activites.lea?.[0]?.photos));
  ok('les identifiants concordent', (st.activites.lea?.[0]?.photos || []).every((id) => enBase.some((p) => p.id === id)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 6. compatibilité avec les anciennes sauvegardes .json ----------
console.log('\n--- 6. Ancienne sauvegarde .json');
{
  const ancien = { onboarded: true, isDemo: false, screen: 'reglages', amNom: 'Nadia', enfants: [], saisie: {}, paye: {}, reglages: { taux: 4.2, major: 25, entretien: 3.5, midi: 4.5, gouter: 1.5, km: 0.32 } };
  const f = path.join(DL, 'ancienne-sauvegarde.json');
  fs.writeFileSync(f, JSON.stringify(ancien));
  const { page, errs, ctx } = await ouvreSansSeed(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  page.on('dialog', (d) => d.accept());
  await page.setInputFiles('input[type="file"][accept*="zip"]', f);
  await page.waitForTimeout(2000);
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  const st = await stock(page);
  ok('une sauvegarde .json est toujours acceptée', st.reglages.taux === 4.2, 'taux=' + st.reglages.taux);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 7. ménage des photos orphelines ----------
console.log('\n--- 7. Photos orphelines');
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, ctx } = await ouvre(s);
  await deposer(page, await fabriquerJpeg(page));
  ok('une photo en base', (await photosEnBase(page)).length === 1);
  // on efface l'activité qui la référence, sans passer par l'interface
  const st = await stock(page);
  st.activites = {};
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(st));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2500);
  ok("l'image orpheline est effacée au démarrage suivant", (await photosEnBase(page)).length === 0);
  await ctx.close();
}

// ---------- 8. les photos survivent à un rechargement ----------
// Régression : le ménage des orphelines lisait l'état AVANT que les données
// relues du stockage soient appliquées (setState est asynchrone) et effaçait
// donc toutes les photos à chaque ouverture.
console.log('\n--- 8. Rechargement de l\'application');
{
  const s = base(); s.activites = { lea: [{ ...UNE_ACTIVITE }] }; s.selAct = 'a1';
  const { page, errs, ctx } = await ouvreSansSeed(s);
  await deposer(page, await fabriquerJpeg(page));
  ok('photo ajoutée', (await photosEnBase(page)).length === 1);
  for (let i = 1; i <= 3; i++) {
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1200);
    ok('toujours là après ' + i + ' rechargement' + (i > 1 ? 's' : ''), (await photosEnBase(page)).length === 1);
  }
  ok("la vignette se réaffiche après rechargement", await page.locator('img').count() >= 1);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
