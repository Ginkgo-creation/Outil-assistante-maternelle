// La forme de l'application : téléphone ou ordinateur (§5.15).
//
// L'application a été dessinée pour un téléphone : une colonne de 560 px et
// une barre de navigation sous le pouce. Sur un écran d'ordinateur, cette
// barre est un réflexe de téléphone et la colonne laisse les trois quarts de
// la surface vides. La forme « ordinateur » élargit la coquille et déplace la
// navigation sur le côté.
//
// ⚠️ Ce que cette suite garde avant tout : **la forme téléphone ne bouge
// pas**. C'est elle que mesurent les suites 9 (texte identique), 24
// (contraste), 34 (accessibilité) et 36 (largeur réduite) ; si le nouveau
// cadre la déplaçait d'un pixel, quatre suites tomberaient d'un coup — ou,
// bien pire, resteraient vertes en mesurant autre chose.
//
// ⚠️ Le piège de la détection : **la largeur ne suffit pas**. Un iPhone
// couché fait 932 px de large et passerait le seuil. C'est `pointer: fine`
// qui distingue une souris d'un doigt, et le contrôle 3 le vérifie sur un
// téléphone couché ET sur une tablette de 1024 px.
//
// ⚠️ Le contrôle central reste celui de tout le projet : **aucun montant ne
// bouge**. Ici, il prend une forme plus forte qu'ailleurs — le TEXTE de
// chaque écran doit être identique mot pour mot d'une forme à l'autre. Seule
// la disposition change, donc rien de ce qui est écrit ne peut différer.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const {
  AFFICHAGE_AUTO, AFFICHAGE_PC, AFFICHAGE_TELEPHONE,
  RAIL_LARGE, RAIL_COMPACT, LARGEUR_PC, LARGEUR_TELEPHONE,
} = await import(SRC + '/data/affichage.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const browser = await chromium.launch();

const BUREAU = { viewport: { width: 1280, height: 800 } };
const TELEPHONE = { viewport: { width: 390, height: 844 } };
// ⚠️ `hasTouch` + `isMobile` font répondre `pointer: coarse` à Chromium,
// c'est-à-dire exactement ce que répond un vrai téléphone. Vérifié.
const TEL_COUCHE = { viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true };
const TABLETTE = { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true };

const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'dashboard', ...extra,
});

async function ouvre(etat, opts = TELEPHONE) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  // ⚠️ On ATTEND une condition, on ne dort pas un temps fixe. La partie 5
  // compare le texte de deux pages chargées séparément : sous charge — les
  // trente-neuf suites à la file — un délai forfaitaire laisse parfois l'une
  // des deux à moitié rendue, et le contrôle échoue en annonçant un écart qui
  // n'existe pas. L'écran d'ouverture dure 1800 ms puis 350 ms de fondu ; sa
  // disparition est le signal que l'application est prête.
  await page.waitForFunction(() => !document.querySelector('.am-splash')
    && document.querySelector('.om-screen')
    && document.querySelector('.om-screen').innerText.trim().length > 0,
  null, { timeout: 15000 });
  await page.waitForTimeout(250);
  return { ctx, page, errs };
}

/** Ce que la coquille montre : la forme, ses dimensions, sa navigation. */
const forme = (p) => p.evaluate(() => {
  const shell = document.querySelector('#root > div');
  const rail = document.querySelector('[role="navigation"]');
  const barre = document.querySelector('.om-nav-label');
  const zone = document.querySelector('.om-screen');
  return {
    pc: !!shell && shell.classList.contains('om-pc'),
    largeur: shell ? Math.round(shell.getBoundingClientRect().width) : null,
    plafond: shell ? getComputedStyle(shell).maxWidth : null,
    rail: rail ? Math.round(rail.getBoundingClientRect().width) : null,
    // La barre du bas se reconnaît à ses libellés, qui n'existent nulle part
    // ailleurs ; le rail, à son rôle de navigation.
    barreBas: !!barre,
    debordement: zone ? zone.scrollWidth - zone.clientWidth : null,
  };
});

/** Le texte du CONTENU seul — sans la navigation, qui diffère par nature. */
const texteEcran = (p) => p.evaluate(() => document.querySelector('.om-screen').innerText
  .replace(/\s+/g, ' ').trim());

const donnees = (p) => p.evaluate(() => localStorage.getItem('am_outil_v3'));

/** Où se trouve le titre « Affichage » dans le défilement des Réglages. */
const placeDuReglage = (p) => p.evaluate(() => {
  const z = document.querySelector('.om-screen');
  const t = [...z.querySelectorAll('div')]
    .find((d) => d.textContent.trim() === 'Affichage' && d.style.textTransform === 'uppercase');
  if (!t) return null;
  return {
    y: Math.round(t.getBoundingClientRect().top + z.scrollTop - z.getBoundingClientRect().top),
    total: Math.round(z.scrollHeight),
    fenetre: Math.round(z.clientHeight),
  };
});

const cliquer = async (p, nom) => {
  await p.evaluate((n) => {
    const el = [...document.querySelectorAll('[role="button"]')]
      .find((x) => x.getAttribute('aria-label') === n);
    if (!el) throw new Error('cible introuvable : ' + n);
    el.click();
  }, nom);
  await p.waitForTimeout(700);
};

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. le défaut ne change RIEN ----------
console.log('\n--- 1. Sur un téléphone, rien n’a bougé');
{
  const { ctx, page, errs } = await ouvre(base(), TELEPHONE);
  const f = await forme(page);
  ok('la forme téléphone s’applique', !f.pc);
  ok('la coquille garde son plafond de 560 px', f.plafond === LARGEUR_TELEPHONE + 'px',
    f.plafond + ' (large de ' + f.largeur + ' px dans une fenêtre de 390)');
  ok('la barre du bas est là', f.barreBas);
  ok('aucune barre latérale', f.rail === null);
  ok('rien ne déborde', f.debordement === 0, f.debordement + ' px');
  ok('le réglage livré est « automatique »',
    (await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).affichage))
      === AFFICHAGE_AUTO);
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 2. la détection ----------
console.log('\n--- 2. Sur un ordinateur, la forme change d’elle-même');
{
  const { ctx, page, errs } = await ouvre(base(), BUREAU);
  const f = await forme(page);
  ok('la forme ordinateur s’applique', f.pc);
  ok('la coquille s’élargit', f.plafond === LARGEUR_PC + 'px' && f.largeur === LARGEUR_PC,
    f.largeur + ' px');
  ok('la barre latérale est là, libellés compris', f.rail === RAIL_LARGE, f.rail + ' px');
  ok('la barre du bas a disparu', !f.barreBas, 'deux navigations vaudraient moins qu’une');
  ok('rien ne déborde', f.debordement === 0, f.debordement + ' px');
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 3. ⚠️ un écran large n’est pas un ordinateur ----------
console.log('\n--- 3. Un doigt n’est pas une souris');
for (const [nom, opts] of [['un téléphone couché (932 px)', TEL_COUCHE],
  ['une tablette (1024 px)', TABLETTE]]) {
  const { ctx, page } = await ouvre(base(), opts);
  const f = await forme(page);
  ok(nom + ' reste en forme téléphone', !f.pc && f.barreBas,
    'largeur ' + f.largeur + ' px — c’est `pointer: coarse` qui tranche');
  await ctx.close();
}

// ---------- 4. le réglage l’emporte, dans les deux sens ----------
console.log('\n--- 4. Le choix explicite prime sur la fenêtre');
{
  const { ctx, page } = await ouvre(base({ affichage: AFFICHAGE_TELEPHONE }), BUREAU);
  const f = await forme(page);
  ok('« Téléphone » imposé sur un grand écran', !f.pc && f.barreBas,
    'largeur ' + f.largeur + ' px');
  await ctx.close();
}
{
  const { ctx, page } = await ouvre(base({ affichage: AFFICHAGE_PC }), TELEPHONE);
  const f = await forme(page);
  ok('« Ordinateur » imposé sur un petit écran', f.pc && !f.barreBas);
  // ⚠️ 216 px de barre sur 390 px de fenêtre ne laisseraient rien au contenu.
  ok('la barre latérale se réduit à ses pictogrammes', f.rail === RAIL_COMPACT,
    f.rail + ' px');
  ok('et rien ne déborde pour autant', f.debordement === 0, f.debordement + ' px');
  const nommees = await page.evaluate(() => [...document.querySelectorAll('[role="navigation"] [role="button"]')]
    .map((el) => el.getAttribute('aria-label')));
  ok('les six onglets restent nommés sans leur libellé', nommees.length === 6
    && nommees.every((n) => n && n.length > 2), nommees.join(', '));
  await ctx.close();
}
{
  const { ctx, page } = await ouvre(base({ affichage: 'martien' }), BUREAU);
  ok('un code inconnu retombe sur l’automatique', (await forme(page)).pc,
    'et non sur une page blanche');
  await ctx.close();
}

// ---------- 5. ⚠️ aucun montant ne bouge ----------
console.log('\n--- 5. Le texte de chaque écran est identique d’une forme à l’autre');
{
  const ECRANS = ['dashboard', 'saisie', 'enfants', 'fiche', 'recapHome', 'recap',
    'pajemploi', 'conges', 'regularisation', 'impots', 'journee', 'observations'];
  for (const screen of ECRANS) {
    const a = await ouvre(base({ screen, selChild: 'lea', affichage: AFFICHAGE_TELEPHONE }), BUREAU);
    const b = await ouvre(base({ screen, selChild: 'lea', affichage: AFFICHAGE_PC }), BUREAU);
    const ta = await texteEcran(a.page);
    const tb = await texteEcran(b.page);
    const memeTexte = ta === tb;
    let ecart = '';
    if (!memeTexte) {
      const i = [...ta].findIndex((c, k) => c !== tb[k]);
      ecart = '« ' + ta.slice(Math.max(0, i - 30), i + 30) + ' » ≠ « '
        + tb.slice(Math.max(0, i - 30), i + 30) + ' »';
    }
    ok(screen + ' : mot pour mot', memeTexte, ecart || ta.length + ' caractères');
    await a.ctx.close();
    await b.ctx.close();
  }
}

// ---------- 6. le réglage se choisit, s’enregistre et ne touche à rien ----------
console.log('\n--- 6. Le réglage des Réglages');
{
  const { ctx, page, errs } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }), TELEPHONE);
  const avant = await donnees(page);
  // ⚠️ On vise le DÉTAIL de la ligne, pas son nom : l'emoji de la pastille
  // ouvre le texte de la cible, et « Téléphone » est aussi un libellé de champ
  // plus haut dans l'écran.
  const choisir = async (detail) => {
    await page.evaluate((d) => {
      const el = [...document.querySelectorAll('[role="button"]')]
        .find((x) => x.innerText.includes(d));
      if (!el) throw new Error('ligne introuvable : ' + d);
      el.click();
    }, detail);
    await page.waitForTimeout(600);
  };
  await choisir('deux fois plus large');
  ok('choisir « Ordinateur » applique la forme aussitôt', (await forme(page)).pc);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 15000 });
  await page.waitForTimeout(250);
  ok('et le choix survit au rechargement', (await forme(page)).pc);

  const apres = await donnees(page);
  const sansForme = (s) => { const o = JSON.parse(s); delete o.affichage; return JSON.stringify(o); };
  ok('rien d’autre n’a été touché dans les données', sansForme(avant) === sansForme(apres));

  await choisir('sous le pouce');
  ok('« Téléphone » revient en arrière', !(await forme(page)).pc);
  await choisir('Suit la fenêtre');
  ok('« Automatique » rend la main à la fenêtre', !(await forme(page)).pc,
    'la fenêtre fait 390 px');
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 6 bis. ⚠️ un réglage qu'on ne trouve pas n'existe pas ----------
console.log('\n--- 6 bis. Le réglage se trouve sans chercher');
// ⚠️ Ce contrôle est né d'un vrai raté : posé près du thème de saison, le bloc
// tombait à 4 120 px d'un écran qui en fait 5 674 — au cinquième écran de
// défilement. Il y était, et on ne le trouvait pas. Il est remonté juste après
// la carte d'identité ; ce contrôle garde ce placement.
for (const [nom, opts] of [['téléphone', TELEPHONE], ['ordinateur', BUREAU]]) {
  const { ctx, page } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }), opts);
  const r = await placeDuReglage(page);
  ok('forme ' + nom + ' : le bloc existe', r !== null);
  if (r) {
    ok('  et il est sur le PREMIER écran, sans défiler', r.y < r.fenetre,
      r.y + ' px sur ' + r.total + ' px de défilement (fenêtre ' + r.fenetre + ' px)');
  }
  await ctx.close();
}

// ---------- 6 ter. basculer à chaud depuis un grand écran ----------
console.log('\n--- 6 ter. Depuis un ordinateur, revenir à la forme téléphone');
{
  // Le cas le plus courant : on est sur un PC et l'on veut imposer l'une ou
  // l'autre forme. La partie 6 le fait depuis une fenêtre de 390 px ; ici la
  // barre latérale est présente au moment du clic, et la barre du bas doit
  // apparaître à sa place sans rechargement.
  const { ctx, page, errs } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }), BUREAU);
  ok('on part bien de la forme ordinateur', (await forme(page)).pc);
  const choisir = async (detail) => {
    await page.evaluate((d) => {
      const el = [...document.querySelectorAll('[role="button"]')]
        .find((x) => x.innerText.includes(d));
      if (!el) throw new Error('ligne introuvable : ' + d);
      el.click();
    }, detail);
    await page.waitForTimeout(600);
  };
  await choisir('sous le pouce');
  const f = await forme(page);
  ok('« Téléphone » s’applique aussitôt, sans recharger', !f.pc);
  ok('  la barre latérale a cédé la place à la barre du bas', f.rail === null && f.barreBas);
  ok('  et la coquille est revenue à 560 px', f.plafond === LARGEUR_TELEPHONE + 'px', f.plafond);
  await choisir('deux fois plus large');
  ok('« Ordinateur » y ramène', (await forme(page)).pc);
  await choisir('Suit la fenêtre');
  ok('« Automatique » rend la main à la fenêtre, qui fait 1280 px',
    (await forme(page)).pc);
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 7. la barre latérale mène partout ----------
console.log('\n--- 7. Les six onglets du côté mènent où il faut');
{
  const { ctx, page, errs } = await ouvre(base(), BUREAU);
  const attendus = [['Saisie', 'saisie'], ['Enfants', 'enfants'], ['Observations', 'observations'],
    ['Récap', 'recapHome'], ['Réglages', 'reglages'], ['Accueil', 'dashboard']];
  for (const [libelle, screen] of attendus) {
    await cliquer(page, libelle);
    const vu = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).screen);
    ok(libelle + ' ouvre « ' + screen + ' »', vu === screen, 'vu : ' + vu);
    const courant = await page.evaluate((n) => {
      const el = [...document.querySelectorAll('[role="navigation"] [role="button"]')]
        .find((x) => x.getAttribute('aria-label') === n);
      return el ? el.getAttribute('aria-current') : null;
    }, libelle);
    ok('  et se marque comme la page courante', courant === 'page', String(courant));
  }
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 8. la barre latérale est atteignable, nommée, lisible ----------
console.log('\n--- 8. La barre latérale au clavier et au lecteur d’écran');
{
  const { ctx, page } = await ouvre(base(), BUREAU);
  const cibles = await page.evaluate(() => {
    const rail = document.querySelector('[role="navigation"]');
    return [...rail.querySelectorAll('[role="button"]')].map((el) => ({
      nom: el.getAttribute('aria-label'),
      tab: el.getAttribute('tabindex'),
      pointeur: getComputedStyle(el).cursor,
    }));
  });
  ok('six cibles', cibles.length === 6, String(cibles.length));
  ok('toutes nommées', cibles.every((c) => c.nom && c.nom.trim()),
    cibles.map((c) => c.nom).join(', '));
  ok('toutes atteignables au clavier', cibles.every((c) => c.tab === '0'));
  ok('toutes reconnaissables au pointeur', cibles.every((c) => c.pointeur === 'pointer'));
  ok('la barre se déclare comme une navigation',
    (await page.evaluate(() => document.querySelector('[role="navigation"]')
      .getAttribute('aria-label'))) === 'Navigation principale');

  // ⚠️ Le contraste se mesure dans le navigateur, jamais dans le code source
  // (§5.8). Le fond de la barre est translucide : on le compose sur le fond
  // de la coquille avant de comparer.
  const pires = await page.evaluate(() => {
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const lire = (s) => {
      const n = (s.match(/[\d.]+/g) || []).map(Number);
      return [n[0] || 0, n[1] || 0, n[2] || 0, n.length > 3 ? n[3] : 1];
    };
    const poser = (d, f) => [0, 1, 2].map((i) => d[3] * d[i] + (1 - d[3]) * f[i]);
    const ratio = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    const shell = lire(getComputedStyle(document.querySelector('#root > div')).backgroundColor);
    const rail = document.querySelector('[role="navigation"]');
    const fondRail = poser(lire(getComputedStyle(rail).backgroundColor), shell);
    const out = [];
    for (const el of rail.querySelectorAll('span')) {
      const t = el.textContent.trim();
      // Les emoji n'obéissent pas à `color` : mesurer leur contraste n'a
      // aucun sens (§5.8).
      if (!t || !/[A-Za-zÀ-ÿ]/.test(t)) continue;
      let fond = fondRail;
      const p = el.closest('[role="button"]');
      if (p) {
        const c = lire(getComputedStyle(p).backgroundColor);
        if (c[3] > 0) fond = poser(c, fondRail);
      }
      out.push({ texte: t, ratio: +ratio(lire(getComputedStyle(el).color), fond).toFixed(2) });
    }
    return out;
  });
  const sous = pires.filter((x) => x.ratio < 4.5);
  ok('tous les libellés au seuil AA', sous.length === 0,
    sous.length ? sous.map((x) => x.texte + ' ' + x.ratio + ':1').join(', ')
      : pires.length + ' textes, pire ' + Math.min(...pires.map((x) => x.ratio)) + ':1');
  await ctx.close();
}

// ---------- 9. les feuilles restent des feuilles ----------
console.log('\n--- 9. Une feuille étalée sur 1080 px n’est plus une feuille');
{
  // Le sélecteur de semaine n'a pas de nom accessible propre — il porte son
  // texte (§5.8 bis) — mais `pickerOpen` se rétablit depuis les données
  // enregistrées, comme s'en sert déjà la suite 34.
  const { ctx, page } = await ouvre(base({ screen: 'saisie', pickerOpen: true }), BUREAU);
  const f = await page.evaluate(() => {
    const el = document.querySelector('.om-feuille');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const shell = document.querySelector('#root > div').getBoundingClientRect();
    return {
      largeur: Math.round(r.width),
      // Centrée : autant de marge à gauche qu'à droite, à un pixel près.
      centree: Math.abs((r.left - shell.left) - (shell.right - r.right)) <= 1,
    };
  });
  ok('la feuille de semaine s’est ouverte', f !== null);
  if (f) {
    ok('elle garde une largeur de feuille', f.largeur <= LARGEUR_TELEPHONE, f.largeur + ' px');
    ok('et elle est centrée', f.centree);
  }
  await ctx.close();
}

// ---------- 10. redimensionner ne coûte ni la place ni une écriture ----------
console.log('\n--- 10. Tirer le bord de la fenêtre');
{
  const ctx = await browser.newContext(BUREAU);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d),
    JSON.stringify(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS })));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 15000 });
  await page.waitForTimeout(250);
  ok('on part de la forme ordinateur', (await forme(page)).pc);

  await page.evaluate(() => { document.querySelector('.om-screen').scrollTop = 900; });
  await page.waitForTimeout(300);
  const place = await page.evaluate(() => Math.round(document.querySelector('.om-screen').scrollTop));
  const avant = await donnees(page);

  await page.setViewportSize({ width: 500, height: 800 });
  await page.waitForTimeout(600);
  ok('rétrécir repasse en forme téléphone, sans recharger', !(await forme(page)).pc);
  // ⚠️ `forceUpdate` et non `setState` : redimensionner ne doit ni écrire dans
  // le stockage, ni remettre le défilement en haut (§5.6 ter).
  ok('rien n’a été écrit dans le stockage', (await donnees(page)) === avant);
  const apres = await page.evaluate(() => Math.round(document.querySelector('.om-screen').scrollTop));
  ok('on n’est pas renvoyé en haut de l’écran', apres > 0,
    place + ' px avant, ' + apres + ' px après');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(600);
  ok('élargir y revient', (await forme(page)).pc);
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? '✓ tout est conforme' : '✗ ' + ko + ' contrôle(s) en échec'));
process.exit(ko === 0 ? 0 : 1);
