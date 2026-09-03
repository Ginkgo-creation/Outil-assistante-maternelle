// Régularisation annuelle : heures faites contre heures payées.
//
// Deux pièges gardés par cette suite : ne pas repayer les heures en plus déjà
// réglées mois par mois, et ne jamais réclamer un remboursement quand l'écart
// est négatif — la mensualisation garantit le salaire.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const proche = (a, b) => Math.abs(a - b) < 0.005;
const faire = (patch) => creerApp(initialState, patch);
const AUJ = new Date('2026-09-03');

/** Douze mois de semaines identiques pour un enfant, à partir d'un mois donné. */
function remplirAnnee(s, id, moisDepart, anneeDepart, semaine) {
  s.saisie[id] = s.saisie[id] || {};
  for (let i = 0; i < 12; i++) {
    const d = new Date(anneeDepart, moisDepart - 1 + i, 1);
    const mk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    s.saisie[id][mk] = [0, 1, 2, 3].map((n) => ({ label: 'S' + n, ...semaine }));
  }
}
const SEM = (h) => ({ days: [h, h, h, h, h, 0, 0], midi: 0, gouter: 0, km: 0 });

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. la période ----------
console.log('\n--- 1. La période suit la date anniversaire du contrat');
{
  const app = faire();
  const lea = app.state.enfants.find((e) => e.id === 'lea');
  ok('le mois anniversaire vient du début de contrat', app.moisAnniversaire(lea) === 9,
    lea.debutContrat + ' → mois ' + app.moisAnniversaire(lea));
  const keys = app.moisDePeriode(lea, 2025);
  ok('douze mois', keys.length === 12);
  ok('de septembre à août', keys[0] === '2025-09' && keys[11] === '2026-08',
    keys[0] + ' → ' + keys[11]);
  ok('la dernière période échue est celle de 2025',
    app.dernierePeriodeEchue(lea, AUJ) === 2025);
  ok("une période non terminée n'est pas proposée",
    app.dernierePeriodeEchue(lea, new Date('2026-08-15')) === 2024,
    'au 15/08/2026, la période 2025 court encore');
  const sansDate = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, debutContrat: '' } : e));
  });
  const l2 = sansDate.state.enfants.find((e) => e.id === 'lea');
  ok('sans date de contrat, la période part de janvier', sansDate.moisAnniversaire(l2) === 1);
  ok('et le signale', sansDate.regularisationEnfant(l2, 2025).sansDateContrat === true);
}

// ---------- 2. le cas qui motive tout ----------
console.log('\n--- 2. Année incomplète : des semaines faites au-delà du contrat');
{
  // Contrat de 46 semaines à 30 h, mais l'enfant vient toute l'année.
  const s = JSON.parse(JSON.stringify(initialState));
  s.enfants = s.enfants.map((e) => (e.id === 'jade'
    ? { ...e, debutContrat: '01/01/2025', typeAnnee: 'Incomplète', semaines: 46, heuresSem: 30, joursSem: 5 }
    : e));
  remplirAnnee(s, 'jade', 1, 2025, SEM(6));   // 5 × 6 h = 30 h par semaine, 4 semaines par mois
  const app = creerApp(s);
  const jade = app.state.enfants.find((e) => e.id === 'jade');
  const r = app.regularisationEnfant(jade, 2025);
  ok('les douze mois sont pris en compte', r.moisSaisis === 12 && r.complet === true);
  ok('les heures faites sont comptées', proche(r.reelles, 12 * 4 * 30), r.reelles + ' h');
  ok('aucune heure en plus : les semaines sont au contrat', proche(r.dejaPayees, 0));
  ok('les heures mensualisées suivent les 46 semaines',
    proche(r.mensualisees, 30 * 46), r.mensualisees.toFixed(2) + ' h');
  ok("l'écart est positif", r.ecart > 0, r.ecart.toFixed(2) + ' h');
  ok('un complément est dû', r.montant > 0, eur(r.montant));
  ok('au taux horaire de l’enfant', proche(r.montant, r.heuresDues * app.taux(jade)));
}

// ---------- 3. le premier piège ----------
console.log('\n--- 3. Les heures en plus déjà réglées ne sont pas repayées');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.enfants = s.enfants.map((e) => (e.id === 'jade'
    ? { ...e, debutContrat: '01/01/2025', typeAnnee: 'Incomplète', semaines: 46, heuresSem: 30, joursSem: 5 }
    : e));
  // 8 h par jour au lieu de 6 : 40 h la semaine, soit 10 h au-delà du contrat.
  remplirAnnee(s, 'jade', 1, 2025, SEM(8));
  const app = creerApp(s);
  const jade = app.state.enfants.find((e) => e.id === 'jade');
  const r = app.regularisationEnfant(jade, 2025);
  ok('les heures en plus sont repérées', proche(r.dejaPayees, 12 * 4 * 10),
    r.dejaPayees + ' h déjà réglées');
  ok('elles sont retranchées de l’écart',
    proche(r.ecart, r.reelles - r.dejaPayees - r.mensualisees),
    r.reelles + ' − ' + r.dejaPayees + ' − ' + r.mensualisees.toFixed(2));
  // Sans le retranchement, l'écart serait celui-ci — et l'assistante serait payée deux fois.
  const sansRetrait = r.reelles - r.mensualisees;
  ok('sans cette règle, on paierait deux fois', r.ecart < sansRetrait,
    r.ecart.toFixed(2) + ' h au lieu de ' + sansRetrait.toFixed(2) + ' h');
}

// ---------- 4. le second piège ----------
console.log('\n--- 4. Un écart négatif ne se rembourse pas');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.enfants = s.enfants.map((e) => (e.id === 'jade'
    ? { ...e, debutContrat: '01/01/2025', typeAnnee: 'Incomplète', semaines: 46, heuresSem: 30, joursSem: 5 }
    : e));
  // L'enfant vient beaucoup moins que prévu.
  remplirAnnee(s, 'jade', 1, 2025, SEM(2));
  const app = creerApp(s);
  const jade = app.state.enfants.find((e) => e.id === 'jade');
  const r = app.regularisationEnfant(jade, 2025);
  ok("l'écart est négatif", r.ecart < 0, r.ecart.toFixed(2) + ' h');
  ok('aucune heure due', proche(r.heuresDues, 0));
  ok('aucun montant', proche(r.montant, 0), eur(r.montant));
}

// ---------- 5. année complète ----------
console.log('\n--- 5. Année complète : la comparaison reste informative');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.enfants = s.enfants.map((e) => (e.id === 'lea'
    ? { ...e, debutContrat: '01/01/2025', typeAnnee: 'Complète', semaines: 52, heuresSem: 40, joursSem: 5 }
    : e));
  remplirAnnee(s, 'lea', 1, 2025, SEM(8));   // pile 40 h la semaine
  const app = creerApp(s);
  const lea = app.state.enfants.find((e) => e.id === 'lea');
  const r = app.regularisationEnfant(lea, 2025);
  ok("l'année complète est reconnue", r.incomplete === false);
  ok('mensualisation sur 52 semaines', proche(r.mensualisees, 40 * 52),
    r.mensualisees.toFixed(2) + ' h');
  ok('48 semaines saisies ne couvrent pas 52 : rien à rattraper',
    proche(r.montant, 0), r.ecart.toFixed(2) + ' h');
}

// ---------- 6. année partiellement saisie ----------
console.log('\n--- 6. Une année à moitié saisie donne un résultat partiel');
{
  const app = faire();
  const lea = app.state.enfants.find((e) => e.id === 'lea');
  const r = app.regularisationEnfant(lea, app.dernierePeriodeEchue(lea, AUJ));
  ok('seuls les mois saisis comptent', r.moisSaisis > 0 && r.moisSaisis < 12,
    r.moisSaisis + ' mois sur 12');
  ok('et le calcul se dit incomplet', r.complet === false);
  ok('les deux termes portent sur les mêmes mois',
    proche(r.ecart, r.reelles - r.dejaPayees - r.mensualisees));
  const vide = app.regularisationEnfant(lea, 2019);
  ok('une période sans aucune saisie ne donne rien',
    vide.moisSaisis === 0 && proche(vide.montant, 0));
}

// ---------- 7. le total ----------
console.log('\n--- 7. Le total de la période');
{
  const app = faire();
  const d = app.regularisationData(2025);
  ok('une ligne par enfant', d.rows.length === app.state.enfants.length);
  ok('le total est la somme des compléments',
    proche(d.total, d.rows.reduce((a, r) => a + r.montant, 0)), eur(d.total));
  ok('les enfants sans saisie sont écartés du décompte',
    d.concernes.every((r) => r.moisSaisis > 0));
}

// ---------- 8. aucun montant mensuel ne change ----------
console.log('\n--- 8. La régularisation ne touche à aucun montant mensuel');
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

// ---------- 9. à l'écran ----------
console.log("\n--- 9. Ce que voit l'utilisatrice");
const browser = await chromium.launch();
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'regularisation';
  s.regulYear = 2025;
  s.enfants = s.enfants.map((e) => (e.id === 'jade'
    ? { ...e, debutContrat: '01/01/2025', typeAnnee: 'Incomplète', semaines: 46, heuresSem: 30, joursSem: 5 }
    : e));
  remplirAnnee(s, 'jade', 1, 2025, SEM(6));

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

  ok("l'écran s'affiche", /Régularisation annuelle/i.test(t));
  ok('la méthode est expliquée', /heures en plus déjà réglées/i.test(t));
  ok("l'année incomplète est signalée", /année incomplète/i.test(t));
  ok('le détail du calcul est visible',
    /Heures réellement faites/i.test(t) && /heures mensualisées/i.test(t));
  ok('un complément est annoncé', /Complément à verser/i.test(t));
  ok('la période est nommée', /janvier 2025/i.test(t) && /décembre 2025/i.test(t));
  ok('le caractère indicatif est rappelé', /à vérifier avec le contrat/i.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));

  // on y arrive depuis le sommaire Récap
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('am_outil_v3'));
    d.screen = 'recapHome';
    localStorage.setItem('am_outil_v3', JSON.stringify(d));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  ok('le sommaire Récap propose l’entrée',
    /Régularisation annuelle/.test(await page.evaluate(() => document.body.innerText)));
  await page.evaluate(() => {
    // La carte cliquable est l'ancêtre qui porte le curseur ; on remonte
    // explicitement plutôt que de se fier au premier trouvé.
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Régularisation annuelle')
      .pop();
    if (!titre) throw new Error('titre introuvable dans le sommaire');
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    if (!el) throw new Error('carte cliquable introuvable');
    el.click();
  });
  await page.waitForTimeout(900);
  ok('et le lien y conduit',
    /Heures réellement faites/i.test(await page.evaluate(() => document.body.innerText)));
  await ctx.close();
}
await browser.close();

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
