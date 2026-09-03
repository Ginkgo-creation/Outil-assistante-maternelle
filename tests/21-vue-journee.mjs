// « Ma journée » — tous les enfants d'une même journée, sur une frise.
//
// Ce que la suite garde surtout : le repérage d'une date dans les semaines de
// saisie, le respect du cycle pluri-hebdomadaire, et le fait qu'on ne place
// PAS sur la frise des heures dont on ignore le début.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { FRISE_DEBUT, FRISE_FIN } = await import(SRC + '/logic/journee.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const proche = (a, b) => Math.abs(a - b) < 0.005;
const faire = (patch) => creerApp(initialState, patch);
/** Une grille d'horaires : cinq jours identiques, week-end fermé. */
const grille = (debut, fin) => [
  { on: true, debut, fin }, { on: true, debut, fin }, { on: true, debut, fin },
  { on: true, debut, fin }, { on: true, debut, fin }, { on: false }, { on: false },
];

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. repérer une date dans la saisie ----------
console.log('\n--- 1. Repérer une date dans les semaines de saisie');
{
  const app = faire();
  // Juin 2026 : le 1er est un lundi, donc les semaines démarrent les 1, 8, 15, 22, 29.
  const r = app.repereDuJour('2026-06-09');
  ok('le mois est trouvé', r.monthKey === '2026-06', r.monthKey);
  ok('la semaine aussi', r.semaineIdx === 1, 'semaine ' + r.semaineIdx);
  ok('le jour aussi, lundi = 0', r.jourIdx === 1, 'mardi = ' + r.jourIdx);
  ok('le lundi de la semaine est juste', r.lundi.getDate() === 8, String(r.lundi.getDate()));
  ok('les heures saisies sont retrouvées',
    proche(app.heuresSaisiesLe('lea', '2026-06-09'), 8.5), app.heuresSaisiesLe('lea', '2026-06-09') + ' h');
  ok('un dimanche sans heures rend zéro', proche(app.heuresSaisiesLe('lea', '2026-06-14'), 0));
  ok('une date sans saisie rend zéro', proche(app.heuresSaisiesLe('lea', '2019-03-04'), 0));
  ok('une date illisible ne casse rien', app.repereDuJour('pas une date') === null);

  // ⚠️ Une semaine à cheval sur deux mois appartient au mois de son LUNDI.
  const cheval = app.repereDuJour('2026-07-01');   // mercredi, semaine du lundi 29 juin
  ok('une semaine à cheval appartient au mois de son lundi',
    cheval.monthKey === '2026-06' && cheval.semaineIdx === 4,
    cheval.monthKey + ' semaine ' + cheval.semaineIdx);
}

// ---------- 2. le créneau prévu ----------
console.log('\n--- 2. Le créneau prévu au contrat');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea'
      ? { ...e, horairesJours: grille('08:00', '16:30') } : e));
  });
  const lea = app.getEn('lea');
  const c = app.creneauPrevu(lea, '2026-06-09');
  ok('les bornes sont lues', c.debut === '08:00' && c.fin === '16:30');
  ok('la durée est calculée', proche(c.duree, 8.5), c.duree + ' h');
  ok('les minutes sont converties', c.debutMin === 480 && c.finMin === 990,
    c.debutMin + ' → ' + c.finMin);
  ok('un samedi ne donne aucun créneau', app.creneauPrevu(lea, '2026-06-13') === null);
  const ferme = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea'
      ? { ...e, horairesJours: grille('09:00', '09:00') } : e));
  });
  ok('un créneau à durée nulle est écarté',
    ferme.creneauPrevu(ferme.getEn('lea'), '2026-06-09') === null,
    'une barre de largeur zéro n’apprendrait rien');
}

// ---------- 3. le cycle est respecté ----------
console.log('\n--- 3. Le cycle pluri-hebdomadaire est respecté');
{
  // Deux semaines alternées : la première à 8 h, la seconde à 4 h.
  const app = faire((s) => {
    s.cycleSel = 1;   // l'utilisatrice regarde la semaine 2 dans la fiche
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? {
      ...e,
      debutContrat: '01/06/2026',
      horairesCycle: { nb: 2, semaines: [grille('08:00', '16:00'), grille('08:00', '12:00')] },
    } : e));
  });
  const lea = app.getEn('lea');
  ok('le cycle est actif', app.cycleOn(lea) === true);
  const s1 = app.creneauPrevu(lea, '2026-06-02');   // semaine du 1er juin = semaine 1
  const s2 = app.creneauPrevu(lea, '2026-06-09');   // semaine du 8 juin = semaine 2
  ok('la première semaine du cycle donne 8 h', proche(s1.duree, 8), s1.duree + ' h');
  ok('la seconde en donne 4', proche(s2.duree, 4), s2.duree + ' h');
  ok('la grille consultée dans la fiche n’influence pas la journée',
    app.cycleSelIdx(lea) === 1 && proche(s1.duree, 8),
    'cycleSel vaut 1, et le 2 juin reste en semaine 1');
}

// ---------- 4. qui figure dans la journée ----------
console.log('\n--- 4. Qui figure dans la journée');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => {
      if (e.id === 'lea') return { ...e, horairesJours: grille('08:00', '17:00') };
      // Tom : contrat déjà terminé.
      if (e.id === 'tom') return { ...e, finContrat: '01/01/2025' };
      // Jade : contrat pas encore commencé.
      if (e.id === 'jade') return { ...e, debutContrat: '01/01/2030' };
      return e;
    });
  });
  const d = app.journeeData('2026-06-09');
  ok('seul l’enfant dont le contrat court figure', d.lignes.length === 1
    && d.lignes[0].enfant.id === 'lea', d.lignes.map((l) => l.enfant.prenom).join(', '));
  ok('un contrat terminé est écarté', !d.lignes.some((l) => l.enfant.id === 'tom'));
  ok('un contrat futur aussi', !d.lignes.some((l) => l.enfant.id === 'jade'));
  const vide = app.journeeData('2026-06-13');
  ok('un samedi ne montre personne', vide.lignes.length === 0);
}

// ---------- 5. absences et natures de jour ----------
console.log('\n--- 5. Une absence retire l’enfant des présents');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea'
      ? { ...e, horairesJours: grille('08:00', '17:00') } : e));
    // Semaine du 8 juin : mardi en absence enfant.
    s.saisie.lea['2026-06'] = s.saisie.lea['2026-06'].map((w, i) => (i === 1
      ? { ...w, days: [8, 0, 8, 8, 8, 0, 0], nature: ['', 'absE', '', '', '', '', ''] }
      : w));
  });
  const d = app.journeeData('2026-06-09');
  const lea = d.lignes.find((l) => l.enfant.id === 'lea');
  ok('la nature du jour est lue', lea.nature === 'absE', lea.nature);
  ok('un créneau reste prévu', !!lea.prevu, 'le contrat, lui, n’a pas changé');
  ok('mais l’enfant n’est pas compté présent', lea.present === false);
  ok('il ne compte pas dans la simultanéité',
    !d.presents.some((l) => l.enfant.id === 'lea'));
}

// ---------- 6. simultanéité et capacité ----------
console.log('\n--- 6. Simultanéité et capacité d’agrément');
{
  // Trois enfants aux horaires décalés : au plus deux ensemble.
  const app = faire((s) => {
    s.amAgrement = { numero: 'X', delivrePar: '', obtenu: '', validiteFin: '', capacite: '2' };
    s.enfants = s.enfants.map((e) => {
      if (e.id === 'lea') return { ...e, horairesJours: grille('08:00', '12:00') };
      if (e.id === 'tom') return { ...e, horairesJours: grille('11:00', '17:00') };
      if (e.id === 'jade') return { ...e, horairesJours: grille('14:00', '18:00') };
      return e;
    });
  });
  const d = app.journeeData('2026-06-09');
  ok('les trois figurent', d.lignes.length === 3);
  ok('deux au plus sont ensemble', d.simultaneMax === 2, d.simultaneMax + ' en même temps');
  ok("l'heure du maximum est donnée", d.heureMax === 11 * 60, String(d.heureMax));
  ok('la capacité de 2 n’est pas dépassée', d.depassement === false);
  ok("l'amplitude de la journée est calculée",
    d.amplitudeDebut === 8 * 60 && d.amplitudeFin === 18 * 60,
    d.amplitudeDebut + ' → ' + d.amplitudeFin);
  ok('le total prévu additionne les créneaux', proche(d.total, 4 + 6 + 4), d.total + ' h');

  // Les mêmes, tous en même temps : dépassement.
  const tous = faire((s) => {
    s.amAgrement = { numero: 'X', delivrePar: '', obtenu: '', validiteFin: '', capacite: '2' };
    s.enfants = s.enfants.map((e) => ({ ...e, horairesJours: grille('08:00', '17:00') }));
  });
  const d2 = tous.journeeData('2026-06-09');
  ok('trois ensemble pour deux places : dépassement',
    d2.simultaneMax === 3 && d2.depassement === true);
  const sansCap = faire((s) => {
    s.enfants = s.enfants.map((e) => ({ ...e, horairesJours: grille('08:00', '17:00') }));
  });
  ok('sans capacité renseignée, aucun dépassement n’est annoncé',
    sansCap.journeeData('2026-06-09').depassement === false,
    'inventer un plafond serait pire que se taire');
}

// ---------- 7. la navigation ----------
console.log('\n--- 7. Naviguer entre les jours');
{
  const app = faire();
  const depart = app.jourVue();
  app.decalerJourVue(-1);
  ok('reculer fonctionne', app.jourVue() < depart, app.jourVue());
  app.decalerJourVue(1);
  ok('avancer aussi', app.jourVue() === depart);
  const bascule = faire((s) => { s.jourVue = '2027-01-01'; });
  bascule.decalerJourVue(-1);
  ok('le passage d’année tient', bascule.jourVue() === '2026-12-31', bascule.jourVue());
  app.decalerJourVue(-5);
  app.revenirJourVue();
  ok('le retour à aujourd’hui est direct', app.jourVue() === app.aujourdhuiISO());
  ok('la frise couvre 6 h à 20 h', FRISE_DEBUT === 6 && FRISE_FIN === 20);
}

// ---------- 8. aucun montant ne change ----------
console.log('\n--- 8. Aucun montant ne change');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; s.jourVue = '2026-06-09'; });
  app.journeeData('2026-06-09');
  ok('les totaux mensuels sont inchangés',
    proche(app.monthTotal(app.getEn('lea'), '2026-06'), 986.30),
    app.monthTotal(app.getEn('lea'), '2026-06').toFixed(2) + ' €');
}

// ---------- 9. à l'écran ----------
console.log("\n--- 9. Ce que voit l'utilisatrice");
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
  s.screen = 'journee';
  s.jourVue = '2026-06-09';
  s.amAgrement = { numero: 'X', delivrePar: '', obtenu: '', validiteFin: '', capacite: '3' };
  s.enfants = s.enfants.map((e) => {
    if (e.id === 'lea') return { ...e, horairesJours: grille('08:00', '12:00') };
    if (e.id === 'tom') return { ...e, horairesJours: grille('11:00', '17:00') };
    if (e.id === 'jade') return { ...e, horairesJours: grille('14:00', '18:00') };
    return e;
  });
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok("l'écran s'affiche", /Ma journée/.test(t));
  ok('le jour est nommé', /mardi 9 juin/.test(t));
  ok('les trois enfants sont là', /Léa/.test(t) && /Tom/.test(t) && /Jade/.test(t));
  ok('leurs créneaux sont affichés', /08:00 → 12:00/.test(t) && /14:00 → 18:00/.test(t));
  ok('les heures saisies sont distinguées', /saisies|rien de saisi/.test(t));
  ok('la simultanéité est annoncée', /2 enfants en même temps/.test(t));
  ok("l'heure du maximum aussi", /à partir de 11h00/.test(t));
  ok('la capacité est vérifiée', /Dans la limite de votre agrément/.test(t));
  ok("l'amplitude est donnée", /Journée de 8h00 à 18h00/.test(t));
  ok('le total prévu est calculé', /14h00 d’accueil prévues/.test(t));
  ok('les deux horloges sont expliquées', /pas placées sur la frise/.test(t));

  // les barres existent et sont positionnées
  const barres = await page.evaluate(() => [...document.querySelectorAll('div')]
    // Les barres de la frise sont les seules ancrées en haut à 6 px : filtrer
    // sur le seul dégradé attraperait aussi les pastilles des enfants.
    .filter((d) => /position:\s*absolute/.test(d.getAttribute('style') || '')
      && /top:\s*6px/.test(d.getAttribute('style') || '')
      && /linear-gradient/.test(d.getAttribute('style') || ''))
    .map((d) => d.getAttribute('style')));
  ok('une barre par enfant présent', barres.length === 3, barres.length + ' barres');
  ok('elles sont placées à des endroits différents',
    new Set(barres.map((b) => (b.match(/left:\s*([\d.]+)%/) || [])[1])).size === 3);

  // le dépassement se voit
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('am_outil_v3'));
    d.amAgrement.capacite = '1';
    localStorage.setItem('am_outil_v3', JSON.stringify(d));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  ok('un dépassement est signalé',
    /Capacité d’agrément dépassée/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
{
  // le chemin depuis l'accueil
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  const { ctx, page } = await ouvre(s);
  ok("l'accueil propose la vue journée", /Ma journée/.test(await txt(page)));
  await page.evaluate(() => {
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Ma journée').pop();
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(800);
  ok('et le lien y conduit', /pas placées sur la frise|Aucun enfant accueilli/.test(await txt(page)));
  await ctx.close();
}
{
  // une journée sans personne
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'journee';
  s.jourVue = '2026-06-14';   // un dimanche
  const { ctx, page } = await ouvre(s);
  ok('un dimanche le dit', /Aucun enfant accueilli ce jour-là/.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
