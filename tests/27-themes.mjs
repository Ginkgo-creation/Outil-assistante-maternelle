// Thèmes saisonniers : le calendrier, les priorités, et ce qu'un thème ne
// doit jamais toucher.
//
// ⚠️ Ce que cette suite garde par-dessus tout : **un thème ne change que des
// fonds et du décor**. Il ne définit aucune encre, aucune couleur de sens, et
// ne déplace aucun montant. Trois contrôles s'en assurent, dont un qui compare
// les montants d'un thème à l'autre.
//
// Le calendrier se vérifie sans navigateur : Pâques et le Mardi gras sont
// mobiles et commandent trois thèmes, une erreur d'un jour les décalerait tous.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, SRC, RACINE } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { THEMES, THEME_NEUTRE, THEME_AUTO, paques, mardiGras } = await import(SRC + '/data/themes.js');
const { DESSINS, DESSINS_THEME, TRAIT } = await import(SRC + '/data/dessins.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
// La couleur attendue est LUE dans les données : recopier un hexadécimal ici
// le ferait dériver dès qu'une teinte change, comme cela vient d'arriver.
const enRgb = (hex) => 'rgb(' + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ') + ')';
const fr = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
const jour = (a, m, j) => new Date(a, m - 1, j);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
  // ⚠️ `logic/themes.js` doit rester chargeable hors navigateur : c'est
  // justement le calendrier qu'on vérifie ici sans écran. S'il importait
  // `data/accueil.js`, qui charge les illustrations WebP, il basculerait dans
  // HORS_NAVIGATEUR et cette suite ne pourrait plus rien mesurer.
  const app = creerApp(initialState);
  ok('le calendrier des thèmes se charge sans navigateur',
    typeof app.themeAuto === 'function' && typeof app.theme === 'function');
}

// ---------- 1. Pâques et le Mardi gras ----------
console.log('\n--- 1. Les dates mobiles');
{
  // Dimanches de Pâques connus. Une erreur ici décalerait Pâques ET le
  // carnaval, soit deux thèmes sur sept.
  const CONNUES = {
    2024: '31/03/2024', 2025: '20/04/2025', 2026: '05/04/2026',
    2027: '28/03/2027', 2028: '16/04/2028', 2029: '01/04/2029', 2030: '21/04/2030',
  };
  for (const [annee, attendu] of Object.entries(CONNUES)) {
    const p = paques(+annee);
    ok('Pâques ' + annee, fr(p) === attendu, fr(p) + (fr(p) === attendu ? '' : ' au lieu de ' + attendu));
  }
  ok('Pâques tombe toujours un dimanche',
    Object.keys(CONNUES).every((a) => paques(+a).getDay() === 0));
  // Mardi gras : 47 jours avant Pâques, donc toujours un mardi.
  ok('le Mardi gras est 47 jours avant Pâques',
    Object.keys(CONNUES).every((a) => Math.round((paques(+a) - mardiGras(+a)) / 86400000) === 47));
  ok('et tombe toujours un mardi',
    Object.keys(CONNUES).every((a) => mardiGras(+a).getDay() === 2),
    Object.keys(CONNUES).map((a) => fr(mardiGras(+a))).join(', '));
}

// ---------- 2. le calendrier, mois par mois ----------
console.log('\n--- 2. Le thème que la date impose');
{
  const app = creerApp(initialState);
  // Année 2026 : Pâques le 5 avril, Mardi gras le 17 février.
  const CAS = [
    [[2026, 1, 15], 'neutre', 'mi-janvier : rien à fêter'],
    [[2026, 2, 1], 'hiver', 'premier jour de la fenêtre d’hiver'],
    [[2026, 2, 17], 'carnaval', '⚠️ Mardi gras : le carnaval passe devant l’hiver'],
    [[2026, 2, 19], 'carnaval', 'deux jours après, encore le carnaval'],
    [[2026, 2, 20], 'hiver', 'puis l’hiver reprend'],
    [[2026, 3, 8], 'hiver', 'dernier jour de la fenêtre d’hiver'],
    [[2026, 3, 12], 'paques', 'Pâques commence 24 jours avant'],
    [[2026, 4, 5], 'paques', 'dimanche de Pâques'],
    [[2026, 4, 6], 'paques', 'lundi de Pâques'],
    [[2026, 4, 7], 'neutre', 'et c’est fini'],
    [[2026, 6, 20], 'neutre', 'juin : rien'],
    [[2026, 7, 5], 'ete', 'début de l’été'],
    [[2026, 8, 31], 'ete', '⚠️ dernier jour de l’été'],
    [[2026, 9, 1], 'rentree', '⚠️ la rentrée commence le lendemain, jamais avant'],
    [[2026, 9, 7], 'rentree', 'dernier jour de la rentrée'],
    [[2026, 9, 8], 'neutre', 'puis rien'],
    [[2026, 10, 15], 'halloween', 'début d’Halloween'],
    [[2026, 11, 1], 'halloween', 'dernier jour'],
    [[2026, 11, 2], 'neutre', 'novembre : rien'],
    [[2026, 12, 1], 'noel', 'Noël commence le 1ᵉʳ décembre'],
    [[2026, 12, 26], 'noel', 'dernier jour'],
    [[2026, 12, 27], 'neutre', 'et l’année se termine sans thème'],
  ];
  for (const [[a, m, j], attendu, pourquoi] of CAS) {
    const t = app.themeAuto(jour(a, m, j));
    ok(String(j).padStart(2, '0') + '/' + String(m).padStart(2, '0') + ' → ' + attendu,
      t.code === attendu, pourquoi + (t.code === attendu ? '' : '   OBTENU : ' + t.code));
  }
}

// ---------- 3. la rentrée ne tombe jamais dans les vacances ----------
console.log('\n--- 3. La rentrée et l’été ne se recouvrent jamais');
{
  const ete = THEMES.find((t) => t.code === 'ete');
  const rentree = THEMES.find((t) => t.code === 'rentree');
  for (const annee of [2026, 2027, 2028]) {
    const [, finEte] = ete.fenetre(annee);
    const [debutRentree] = rentree.fenetre(annee);
    ok('en ' + annee + ', la rentrée commence après l’été',
      debutRentree > finEte,
      'été jusqu’au ' + fr(finEte) + ', rentrée dès le ' + fr(debutRentree));
  }
}

// ---------- 4. les bornes se jugent à minuit, en heure locale ----------
console.log('\n--- 4. Les bornes sont locales, pas UTC');
{
  const app = creerApp(initialState);
  // ⚠️ Une fenêtre qui commence le 1ᵉʳ décembre doit s'ouvrir le 1ᵉʳ décembre
  // pour l'utilisatrice. `toISOString()` aurait donné la veille en début de
  // nuit l'été — le même piège que les transmissions et les sauvegardes.
  ok('le 30 novembre à 23 h 59, pas encore Noël',
    app.themeAuto(new Date(2026, 10, 30, 23, 59)).code === 'neutre');
  ok('le 1ᵉʳ décembre à 0 h 01, Noël',
    app.themeAuto(new Date(2026, 11, 1, 0, 1)).code === 'noel');
  ok('le 26 décembre à 23 h 59, encore Noël',
    app.themeAuto(new Date(2026, 11, 26, 23, 59)).code === 'noel');
  ok('le 27 décembre à 0 h 01, plus de thème',
    app.themeAuto(new Date(2026, 11, 27, 0, 1)).code === 'neutre');
}

// ---------- 5. le choix de l'utilisatrice ----------
console.log('\n--- 5. Le réglage prime sur la saison');
{
  const app = creerApp(initialState);
  ok('le réglage par défaut est l’automatique', app.themeChoisi() === THEME_AUTO,
    app.themeChoisi());
  const enJuin = new Date(2026, 5, 15);
  ok('en juin, l’automatique donne l’aspect habituel',
    app.theme(enJuin).code === 'neutre');

  app.setTheme('noel');
  ok('un thème fixé s’applique hors saison', app.theme(enJuin).code === 'noel');
  ok('et il est enregistré', app.state.theme === 'noel');

  app.setTheme('neutre');
  ok('« aspect habituel » débranche la saison',
    app.theme(new Date(2026, 11, 10)).code === 'neutre');

  app.setTheme(THEME_AUTO);
  ok('l’automatique revient', app.theme(new Date(2026, 11, 10)).code === 'noel');

  // Un thème retiré d'une version à l'autre ne doit pas casser l'écran.
  app.setTheme('carnaval-de-rio');
  ok('un code inconnu retombe sur l’automatique',
    app.theme(new Date(2026, 11, 10)).code === 'noel',
    'et non sur une page blanche');
}

// ---------- 6. la prochaine fenêtre ----------
console.log('\n--- 6. Quand chaque thème revient');
{
  const app = creerApp(initialState);
  const noel = THEMES.find((t) => t.code === 'noel');
  const enJuin = new Date(2026, 5, 15);
  const f = app.prochaineFenetre(noel, enJuin);
  ok('en juin, Noël revient en décembre', f && f.debut.getMonth() === 11 && !f.encours,
    f ? fr(f.debut) : 'aucune');
  const f2 = app.prochaineFenetre(noel, new Date(2026, 11, 10));
  ok('en décembre, la fenêtre est en cours', f2 && f2.encours === true);
  // Une fenêtre déjà passée cette année est reportée à l'an prochain.
  const halloween = THEMES.find((t) => t.code === 'halloween');
  const f3 = app.prochaineFenetre(halloween, new Date(2026, 11, 10));
  ok('une fenêtre passée est reportée à l’an prochain',
    f3 && f3.debut.getFullYear() === 2027, f3 ? fr(f3.debut) : 'aucune');
  ok('l’aspect habituel n’a pas de fenêtre',
    app.prochaineFenetre(THEME_NEUTRE) === null);
}

// ---------- 7. un thème ne définit que des fonds et du décor ----------
console.log('\n--- 7. Un thème ne peut pas toucher à une encre');
{
  // ⚠️ Le contrôle structurel : la liste des champs autorisés. Un thème qui
  // voudrait repeindre un texte ou une alerte devrait ajouter un champ, et ce
  // contrôle tomberait. C'est ce qui empêche la dérive.
  const AUTORISES = ['code', 'nom', 'emoji', 'fenetre', 'fondAppli', 'fondCreux',
    'fondAccueil', 'fondBandeau', 'motif', 'messages', 'bandeau'];
  for (const t of [...THEMES, THEME_NEUTRE]) {
    const intrus = Object.keys(t).filter((c) => !AUTORISES.includes(c));
    ok(t.code + ' ne déclare que des champs autorisés', intrus.length === 0, intrus.join(', '));
  }
  ok('aucun thème ne déclare de couleur de texte',
    ![...THEMES, THEME_NEUTRE].some((t) => JSON.stringify(t).includes('color')));
  ok('les huit thèmes ont un code unique',
    new Set([...THEMES, THEME_NEUTRE].map((t) => t.code)).size === THEMES.length + 1,
    THEMES.length + 1 + ' thèmes');
}

// ---------- 8. les fonds passent le seuil de contraste ----------
console.log('\n--- 8. Chaque fond de thème passe le seuil AA');
{
  // La mesure complète est faite dans le navigateur par la suite 24, sur tous
  // les thèmes. Ici, le contrôle rapide sur les encres qui se posent
  // directement sur le fond de l'application.
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const L = (h) => {
    const n = parseInt(h.slice(1), 16);
    return 0.2126 * lin(n >> 16 & 255) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255);
  };
  const R = (a, b) => {
    const x = L(a), y = L(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const ENCRES = ['#6B6580', '#3A3550', '#2B745C'];
  for (const t of [...THEMES, THEME_NEUTRE]) {
    for (const [quoi, fond] of [['fond', t.fondAppli], ['creux', t.fondCreux]]) {
      const pire = Math.min(...ENCRES.map((e) => R(e, fond)));
      ok(t.code + ' · ' + quoi + ' ' + fond, pire >= 4.5, pire.toFixed(2) + ':1');
    }
    // ⚠️ Le bandeau est franchement coloré, et il le peut parce qu'il porte
    // l'encre foncée et non le gris du reste. C'est cette encre-là qu'on
    // mesure : la vérifier avec le gris interdirait toute couleur franche.
    if (t.fondBandeau) {
      const r = R('#3A3550', t.fondBandeau);
      ok(t.code + ' · bandeau ' + t.fondBandeau, r >= 4.5, r.toFixed(2) + ':1');
    }
  }
}

// ---------- 8 bis. un thème doit se VOIR ----------
//
// ⚠️ La première version ne teintait les fonds que de 5 à 11 sur 255 : le thème
// était invisible, et l'usage l'a montré tout de suite. Ce contrôle fixe un
// plancher de visibilité, faute de quoi la même erreur se referait en silence.
console.log('\n--- 8 bis. Un thème se voit');
{
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const neutre = rgb(THEME_NEUTRE.fondAppli);
  for (const t of THEMES) {
    const ecart = Math.max(...rgb(t.fondBandeau).map((x, i) => Math.abs(x - neutre[i])));
    ok(t.code + ' : son bandeau se distingue du fond habituel', ecart >= 30,
      'écart de ' + ecart + ' sur 255');
  }
}

// ---------- 8 ter. les dessins de saison ----------
console.log('\n--- 8 ter. Les petits dessins');
{
  ok('chaque thème a trois dessins',
    THEMES.every((t) => (DESSINS_THEME[t.code] || []).length === 3),
    THEMES.map((t) => t.code + ':' + (DESSINS_THEME[t.code] || []).length).join(' '));
  ok('l’aspect habituel n’en a aucun', DESSINS_THEME[THEME_NEUTRE.code].length === 0);

  // Une clé qui ne correspond à rien afficherait un blanc sans le dire.
  const orphelines = Object.values(DESSINS_THEME).flat().filter((k) => !DESSINS[k]);
  ok('toutes les clés désignent un dessin existant', orphelines.length === 0,
    orphelines.join(', '));

  // Un dessin sans cadre ou sans trait ne se dessinerait pas.
  const bancals = Object.entries(DESSINS).filter(([, d]) =>
    !d.vb || !Array.isArray(d.t) || !d.t.length || d.t.some((x) => !x.d));
  ok('chaque dessin a un cadre et des traits', bancals.length === 0,
    bancals.map(([k]) => k).join(', '));
  ok('le contour commun est défini', /^#[0-9A-F]{6}$/i.test(TRAIT), TRAIT);

  // ⚠️ Aucun dessin ne sert à comprendre quelque chose : ils doivent rester
  // hors de portée d’un lecteur d’écran, sinon une citrouille serait annoncée
  // au milieu d’un montant à déclarer.
  const srcDessin = fs.readFileSync(path.join(RACINE, 'src', 'screens', 'Dessin.jsx'), 'utf8');
  ok('un dessin est masqué aux lecteurs d’écran', /aria-hidden="true"/.test(srcDessin));
}

// ---------- 9. aucun montant ne bouge ----------
console.log('\n--- 9. Un thème ne déplace aucun montant');
{
  const app = creerApp(initialState);
  const en = app.state.enfants[0];
  const reference = JSON.stringify(app.payBreakdown(en, '2026-06'));
  for (const t of [...THEMES, THEME_NEUTRE]) {
    app.setTheme(t.code);
    ok('avec le thème ' + t.code + ', le salaire du mois est identique',
      JSON.stringify(app.payBreakdown(en, '2026-06')) === reference);
  }
}

// ---------- 10. l'écran ----------
console.log('\n--- 10. À l’écran');
const browser = await chromium.launch();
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
  await page.waitForTimeout(700);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
const etat = (extra) => ({ ...JSON.parse(JSON.stringify(initialState)), onboarded: true, ...extra });

{
  const { ctx, page, errs } = await ouvre(etat({ screen: 'dashboard', theme: 'noel' }));
  const t = await txt(page);
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  ok('le bandeau de Noël s’affiche', /les yeux des enfants brillent/.test(t));
  const fond = await page.evaluate(() => {
    const el = document.querySelector('#root > div');
    return getComputedStyle(el).backgroundColor;
  });
  const attenduNoel = enRgb(THEMES.find((x) => x.code === 'noel').fondAppli);
  ok('le fond de l’application a pris la teinte du thème', fond === attenduNoel,
    fond + ' pour ' + attenduNoel + ' attendu');
  // L'espace des milliers est une espace fine insécable, pas une espace
  // ordinaire : on ne la compare pas caractère par caractère.
  //
  // Le total attendu est CALCULÉ, pas écrit en dur : il dépend du tarif
  // d'entretien livré par défaut, qui suit le minimum légal (2 339 € avec
  // 3,92 €, 2 341 € avec 3,96 € au 1er décembre 2026). Ce que garde ce
  // contrôle, c'est qu'un thème ne change rien — pas la valeur elle-même.
  const calc = creerApp(initialState);
  const total = Math.round(calc.state.enfants
    .reduce((x, en) => x + calc.payBreakdown(en, calc.state.selMonth).total, 0));
  const motif = new RegExp(String(total).replace(/\B(?=(\d{3})+$)/g, '\\s?') + '\\s?€');
  ok('les montants sont toujours là (' + total + ' €)', motif.test(t),
    t.match(/[\d\s\u202f\u00a0]+€/)?.[0]);
  await ctx.close();
}

{
  const { ctx, page } = await ouvre(etat({ screen: 'dashboard', theme: 'neutre' }));
  const t = await txt(page);
  ok('l’aspect habituel n’affiche aucun bandeau', !/les yeux des enfants brillent/.test(t));
  const fond = await page.evaluate(() => {
    const el = document.querySelector('#root > div');
    return getComputedStyle(el).backgroundColor;
  });
  ok('et garde le fond d’origine', fond === enRgb(THEME_NEUTRE.fondAppli), fond);
  await ctx.close();
}

{
  // Le sélecteur des Réglages.
  const { ctx, page } = await ouvre(etat({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  const t = await txt(page);
  ok('les Réglages proposent le thème de saison', /Thème de saison/i.test(t));
  ok('l’automatique est proposé et dit ce qu’il applique',
    /Automatique/.test(t) && /En ce moment/.test(t));
  for (const th of THEMES) {
    ok('le thème « ' + th.nom + ' » est listé', t.includes(th.nom));
  }
  ok('l’aspect habituel aussi', t.includes(THEME_NEUTRE.nom));
  ok('et la plage large des vacances est expliquée',
    /zone scolaire/.test(t) && /ambiance, pas un calendrier/.test(t));

  // Choisir un thème, et vérifier qu'il est retenu.
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Halloween').pop();
    let n = el;
    while (n && !/cursor:\s*pointer/.test(n.getAttribute('style') || '')) n = n.parentElement;
    n.click();
  });
  await page.waitForTimeout(500);
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).theme);
  ok('le choix est enregistré', enregistre === 'halloween', String(enregistre));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  const fond = await page.evaluate(() => {
    const el = document.querySelector('#root > div');
    return getComputedStyle(el).backgroundColor;
  });
  ok('et il survit au rechargement',
    fond === enRgb(THEMES.find((x) => x.code === 'halloween').fondAppli), fond);
  await ctx.close();
}

{
  // ⚠️ **Le contrôle qui rend la règle réelle : aucun dessin ne chevauche un
  // texte.** La suite 24 mesure le contraste d’un texte contre la couleur de
  // son fond — elle ne verrait pas un dessin glissé dessous, alors qu’il
  // gênerait la lecture. On compare donc les rectangles.
  // ⚠️ On regarde le HAUT puis le BAS du défilement : la frise vit en fin
  // d'écran, sous la ligne de flottaison, et ne serait jamais mesurée sans ce
  // second passage.
  for (const th of ['halloween', 'noel', 'ete']) {
    for (const ou of ['haut', 'bas']) {
    const { ctx, page } = await ouvre(etat({ screen: 'dashboard', theme: th }));
    if (ou === 'bas') {
      await page.evaluate(() => { const sc = document.querySelector('.om-screen'); sc.scrollTop = sc.scrollHeight; });
      await page.waitForTimeout(400);
    }
    const bilan = await page.evaluate(() => {
      const utiles = (l) => l.filter((r) => r.width > 0 && r.height > 0);
      const dessins = utiles([...document.querySelectorAll('svg.am-dessin')]
        .map((e) => e.getBoundingClientRect()));
      // ⚠️ On mesure les GLYPHES, pas les boîtes. Un libellé court dans un
      // bloc pleine largeur a une boîte qui traverse tout l'écran alors que son
      // texte s'arrête bien avant : comparer les boîtes signalerait des
      // chevauchements qui n'existent pas. `Range` donne l'étendue réelle.
      const textes = [];
      for (const el of document.querySelectorAll('*')) {
        for (const n of el.childNodes) {
          if (n.nodeType !== 3 || !n.textContent.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          textes.push(...utiles([...r.getClientRects()]));
        }
      }
      const croise = (a, b) => a.left < b.right - 1 && b.left < a.right - 1
        && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const ou = [];
      for (const d of dessins) {
        for (const t of textes) {
          if (croise(d, t)) ou.push(Math.round(d.left) + ',' + Math.round(d.top));
        }
      }
      return { dessins: dessins.length, croisements: ou.length, ou: ou.slice(0, 3) };
    });
    ok(th + ' · ' + ou + ' : des dessins sont affichés', bilan.dessins > 0,
      bilan.dessins + ' dessin(s)');
    ok(th + ' · ' + ou + ' : aucun dessin ne chevauche un texte', bilan.croisements === 0,
      bilan.croisements ? bilan.ou.join(' | ') : '');
    await ctx.close();
    }
  }
}

{
  // L'écran d'ouverture : motif et messages de saison.
  const s = etat({ screen: 'dashboard', theme: 'ete' });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(s));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  // Le motif est fait de DESSINS, plus d'emoji : on les compte dans le SVG,
  // pas dans le texte.
  const vu = await page.evaluate(() => {
    const c = document.querySelector('.am-splash-carte');
    return c ? c.querySelectorAll('svg.am-dessin').length : -1;
  });
  ok('les trois dessins de saison sont sur l’écran d’ouverture', vu === 3,
    vu + ' dessin(s)');
  await ctx.close();
}

{
  // ⚠️ Les messages de saison doivent pouvoir SORTIR : l'index est tiré sur
  // l'assortiment complet. S'il portait sur les seuls messages généraux, les
  // vœux de saison ne s'afficheraient jamais.
  const app = creerApp(initialState, (st) => { st.theme = 'noel'; });
  const pool = app.messagesAccueil();
  const noel = THEMES.find((t) => t.code === 'noel');
  ok('l’assortiment contient les messages de saison',
    noel.messages.every((m) => pool.includes(m)), pool.length + ' messages');
  ok('et les messages généraux aussi', pool.length > noel.messages.length);
  const neutre = creerApp(initialState, (st) => { st.theme = 'neutre'; });
  ok('hors saison, seuls les messages généraux',
    neutre.messagesAccueil().length === pool.length - noel.messages.length);
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
