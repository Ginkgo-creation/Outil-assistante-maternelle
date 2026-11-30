// Une base neuve s'ouvre sur le mois d'AUJOURD'HUI.
//
// Le défaut : les données d'exemple portent des mois écrits en dur
// (`'2026-06'`), et « Démarrer à vide » ne remettait que les enfants et les
// heures à zéro. Une base vierge s'ouvrait donc sur juin 2026 quel que soit le
// jour — constaté sur le site publié le 30 novembre 2026 : cinq mois à
// remonter avant la première saisie, avec le risque de saisir au mauvais mois.
//
// La date est fixée en remplaçant `aujourdhuiISO` sur l'instance : la suite ne
// dépend donc pas du jour où elle tourne.
import { SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/** Une App au jour donné, sur laquelle on appuie sur `geste`. */
function apres(jour, geste) {
  const app = creerApp(initialState);
  app.aujourdhuiISO = () => jour;
  if (geste === 'repartirZero') {
    // Hors navigateur, `window` n'existe pas : on fournit la confirmation.
    const avant = globalThis.window;
    globalThis.window = { ...(avant || {}), confirm: () => true };
    try { app.repartirZero(); } finally { globalThis.window = avant; }
  } else app[geste]();
  return app;
}
const MOIS = ['selMonth', 'pickerMonth', 'payMonth', 'pajeMonth', 'actMois'];

console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

console.log('\n--- 1. « Démarrer à vide » part d’aujourd’hui');
{
  const app = apres('2026-11-30', 'startEmpty');
  const s = app.state;
  ok('tous les mois sont novembre 2026', MOIS.every((k) => s[k] === '2026-11'),
    MOIS.map((k) => k + '=' + s[k]).join(' '));
  ok('la semaine est celle du 30 novembre (5ᵉ du mois)', s.selWeek === 4, 'selWeek=' + s.selWeek);
  ok('les années suivent', s.recapYear === 2026 && s.congesYear === 2026);
  ok('et rien n’est saisi', JSON.stringify(s.saisie) === '{}' && s.enfants.length === 0);
}

console.log('\n--- 2. Les semaines à cheval');
{
  // Le 1ᵉʳ décembre 2026 est un mardi : sa semaine commence le lundi 30
  // novembre, et une semaine appartient au mois de son lundi (§5.2 quindecies).
  const s = apres('2026-12-01', 'startEmpty').state;
  ok('le 1ᵉʳ décembre relève de la semaine du 30 novembre',
    s.selMonth === '2026-11' && s.selWeek === 4, s.selMonth + ' #' + s.selWeek);
  const j = apres('2027-01-15', 'startEmpty').state;
  ok('le 15 janvier 2027 : janvier, 2ᵉ semaine', j.selMonth === '2027-01' && j.selWeek === 1, j.selMonth + ' #' + j.selWeek);
  ok('et l’année passe à 2027', j.recapYear === 2027 && j.congesYear === 2027);
  const l = apres('2026-06-01', 'startEmpty').state;
  ok('un lundi 1ᵉʳ ouvre la 1ʳᵉ semaine de son mois', l.selMonth === '2026-06' && l.selWeek === 0, l.selMonth + ' #' + l.selWeek);
}

console.log('\n--- 3. La semaine choisie existe bien à l’écran');
{
  // L'écran Saisie écrête sur les semaines qui existent : une semaine hors
  // bornes ramènerait silencieusement à la dernière.
  ['2026-11-30', '2026-12-01', '2027-01-15', '2027-03-31'].forEach((jour) => {
    const app = apres(jour, 'startEmpty');
    const n = app.genWeeks(app.state.selMonth).length;
    ok(jour + ' : semaine ' + (app.state.selWeek + 1) + ' sur ' + n, app.state.selWeek < n);
  });
}

console.log('\n--- 4. « Repartir de zéro » fait de même');
{
  const s = apres('2027-02-10', 'repartirZero').state;
  ok('février 2027 partout', MOIS.every((k) => s[k] === '2027-02'), MOIS.map((k) => k + '=' + s[k]).join(' '));
}

console.log('\n--- 5. La démo garde ses mois');
{
  // Les heures d'exemple sont saisies en juin 2026 : la démo doit s'y ouvrir,
  // sinon elle montrerait un mois vide.
  const s = apres('2026-11-30', 'startDemo').state;
  ok('la démo reste en juin 2026', s.selMonth === '2026-06' && s.pajeMonth === '2026-06', s.selMonth);
}

console.log(ko ? `\n${ko} échec(s).` : '\nToutes les vérifications passent.');
process.exit(ko ? 1 : 0);
