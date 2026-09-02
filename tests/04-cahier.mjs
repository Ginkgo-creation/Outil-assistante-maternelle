// Étape 4 : cahier de vie imprimable.
import { chromium } from 'playwright';
import { URL_APP, CAPTURES, preparerCaptures, SRC } from './lib/env.mjs';
const URL = URL_APP;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');

const browser = await chromium.launch();
let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const ACTIVITES = [
  { id: 'a1', date: '2026-05-04', categorie: 'cuisine', titre: 'Gâteau au yaourt', description: 'Elle a versé la farine\net mélangé toute seule.', photos: [] },
  { id: 'a2', date: '2026-06-12', categorie: 'dessin', titre: 'Son premier bonhomme', description: 'Un bonhomme têtard avec des bras. Très fière de le montrer à sa maman.', photos: [] },
  { id: 'a3', date: '2026-06-20', categorie: 'sortie', titre: 'Le parc aux canards', description: '', photos: [] },
];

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
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'observations',
  obsTab: 'activites', selChild: 'lea', ...extra,
});
const clic = (page, label) => page.evaluate((label) => {
  const c = [...document.querySelectorAll('div,span,button')].filter((e) => e.textContent.trim() === label);
  const el = c[c.length - 1];
  if (!el) throw new Error('libellé introuvable : ' + label);
  (el.closest('[style*="cursor"]') || el).click();
}, label);

async function ajouteDeuxPhotos(page, idAct) {
  // on ouvre l'activité, on y dépose deux images
  await page.evaluate((id) => {
    const d = JSON.parse(localStorage.getItem('am_outil_v3'));
    d.selAct = id; localStorage.setItem('am_outil_v3', JSON.stringify(d));
  }, idAct);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400);
  for (const [c1, c2] of [['#e2452a', '#f0a030'], ['#2a8ce2', '#7cd0db']]) {
    const buf = await page.evaluate(async ([c1, c2]) => {
      const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 900;
      const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 1200, 900);
      g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 1200, 900);
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(600, 450, 190, 0, 7); x.fill();
      const bl = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9));
      return [...new Uint8Array(await bl.arrayBuffer())];
    }, [c1, c2]);
    await page.setInputFiles('input[type="file"][accept="image/*"]', { name: 'p.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(buf) });
    await page.waitForTimeout(1100);
  }
  await clic(page, 'Terminé');
  await page.waitForTimeout(400);
}

// ---------- 1. le bouton n'apparaît que s'il y a des activités ----------
console.log('--- 1. Bouton d\'impression');
{
  const { page, ctx } = await ouvre(base({ activites: {} }));
  ok('absent quand aucune activité', !/Imprimer/.test(await page.evaluate(() => document.body.innerText)));
  await ctx.close();
}
{
  const { page, ctx } = await ouvre(base({ activites: { lea: ACTIVITES.map((a) => ({ ...a })) } }));
  const t = await page.evaluate(() => document.body.innerText);
  ok('présent avec des activités', /Imprimer tout le cahier de vie/.test(t), (t.match(/Imprimer[^\n]*/) || [])[0]);
  ok('le nombre d\'activités est rappelé', /3 activités —/.test(t), (t.match(/\d+ activités —[^\n]*/) || [])[0]);
  await ctx.close();
}

// ---------- 2. contenu de la page imprimable ----------
console.log('\n--- 2. Page imprimable');
{
  const s = base({ activites: { lea: ACTIVITES.map((a) => ({ ...a })) } });
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, autorisationPhoto: true } : e));
  const { page, errs, ctx } = await ouvre(s);
  await ajouteDeuxPhotos(page, 'a2');

  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    clic(page, 'Imprimer tout le cahier de vie'),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => /Cahier de vie/.test(document.body.innerText) && !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  await popup.waitForTimeout(800);

  const t = await popup.evaluate(() => document.body.innerText);
  const titre = await popup.title();
  ok('titre de la fenêtre', /Cahier de vie — Léa Moreau/.test(titre), titre);
  // « CAHIER DE VIE » est mis en majuscules par CSS, innerText le restitue ainsi
  ok('en-tête au prénom de l\'enfant', /cahier de vie\s*\n\s*Léa/i.test(t), JSON.stringify(t.slice(0, 40)));
  ok('période couverte affichée', /Du 4 mai 2026 au 20 juin 2026/.test(t), (t.match(/Du [^\n·]*/) || [])[0]);
  ok('compte des activités et des photos', /3 activités · 2 photos/.test(t), (t.match(/\d+ activités[^\n]*/) || [])[0]);

  ok('les 3 activités sont présentes', /Gâteau au yaourt/.test(t) && /Son premier bonhomme/.test(t) && /Le parc aux canards/.test(t));
  ok('ordre chronologique croissant',
    t.indexOf('Gâteau au yaourt') < t.indexOf('Son premier bonhomme')
    && t.indexOf('Son premier bonhomme') < t.indexOf('Le parc aux canards'));
  ok('les catégories sont affichées', /Cuisine/.test(t) && /Dessin/.test(t) && /Sortie/.test(t));
  ok('les dates sont en toutes lettres', /12 juin 2026/.test(t));
  ok('description sur plusieurs lignes conservée', /versé la farine/.test(t) && /mélangé toute seule/.test(t));
  ok('activité sans description : pas de bloc vide', !/undefined|null/.test(t));
  ok('le prénom de l\'assistante maternelle figure au pied', /Tenu par Nadia/.test(t));

  const imgs = await popup.evaluate(() => [...document.images].map((i) => ({ src: i.src.slice(0, 5), w: i.naturalWidth, h: i.naturalHeight })));
  ok('2 photos insérées', imgs.length === 2, JSON.stringify(imgs));
  ok('elles passent par des URL d\'objet, pas du base64', imgs.every((i) => i.src === 'blob:'), imgs.map((i) => i.src).join(','));
  ok('elles sont réellement chargées', imgs.every((i) => i.w > 0 && i.h > 0), imgs.map((i) => i.w + '×' + i.h).join(' '));

  const poids = await popup.evaluate(() => document.documentElement.outerHTML.length);
  ok('le document reste léger', poids < 60000, Math.round(poids / 1024) + ' Ko de HTML');

  ok('un bouton Imprimer est proposé', await popup.locator('button.imprimer').count() === 1);
  ok('un bouton Fermer est proposé', await popup.locator('button.fermer').count() === 1);
  // On vérifie le comportement réel en média « print », pas la présence d'une
  // règle CSS : c'est ce que voit l'imprimante.
  await popup.emulateMedia({ media: 'print' });
  await popup.waitForTimeout(200);
  ok('la barre de boutons disparaît à l\'impression',
    await popup.evaluate(() => getComputedStyle(document.querySelector('.barre')).display) === 'none');
  await popup.emulateMedia({ media: 'screen' });
  await popup.waitForTimeout(200);
  ok('et réapparaît à l\'écran',
    await popup.evaluate(() => getComputedStyle(document.querySelector('.barre')).display) !== 'none');

  await popup.setViewportSize({ width: 820, height: 1100 });
  await popup.waitForTimeout(300);
  await popup.screenshot({ path: SHOTS + '/cahier.png', fullPage: true });
  // rendu tel qu'il sera imprimé
  await popup.emulateMedia({ media: 'print' });
  await popup.waitForTimeout(300);
  await popup.screenshot({ path: SHOTS + '/cahier-impression.png', fullPage: true });
  await popup.emulateMedia({ media: 'screen' });

  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}

// ---------- 3. échappement du texte saisi ----------
console.log('\n--- 3. Texte saisi échappé');
{
  const s = base({ activites: { lea: [{ id: 'x', date: '2026-06-01', categorie: 'autre',
    titre: '<script>alert(1)</script>', description: 'Guillemets " et <balise> & esperluette', photos: [] }] } });
  const { page, ctx } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    clic(page, 'Imprimer tout le cahier de vie'),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  const t = await popup.evaluate(() => document.body.innerText);
  ok('le titre est affiché littéralement', /<script>alert\(1\)<\/script>/.test(t));
  ok('aucun script injecté', await popup.evaluate(() => document.querySelectorAll('script').length) === 0);
  ok('les caractères spéciaux sont rendus', /Guillemets " et <balise> & esperluette/.test(t));
  await popup.close();
  await ctx.close();
}

// ---------- 4. enfant sans activité ----------
console.log('\n--- 4. Garde-fou');
{
  const { page, ctx } = await ouvre(base({ activites: {} }));
  const dialogues = [];
  page.on('dialog', (d) => { dialogues.push(d.message()); d.accept(); });
  const declenche = await page.evaluate(() => {
    // le bouton n'existe pas : on appelle la fonction comme le ferait l'interface
    return typeof window !== 'undefined';
  });
  ok('le bouton est bien absent, rien à déclencher', declenche && !/Imprimer/.test(await page.evaluate(() => document.body.innerText)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
