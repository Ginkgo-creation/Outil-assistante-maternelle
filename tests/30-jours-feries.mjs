// Les jours fériés proposés à la saisie.
//
// Deux choses très différentes, à ne pas confondre en lisant cette suite :
//
//   · le CALENDRIER doit être juste. Onze jours en métropole, treize en
//     Alsace-Moselle, dont quatre calculés depuis Pâques. Une erreur d'un jour
//     ferait annoncer un férié le mauvais jour, ce qui est pire que se taire.
//     Les dates de référence sont écrites en dur ici, année par année : ce sont
//     des faits publics, et les recalculer par le code testé ne prouverait
//     rien ;
//   · rien ne doit être MARQUÉ. Un férié reconnu s'affiche, il ne pose aucune
//     nature de jour, ne met aucune heure à zéro et ne change aucun montant.
//     Marquer un férié chômé d'office déclencherait, chez qui a activé les
//     ajustements de §5.1, une déduction que personne n'a demandée.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { joursFeries } = await import(SRC + '/data/feries.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/**
 * Les dates réelles, relevées hors de l'application. Les quatre mobiles
 * (lundi de Pâques, Ascension, lundi de Pentecôte, Vendredi saint) sont ce que
 * cette suite doit vraiment prouver : les sept autres sont des dates fixes.
 */
const REFERENCE = {
  2024: { 'Lundi de Pâques': '2024-04-01', Ascension: '2024-05-09', 'Lundi de Pentecôte': '2024-05-20' },
  2025: { 'Lundi de Pâques': '2025-04-21', Ascension: '2025-05-29', 'Lundi de Pentecôte': '2025-06-09' },
  2026: { 'Lundi de Pâques': '2026-04-06', Ascension: '2026-05-14', 'Lundi de Pentecôte': '2026-05-25' },
  2027: { 'Lundi de Pâques': '2027-03-29', Ascension: '2027-05-06', 'Lundi de Pentecôte': '2027-05-17' },
};
const FIXES = {
  'Jour de l’An': '01-01', 'Fête du Travail': '05-01', 'Victoire 1945': '05-08',
  'Fête nationale': '07-14', Assomption: '08-15', Toussaint: '11-01',
  'Armistice 1918': '11-11', 'Noël': '12-25',
};

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. le calendrier ----------
console.log('\n--- 1. Le calendrier est celui de la loi');
{
  [2024, 2025, 2026, 2027].forEach((an) => {
    const f = joursFeries(an);
    const noms = Object.values(f);
    ok(an + ' : onze jours fériés en métropole', noms.length === 11, String(noms.length));
    Object.entries(FIXES).forEach(([nom, jour]) => {
      ok(an + ' · ' + nom, f[an + '-' + jour] === nom, an + '-' + jour);
    });
    Object.entries(REFERENCE[an]).forEach(([nom, iso]) => {
      ok(an + ' · ' + nom + ' (mobile)', f[iso] === nom, iso);
    });
  });
}
{
  // Les mobiles doivent tomber le bon JOUR de la semaine, pas seulement à la
  // bonne date : c'est le contrôle qui attraperait un décalage systématique.
  const jourDe = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
  [2024, 2025, 2026, 2027].forEach((an) => {
    ok(an + ' : le lundi de Pâques est un lundi', jourDe(REFERENCE[an]['Lundi de Pâques']) === 1);
    ok(an + ' : l’Ascension est un jeudi', jourDe(REFERENCE[an].Ascension) === 4);
    ok(an + ' : le lundi de Pentecôte est un lundi', jourDe(REFERENCE[an]['Lundi de Pentecôte']) === 1);
  });
}
{
  // Alsace-Moselle : deux jours de plus, et le Vendredi saint est bien deux
  // jours avant Pâques (le 5 avril 2026 → le 3).
  const f = joursFeries(2026, true);
  ok('Alsace-Moselle : treize jours', Object.keys(f).length === 13, String(Object.keys(f).length));
  ok('Vendredi saint le 03/04/2026', f['2026-04-03'] === 'Vendredi saint');
  ok('Saint-Étienne le 26/12', f['2026-12-26'] === 'Saint-Étienne');
  ok('le régime ordinaire ne les a pas',
    !joursFeries(2026)['2026-04-03'] && !joursFeries(2026)['2026-12-26']);
}
{
  // Les dates sont construites en heure LOCALE. `toISOString()` reculerait le
  // 1ᵉʳ mai au 30 avril une bonne partie de l'année.
  const f = joursFeries(2026);
  ok('le 1ᵉʳ mai est au 1ᵉʳ mai', f['2026-05-01'] === 'Fête du Travail' && !f['2026-04-30']);
  ok('Noël est au 25 décembre', f['2026-12-25'] === 'Noël' && !f['2026-12-24']);
  ok('une année illisible ne rend rien', Object.keys(joursFeries('')).length === 0);
}

// ---------- 2. le rapprochement avec les semaines de saisie ----------
console.log('\n--- 2. Le rapprochement avec les semaines de saisie');
{
  const app = creerApp(initialState);
  // Semaine du lundi 13 juillet 2026 : le 14 est un mardi.
  const sem = app.feriesSemaine('2026-07', 1);
  ok('sept jours rendus', sem.length === 7);
  ok('la Fête nationale tombe le mardi', sem[1] === 'Fête nationale', JSON.stringify(sem));
  ok('les six autres jours sont vides', sem.filter((x) => x).length === 1);

  const sansRien = app.feriesSemaine('2026-06', 0);
  ok('une semaine sans férié ne dit rien', sansRien.every((x) => x === ''),
    'juin 2026 n’en compte aucun');
}
{
  // ⚠️ Une semaine peut être à cheval sur deux ANNÉES. La semaine du lundi
  // 29 décembre 2025 contient le 1ᵉʳ janvier 2026 : prendre l'année de la clé
  // de mois ferait manquer le Jour de l'An.
  const app = creerApp(initialState);
  const sem = app.feriesSemaine('2025-12', 4);
  ok('la semaine à cheval trouve le Jour de l’An', sem[3] === 'Jour de l’An', JSON.stringify(sem));
  ok('et Noël la semaine d’avant', app.feriesSemaine('2025-12', 3)[3] === 'Noël');
}
{
  const app = creerApp(initialState);
  ok('une date ordinaire n’est pas fériée', app.ferieNom('2026-06-17') === '');
  ok('une date vide non plus', app.ferieNom('') === '' && app.ferieNom(null) === '');
}

// ---------- 3. Alsace-Moselle suit le réglage de l'assistante maternelle ----------
console.log('\n--- 3. Alsace-Moselle suit le réglage déjà présent (§5.1 quinquies)');
{
  const ordinaire = creerApp(initialState, (s) => { s.amAlsaceMoselle = false; });
  const alsace = creerApp(initialState, (s) => { s.amAlsaceMoselle = true; });
  ok('sans le réglage, pas de Vendredi saint', ordinaire.ferieNom('2026-04-03') === '');
  ok('avec le réglage, oui', alsace.ferieNom('2026-04-03') === 'Vendredi saint');
  ok('le 26 décembre suit la même règle',
    ordinaire.ferieNom('2026-12-26') === '' && alsace.ferieNom('2026-12-26') === 'Saint-Étienne');
}

// ---------- 4. ce qu'on dit d'un férié ----------
console.log('\n--- 4. Ce que l’application dit d’un férié');
{
  const app = creerApp(initialState);
  const en = app.state.enfants.find((e) => e.id === 'lea');
  ok('un jour ordinaire ne rend rien', app.ferieInfo(en, '2026-06-17') === null);
  const i = app.ferieInfo(en, '2026-07-14');
  ok('la Fête nationale est reconnue', i && i.nom === 'Fête nationale');
  ok('le contrat de Léa ne prévoit pas les fériés travaillés', i.travailles === false);
  en.ferieTravailles = true;
  ok('le champ du contrat est repris', app.ferieInfo(en, '2026-07-14').travailles === true,
    'en.ferieTravailles, celui qu’imprime déjà le projet de contrat');
  ok('le 1ᵉʳ mai est distingué', app.ferieInfo(en, '2026-05-01').premierMai === true);
  ok('les autres non', app.ferieInfo(en, '2026-07-14').premierMai === false);
}

// ---------- 5. rien n'est marqué, aucun montant ne bouge ----------
console.log('\n--- 5. Rien n’est marqué, aucun montant ne bouge');
{
  // C'est le contrôle central : reconnaître un férié est une LECTURE.
  const app = creerApp(initialState, (s) => { s.selMonth = '2026-07'; s.selWeek = 1; });
  const en = () => app.state.enfants.find((e) => e.id === 'lea');
  const etatAvant = JSON.stringify(app.state);
  const avant = app.payBreakdown(en(), '2026-07');

  app.feriesSemaine('2026-07', 1);
  app.ferieNom('2026-07-14');
  app.ferieInfo(en(), '2026-07-14');

  ok('l’état est inchangé', JSON.stringify(app.state) === etatAvant);
  const apres = app.payBreakdown(en(), '2026-07');
  ok('le total du mois est inchangé', apres.total === avant.total, avant.total.toFixed(2) + ' €');
  ok('les heures aussi', apres.hr === avant.hr);
  ok('aucune nature n’a été posée',
    apres.counts.ferieC === avant.counts.ferieC && apres.counts.ferieT === avant.counts.ferieT,
    'chômés ' + apres.counts.ferieC + ' · travaillés ' + apres.counts.ferieT);
  ok('et il n’y en avait aucune au départ',
    avant.counts.ferieC === 0 && avant.counts.ferieT === 0,
    'le 14 juillet 2026 reste à marquer à la main');
}
{
  // Même sur une base où les ajustements de §5.1 sont activés : ce sont eux qui
  // pourraient transformer un marquage automatique en euros perdus.
  const app = creerApp(initialState, (s) => {
    s.optionsJours = { ...(s.optionsJours || {}), deduireAbsences: true, majoFerieTrav: 25 };
    s.selMonth = '2026-07';
  });
  const en = app.state.enfants.find((e) => e.id === 'lea');
  const avant = app.payBreakdown(en, '2026-07').total;
  app.feriesSemaine('2026-07', 1);
  ok('avec les ajustements activés, le total ne bouge pas non plus',
    app.payBreakdown(en, '2026-07').total === avant, avant.toFixed(2) + ' €');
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
  await page.waitForTimeout(1200);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
/** Ouvre la feuille des natures sur un jour de la semaine affichée. */
const ouvrirNature = (page, idx) => page.evaluate((i) => {
  const pastilles = [...document.querySelectorAll('div')].filter((d) =>
    /cursor:\s*pointer/.test(d.getAttribute('style') || '')
    && d.querySelectorAll('div').length === 0
    && /Présence|Absence|Congé|Férié/.test(d.innerText));
  pastilles[i].click();
}, idx);

const saisieSur = (mois, semaine, extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)),
  onboarded: true, screen: 'saisie', selChild: 'lea', selMonth: mois, selWeek: semaine, ...extra,
});

{
  // Juin 2026 ne compte aucun férié : l'écran des données d'exemple est
  // exactement celui d'avant, ce qui garde la suite 9 juste.
  // ⚠️ Thème fixé à « neutre » : du 1er au 26 décembre, le thème de Noël
  // s'applique de lui-même et son bandeau dit « Noël » — la suite prenait ce
  // mot pour un férié nommé et échouait tout le mois, sans rien de cassé.
  const { ctx, page } = await ouvre({ ...saisieSur('2026-06', 2), isDemo: true, theme: 'neutre' });
  // ⚠️ Ne pas chercher « jour férié » : les cartes de comptage de l’écran
  // portent déjà « Jour férié chômé » et « Jour férié travaillé ». Ce qu’on
  // vérifie, c’est qu’aucun NOM de férié n’apparaît.
  const t = await txt(page);
  const nomsFeries = [...new Set(Object.values(joursFeries(2026, true)))];
  ok('aucun férié nommé sur les données d’exemple',
    nomsFeries.every((n) => !t.includes(n)),
    nomsFeries.filter((n) => t.includes(n)).join(', ') || 'aucun');
  ok('et aucun bandeau de férié', !/— jour férié/.test(t));
  await ctx.close();
}
{
  const { ctx, page, errs } = await ouvre(saisieSur('2026-07', 1));
  const t = await txt(page);
  ok('la semaine du 13 juillet nomme le férié', /Fête nationale/.test(t));
  ok('un seul jour est signalé', (t.match(/Fête nationale/g) || []).length === 1);

  await ouvrirNature(page, 1);
  await page.waitForTimeout(500);
  const t2 = await txt(page);
  ok('la feuille des natures le rappelle', /Fête nationale — jour férié/.test(t2));
  ok('elle renvoie au contrat', /ne prévoit pas les jours fériés travaillés/.test(t2));
  ok('elle dit que rien n’est marqué', /Rien n’est marqué à votre place/.test(t2));
  ok('les deux choix sont là', /Jour férié chômé/.test(t2) && /Jour férié travaillé/.test(t2));
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));

  // Rien ne doit avoir été écrit du seul fait d'avoir regardé.
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const sem = enregistre.saisie.lea['2026-07'];
  ok('aucune nature n’a été enregistrée',
    !sem || !sem[1] || !sem[1].nature || sem[1].nature.every((n) => !n));
  await ctx.close();
}
{
  // Un jour ordinaire de la même semaine : pas de bandeau.
  const { ctx, page } = await ouvre(saisieSur('2026-07', 1));
  await ouvrirNature(page, 2);
  await page.waitForTimeout(500);
  ok('le mercredi n’a pas de bandeau', !/— jour férié/.test(await txt(page)));
  await ctx.close();
}
{
  // Le 1ᵉʳ mai 2026 est un vendredi : la mention de droit doit apparaître.
  // Premier lundi de mai 2026 = le 4 ; le 1ᵉʳ est donc dans la semaine du
  // 27 avril, dernière semaine d'avril.
  const { ctx, page } = await ouvre(saisieSur('2026-04', 3));
  const t = await txt(page);
  ok('le 1ᵉʳ mai est repéré depuis avril', /Fête du Travail/.test(t), 'semaine du 27 avril');
  await ouvrirNature(page, 4);
  await page.waitForTimeout(500);
  ok('et il est présenté comme chômé de droit',
    /seul jour férié chômé de droit/.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
