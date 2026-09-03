// Congés payés : acquisition par quatre semaines, et les DEUX méthodes.
//
// Deux corrections gardées ici : un mois où l'enfant est venu une seule journée
// ne vaut plus un mois entier, et le maintien de salaire est réellement
// calculé, plus seulement nommé.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { PLAFOND_JOURS } = await import(SRC + '/logic/conges.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const proche = (a, b) => Math.abs(a - b) < 0.005;
const faire = (patch) => creerApp(initialState, patch);
const SEM = (h) => ({ days: [h, h, h, h, h, 0, 0], midi: 0, gouter: 0, km: 0 });

/** Remplit la période de référence juin (N-1) → mai N. */
function remplirPeriode(s, id, endYear, nbSemaines, semaine) {
  s.saisie[id] = {};
  let restant = nbSemaines;
  for (let i = 0; i < 12 && restant > 0; i++) {
    const d = new Date(endYear - 1, 5 + i, 1);
    const mk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    const n = Math.min(4, restant);
    s.saisie[id][mk] = Array.from({ length: n }, (_, k) => ({ label: 'S' + k, ...semaine }));
    restant -= n;
  }
}

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. la période de référence ----------
console.log('\n--- 1. La période de référence');
{
  const app = faire();
  const keys = app.moisPeriodeConges(2026);
  ok('douze mois', keys.length === 12);
  ok('du 1ᵉʳ juin au 31 mai', keys[0] === '2025-06' && keys[11] === '2026-05',
    keys[0] + ' → ' + keys[11]);
}

// ---------- 2. le cas du constat ----------
console.log("\n--- 2. Un mois avec une seule journée ne vaut plus un mois entier");
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.saisie.jade = { '2025-06': [{ label: 'S1', days: [8, 0, 0, 0, 0, 0, 0], midi: 0, gouter: 0, km: 0 }] };
  const app = creerApp(s);
  const r = app.congesData(2026).rows.find((x) => x.id === 'jade');
  ok('une seule semaine travaillée est comptée', r.semaines === 1, r.semaines + ' semaine');
  ok('elle ne donne pas 2,5 jours', r.jours < 2.5, r.jours + ' jour(s)');
  ok('mais un jour, arrondi au supérieur', r.jours === 1, String(r.jours));
}

// ---------- 3. l'acquisition par quatre semaines ----------
console.log('\n--- 3. 2,5 jours ouvrables par période de quatre semaines');
{
  const app = faire();
  const attendus = [[0, 0], [1, 1], [4, 3], [8, 5], [12, 8], [16, 10], [48, 30], [52, 30]];
  let tous = true;
  for (const [sem, att] of attendus) {
    const v = app.joursAcquis(sem);
    if (v !== att) { tous = false; console.log('    ' + sem + ' semaines : ' + v + ' au lieu de ' + att); }
  }
  ok('le barème est respecté', tous, '0, 1, 4, 8, 12, 16, 48 et 52 semaines');
  ok('quatre semaines donnent bien 2,5 jours arrondis à 3', app.joursAcquis(4) === 3);
  ok('le plafond légal est de 30 jours ouvrables', PLAFOND_JOURS === 30);
  ok('il ne peut être dépassé', app.joursAcquis(100) === 30);
}

// ---------- 4. les deux méthodes sont calculées ----------
console.log('\n--- 4. Les deux méthodes, et la plus favorable retenue');
{
  const s = JSON.parse(JSON.stringify(initialState));
  remplirPeriode(s, 'lea', 2026, 48, SEM(8.5));
  const app = creerApp(s);
  const r = app.congesData(2026).rows.find((x) => x.id === 'lea');
  ok('le dixième est calculé', r.dixieme > 0, eur(r.dixieme));
  ok('le maintien de salaire aussi', r.maintien > 0, eur(r.maintien));
  ok('la plus favorable est retenue', proche(r.indemn, Math.max(r.dixieme, r.maintien)),
    eur(r.indemn) + ' (' + r.methode + ')');
  ok("l'écart entre les deux est chiffré", proche(r.ecart, Math.abs(r.maintien - r.dixieme)),
    eur(r.ecart));
  ok('sur une année pleine, le dixième l’emporte ici', r.methode === 'dixieme',
    eur(r.dixieme) + ' contre ' + eur(r.maintien));
}

// ---------- 5. le maintien peut l'emporter ----------
console.log("\n--- 5. Le maintien de salaire l'emporte parfois");
{
  // Peu de semaines travaillées : le dixième porte sur peu de salaire, alors
  // que le maintien vaut toujours une semaine de travail complète.
  const app = faire();
  const r = app.congesData(2026).rows.find((x) => x.id === 'lea');
  ok('sur une période partielle, le maintien gagne', r.methode === 'maintien',
    eur(r.maintien) + ' contre ' + eur(r.dixieme));
  ok("c'est bien lui qui est retenu", proche(r.indemn, r.maintien), eur(r.indemn));
  ok('le maintien vaut les semaines de congé × la semaine de travail',
    proche(r.maintien, (r.jours / 6) * app.heuresSemRef(r.enfant) * app.taux(r.enfant)));
}

// ---------- 6. le dixième porte sur le bon montant ----------
console.log('\n--- 6. Le dixième porte sur le salaire, indemnités exclues');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; });
  const r = app.congesData(2026).rows.find((x) => x.id === 'lea');
  ok('le dixième vaut 10 % du cumul', proche(r.dixieme, r.cumul * 0.10), eur(r.dixieme));
  // Le cumul doit être la somme des salaires, sans entretien ni repas ni km.
  let salaires = 0;
  app.moisPeriodeConges(2026).forEach((mk) => {
    if (!app.monthHasData('lea', mk)) return;
    salaires += app.monthBreakdown(r.enfant, mk).salaire;
  });
  ok('le cumul est bien la somme des salaires', proche(r.cumul, salaires), eur(r.cumul));
  const avecIndemn = app.monthTotal(r.enfant, '2026-05');
  ok('et non celle des totaux versés', !proche(r.cumul, avecIndemn),
    eur(r.cumul) + ' ≠ ' + eur(avecIndemn));
}

// ---------- 7. aucun montant mensuel ne change ----------
console.log('\n--- 7. Aucun montant mensuel ne change');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; });
  const ATTENDU = {
    lea: { '2026-05': 994.22, '2026-06': 986.30 },
    tom: { '2026-05': 796.67, '2026-06': 790.67 },
    jade: { '2026-05': 540.00, '2026-06': 538.50 },
  };
  let tous = true;
  let n = 0;
  for (const [id, mois] of Object.entries(ATTENDU)) {
    const en = app.state.enfants.find((e) => e.id === id);
    for (const [mk, att] of Object.entries(mois)) {
      if (!app.monthHasData(id, mk)) continue;
      n++;
      if (!proche(app.monthTotal(en, mk), att)) {
        tous = false;
        console.log('    ' + id + ' ' + mk + ' : ' + eur(app.monthTotal(en, mk)) + ' au lieu de ' + eur(att));
      }
    }
  }
  ok('les totaux mensuels sont inchangés', tous && n > 0, n + ' mois comparés');
}

// ---------- 8. à l'écran ----------
console.log("\n--- 8. Ce que voit l'utilisatrice");
const browser = await chromium.launch();
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'conges';
  s.congesYear = 2026;
  remplirPeriode(s, 'lea', 2026, 48, SEM(8.5));

  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(s));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const t = await page.evaluate(() => document.body.innerText);

  ok('les deux méthodes sont annoncées', /Deux méthodes, la plus favorable/i.test(t));
  ok('le dixième est affiché', /Dixième de la rémunération/i.test(t));
  ok('le maintien de salaire aussi', /Maintien de salaire/i.test(t));
  ok('celle qui est retenue est signalée', /retenu/i.test(t));
  ok("l'écart entre les deux est donné", /Écart entre les deux méthodes/i.test(t));
  ok('les semaines travaillées remplacent les mois', /semaines travaillées sur la période/i.test(t));
  ok('la règle des quatre semaines est expliquée',
    /quatre semaines travaillées/i.test(t) && /2,5 jours ouvrables/i.test(t));
  ok('le plafond est nommé', /30 jours/i.test(t));
  ok('les montants sont annoncés en net', /Montants en net/i.test(t));
  ok('le caractère estimatif est rappelé', /Estimation à vérifier/i.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
await browser.close();

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
