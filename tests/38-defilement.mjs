// Le défilement, d'un écran à l'autre.
//
// ⚠️ Le défaut mesuré avant correction : tous les écrans partagent UNE zone
// défilante (§5.6), React garde ce nœud, et `scrollTop` survivait au changement
// d'écran en se faisant simplement rogner par la hauteur du nouveau contenu.
//
//   · accueil descendu à 897 px → Saisie s'ouvrait à 723 px, au milieu ;
//   · Réglages descendu à 2000 px → l'accueil s'ouvrait à 897 px, son maximum,
//     c'est-à-dire tout en bas.
//
// On n'arrivait jamais en haut d'un écran qu'on ouvrait.
//
// ⚠️ Ce que cette suite garde, et qui est la moitié difficile : la remise à
// zéro ne doit PAS s'appliquer aux gestes qui changent l'état sans changer de
// page — changer d'enfant, de semaine, déplier une section. Là, garder la
// position est ce qu'on attend, et une remise à zéro ferait sauter la page à
// chaque frappe.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { CLES_NOUVELLE_PAGE } = await import(SRC + '/logic/defilement.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const browser = await chromium.launch();
async function ouvre(etat) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'dashboard', ...extra,
});
const haut = (p) => p.evaluate(() => Math.round(document.querySelector('.om-screen').scrollTop));
const total = (p) => p.evaluate(() => Math.round(document.querySelector('.om-screen').scrollHeight));
const descendre = async (p, y) => {
  await p.evaluate((n) => { document.querySelector('.om-screen').scrollTop = n; }, y);
  await p.waitForTimeout(300);
};
const onglet = async (p, nom) => {
  await p.evaluate((n) => {
    [...document.querySelectorAll('[role="button"]')]
      .find((el) => el.getAttribute('aria-label') === n).click();
  }, nom);
  await p.waitForTimeout(700);
};

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. changer d'écran remet en haut ----------
console.log('\n--- 1. Ouvrir un écran, c’est le voir depuis le haut');
{
  // Réglages déplié en entier : depuis §5.6 sexies, c'est ainsi qu'il reste un écran long.
  const { ctx, page, errs } = await ouvre(base({ reglagesSections: REGLAGES_OUVERTS }));
  ok('l’accueil est assez long pour défiler', (await total(page)) > 1200,
    (await total(page)) + ' px');
  await descendre(page, 900);
  ok('on est bien descendu', (await haut(page)) > 500, (await haut(page)) + ' px');

  await onglet(page, 'Saisie');
  ok('Saisie s’ouvre en haut', (await haut(page)) === 0, (await haut(page)) + ' px');
  await onglet(page, 'Réglages');
  ok('Réglages aussi', (await haut(page)) === 0);

  // ⚠️ Le cas qui trahissait le mieux le défaut : un écran long vers un écran
  // court renvoyait au bas de ce dernier, faute de pouvoir garder la position.
  await descendre(page, 2000);
  ok('les Réglages descendent loin', (await haut(page)) > 1500, (await haut(page)) + ' px');
  await onglet(page, 'Accueil');
  ok('et l’accueil s’ouvre quand même en haut', (await haut(page)) === 0,
    'avant, il s’ouvrait tout en bas');
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{
  // Les trois sous-onglets d'Observations sont des écrans à part entière
  // (§5.2 quater, §5.2 undecies), pas des variantes du même contenu.
  ok('obsTab compte comme une nouvelle page', CLES_NOUVELLE_PAGE.includes('obsTab'),
    CLES_NOUVELLE_PAGE.join(', '));
  const { ctx, page } = await ouvre(base({ screen: 'observations' }));
  await descendre(page, 400);
  const avant = await haut(page);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((el) => el.innerText.trim() === 'Activités');
    if (b) b.click();
  });
  await page.waitForTimeout(700);
  ok('changer de sous-onglet remet en haut', (await haut(page)) === 0,
    'depuis ' + avant + ' px');
  await ctx.close();
}

// ---------- 2. ce qui NE doit PAS bouger ----------
console.log('\n--- 2. Ce qui change sans changer de page garde sa position');
{
  // Changer d'enfant sur Saisie : la même semaine, un autre enfant. On veut
  // rester sur la même ligne de jours pour comparer.
  const { ctx, page } = await ouvre(base({ screen: 'saisie' }));
  await descendre(page, 600);
  const avant = await haut(page);
  await page.evaluate(() => {
    const c = [...document.querySelectorAll('[role="button"]')]
      .filter((el) => /^(TB|JP)$/.test((el.innerText || '').trim().split('\n').pop() || ''));
    c[0].click();
  });
  await page.waitForTimeout(700);
  ok('changer d’enfant garde la position', (await haut(page)) === avant,
    avant + ' px → ' + (await haut(page)) + ' px');
  await ctx.close();
}
{
  // Changer de semaine : idem, c'est le même écran.
  const { ctx, page } = await ouvre(base({ screen: 'saisie' }));
  await descendre(page, 500);
  const avant = await haut(page);
  await page.evaluate(() => {
    [...document.querySelectorAll('[role="button"]')]
      .find((el) => el.getAttribute('aria-label') === 'Semaine suivante').click();
  });
  await page.waitForTimeout(700);
  ok('changer de semaine garde la position', (await haut(page)) === avant,
    avant + ' px → ' + (await haut(page)) + ' px');
  await ctx.close();
}
{
  // ⚠️ Déplier une section ne doit pas renvoyer en haut de la fiche.
  //
  // On ne compare PAS `scrollTop` à l'identique : quand une section s'ouvre
  // au-dessus de la position courante, le navigateur ajuste lui-même le
  // défilement pour que le contenu visible ne bouge pas (« scroll anchoring »).
  // C'est le bon comportement, et l'exiger identique ferait échouer la suite
  // sur une aide du navigateur. Ce qui compte est ailleurs : on ne repart pas
  // du haut, et la section qu'on vient de basculer reste sous les yeux.
  const { ctx, page } = await ouvre(base({ screen: 'fiche', selChild: 'lea' }));
  await descendre(page, 700);
  const r = await page.evaluate(() => {
    const t = [...document.querySelectorAll('[role="button"]')]
      .filter((el) => /[▾▸]/.test(el.innerText) && el.innerText.length < 120);
    const visible = t.find((el) => {
      const b = el.getBoundingClientRect();
      return b.top > 0 && b.bottom < window.innerHeight;
    }) || t[0];
    const titre = visible.innerText.split('\n')[0];
    visible.click();
    return { titre };
  });
  await page.waitForTimeout(700);
  ok('déplier ne renvoie pas en haut', (await haut(page)) > 0, (await haut(page)) + ' px');
  const reste = await page.evaluate((titre) => {
    const el = [...document.querySelectorAll('[role="button"]')]
      .find((x) => x.innerText.split('\n')[0] === titre);
    if (!el) return false;
    const b = el.getBoundingClientRect();
    return b.bottom > 0 && b.top < window.innerHeight;
  }, r.titre);
  ok('et la section basculée reste à l’écran', reste, r.titre);
  await ctx.close();
}
{
  // Taper une heure ne doit pas renvoyer en haut.
  //
  // Là encore, pas d'égalité stricte : donner le focus à un champ fait défiler
  // le navigateur pour le rendre visible, et c'est exactement ce qu'on veut —
  // on doit voir ce qu'on tape. Ce qui serait fautif, c'est de repartir du
  // haut, ou de perdre le champ de vue.
  const { ctx, page } = await ouvre(base({ screen: 'saisie' }));
  await descendre(page, 550);
  const champ = (await page.$$('input[inputmode="decimal"]'))[0];
  await champ.fill('7');
  await page.waitForTimeout(600);
  ok('taper une heure ne renvoie pas en haut', (await haut(page)) > 0,
    (await haut(page)) + ' px');
  const vu = await champ.evaluate((el) => {
    const b = el.getBoundingClientRect();
    return b.bottom > 0 && b.top < window.innerHeight;
  });
  ok('et le champ tapé reste visible', vu);
  await ctx.close();
}

// ---------- 3. les allers-retours ----------
console.log('\n--- 3. Les allers-retours restent prévisibles');
{
  const { ctx, page } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  await descendre(page, 1800);
  await onglet(page, 'Enfants');
  ok('vers un écran court : en haut', (await haut(page)) === 0);
  await onglet(page, 'Réglages');
  ok('et au retour sur le long : en haut aussi', (await haut(page)) === 0,
    'on ne reprend pas une position vieille de trois écrans');
  await ctx.close();
}

// ---------- 4. un seul motif de section repliable ----------
console.log('\n--- 4. Les trois écrans replient de la même façon');
{
  // Avant unification, le même geste avait trois habillages : chevron de
  // 26×26 dans une pastille sur la fiche, 11×18 nu dans le guide, 14×20 nu
  // dans les observations. Onze pixels ne disent pas qu'on peut déplier.
  const ECRANS = {
    fiche: base({ screen: 'fiche', selChild: 'lea' }),
    guide: base({ screen: 'guide' }),
    observations: base({ screen: 'observations', selObs: 'o1',
      observations: { lea: [{ id: 'o1', date: '2026-06-12', range: '24-30', ageMonths: 28,
        statuses: {}, comments: {}, synthese: '' }] } }),
  };
  for (const [nom, etat] of Object.entries(ECRANS)) {
    const { ctx, page } = await ouvre(etat);
    const r = await page.evaluate(() => {
      const h = [...document.querySelectorAll('[aria-expanded]')];
      return {
        n: h.length,
        chevrons: h.map((el) => {
          const c = [...el.querySelectorAll('*')].find((x) => /^[▾▸]$/.test(x.innerText.trim()));
          if (!c) return null;
          const b = c.getBoundingClientRect();
          return Math.round(b.width) + 'x' + Math.round(b.height);
        }),
        // Le résumé doit tenir sur UNE ligne : replier dégage de la place,
        // sinon ça ne fait que cacher (§5.2 decies).
        resumesMultilignes: h.filter((el) => {
          const d = el.querySelector('div > div + div');
          return d && d.getBoundingClientRect().height > 26;
        }).length,
        // Un en-tête replié ne doit pas annoncer qu'il est ouvert.
        etats: h.map((el) => el.getAttribute('aria-expanded')),
      };
    });
    ok(nom + ' : des sections repliables', r.n > 0, r.n + ' en-têtes');
    ok(nom + ' : chevron de 26×26 partout',
      r.chevrons.every((c) => c === '26x26'), [...new Set(r.chevrons)].join(', '));
    ok(nom + ' : aucun résumé sur plusieurs lignes', r.resumesMultilignes === 0,
      String(r.resumesMultilignes));
    // ⚠️ `aria-expanded` dit à un lecteur d'écran si la section est ouverte.
    // Sans lui, on entend « bouton », jamais « replié » (§5.8 bis).
    ok(nom + ' : chaque en-tête annonce son état',
      r.etats.every((e) => e === 'true' || e === 'false'), [...new Set(r.etats)].join(', '));
    await ctx.close();
  }
}
{
  // Basculer doit réellement changer l'état annoncé.
  const { ctx, page } = await ouvre(base({ screen: 'fiche', selChild: 'lea' }));
  const avant = await page.evaluate(() => {
    const el = document.querySelector('[aria-expanded]');
    const v = el.getAttribute('aria-expanded');
    el.click();
    return v;
  });
  await page.waitForTimeout(600);
  const apres = await page.evaluate(() =>
    document.querySelector('[aria-expanded]').getAttribute('aria-expanded'));
  ok('basculer change l’état annoncé', avant !== apres, avant + ' → ' + apres);
  await ctx.close();
}

// ---------- 5. ouvrir une section basse l'amène sous les yeux ----------
console.log('\n--- 5. Déplier une section basse l’amène sous les yeux');
{
  // ⚠️ Le défaut mesuré : déplier « Suivi du paiement » ne faisait sauter la
  // page d'aucun pixel — c'est bien — mais l'en-tête restait à 691 px sur 844.
  // Le contenu révélé naissait sous la ligne de flottaison. On déplie pour
  // voir, pas pour chercher.
  //
  // ⚠️ Et l'inverse compte autant : une section qui laisse déjà assez de place
  // sous elle ne doit PAS bouger. Faire glisser la page à chaque bascule serait
  // pire que le défaut corrigé. Le seuil est mesuré, pas choisi — voir
  // SEUIL_SECTION.
  const cas = [[300, false], [460, false], [700, true]];
  for (const [hauteur, doitRemonter] of cas) {
    const { ctx, page } = await ouvre(base({ screen: 'fiche', selChild: 'lea' }));
    const r = await page.evaluate((cible) => {
      const zone = document.querySelector('.om-screen');
      const els = [...document.querySelectorAll('[data-section]')]
        .filter((el) => el.getAttribute('aria-expanded') === 'false');
      for (let t = 0; t < zone.scrollHeight; t += 20) {
        zone.scrollTop = t;
        const el = els.find((x) => Math.abs(x.getBoundingClientRect().top - cible) < 25);
        if (el) {
          const avant = Math.round(el.getBoundingClientRect().top);
          el.click();
          return { cle: el.getAttribute('data-section'), avant };
        }
      }
      return null;
    }, hauteur);
    if (!r) { ok('une section repliée existe vers ' + hauteur + ' px', false); await ctx.close(); continue; }
    await page.waitForTimeout(900);
    const apres = await page.evaluate((cle) => Math.round(
      document.querySelector('[data-section="' + cle + '"]').getBoundingClientRect().top), r.cle);
    const aBouge = Math.abs(apres - r.avant) > 5;
    ok('en-tête à ' + r.avant + ' px : ' + (doitRemonter ? 'remonte' : 'reste en place'),
      aBouge === doitRemonter, r.avant + ' px → ' + apres + ' px (' + r.cle + ')');
    if (doitRemonter) {
      ok('et il est bien près du haut', apres < 120, apres + ' px');
    }
    await ctx.close();
  }
}
{
  // Replier ne doit rien cadrer : il n'y a plus rien à montrer.
  const { ctx, page } = await ouvre(base({ screen: 'fiche', selChild: 'lea' }));
  const r = await page.evaluate(() => {
    const zone = document.querySelector('.om-screen');
    const el = [...document.querySelectorAll('[data-section]')]
      .find((x) => x.getAttribute('aria-expanded') === 'true');
    if (!el) return null;
    el.scrollIntoView({ block: 'end' });
    const avant = Math.round(el.getBoundingClientRect().top);
    const depart = Math.round(zone.scrollTop);
    el.click();
    return { avant, depart, cle: el.getAttribute('data-section') };
  });
  await page.waitForTimeout(900);
  const apres = await haut(page);
  ok('replier une section ne cadre rien', Math.abs(apres - r.depart) < 60,
    r.depart + ' px → ' + apres + ' px');
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
