// L'année réelle de l'accueil, et l'application sans réseau.
//
// Deux constats de l'audit, réunis parce qu'ils tiennent la même promesse :
// dire vrai.
//
//  · **Constat 20** — la vue « année » de l'accueil annonçait « Total à verser
//    cette année » en projetant le mois courant × 12. Sur les données
//    d'exemple, elle affichait 28 068 € pour une année réelle de 6 534 €.
//  · **Constat 19** — l'application ne fait aucun appel réseau une fois
//    chargée, mais il en fallait pour l'ouvrir. La documentation annonçait un
//    fonctionnement hors ligne qui n'existait pas.
import { chromium } from 'playwright';
import fsNode from 'node:fs';
import pathNode from 'node:path';
import { URL_APP, SRC, RACINE } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const cts = (x) => Math.round(x * 100);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. l'année est la somme des mois saisis ----------
console.log('\n--- 1. L’année est la somme des mois RÉELLEMENT saisis');
{
  const app = creerApp(initialState);
  const annee = app.state.selMonth.split('-')[0];
  ok('l’année de référence est celle du mois sélectionné', annee === '2026', annee);

  const saisis = app.moisSaisisAnnee(annee);
  ok('trois mois sont saisis dans les données d’exemple', saisis === 3, String(saisis));

  const lea = app.state.enfants[0];
  const a = app.aggAnnee(lea, annee);
  ok('et l’agrégat n’en compte pas davantage', a.mois === 3, String(a.mois));

  // ⚠️ Le contrôle qui compte : l'accueil et le récap annuel doivent dire le
  // même nombre. C'est ce qui manquait — deux calculs pour une seule question.
  const rd = app.recapData(+annee);
  for (const en of app.state.enfants) {
    const t = app.aggAnnee(en, annee).total;
    ok('l’accueil et le récap concordent pour ' + en.prenom,
      cts(t) === cts(rd.perChildTotals[en.id]),
      t.toFixed(2) + ' € contre ' + rd.perChildTotals[en.id].toFixed(2) + ' €');
  }
  const total = app.state.enfants.reduce((s, en) => s + app.aggAnnee(en, annee).total, 0);
  ok('et sur le total de l’année aussi', cts(total) === cts(rd.tDue),
    total.toFixed(2) + ' € contre ' + rd.tDue.toFixed(2) + ' €');

  // L'ancienne formule, pour mémoire : elle annonçait plus de quatre fois trop.
  const ancien = app.state.enfants.reduce((s, en) => {
    const b = app.payBreakdown(en, app.state.selMonth);
    return s + app.salaireFixe(en) * 12 + b.indemn * 12;
  }, 0);
  ok('l’ancienne projection annonçait bien davantage', ancien > total * 3,
    ancien.toFixed(0) + ' € projetés contre ' + total.toFixed(0) + ' € réels');
}

// ---------- 2. un mois non saisi ne compte pas ----------
console.log('\n--- 2. Un mois non saisi ne compte pas, et ne se devine pas');
{
  const s = JSON.parse(JSON.stringify(initialState));
  // On ne garde qu'un seul mois de saisie pour Léa.
  const gardes = Object.keys(s.saisie.lea || {});
  ok('les données d’exemple portent plusieurs mois', gardes.length >= 2, gardes.join(', '));
  const app = creerApp(s, (st) => {
    st.saisie = { lea: { [gardes[0]]: st.saisie.lea[gardes[0]] } };
    st.paye = {};
  });
  const a = app.aggAnnee(app.state.enfants[0], '2026');
  ok('un seul mois compté', a.mois === 1, String(a.mois));
  const b = app.payBreakdown(app.state.enfants[0], gardes[0]);
  ok('et le total est exactement celui de ce mois', cts(a.total) === cts(b.total),
    a.total.toFixed(2) + ' € contre ' + b.total.toFixed(2) + ' €');
  ok('les heures aussi', cts(a.hr) === cts(b.hr), a.hr + ' contre ' + b.hr);

  // Aucun enfant saisi : zéro, et pas une projection.
  const vide = creerApp(s, (st) => { st.saisie = {}; st.paye = {}; });
  ok('sans aucune saisie, l’année vaut zéro',
    vide.aggAnnee(vide.state.enfants[0], '2026').total === 0);
  ok('et aucun mois n’est annoncé', vide.moisSaisisAnnee('2026') === 0);
}

// ---------- 3. la proratisation des mois incomplets est héritée ----------
console.log('\n--- 3. Les dates du contrat sont respectées (§5.1 ter)');
{
  // L'ancienne formule comptait `salaireFixe` douze fois : un contrat démarré
  // en cours d'année affichait une année pleine.
  const s = JSON.parse(JSON.stringify(initialState));
  const mois = Object.keys(s.saisie.lea || {}).sort();
  const premier = mois[0];
  const app = creerApp(s, (st) => { st.enfants[0].debutContrat = '15/' + premier.split('-')[1] + '/' + premier.split('-')[0]; });
  const b = app.payBreakdown(app.state.enfants[0], premier);
  ok('le mois de début est bien proratisé', b.prorata !== null,
    b.prorata ? JSON.stringify(b.prorata) : 'aucun prorata');
  const a = app.aggAnnee(app.state.enfants[0], '2026');
  // La somme des mois passe par payBreakdown : le prorata s'y retrouve.
  let somme = 0;
  for (const mk of mois) somme += app.payBreakdown(app.state.enfants[0], mk).total;
  ok('et l’année en hérite, mois par mois', cts(a.total) === cts(somme),
    a.total.toFixed(2) + ' € contre ' + somme.toFixed(2) + ' €');

  // Un contrat entièrement hors de l'année : rien à verser.
  const hors = creerApp(s, (st) => {
    st.enfants[0].debutContrat = '01/01/2030';
    st.enfants[0].finContrat = '31/12/2030';
  });
  const ah = hors.aggAnnee(hors.state.enfants[0], '2026');
  ok('un contrat hors de l’année ne donne aucun salaire mensualisé',
    ah.salaire === 0, ah.salaire.toFixed(2) + ' €');
}

// ---------- 4. les natures de jours suivent la même portée ----------
console.log('\n--- 4. Les absences comptées sur l’année, pas sur un mois');
{
  const app = creerApp(initialState);
  const lea = app.state.enfants[0];
  const mois = app.periodNatureCounts(lea, 'mois');
  const an = app.periodNatureCounts(lea, 'annee');
  const somme = (c) => c.absE + c.congeAM + c.ferieC + c.ferieT;
  ok('l’année en compte au moins autant que le mois', somme(an) >= somme(mois),
    somme(an) + ' sur l’année contre ' + somme(mois) + ' sur le mois');
  // Sur trois mois saisis, l'année doit dépasser le seul mois sélectionné dès
  // qu'une nature est posée ailleurs.
  ok('et la portée « semaine » reste la plus étroite',
    somme(app.periodNatureCounts(lea, 'semaine')) <= somme(mois));
}

// ---------- 5. l'écran le dit ----------
console.log('\n--- 5. L’écran ne présente plus une projection comme un fait');
const browser = await chromium.launch();
async function ouvre(state, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  if (state) {
    await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
    await page.reload({ waitUntil: 'load' });
  }
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(opts.attente || 700);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);

{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  s.period = 'annee';
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  ok('le titre ne dit plus « cette année »', !/Total à verser cette année/.test(t));
  // Le titre est mis en capitales par la CSS : innerText le rend ainsi.
  ok('il dit depuis quand', /Total à verser depuis janvier/i.test(t));
  ok('le nombre de mois saisis est affiché', /3 mois saisis/.test(t), t.match(/\d+ mois saisis?/)?.[0]);
  ok('la note dit que les mois à venir ne sont pas projetés',
    /ne sont pas projetés/.test(t));
  ok('et renvoie au détail', /Récap/.test(t));
  ok('l’ancienne mention a disparu', !/Estimation annuelle projetée/.test(t));

  // Le montant affiché est celui du récap annuel, au centime près.
  const app = creerApp(initialState);
  const rd = app.recapData(2026);
  const affiche = t.match(/(\d[\d\s]*)\s*€/);
  ok('le montant affiché est celui de l’année réelle',
    affiche && Math.abs(+affiche[1].replace(/\s/g, '') - rd.tDue) < 2,
    (affiche ? affiche[1] : '?') + ' € pour ' + rd.tDue.toFixed(0) + ' € attendus');
  await ctx.close();
}

{
  // Une année sans rien de saisi : l'écran le dit plutôt que d'afficher 0 €
  // sans explication.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  s.period = 'annee';
  // ⚠️ On se place sur une AUTRE année plutôt que de vider `saisie` : en mode
  // exemples, la migration réinstalle les mois de démonstration manquants
  // (§5.2), et le test mesurerait alors le contraire de ce qu'il croit.
  s.selMonth = '2028-06';
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('sans mois saisi, l’écran l’explique', /Aucun mois saisi pour 2028/.test(t));
  ok('et dit quoi faire', /Renseignez des heures dans Saisie/.test(t));
  await ctx.close();
}

// ---------- 5 bis. les deux règles du cache ----------
console.log('\n--- 5 bis. Les deux règles du cache ne sont pas inversées');
{
  // ⚠️ Contrôle statique, ajouté après un défaut réel et silencieux.
  //
  // « Réseau d'abord » appelait `fetch(req)` tout court, qui consulte d'abord
  // le cache HTTP du navigateur. Un `index.html` périmé pouvait donc être
  // rendu, nommer d'anciens fichiers `/assets/…`, eux-mêmes servis depuis le
  // cache du service worker puisqu'ils sont en « cache d'abord » : les deux
  // règles se combinaient pour faire tourner un ANCIEN programme, sans limite
  // de temps et sans rien dire. C'est précisément ce que `public/sw.js`
  // annonce vouloir éviter, et c'est arrivé.
  const sw = fsNode.readFileSync(pathNode.join(RACINE, 'public', 'sw.js'), 'utf8');
  // Jusqu'à la fin du fichier : `self.addEventListener` ne peut pas servir de
  // borne, le gestionnaire « install » vient bien avant cette fonction.
  const reseau = sw.slice(sw.indexOf('async function reseauDAbord'));
  ok('« réseau d’abord » force la revalidation', /cache:\s*.no-cache./.test(reseau),
    'sinon le cache HTTP du navigateur décide de la version servie');
  ok('et n’appelle plus fetch(req) tel quel', !/await fetch\(req\)/.test(reseau));

  const immuable = sw.slice(sw.indexOf('async function cacheDAbord'),
    sw.indexOf('async function reseauDAbord'));
  ok('« cache d’abord » ne force rien, lui', !/no-cache/.test(immuable),
    'les fichiers /assets/ portent une empreinte : à nom égal, contenu égal');
  ok('l’aiguillage reste sur /assets/', /pathname\.includes\(.\/assets\/.\)/.test(sw));
  ok('les caches précédents sont mis au rebut à l’activation',
    /caches\.delete/.test(sw) && /const VERSION = /.test(sw));
}

// ---------- 6. hors ligne ----------
console.log('\n--- 6. L’application s’ouvre sans réseau');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });

  // Le manifeste doit être servi et lisible : c'est lui qui permet l'ajout à
  // l'écran d'accueil, et §5.2 bis explique pourquoi il y tient tant sur iOS.
  const man = await page.evaluate(async () => {
    const lien = document.querySelector('link[rel="manifest"]');
    if (!lien) return { absent: true };
    const rep = await fetch(lien.href);
    if (!rep.ok) return { statut: rep.status };
    return { json: await rep.json() };
  });
  ok('la page déclare un manifeste', !man.absent);
  ok('il est servi correctement', !man.statut, man.statut ? 'HTTP ' + man.statut : '');
  ok('il est en mode autonome', man.json && man.json.display === 'standalone',
    man.json && man.json.display);
  ok('il porte une icône', !!(man.json && man.json.icons && man.json.icons.length));
  ok('et le nom court tient sous une icône',
    man.json && man.json.short_name && man.json.short_name.length <= 12,
    man.json && man.json.short_name);

  // Le service worker prend la main.
  const pret = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'non pris en charge';
    const reg = await navigator.serviceWorker.ready;
    return reg && reg.active ? 'actif' : 'inactif';
  }).catch((e) => 'échec : ' + e.message);
  ok('le service worker s’active', pret === 'actif', String(pret));

  // Un rechargement pour que la page soit contrôlée et les fichiers en cache.
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  const controlee = await page.evaluate(() => !!navigator.serviceWorker.controller);
  ok('la page est contrôlée par le service worker', controlee);

  // On pose des données, puis on coupe le réseau.
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d),
    JSON.stringify({ ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'dashboard' }));
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);

  const t = await txt(page);
  ok('l’application s’ouvre alors que le réseau est coupé', t.length > 200,
    t.length + ' caractères affichés');
  ok('et l’accueil est bien là', /Total à verser/i.test(t),
    t.slice(0, 60).replace(/\n/g, ' · '));
  ok('les enfants sont retrouvés', /Léa/.test(t));

  // Et le calcul fonctionne hors réseau : c'est tout l'intérêt.
  const totalHorsLigne = await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && /€/.test(d.textContent));
    return el.length;
  });
  ok('des montants sont calculés hors ligne', totalHorsLigne > 0, String(totalHorsLigne));

  await ctx.setOffline(false);
  await ctx.close();
}

{
  // ⚠️ Le piège du service worker : servir indéfiniment une ancienne version.
  // `index.html` doit passer par le réseau quand il y en a, sans quoi une
  // correction de barème n'atteindrait jamais l'utilisatrice.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);

  let demandes = 0;
  page.on('request', (r) => { if (r.url().replace(/\?.*/, '').replace(/\/$/, '') === URL.replace(/\/$/, '')) demandes++; });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(700);
  ok('la page principale repasse par le réseau à chaque ouverture', demandes > 0,
    demandes + ' demande(s) — c’est ce qui fait qu’une nouvelle version est prise');
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
