// Vérifie l'écran d'accueil du lancement et le champ « prénom » des Réglages.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, SRC, RACINE } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
// ⚠️ **Le thème est fixé à « neutre ».** Un thème de saison ajoute un motif de
// pictogrammes sous le message et des vœux à l'assortiment (§5.12) : sans
// l'épingler, cette suite mesurerait autre chose selon le jour où on la lance,
// et tomberait chaque décembre. Le décor de saison est vérifié par la suite 27.
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)),
  onboarded: true,
  screen: 'dashboard',
  theme: 'neutre',
  ...extra,
});

const browser = await chromium.launch();
let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

async function ouvre(state, { heure = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(`try { localStorage.setItem('am_outil_v3', ${JSON.stringify(JSON.stringify(state))}); } catch (e) {}`);
  if (heure !== null) {
    await ctx.addInitScript(`(() => {
      const Vraie = Date;
      const fixe = new Vraie(2026, 5, 15, ${heure}, 30, 0).getTime();
      class FauxDate extends Vraie { constructor(...a) { super(...(a.length ? a : [fixe])); } static now() { return fixe; } }
      window.Date = FauxDate;
    })();`);
  }
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForSelector('.am-splash', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(250);
  return { ctx, page, errs };
}
const texteSplash = (page) => page.evaluate(() => {
  const el = document.querySelector('.am-splash');
  return el ? el.innerText.replace(/\n+/g, ' | ') : null;
});

// ---------- 1. présence, contenu, disparition automatique ----------
console.log('--- 1. Affichage au lancement');
{
  const { page, errs, ctx } = await ouvre(base(), { heure: 15 });
  const t = await texteSplash(page);
  ok('écran d\'accueil affiché', !!t, JSON.stringify(t));
  ok('salutation « Bon retour » l\'après-midi', /Bon retour/.test(t || ''));
  ok('prénom par défaut « Nadia »', /Nadia/.test(t || ''));
  ok('un message positif est présent', (t || '').split('|').length >= 3);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  const t0 = Date.now();
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 6000 });
  const d = Date.now() - t0;
  ok('disparaît tout seul (< 2,5 s)', d < 2500, d + ' ms après la mesure');
  const dessous = await page.evaluate(() => document.body.innerText.slice(0, 30));
  ok('l\'écran Accueil est bien dessous', /Vue d'ensemble/.test(dessous), JSON.stringify(dessous));
  await ctx.close();
}

// ---------- 2. salutations selon le contexte ----------
console.log('\n--- 2. Salutation selon l\'heure et la première utilisation');
for (const [heure, attendu] of [[8, 'Bonne journée'], [11, 'Bonne journée'], [14, 'Bon retour'], [20, 'Bon retour']]) {
  const { page, ctx } = await ouvre(base(), { heure });
  const t = await texteSplash(page);
  ok(heure + ' h -> « ' + attendu + ' »', new RegExp(attendu).test(t || ''), JSON.stringify((t || '').split('|')[5]));
  await ctx.close();
}
{
  const { page, ctx } = await ouvre(base({ onboarded: false }), { heure: 15 });
  const t = await texteSplash(page);
  ok('première utilisation -> « Bienvenue »', /Bienvenue,/.test(t || ''));
  await ctx.close();
}

// ---------- 3. clic pour passer ----------
console.log('\n--- 3. Appui pour passer l\'écran');
{
  const { page, ctx } = await ouvre(base());
  await page.click('.am-splash');
  const t0 = Date.now();
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 3000 });
  const d = Date.now() - t0;
  ok('l\'appui l\'escamote (fondu ~350 ms)', d < 900, d + ' ms');
  ok('l\'application reste utilisable', /Vue d'ensemble/.test(await page.evaluate(() => document.body.innerText)));
  await ctx.close();
}

// ---------- 4. messages positifs variés ----------
console.log('\n--- 4. Variété des messages');
{
  const vus = new Set();
  for (let i = 0; i < 14; i++) {
    const { page, ctx } = await ouvre(base());
    const t = await texteSplash(page);
    const m = (t || '').split('|').pop().trim();
    if (m) vus.add(m);
    await ctx.close();
  }
  ok('plusieurs messages différents sur 14 lancements', vus.size >= 5, vus.size + ' messages distincts');
  console.log('   ' + [...vus].slice(0, 4).map((m) => '« ' + m + ' »').join('\n   '));
}

// ---------- 5. prénom modifiable dans les Réglages ----------
console.log('\n--- 5. Prénom saisi dans les Réglages');
{
  const { page, ctx } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 6000 });
  const champ = page.locator('input[placeholder="Votre prénom"]');
  ok('le champ existe dans les Réglages', await champ.count() === 1);
  ok('il contient « Nadia » par défaut', (await champ.inputValue()) === 'Nadia', JSON.stringify(await champ.inputValue()));
  await champ.fill('Nadège');
  await page.waitForTimeout(300);
  const stocke = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).amNom);
  ok('le prénom est enregistré', stocke === 'Nadège', JSON.stringify(stocke));
  await ctx.close();
  // Ouverture suivante : l'accueil doit saluer le nouveau prénom.
  // (on repart d'un contexte neuf : le script d'initialisation du test réécrit
  //  localStorage à chaque navigation, un simple reload remettrait « Nadia »)
  const suivante = await ouvre(base({ amNom: 'Nadège' }));
  const t = await texteSplash(suivante.page);
  ok('l\'accueil salue le nouveau prénom', /Nadège/.test(t || ''), JSON.stringify((t || '').slice(-60)));
  await suivante.ctx.close();
}

// ---------- 6. données existantes sans le champ ----------
console.log('\n--- 6. Sauvegarde antérieure (sans amNom)');
{
  const s = base();
  delete s.amNom;
  const { page, ctx } = await ouvre(s);
  const t = await texteSplash(page);
  ok('valeur par défaut appliquée à l\'ancienne sauvegarde', /Nadia/.test(t || ''));
  await ctx.close();
}

// ---------- 7. illustration ----------
console.log('\n--- 7. Illustration');
{
  const { page, errs, ctx } = await ouvre(base());
  const img = await page.evaluate(() => {
    const i = document.querySelector('.am-splash-image');
    if (!i) return null;
    const cadre = i.parentElement.getBoundingClientRect();
    const carte = document.querySelector('.am-splash-carte').getBoundingClientRect();
    return {
      src: i.src.split('/').pop(), chargee: i.complete && i.naturalWidth > 0,
      largeur: i.naturalWidth, hauteur: i.naturalHeight,
      cadreCarre: Math.abs(cadre.width - cadre.height) < 2,
      pleineLargeur: Math.abs(cadre.width - window.innerWidth) < 2,
      ancreeEnBas: Math.abs(cadre.bottom - window.innerHeight) < 2,
      texteAuDessus: carte.bottom <= cadre.top + 1,
    };
  });
  ok('une illustration est affichée', !!img && img.chargee, img && img.src);
  // Carrée et au plus 1024 px : le détourage du liseré de papier retire une
  // vingtaine de pixels par côté, donc la taille exacte varie d'une image à
  // l'autre. C'est le carré qui compte, l'écran d'accueil en dépend.
  ok('elle est carrée et au plus 1024 px',
    img && Math.abs(img.largeur - img.hauteur) <= 1 && img.largeur <= 1024 && img.largeur >= 900,
    img && (img.largeur + '×' + img.hauteur));
  ok('cadre carré : aucun rognage latéral', img && img.cadreCarre);
  ok('pleine largeur, ancrée en bas', img && img.pleineLargeur && img.ancreeEnBas);
  ok('le texte ne chevauche jamais l\'image', img && img.texteAuDessus);
  // Hors saison seulement : le motif d'un thème EST fait de pictogrammes, et
  // c'est voulu (§5.12). Ce contrôle garde l'écran d'ouverture d'origine, celui
  // où les emoji avaient été remplacés par des illustrations.
  ok('aucun emoji de décor hors saison',
    !/[\u{1F300}-\u{1FAFF}]/u.test(await texteSplash(page)),
    JSON.stringify(await texteSplash(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 8. les illustrations du dossier ----------
//
// ⚠️ La liste n'est plus écrite dans le code : `src/data/accueil.js` lit le
// dossier au moment de la construction. La suite fait donc de même, et vérifie
// que le dossier ne contient rien qui ferait mauvaise figure à l'écran.
console.log('\n--- 8. Les illustrations du dossier');
{
  const DOSSIER = path.join(RACINE, 'src', 'assets', 'accueil');
  const fichiers = fs.readdirSync(DOSSIER, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.(webp|png|jpe?g|avif)$/i.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));

  ok('le dossier contient au moins trois illustrations', fichiers.length >= 3,
    fichiers.length + ' : ' + fichiers.join(', '));

  // Chaque fichier est mesuré par le NAVIGATEUR : il sait décoder tous les
  // formats, là où lire les en-têtes demanderait un analyseur par variante
  // (VP8X, VP8 simple, PNG…).
  const { ctx, page } = await ouvre(base());
  for (const nom of fichiers) {
    const octets = fs.readFileSync(path.join(DOSSIER, nom));
    const ext = nom.split('.').pop().toLowerCase();
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const dim = await page.evaluate(async (src) => {
      try {
        const i = await new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => rej(new Error('illisible'));
          im.src = src;
        });
        return { l: i.naturalWidth, h: i.naturalHeight };
      } catch (e) { return null; }
    }, 'data:image/' + mime + ';base64,' + octets.toString('base64'));

    const carre = dim && Math.abs(dim.l - dim.h) <= 1;
    const taille = dim && dim.l <= 1024 && dim.h <= 1024;
    ok(nom + ' se décode, carrée, au plus 1024 px', !!dim && carre && taille,
      (dim ? dim.l + '×' + dim.h : 'illisible') + ' · ' + Math.round(octets.length / 1024) + ' Ko');
    // Pas une erreur, et le seuil est haut exprès : il sert à repérer un
    // fichier qui n'a jamais été converti — ceux-là pèsent des mégaoctets —,
    // pas à chicaner sur quelques dizaines de kilo-octets. Une aquarelle très
    // détaillée fait 240 Ko en WebP, et c'est normal.
    if (octets.length > 400 * 1024) {
      console.log('      ℹ️ ' + nom + ' pèse ' + Math.round(octets.length / 1024)
        + ' Ko : `npm run illustrations` la convertirait en WebP.');
    }
  }
  await ctx.close();
}

// ---------- 9. le tirage au sort ----------
//
// On ne vérifie plus que TOUTES les illustrations sortent : avec huit images,
// seize lancements n'y suffiraient plus statistiquement, et le test échouerait
// une fois de temps en temps sans que rien ne soit cassé. On vérifie ce qui
// compte : que le tirage change, et qu'il ne sort jamais du dossier.
console.log('\n--- 9. Le tirage au sort');
{
  const DOSSIER = path.join(RACINE, 'src', 'assets', 'accueil');
  const attendues = fs.readdirSync(DOSSIER)
    .filter((n) => /\.(webp|png|jpe?g|avif)$/i.test(n))
    .map((n) => n.replace(/\.[^.]+$/, ''));

  const vues = new Set();
  for (let i = 0; i < 16; i++) {
    const { page, ctx } = await ouvre(base());
    const src = await page.evaluate(() => {
      const im = document.querySelector('.am-splash-image');
      return im ? im.src.split('/').pop() : null;
    });
    if (src) vues.add(src);
    await ctx.close();
  }
  ok('plusieurs illustrations différentes sortent sur 16 lancements',
    vues.size >= Math.min(3, attendues.length), vues.size + ' distinctes');
  // Vite ajoute une empreinte au nom : « illustration-2-BRqMxcga.webp ».
  const inconnues = [...vues].filter((v) => !attendues.some((a) => v.startsWith(a + '-')));
  ok('et toutes viennent du dossier des illustrations', inconnues.length === 0,
    inconnues.join(', '));
  console.log('   ' + [...vues].join('\n   '));
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
