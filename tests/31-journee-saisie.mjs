// Saisir les heures depuis la vue journée.
//
// La saisie est organisée par enfant : pour noter le mardi soir ce que les
// trois enfants ont fait, il fallait trois passages par l'écran Saisie, avec
// un changement d'enfant à chaque fois. La vue journée les montrait déjà côte
// à côte, mais en lecture seule.
//
// ⚠️ Ce que cette suite garde :
//
//   1. une DATE se range dans la bonne cellule — mois, semaine, jour — y
//      compris quand la semaine est à cheval sur deux mois ;
//   2. un jour verrouillé par une nature sans travail n'est pas modifiable,
//      exactement comme sur l'écran Saisie : deux écrans ne doivent jamais
//      être en désaccord sur les mêmes données ;
//   3. les deux écrans écrivent au même endroit — ce qui est tapé ici se
//      retrouve dans la semaine, et inversement ;
//   4. le salaire mensualisé ne bouge pas : il ne dépend pas des heures
//      saisies.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const proche = (a, b) => Math.abs(a - b) < 0.0001;

/** Mardi 9 juin 2026 : semaine du lundi 8, donc index 1 de juin, jour 1. */
const MARDI = '2026-06-09';
const jours = (app, id, mk, w) => app.state.saisie[id][mk][w].days;

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. une date se range dans la bonne cellule ----------
console.log('\n--- 1. Une date se range dans la bonne cellule');
{
  const app = creerApp(initialState);
  const avant = [...jours(app, 'lea', '2026-06', 1)];
  app.setHeuresLe('lea', MARDI, 7.5);
  const apres = jours(app, 'lea', '2026-06', 1);
  ok('le mardi 9 juin est le jour 1 de la semaine 1',
    apres[1] === 7.5, JSON.stringify(apres));
  ok('les six autres jours sont intacts',
    apres.every((h, i) => i === 1 || h === avant[i]), JSON.stringify(avant));
  ok('la relecture concorde', proche(app.heuresSaisiesLe('lea', MARDI), 7.5));
}
{
  // ⚠️ Une semaine appartient au mois de son LUNDI. Le mercredi 1ᵉʳ juillet
  // 2026 relève donc de la semaine du 29 juin, rangée sous « 2026-06 ».
  //
  // ⚠️ Et ce juin-là est plus COURT que le calendrier dans les données
  // d'exemple : quatre semaines enregistrées pour cinq réelles. L'écran Saisie
  // borne sa navigation à ce qui existe et n'atteint jamais le 29 juin ; la vue
  // journée part d'une date et tombe dessus. Sans complétion, la frappe était
  // perdue sans un mot — c'est ce contrôle qui l'a révélé.
  const app = creerApp(initialState);
  ok('les données d’exemple n’ont que quatre semaines en juin',
    app.state.saisie.lea['2026-06'].length === 4,
    'le calendrier en compte cinq');
  app.setHeuresLe('lea', '2026-07-01', 6);
  const juin = app.state.saisie.lea['2026-06'];
  ok('le 1ᵉʳ juillet est écrit sous juin', juin.length === 5 && juin[4].days[2] === 6,
    'semaine du 29 juin, jour 2');
  ok('et rien n’a été écrit sous juillet',
    !app.state.saisie.lea['2026-07'] || app.state.saisie.lea['2026-07'][0].days[2] === 0);
  ok('la relecture le retrouve', proche(app.heuresSaisiesLe('lea', '2026-07-01'), 6));
}
{
  // Un mois jamais ouvert doit être créé à la demande, comme le fait `setDay`.
  const app = creerApp(initialState);
  ok('septembre 2026 n’existe pas encore', !app.monthHasData('lea', '2026-09'));
  app.setHeuresLe('lea', '2026-09-15', 9);
  ok('il est créé à l’écriture', app.monthHasData('lea', '2026-09'));
  ok('et porte les heures', proche(app.heuresSaisiesLe('lea', '2026-09-15'), 9));
}

// ---------- 2. les trois enfants d'un même jour ----------
console.log('\n--- 2. Les trois enfants d’un même jour, sans changer d’écran');
{
  const app = creerApp(initialState);
  app.setHeuresLe('lea', MARDI, 8);
  app.setHeuresLe('tom', MARDI, 7);
  app.setHeuresLe('jade', MARDI, 6.5);
  ok('chacun dans son propre arbre',
    proche(app.heuresSaisiesLe('lea', MARDI), 8)
    && proche(app.heuresSaisiesLe('tom', MARDI), 7)
    && proche(app.heuresSaisiesLe('jade', MARDI), 6.5),
    [app.heuresSaisiesLe('lea', MARDI), app.heuresSaisiesLe('tom', MARDI),
      app.heuresSaisiesLe('jade', MARDI)].join(' · '));
  ok('la journée en rend compte',
    proche(app.journeeData(MARDI).totalSaisi, 21.5),
    String(app.journeeData(MARDI).totalSaisi));
}

// ---------- 3. la même frontière que l'écran Saisie ----------
console.log('\n--- 3. Un jour verrouillé n’est pas modifiable');
{
  ['absE', 'congeAM', 'ferieC'].forEach((code) => {
    const app = creerApp(initialState, (s) => {
      const w = s.saisie.lea['2026-06'][1];
      w.days[1] = 0;
      w.nature = ['', code, '', '', '', '', ''];
    });
    app.setHeuresLe('lea', MARDI, 8);
    ok('« ' + code +' » refuse l’écriture', jours(app, 'lea', '2026-06', 1)[1] === 0,
      String(jours(app, 'lea', '2026-06', 1)[1]));
    ok('« ' + code + ' » n’a pas de champ à l’écran',
      app.isNatureSansTravail(app.natureDuJour('lea', MARDI)) === true);
  });
  // Un férié TRAVAILLÉ se saisit normalement, ici comme ailleurs.
  const app = creerApp(initialState, (s) => {
    const w = s.saisie.lea['2026-06'][1];
    w.days[1] = 0;
    w.nature = ['', 'ferieT', '', '', '', '', ''];
  });
  app.setHeuresLe('lea', MARDI, 8);
  ok('un férié travaillé accepte l’écriture', jours(app, 'lea', '2026-06', 1)[1] === 8);
}

// ---------- 4. les valeurs limites ----------
console.log('\n--- 4. Les valeurs limites');
{
  const app = creerApp(initialState);
  app.setHeuresLe('lea', MARDI, '');
  ok('une valeur vide vaut zéro', jours(app, 'lea', '2026-06', 1)[1] === 0);
  app.setHeuresLe('lea', MARDI, '7.25');
  ok('une décimale est acceptée', jours(app, 'lea', '2026-06', 1)[1] === 7.25);
  app.setHeuresLe('lea', MARDI, 'bonjour');
  ok('un texte vaut zéro', jours(app, 'lea', '2026-06', 1)[1] === 0);
  const avant = JSON.stringify(app.state.saisie);
  app.setHeuresLe('lea', 'pas une date', 8);
  ok('une date illisible ne fait rien', JSON.stringify(app.state.saisie) === avant);
}

// ---------- 5. les deux écrans écrivent au même endroit ----------
console.log('\n--- 5. Les deux écrans écrivent au même endroit');
{
  const app = creerApp(initialState, (s) => {
    s.selChild = 'lea'; s.selMonth = '2026-06'; s.selWeek = 1;
  });
  // Écrit par la journée, relu par l'écran Saisie.
  app.setHeuresLe('lea', MARDI, 7);
  ok('la semaine de l’écran Saisie le voit',
    app.getWeeks('lea', '2026-06')[1].days[1] === 7);
  // Écrit par l'écran Saisie, relu par la journée.
  app.setDay(1, 9);
  ok('et l’inverse aussi', proche(app.heuresSaisiesLe('lea', MARDI), 9),
    String(app.heuresSaisiesLe('lea', MARDI)));
}
{
  const app = creerApp(initialState);
  const en = () => app.state.enfants.find((e) => e.id === 'lea');
  const avant = app.payBreakdown(en(), '2026-06');
  app.setHeuresLe('lea', MARDI, avant.hr === 0 ? 8 : 0);
  const apres = app.payBreakdown(en(), '2026-06');
  ok('les heures du mois suivent', apres.hr !== avant.hr,
    avant.hr + ' h → ' + apres.hr + ' h');
  ok('le salaire mensualisé ne bouge pas',
    proche(apres.salaireFixe, avant.salaireFixe),
    'la mensualisation ne dépend pas des heures saisies');
}

// ---------- 6. à l'écran ----------
console.log('\n--- 6. À l’écran');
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
  // L'écran d'ouverture dure 1800 ms plus 350 de fondu : on attend qu'il ait
  // disparu, sans quoi il avalerait les frappes (§5.2 ter).
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
const champs = (p) => p.$$('input[aria-label^="Heures de"]');
const lu = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
const surJournee = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)),
  onboarded: true, screen: 'journee', jourVue: MARDI, ...extra,
});

{
  const { ctx, page, errs } = await ouvre(surJournee());
  const cs = await champs(page);
  // ⚠️ Deux enfants, pas trois : le contrat de Jade ne prévoit pas le mardi
  // (Lun, Mer–Ven), et ses heures du mardi sont bien à zéro. Avant
  // §5.2 quindecies ter, la frise retombait sur la grille par défaut et la
  // faisait apparaître un jour où elle n'est pas accueillie.
  ok('un champ par enfant présent ce jour-là', cs.length === 2, String(cs.length));
  ok('Jade n’est pas de la journée', !/Jade/.test(await txt(page)),
    'son contrat ne prévoit pas le mardi');
  ok('la note explique où vont les heures',
    /les mêmes que celles de l’écran Saisie/.test(await txt(page)));

  await cs[1].fill('7,5');
  await cs[1].evaluate((el) => el.blur());
  await page.waitForTimeout(400);
  const enr = await lu(page);
  ok('la frappe est enregistrée sur le bon enfant',
    enr.saisie.tom['2026-06'][1].days[1] === 7.5,
    JSON.stringify(enr.saisie.tom['2026-06'][1].days));
  ok('les autres enfants n’ont pas bougé',
    enr.saisie.lea['2026-06'][1].days[1] === 8.5
    && enr.saisie.jade['2026-06'][1].days[1] === initialState.saisie.jade['2026-06'][1].days[1],
    'Léa ' + enr.saisie.lea['2026-06'][1].days[1]);
  ok('la virgule est acceptée', enr.saisie.tom['2026-06'][1].days[1] === 7.5,
    '« 7,5 » et non « 75 »');
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{
  // ⚠️ Le tampon de saisie numérique est indexé par jour ET par enfant : une
  // frappe laissée en cours ne doit pas réapparaître le lendemain.
  const { ctx, page } = await ouvre(surJournee());
  const cs = await champs(page);
  await cs[0].fill('12');
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    const suiv = [...document.querySelectorAll('div')]
      .filter((d) => d.textContent.trim() === '›' && /cursor:\s*pointer/.test(d.getAttribute('style') || ''));
    suiv[0].click();
  });
  await page.waitForTimeout(600);
  const apres = await champs(page);
  const valeurs = await Promise.all(apres.map((c) => c.inputValue()));
  ok('la frappe ne suit pas au jour suivant', !valeurs.includes('12'), valeurs.join(' · '));
  ok('le jour affiché a bien changé', /mercredi 10 juin/.test(await txt(page)));
  await ctx.close();
}
{
  // Un jour verrouillé n'a pas de champ du tout : la pastille de nature dit
  // déjà pourquoi, un champ grisé de plus n'apprendrait rien.
  const s = surJournee();
  s.saisie.lea['2026-06'][1] = {
    ...s.saisie.lea['2026-06'][1],
    days: [8.5, 0, 8, 8.5, 8, 0, 0],
    nature: ['', 'absE', '', '', '', '', ''],
  };
  const { ctx, page } = await ouvre(s);
  const cs = await champs(page);
  // Léa marquée absente : il ne reste que Tom (Jade n’est pas là le mardi).
  ok('un enfant absent n’a pas de champ', cs.length === 1, String(cs.length));
  ok('mais sa pastille d’absence est là', /Absence/.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
