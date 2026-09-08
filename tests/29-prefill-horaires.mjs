// Pré-remplir la semaine depuis les horaires du contrat.
//
// Le raccourci écrit dans `state.saisie`, c'est-à-dire dans ce qui commande les
// montants déclarés. Cette suite existe pour tenir les quatre garanties qui le
// rendent acceptable :
//
//   1. rien n'est proposé tant que les horaires ne sont pas RÉELLEMENT saisis
//      — sans quoi on écrirait la grille par défaut (cinq jours de 8h30 à
//      17h00, soit 42h30) dans la saisie d'un enfant à 35 h : le défaut de
//      §5.1 bis, mais cette fois dans les données ;
//   2. rien n'est jamais écrasé : un jour saisi, verrouillé par une nature sans
//      travail, ou hors des dates du contrat, est laissé tel quel ;
//   3. la semaine du cycle est celle du CALENDRIER, pas celle que la fiche a
//      sous les yeux — le piège de §5.2 quindecies ;
//   4. la lecture ne change rien, et l'écriture n'ajoute que des heures : le
//      salaire mensualisé ne bouge pas.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/** La grille livrée aux tests : 8h30 par jour, mercredi court, week-end fermé. */
const j = (on, debut = '08:30', fin = '17:00') => ({ on, debut, fin });
const GRILLE = () => [j(true), j(true), j(true, '08:30', '12:30'), j(true), j(true), j(false), j(false)];
const HEURES_GRILLE = [8.5, 8.5, 4, 8.5, 8.5, 0, 0];
const TOTAL_GRILLE = 38;

const MK = '2026-06';
const VIDE = [0, 0, 0, 0, 0, 0, 0];
const semaineVide = (o = {}) => ({ label: 'Sem. du 1 juin', days: [...VIDE], midi: 0, gouter: 0, km: 0, ...o });
const lea = (app) => app.state.enfants.find((e) => e.id === 'lea');

/** Une App sur Léa, semaine 0 de juin 2026, horaires posés et semaine vidée. */
const faire = (over = {}, sem = {}) => creerApp(initialState, (s) => {
  s.selChild = 'lea'; s.selMonth = MK; s.selWeek = 0;
  Object.assign(s.enfants.find((e) => e.id === 'lea'), { horairesJours: GRILLE() }, over);
  s.saisie.lea[MK][0] = semaineVide(sem);
});

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. sans horaires saisis, rien n'est proposé ----------
console.log('\n--- 1. Rien ne se propose tant que les horaires ne sont pas saisis');
{
  // Un enfant dont la grille n'a jamais été saisie. `horairesJours()` lui
  // renverrait pourtant la grille PAR DÉFAUT — cinq jours de 8h30 à 17h00,
  // soit 42h30 — et c'est exactement ce qu'il ne faut pas lui proposer : son
  // contrat est à 35 h.
  //
  // ⚠️ Ce cas ne vient plus des données d'exemple : elles portent désormais
  // une grille cohérente avec chaque contrat (§5.2 quindecies ter). On le
  // fabrique donc, parce que c'est la situation de toute fiche neuve.
  const app = creerApp(initialState, (s) => {
    s.selChild = 'lea'; s.selMonth = MK; s.selWeek = 0;
    s.saisie.lea[MK][0] = semaineVide();
    s.enfants.forEach((c) => { delete c.horairesJours; });
  });
  const en = lea(app);
  ok('la grille n’a pas été saisie', !Array.isArray(en.horairesJours));
  ok('la grille par défaut vaudrait 42h30',
    app.heuresSemGrille(app.horairesJours(en)) === 42.5,
    String(app.heuresSemGrille(app.horairesJours(en))));
  ok('mais aucun jour n’est proposé', app.prefillSemaine(en, MK, 0).jours.length === 0);

  const avant = JSON.stringify(app.state.saisie);
  app.remplirSemaineHoraires();
  ok('et l’action ne fait rien', JSON.stringify(app.state.saisie) === avant);

  const tom = app.state.enfants.find((e) => e.id === 'tom');
  ok('Tom est à 35 h au contrat', +tom.heuresSem === 35);
  ok('rien ne lui est proposé non plus', app.prefillSemaine(tom, MK, 0).jours.length === 0,
    'sinon on lui écrirait 42h30');
}

// ---------- 2. ce qui est proposé est la grille du contrat ----------
console.log('\n--- 2. Ce qui est proposé est exactement la grille du contrat');
{
  const app = faire();
  const p = app.prefillSemaine(lea(app), MK, 0);
  ok('cinq jours à poser', p.jours.length === 5, String(p.jours.length));
  ok('38h00 au total', p.heures === TOTAL_GRILLE, String(p.heures));
  ok('le mercredi court est respecté', p.jours[2].h === 4, String(p.jours[2].h));
  ok('le week-end fermé n’est pas proposé', p.jours.every((x) => x.i < 5));

  app.remplirSemaineHoraires();
  const jours = app.state.saisie.lea[MK][0].days;
  ok('les heures sont posées à l’identique',
    JSON.stringify(jours) === JSON.stringify(HEURES_GRILLE), JSON.stringify(jours));
  ok('le total de la semaine vaut 38 h',
    app.weekTotal(app.state.saisie.lea[MK][0]) === TOTAL_GRILLE);

  // Deuxième appui : plus rien à poser, donc rien ne bouge.
  ok('plus rien n’est proposé ensuite', app.prefillSemaine(lea(app), MK, 0).jours.length === 0);
  app.remplirSemaineHoraires();
  ok('un second appui ne change rien',
    JSON.stringify(app.state.saisie.lea[MK][0].days) === JSON.stringify(HEURES_GRILLE));
}

// ---------- 3. rien n'est jamais écrasé ----------
console.log('\n--- 3. Rien n’est jamais écrasé');
{
  // Une heure déjà tapée est toujours la bonne : c'est l'utilisatrice qui y était.
  const app = faire({}, { days: [0, 6, 0, 0, 0, 0, 0] });
  const p = app.prefillSemaine(lea(app), MK, 0);
  ok('le jour déjà saisi n’est pas proposé',
    p.jours.length === 4 && !p.jours.some((x) => x.i === 1), String(p.jours.length));
  ok('les heures à poser l’excluent', p.heures === TOTAL_GRILLE - 8.5, String(p.heures));
  app.remplirSemaineHoraires();
  ok('et il garde sa valeur', app.state.saisie.lea[MK][0].days[1] === 6,
    String(app.state.saisie.lea[MK][0].days[1]));
}
{
  // Les natures sans travail verrouillent le champ (`setDay` s'y arrête déjà) :
  // le pré-remplissage doit s'arrêter à la même frontière.
  ['absE', 'congeAM', 'ferieC'].forEach((code) => {
    const app = faire({}, { nature: ['', '', '', code, '', '', ''] });
    ok('« ' + code + ' » n’est pas proposé',
      !app.prefillSemaine(lea(app), MK, 0).jours.some((x) => x.i === 3));
    app.remplirSemaineHoraires();
    ok('« ' + code + ' » reste à zéro', app.state.saisie.lea[MK][0].days[3] === 0,
      String(app.state.saisie.lea[MK][0].days[3]));
  });
  // Un férié TRAVAILLÉ se saisit normalement : il doit, lui, être proposé.
  const app = faire({}, { nature: ['', '', '', 'ferieT', '', '', ''] });
  ok('un férié travaillé est proposé',
    app.prefillSemaine(lea(app), MK, 0).jours.some((x) => x.i === 3));
}

// ---------- 4. les dates du contrat sont respectées ----------
console.log('\n--- 4. Les dates du contrat sont respectées');
{
  // Semaine du lundi 1ᵉʳ juin 2026, contrat qui démarre le mercredi 3.
  const app = faire({ debutContrat: '03/06/2026' });
  const p = app.prefillSemaine(lea(app), MK, 0);
  ok('les jours d’avant le début sont écartés',
    JSON.stringify(p.jours.map((x) => x.i)) === '[2,3,4]',
    JSON.stringify(p.jours.map((x) => x.i)));
  app.remplirSemaineHoraires();
  const d = app.state.saisie.lea[MK][0].days;
  ok('lundi et mardi restent vides', d[0] === 0 && d[1] === 0, JSON.stringify(d));
}
{
  const app = faire({ finContrat: '03/06/2026' });
  ok('les jours d’après la fin aussi',
    JSON.stringify(app.prefillSemaine(lea(app), MK, 0).jours.map((x) => x.i)) === '[0,1,2]');
}

// ---------- 5. le cycle est celui du calendrier ----------
console.log('\n--- 5. La semaine du cycle est celle du calendrier, pas celle de la fiche');
{
  // Cycle de deux semaines : la première comme la grille (38 h), la seconde à
  // quatre heures sur chacun des cinq jours (20 h). Le repère est le lundi du
  // début de contrat,
  // le 02/09/2024 — 91 semaines avant le lundi 1ᵉʳ juin 2026, donc un nombre
  // IMPAIR : la première semaine de juin tombe sur la SECONDE du cycle.
  const courte = GRILLE().map((d) => (d.on ? j(true, '09:00', '13:00') : j(false)));
  const app = creerApp(initialState, (s) => {
    s.selChild = 'lea'; s.selMonth = MK; s.selWeek = 0;
    // La fiche, elle, affiche la première semaine du cycle. C'est le piège :
    // prendre `joursActifs()` donnerait 38 h au lieu de 16 h.
    s.cycleSel = 0;
    Object.assign(s.enfants.find((e) => e.id === 'lea'), {
      horairesCycle: { nb: 2, semaines: [GRILLE(), courte] },
    });
    s.saisie.lea[MK][0] = semaineVide();
    s.saisie.lea[MK][1] = semaineVide({ label: 'Sem. du 8 juin' });
  });
  const en = lea(app);
  ok('la fiche montre la semaine 1 du cycle', app.cycleSelIdx(en) === 0);
  ok('la fiche afficherait donc 38 h', app.heuresSemGrille(app.joursActifs(en)) === TOTAL_GRILLE);
  ok('mais le calendrier place la 1ʳᵉ semaine de juin sur la 2ᵈᵉ du cycle',
    app.cycleIndexFor(en, MK, 0) === 1, String(app.cycleIndexFor(en, MK, 0)));
  ok('ce sont donc 20 h qui sont proposées, pas 38',
    app.prefillSemaine(en, MK, 0).heures === 20,
    String(app.prefillSemaine(en, MK, 0).heures));
  ok('et 38 h sur la semaine suivante', app.prefillSemaine(en, MK, 1).heures === TOTAL_GRILLE,
    String(app.prefillSemaine(en, MK, 1).heures));
  app.remplirSemaineHoraires();
  ok('les heures posées sont celles de la bonne semaine',
    JSON.stringify(app.state.saisie.lea[MK][0].days) === JSON.stringify([4, 4, 4, 4, 4, 0, 0]),
    JSON.stringify(app.state.saisie.lea[MK][0].days));
}

// ---------- 6. lire ne change rien, écrire n'ajoute que des heures ----------
console.log('\n--- 6. La lecture ne change rien ; l’écriture n’ajoute que des heures');
{
  const app = faire();
  const etatAvant = JSON.stringify(app.state);
  const avant = app.payBreakdown(lea(app), MK);
  app.prefillSemaine(lea(app), MK, 0);
  ok('la lecture ne touche pas à l’état', JSON.stringify(app.state) === etatAvant);
  ok('ni au total du mois', app.payBreakdown(lea(app), MK).total === avant.total);

  app.remplirSemaineHoraires();
  const apres = app.payBreakdown(lea(app), MK);
  ok('le mois gagne exactement les heures posées',
    Math.abs(apres.hr - avant.hr - TOTAL_GRILLE) < 0.0001, (apres.hr - avant.hr) + ' h');
  ok('le salaire mensualisé ne bouge pas',
    Math.abs(apres.salaireFixe - avant.salaireFixe) < 0.0001,
    'la mensualisation ne dépend pas des heures saisies');
  ok('aucune heure en plus n’apparaît', apres.exTotal === avant.exTotal,
    '38 h restent sous les 42h30 du contrat');
}

// ---------- 7. à l'écran ----------
console.log('\n--- 7. À l’écran');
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
  // ⚠️ Les données d'exemple ont bien une grille depuis §5.2 quindecies ter,
  // mais leurs semaines sont déjà remplies du lundi au vendredi : il ne reste
  // aucun jour à poser, donc rien n'est proposé. L'écran Saisie est ainsi
  // exactement celui d'avant, ce qui garde la suite 09 juste — et vérifie du
  // même coup que la proposition disparaît quand la semaine est complète.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true; s.isDemo = true; s.screen = 'saisie';
  const { ctx, page } = await ouvre(s);
  ok('rien n’est proposé sur les données d’exemple', !/Remplir \d+ jour/.test(await txt(page)));
  await ctx.close();
}
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true; s.screen = 'saisie';
  s.selChild = 'lea'; s.selMonth = MK; s.selWeek = 0;
  s.enfants.find((e) => e.id === 'lea').horairesJours = GRILLE();
  s.saisie.lea[MK][0] = semaineVide();
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('la semaine part de zéro', /0h00/.test(t));
  ok('la proposition est là', /Remplir 5 jours · 38h00/.test(t),
    (t.split('\n').find((l) => /Remplir/.test(l)) || 'absente'));
  ok('elle dit d’où viennent les heures', /d’après les horaires du contrat/.test(t));
  ok('et qu’elle n’écrase rien', /Les jours déjà saisis ne bougent pas/.test(t));
  ok('elle nomme les jours concernés', /Lun, Mar, Mer, Jeu, Ven/.test(t));

  await page.evaluate(() => {
    const el = [...document.querySelectorAll('[role="button"]')]
      .find((d) => /^Remplir \d+ jour/.test(d.innerText.trim()));
    el.click();
  });
  await page.waitForTimeout(600);
  const t2 = await txt(page);
  ok('un appui pose les heures', /38h00/.test(t2));
  ok('et la proposition disparaît', !/Remplir \d+ jour/.test(t2));
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));

  // Ce qui est posé doit se retrouver dans les données enregistrées.
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('les heures sont enregistrées',
    JSON.stringify(enregistre.saisie.lea[MK][0].days) === JSON.stringify(HEURES_GRILLE),
    JSON.stringify(enregistre.saisie.lea[MK][0].days));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
