// Rappels et échéances — ce qui demande de l'attention.
//
// Ce que la suite garde surtout : **sans date renseignée, aucun rappel**. Une
// alerte fondée sur une date devinée apprendrait à ignorer les alertes, et la
// prochaine, celle qui compte, ne serait plus lue.
//
// Toutes les dates sont calculées à partir d'aujourd'hui : une suite qui les
// écrirait en dur cesserait de mesurer ce qu'elle croit mesurer au bout de
// quelques mois.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const {
  SEUIL_URGENT, SEUIL_BIENTOT, SEUIL_CONTRAT, SEUIL_ANNIVERSAIRE, ECHEANCES_SUGGEREES,
} = await import(SRC + '/logic/rappels.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
// `creerApp` attend un mutateur : on accepte ici un simple objet de champs.
const faire = (champs) => creerApp(initialState, (st) => Object.assign(st, champs || {}));

/** Une date française à N jours d'aujourd'hui (N négatif = passée). */
function dansNJours(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
}
/** Une date de naissance dont l'anniversaire tombe dans N jours. */
function anniversaireDans(n, ansRevolus = 3) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + (d.getFullYear() - ansRevolus);
}
const cle = (r, prefixe) => r.some((x) => x.cle === prefixe || x.cle.startsWith(prefixe + '-'));
const trouve = (r, prefixe) => r.find((x) => x.cle === prefixe || x.cle.startsWith(prefixe + '-'));

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. rien de renseigné, rien d'annoncé ----------
console.log('\n--- 1. Sans date renseignée, aucun rappel');
{
  const app = faire();
  const r = app.rappels();
  ok('aucun rappel sur les données livrées', r.length === 0,
    r.map((x) => x.cle).join(', ') || '(vide)');
  ok('donc aucune alerte', app.bilanRappels().alerte === false);
  ok('et rien de premier', app.bilanRappels().premier === null);

  // Un agrément sans date de fin ne dit rien non plus.
  const app2 = faire({ amAgrement: { numero: 'X-12', delivrePar: 'PMI', obtenu: '', validiteFin: '', capacite: '' } });
  ok('un agrément sans date de validité ne produit rien',
    cle(app2.rappels(), 'agrement') === false);
  ok('une capacité non renseignée n’annonce aucun dépassement',
    cle(app2.rappels(), 'capacite') === false);
}

// ---------- 2. les seuils ----------
console.log('\n--- 2. Les seuils disent le niveau');
{
  const app = faire();
  ok('les seuils sont ceux annoncés',
    SEUIL_URGENT === 15 && SEUIL_BIENTOT === 90 && SEUIL_CONTRAT === 60 && SEUIL_ANNIVERSAIRE === 14,
    [SEUIL_URGENT, SEUIL_BIENTOT, SEUIL_CONTRAT, SEUIL_ANNIVERSAIRE].join('/'));
  ok('sans date, aucun niveau', app.niveauEcheance(null) === null);
  ok('hier : dépassé', app.niveauEcheance(-1) === 'depasse');
  ok('aujourd’hui : urgent', app.niveauEcheance(0) === 'urgent');
  ok('au seuil urgent : encore urgent', app.niveauEcheance(SEUIL_URGENT) === 'urgent');
  ok('un jour après : à prévoir', app.niveauEcheance(SEUIL_URGENT + 1) === 'bientot');
  ok('au seuil lointain : à prévoir', app.niveauEcheance(SEUIL_BIENTOT) === 'bientot');
  ok('au-delà : rien, c’est trop tôt pour déranger',
    app.niveauEcheance(SEUIL_BIENTOT + 1) === null);
  ok('le seuil des contrats se règle à part',
    app.niveauEcheance(SEUIL_CONTRAT, SEUIL_CONTRAT) === 'bientot'
    && app.niveauEcheance(SEUIL_CONTRAT + 1, SEUIL_CONTRAT) === null);
}

// ---------- 3. l'agrément et l'assurance ----------
console.log('\n--- 3. L’agrément et l’assurance');
{
  const dans = (n) => faire({
    amAgrement: { numero: '', delivrePar: '', obtenu: '', validiteFin: dansNJours(n), capacite: '' },
  }).rappels();

  ok('un agrément à 200 jours ne dérange pas', cle(dans(200), 'agrement') === false);
  ok('à 60 jours il s’annonce', trouve(dans(60), 'agrement')?.niveau === 'bientot');
  ok('à 10 jours il devient urgent', trouve(dans(10), 'agrement')?.niveau === 'urgent');
  const echu = trouve(dans(-3), 'agrement');
  ok('échu, il est dépassé', echu?.niveau === 'depasse');
  ok('et le titre le dit sans détour', /échéance/i.test(echu?.titre || ''), echu?.titre);
  ok('il renvoie aux Réglages, où se saisit la date', echu?.ecran === 'reglages');

  const asr = faire({
    amAssurance: { compagnie: 'MAIF', police: '123', validiteFin: dansNJours(-5) },
  }).rappels();
  ok('une assurance expirée est dépassée', trouve(asr, 'assurance')?.niveau === 'depasse');
  ok('la compagnie figure au détail', /MAIF/.test(trouve(asr, 'assurance')?.detail || ''));
}

// ---------- 4. la capacité d'agrément ----------
console.log('\n--- 4. La capacité d’agrément');
{
  const capa = (n) => faire({
    amAgrement: { numero: '', delivrePar: '', obtenu: '', validiteFin: '', capacite: n },
  });
  const app3 = capa(3);
  ok('trois enfants pour trois places : rien à dire',
    cle(app3.rappels(), 'capacite') === false,
    app3.enfantsEnCours().length + ' contrats en cours');
  const app2 = capa(2);
  ok('trois enfants pour deux places : dépassement',
    trouve(app2.rappels(), 'capacite')?.niveau === 'depasse');
  ok('le rappel donne les deux nombres',
    /3 contrats en cours pour 2 enfants/.test(trouve(app2.rappels(), 'capacite')?.detail || ''),
    trouve(app2.rappels(), 'capacite')?.detail);
  ok('et renvoie à la vue journée', trouve(app2.rappels(), 'capacite')?.ecran === 'journee');
}

// ---------- 5. les fins de contrat ----------
console.log('\n--- 5. Les fins de contrat se préparent deux mois avant');
{
  const finDans = (n) => {
    const s = JSON.parse(JSON.stringify(initialState));
    s.enfants[1].finContrat = dansNJours(n);
    return creerApp(s).rappels();
  };
  ok('à 90 jours, rien : c’est trop tôt', cle(finDans(90), 'fin') === false);
  const r60 = trouve(finDans(50), 'fin');
  ok('à 50 jours, un rappel', r60?.niveau === 'bientot');
  ok('il nomme l’enfant', /Tom/.test(r60?.titre || ''), r60?.titre);
  ok('il parle de préavis et de régularisation',
    /préavis/i.test(r60?.detail || '') && /régularisation/i.test(r60?.detail || ''));
  ok('et mène à la régularisation', r60?.ecran === 'regularisation');
  const passe = trouve(finDans(-2), 'fin');
  ok('un contrat terminé reste signalé', passe?.niveau === 'depasse');
  ok('la régularisation y est dite due', /due/.test(passe?.detail || ''), passe?.detail);
}

// ---------- 6. les échéances libres ----------
console.log('\n--- 6. Les échéances libres, saisies à la main');
{
  const app = faire();
  ok('la liste part vide', app.echeancesLibres().length === 0);
  ok('quatre échéances sont proposées', ECHEANCES_SUGGEREES.length === 4);
  ok('dont le secourisme', ECHEANCES_SUGGEREES.some((s) => /secourisme/i.test(s)));

  app.ajouterEcheance('Recyclage secourisme');
  const id = app.state.echeances[0].id;
  ok('l’ajout crée une ligne sans date', app.state.echeances.length === 1
    && app.state.echeances[0].date === '');
  ok('sans date, aucun rappel', cle(app.rappels(), 'ech') === false);

  app.setEcheance(id, 'date', dansNJours(10));
  const r = trouve(app.rappels(), 'ech');
  ok('avec une date proche, un rappel urgent', r?.niveau === 'urgent');
  ok('le libellé saisi est le titre', r?.titre === 'Recyclage secourisme', r?.titre);
  ok('il ne renvoie nulle part : on l’édite ici même', r?.ecran === null);

  app.basculerEcheanceFaite(id);
  ok('cochée « faite », elle ne dérange plus', cle(app.rappels(), 'ech') === false);
  app.basculerEcheanceFaite(id);
  ok('décochée, elle revient', cle(app.rappels(), 'ech') === true);

  // Le tri met la plus proche en tête, les sans-date en dernier.
  app.ajouterEcheance('Visite médicale');
  const id2 = app.state.echeances[1].id;
  app.setEcheance(id2, 'date', dansNJours(3));
  app.ajouterEcheance('Sans date');
  const ordre = app.echeancesLibres().map((e) => e.libelle);
  ok('la plus proche passe en tête', ordre[0] === 'Visite médicale', ordre.join(' > '));
  ok('celle sans date ferme la marche', ordre[2] === 'Sans date', ordre.join(' > '));

  const avant = app.state.echeances.length;
  global.window = { confirm: () => false, alert: () => {} };
  app.retirerEcheance(id);
  ok('un refus de confirmation ne retire rien', app.state.echeances.length === avant);
  global.window = { confirm: () => true, alert: () => {} };
  app.retirerEcheance(id);
  ok('accepté, il retire la bonne ligne', app.state.echeances.length === avant - 1
    && !app.state.echeances.some((e) => e.id === id));
}

// ---------- 7. les anniversaires ----------
console.log('\n--- 7. Le seul rappel qui fait plaisir');
{
  // ⚠️ Hors démo, et les AUTRES enfants loin de leur anniversaire : sans cela
  // la section dépend du jour où elle tourne — le 30 novembre, Tom (5 décembre)
  // déclenchait un rappel et « dans 30 jours, on n'en parle pas » échouait.
  const avec = (n, demo = false) => {
    const s = JSON.parse(JSON.stringify(initialState));
    s.isDemo = demo;
    s.enfants.forEach((e, i) => { e.dateNaissance = anniversaireDans(i === 0 ? n : 100 + i); });
    return creerApp(s);
  };
  ok('sans date de naissance, aucun décompte',
    faire({ enfants: [{ ...initialState.enfants[0], dateNaissance: '' }] })
      .joursAvantAnniversaire({ dateNaissance: '' }) === null);
  ok('dans 30 jours, on n’en parle pas encore', cle(avec(30).rappels(), 'anniv') === false);
  const r = trouve(avec(5).rappels(), 'anniv');
  ok('dans 5 jours, un rappel', !!r);
  ok('c’est une information, pas une alerte', r?.niveau === 'info');
  ok('le prénom y est', /Léa/.test(r?.titre || ''), r?.titre);
  const auj = trouve(avec(0).rappels(), 'anniv');
  ok('le jour même, il se réjouit', /aujourd/i.test(auj?.detail || ''), auj?.detail);
  // Hors démo, les mois non soldés des exemples lèvent leur propre alerte :
  // on compare donc à la même base sans anniversaire proche.
  ok('et un anniversaire ne déclenche pas d’alerte',
    avec(0).bilanRappels().alerte === avec(60).bilanRappels().alerte);
  ok('en mode démo, aucun anniversaire', cle(avec(5, true).rappels(), 'anniv') === false,
    'les enfants d’exemple ne sont les enfants de personne');
}

// ---------- 8. l'ordre et le bilan ----------
console.log('\n--- 8. L’ordre est celui de la conséquence');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.amAgrement = { numero: '', delivrePar: '', obtenu: '', validiteFin: dansNJours(70), capacite: '' };
  s.amAssurance = { compagnie: 'MAIF', police: '', validiteFin: dansNJours(-4) };
  s.isDemo = false; // sans quoi l'anniversaire, rappel de démo, serait tu
  s.enfants.forEach((e, i) => { e.dateNaissance = anniversaireDans(i === 0 ? 2 : 100 + i); });
  s.enfants[1].finContrat = dansNJours(8);
  const app = creerApp(s);
  const r = app.rappels();
  const rang = r.map((x) => x.niveau);
  ok('le dépassé vient en premier', rang[0] === 'depasse', rang.join(' > '));
  ok('l’information vient en dernier', rang[rang.length - 1] === 'info', rang.join(' > '));
  const ordonne = rang.every((n, i) => i === 0
    || ['depasse', 'urgent', 'bientot', 'info'].indexOf(rang[i - 1])
      <= ['depasse', 'urgent', 'bientot', 'info'].indexOf(n));
  ok('et l’ensemble est bien trié', ordonne, rang.join(' > '));

  const b = app.bilanRappels();
  ok('le bilan compte tout', b.nb === r.length, String(b.nb));
  ok('il compte les graves à part', b.nbGraves === r.filter(
    (x) => x.niveau === 'depasse' || x.niveau === 'urgent').length, String(b.nbGraves));
  ok('l’alerte est levée quand il y a du grave', b.alerte === true);
  ok('le premier est le plus urgent', b.premier.cle === r[0].cle, b.premier.cle);
}

// ---------- 9. rien n'est modifié ----------
console.log('\n--- 9. Un rappel ne change aucun montant');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.amAgrement = { numero: '', delivrePar: '', obtenu: '', validiteFin: dansNJours(-1), capacite: '2' };
  s.enfants[1].finContrat = dansNJours(5);
  const app = creerApp(s);
  const avant = JSON.stringify(app.payBreakdown(app.state.enfants[0], '2026-06'));
  const etat = JSON.stringify(app.state);
  const r = app.rappels();
  ok('des rappels sont bien produits', r.length >= 2, String(r.length));
  ok('l’état n’a pas bougé', JSON.stringify(app.state) === etat);
  ok('le salaire du mois non plus',
    JSON.stringify(app.payBreakdown(app.state.enfants[0], '2026-06')) === avant);
}

// ---------- 10. l'écran ----------
console.log('\n--- 10. L’écran, dans un vrai navigateur');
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
  await page.waitForTimeout(1200);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);

{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'rappels';
  s.amAssurance = { compagnie: 'MAIF', police: '', validiteFin: dansNJours(-4) };
  s.enfants[1].finContrat = dansNJours(20);
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('l’écran s’affiche', /À vérifier/.test(t));
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  ok('l’assurance expirée y figure', /assurance professionnelle a expiré/i.test(t));
  ok('la fin de contrat aussi', /Fin de contrat — Tom/.test(t));
  ok('le niveau est écrit en toutes lettres', /Dépassé/.test(t));
  ok('les quatre échéances du métier sont proposées',
    /Formation continue/.test(t) && /secourisme/i.test(t));
  ok('l’écran dit ce qu’il ne sait pas', /ne remplace pas vos propres rappels/i.test(t));
  await ctx.close();
}

{
  // Rien de renseigné : l'écran le dit, au lieu d'une page vide.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'rappels';
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('sans rappel, l’écran rassure', /Rien à signaler/.test(t));
  ok('et explique d’où viendront les rappels', /agrément, assurance, formations/i.test(t));
  await ctx.close();
}

{
  // L'ajout d'une échéance depuis une suggestion.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'rappels';
  const { ctx, page } = await ouvre(s);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && /Visite médicale/.test(d.textContent)).pop();
    el.click();
  });
  await page.waitForTimeout(500);
  const valeurs = await page.evaluate(() => [...document.querySelectorAll('input')].map((i) => i.value));
  ok('la suggestion remplit le libellé',
    valeurs.some((v) => /Visite médicale/.test(v)), valeurs.join(' | '));
  ok('la date reste à renseigner', /date à renseigner/.test(await txt(page)));
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).echeances);
  ok('et c’est écrit dans le stockage', enregistre.length === 1, JSON.stringify(enregistre));
  await ctx.close();
}

{
  // L'accueil porte la pastille et le lien y conduit.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  s.amAssurance = { compagnie: 'MAIF', police: '', validiteFin: dansNJours(-4) };
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('l’accueil propose « À vérifier »', /À vérifier/.test(t));
  ok('avec le nombre de points', /1 point à vérifier/.test(t), t.match(/\d+ points? à vérifier/)?.[0]);
  ok('et le plus urgent en sous-titre', /assurance professionnelle a expiré/i.test(t));
  await page.evaluate(() => {
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'À vérifier').pop();
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(800);
  ok('le lien y conduit', /Mes échéances/i.test(await txt(page)));
  await ctx.close();
}

{
  // Sans rien à signaler, la pastille n'apparaît pas : elle garderait
  // sinon son sens le jour où elle compte.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('aucune pastille sans raison', !/point[s]? à vérifier/.test(t));
  ok('mais l’accès reste offert', /Agrément, assurance, formations/.test(t));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
