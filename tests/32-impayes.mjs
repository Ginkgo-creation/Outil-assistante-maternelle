// Les mois non soldés.
//
// L'application enregistrait les encaissements et connaissait le jour de
// paiement convenu, mais ne rapprochait jamais les deux. C'était le seul
// risque financier direct qu'elle ne couvrait pas.
//
// ⚠️ Ce que cette suite garde, et qui compte plus que le calcul lui-même :
//
//   1. **on ne réclame rien à qui ne note pas ses encaissements.** Sans cette
//      garde, une utilisatrice qui ne se sert pas du champ « payé » verrait
//      TOUS ses mois signalés, en permanence — et n'ouvrirait plus jamais la
//      liste des rappels ;
//   2. **on n'invente aucune échéance.** Sans jour de paiement renseigné, le
//      mois qui vient de s'achever n'est pas réclamé ;
//   3. **rien en mode démo.** Les données d'exemple portent de vrais mois non
//      soldés, mais ce n'est l'argent de personne ;
//   4. **aucun montant ne change** : c'est une lecture.
//
// Toutes les dates sont calculées à partir d'aujourd'hui : une suite qui les
// écrirait en dur cesserait de mesurer ce qu'elle croit au bout de deux mois.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { SEUIL_IMPAYE, MOIS_REGARDES } = await import(SRC + '/logic/impayes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/** La clé du mois situé N mois avant celui d'aujourd'hui. */
function moisIlYA(n) {
  const d = new Date();
  const x = new Date(d.getFullYear(), d.getMonth() - n, 1);
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0');
}
const AUJ = new Date().getDate();

/**
 * Une base propre : Léa seule, aucune heure, aucun encaissement, hors démo.
 * On construit ensuite exactement les mois dont chaque contrôle a besoin.
 */
const base = (patchEnfant = {}) => creerApp(initialState, (s) => {
  s.isDemo = false;
  s.enfants = [{ ...s.enfants[0], ...patchEnfant }];
  s.saisie = {};
  s.paye = {};
});
const lea = (app) => app.state.enfants[0];

/** Pose un mois de garde complet (5 jours de 8 h par semaine). */
function poserMois(app, mk, h = 8) {
  const s = JSON.parse(JSON.stringify(app.state.saisie));
  s.lea = s.lea || {};
  s.lea[mk] = app.genWeeks(mk).map((w) => ({ ...w, days: [h, h, h, h, h, 0, 0] }));
  app.setState({ saisie: s });
}
const du = (app, mk) => app.payBreakdown(lea(app), mk).total;

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. sans encaissement noté, on ne réclame rien ----------
console.log('\n--- 1. On ne réclame rien à qui ne note pas ses encaissements');
{
  // C'est LE contrôle de cette suite. Deux mois clos, entièrement dus, et
  // pas un euro noté : l'application ne peut pas en conclure un impayé.
  const app = base();
  poserMois(app, moisIlYA(2));
  poserMois(app, moisIlYA(3));
  ok('les deux mois sont bien dus', du(app, moisIlYA(2)) > 100, du(app, moisIlYA(2)).toFixed(2) + ' €');
  ok('elle ne suit pas les paiements', app.suitLesPaiements('lea') === false);
  ok('aucun mois n’est réclamé', app.impayesEnfant(lea(app)).nb === 0);
  ok('et aucun rappel n’est levé', !app.rappels().some((r) => r.cle.startsWith('impaye')));
}
{
  // Le même cas, mais un mois a été noté comme réglé : la preuve qu'elle se
  // sert du champ. L'autre mois devient alors réclamable.
  const app = base();
  poserMois(app, moisIlYA(2));
  poserMois(app, moisIlYA(3));
  app.setPaid('lea', moisIlYA(3), du(app, moisIlYA(3)));
  ok('elle suit désormais les paiements', app.suitLesPaiements('lea') === true);
  const r = app.impayesEnfant(lea(app));
  ok('le mois réglé n’est pas réclamé', !r.mois.some((m) => m.mk === moisIlYA(3)));
  ok('le mois non réglé l’est', r.mois.some((m) => m.mk === moisIlYA(2)), String(r.nb));
  ok('le reste dû est celui du mois non réglé',
    Math.abs(r.reste - du(app, moisIlYA(2))) < 0.01, r.reste.toFixed(2) + ' €');
}

// ---------- 2. ce qui est soldé n'est pas réclamé ----------
console.log('\n--- 2. Ce qui est soldé n’est pas réclamé');
{
  const app = base();
  poserMois(app, moisIlYA(2));
  const montant = du(app, moisIlYA(2));
  app.setPaid('lea', moisIlYA(2), montant);
  ok('un mois payé au centime est soldé', app.impayesEnfant(lea(app)).nb === 0);

  // La tolérance est celle de la fiche, qui affiche « Solde réglé » en dessous.
  ok('la tolérance vaut 0,50 €', SEUIL_IMPAYE === 0.5, String(SEUIL_IMPAYE));
  app.setPaid('lea', moisIlYA(2), montant - 0.4);
  ok('40 centimes de moins restent « soldé »', app.impayesEnfant(lea(app)).nb === 0);
  app.setPaid('lea', moisIlYA(2), montant - 1);
  ok('un euro de moins est réclamé', app.impayesEnfant(lea(app)).nb === 1);

  app.setPaid('lea', moisIlYA(2), montant + 50);
  ok('un trop-perçu n’est pas un impayé', app.impayesEnfant(lea(app)).nb === 0,
    'on ne rembourse personne ici');
}

// ---------- 3. quels mois sont regardés ----------
console.log('\n--- 3. Quels mois sont regardés');
{
  const app = base();
  poserMois(app, moisIlYA(0));   // le mois en cours
  poserMois(app, moisIlYA(2));
  app.setPaid('lea', moisIlYA(2), 1);
  const r = app.impayesEnfant(lea(app));
  ok('le mois en cours n’est jamais réclamé', !r.mois.some((m) => m.mk === moisIlYA(0)),
    'il n’est pas fini');
  ok('un mois clos et non soldé l’est', r.mois.some((m) => m.mk === moisIlYA(2)));
}
{
  const app = base();
  poserMois(app, moisIlYA(2));
  app.setPaid('lea', moisIlYA(2), 1);
  ok('un mois jamais ouvert n’est pas réclamé',
    !app.impayesEnfant(lea(app)).mois.some((m) => m.mk === moisIlYA(5)),
    'ni heures ni encaissement : il n’a pas existé');
}
{
  const app = base();
  poserMois(app, moisIlYA(MOIS_REGARDES));
  poserMois(app, moisIlYA(MOIS_REGARDES + 1));
  app.setPaid('lea', moisIlYA(2), 1);
  poserMois(app, moisIlYA(2));
  const cles = app.impayesEnfant(lea(app)).mois.map((m) => m.mk);
  ok('le dernier mois de la fenêtre est regardé',
    cles.includes(moisIlYA(MOIS_REGARDES)), 'fenêtre de ' + MOIS_REGARDES + ' mois');
  ok('celui d’avant ne l’est plus', !cles.includes(moisIlYA(MOIS_REGARDES + 1)),
    'au-delà d’un an, ce n’est plus un rappel');
}

// ---------- 4. le mois qui vient de s'achever ----------
console.log('\n--- 4. Le mois qui vient de s’achever, et le jour de paiement');
{
  // ⚠️ Sans jour de paiement renseigné, on ne sait pas quand le mois devait
  // être réglé : on ne réclame pas. Le projet de contrat propose « 18 » comme
  // exemple — c'est un exemple, pas une donnée.
  const app = base({ jourPaiement: '' });
  poserMois(app, moisIlYA(1));
  app.setPaid('lea', moisIlYA(3), 1);
  poserMois(app, moisIlYA(3));
  ok('sans jour de paiement, le mois dernier n’est pas réclamé',
    !app.impayesEnfant(lea(app)).mois.some((m) => m.mk === moisIlYA(1)));
}
{
  // Jour de paiement pas encore atteint : rien à réclamer.
  const app = base({ jourPaiement: String(AUJ) });
  poserMois(app, moisIlYA(1));
  app.setPaid('lea', moisIlYA(3), 1);
  poserMois(app, moisIlYA(3));
  ok('le jour même du paiement, on ne réclame pas encore',
    !app.impayesEnfant(lea(app)).mois.some((m) => m.mk === moisIlYA(1)),
    'jour convenu : le ' + AUJ);
}
if (AUJ > 1) {
  // Jour de paiement passé : le mois dernier devient réclamable, en « urgent ».
  const app = base({ jourPaiement: String(AUJ - 1) });
  poserMois(app, moisIlYA(1));
  app.setPaid('lea', moisIlYA(3), 1);
  poserMois(app, moisIlYA(3));
  app.setPaid('lea', moisIlYA(3), du(app, moisIlYA(3)));
  const r = app.impayesEnfant(lea(app));
  ok('le jour de paiement passé, le mois dernier est réclamé',
    r.mois.some((m) => m.mk === moisIlYA(1)), 'jour convenu : le ' + (AUJ - 1));
  const rap = app.rappels().find((x) => x.cle.startsWith('impaye'));
  ok('un seul mois de retard donne « urgent »', rap && rap.niveau === 'urgent',
    rap ? rap.niveau : '(aucun)');
} else {
  ok('(le 1ᵉʳ du mois, aucun jour de paiement ne peut être passé)', true,
    'contrôle sans objet aujourd’hui');
}
{
  // Deux mois de retard : ce n'est plus un décalage de calendrier.
  const app = base();
  poserMois(app, moisIlYA(2));
  poserMois(app, moisIlYA(3));
  app.setPaid('lea', moisIlYA(3), 1);
  const rap = app.rappels().find((x) => x.cle.startsWith('impaye'));
  ok('deux mois de retard donnent « dépassé »', rap && rap.niveau === 'depasse',
    rap ? rap.niveau : '(aucun)');
  ok('le rappel renvoie à la fiche', rap.ecran === 'fiche');
  ok('sur le bon enfant', rap.etat && rap.etat.selChild === 'lea');
  ok('et sur le mois le PLUS ANCIEN', rap.etat.payMonth === moisIlYA(3),
    rap.etat.payMonth + ' — celui par lequel commencer');
  ok('le libellé n’accuse pas', /Notez l’encaissement s’il a été reçu/.test(rap.detail),
    'l’application ne sait pas si l’argent est arrivé');
  // « Suivi du paiement » est replié par défaut : l'ancre l'ouvre, comme celle
  // du cahier de vie ouvre « Santé & suivi » (§5.2 decies).
  ok('sans ancre, la section est repliée', app.sectionOuverte('paiement') === false);
  app.setState({ ...rap.etat });
  ok('avec l’ancre, elle est ouverte', app.sectionOuverte('paiement') === true,
    rap.etat.ancre);
}

// ---------- 5. le jour de paiement, tel qu'il est saisi ----------
console.log('\n--- 5. Le jour de paiement est un champ libre');
{
  const app = base();
  const j = (v) => app.jourPaiementDe({ jourPaiement: v });
  ok('« 5 » vaut 5', j('5') === 5);
  ok('« le 18 du mois » vaut 18', j('le 18 du mois') === 18);
  ok('vide ne vaut rien', j('') === null && j(undefined) === null);
  ok('un texte sans nombre ne vaut rien', j('début de mois') === null);
  ok('un nombre impossible ne vaut rien', j('99') === null, 'hors 1–31');
}

// ---------- 6. le mode démo ----------
console.log('\n--- 6. Rien en mode démo');
{
  // Les données livrées portent de vrais mois non soldés : c'est ce qui les
  // rend réalistes. Elles ne doivent lever aucun rappel pour autant — c'est
  // aussi ce qui garde l'invariant de la suite 23.
  const demo = creerApp(initialState);
  ok('les données livrées sont en mode démo', demo.state.isDemo === true);
  ok('aucun impayé n’en sort', demo.impayes().length === 0);
  ok('et toujours aucun rappel du tout', demo.rappels().length === 0,
    demo.rappels().map((r) => r.cle).join(', ') || '(vide)');

  const reel = creerApp(initialState, (s) => { s.isDemo = false; });
  ok('hors démo, les mêmes données en produisent', reel.impayes().length > 0,
    reel.impayes().length + ' enfant(s)');
  ok('le plus gros reste passe en tête',
    reel.impayes()[0].reste >= reel.impayes()[reel.impayes().length - 1].reste,
    reel.impayes().map((x) => x.enfant.prenom + ' ' + x.reste.toFixed(0) + '€').join(' · '));
}

// ---------- 7. c'est une lecture ----------
console.log('\n--- 7. Rien n’est modifié');
{
  const app = base();
  poserMois(app, moisIlYA(2));
  app.setPaid('lea', moisIlYA(2), 10);
  const etatAvant = JSON.stringify(app.state);
  const totalAvant = du(app, moisIlYA(2));
  app.impayes();
  app.impayesEnfant(lea(app));
  app.rappels();
  ok('l’état est inchangé', JSON.stringify(app.state) === etatAvant);
  ok('le total du mois est inchangé', du(app, moisIlYA(2)) === totalAvant,
    totalAvant.toFixed(2) + ' €');
}

// ---------- 8. à l'écran ----------
console.log('\n--- 8. À l’écran');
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
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);

{
  const app = base();
  poserMois(app, moisIlYA(2));
  poserMois(app, moisIlYA(3));
  app.setPaid('lea', moisIlYA(3), 1);
  const etat = { ...JSON.parse(JSON.stringify(app.state)), onboarded: true, screen: 'rappels' };
  const { ctx, page, errs } = await ouvre(etat);
  const t = await txt(page);
  ok('le rappel est affiché', /mois non soldés? — Léa/i.test(t),
    t.split('\n').find((l) => /soldé/.test(l)) || '(absent)');
  ok('il nomme les mois', /restants/.test(t));
  ok('il invite à noter avant de relancer', /Notez l’encaissement s’il a été reçu/.test(t));
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));

  // Le suivre doit poser l'enfant ET le mois : on arrive sur le champ à remplir.
  await page.evaluate(() => {
    const t2 = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && /non soldés? — /.test(d.textContent)).pop();
    let el = t2;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(700);
  const apres = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('le renvoi ouvre la fiche', apres.screen === 'fiche', apres.screen);
  ok('sur le bon enfant', apres.selChild === 'lea');
  ok('et sur le mois le plus ancien', apres.payMonth === moisIlYA(3), apres.payMonth);
  // ⚠️ « Suivi du paiement » est replié par défaut : le renvoi doit l'ouvrir,
  // comme le fait celui du cahier de vie pour « Santé & suivi » (§5.2 decies).
  // `ancre` est transitoire (retirée par `saveToStorage`) : ce qui se vérifie
  // ici est le RÉSULTAT, la section réellement dépliée à l'écran.
  ok('le champ « payé » de ce mois est là', /Reste à payer|Solde réglé/.test(await txt(page)),
    'la section « Suivi du paiement » s’est ouverte');
  await ctx.close();
}
{
  // Mode démo : la liste des rappels ne doit rien annoncer.
  const { ctx, page } = await ouvre({
    ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'rappels',
  });
  ok('rien n’est annoncé en mode démo', !/non soldé/i.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
