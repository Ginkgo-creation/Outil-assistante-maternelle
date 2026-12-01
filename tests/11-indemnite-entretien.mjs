// Indemnité d'entretien : minimum conventionnel et mode de calcul.
//
// Deux choses distinctes, et la suite les sépare : l'AVERTISSEMENT, toujours
// actif, qui ne change aucun montant ; et le MODE HORAIRE, désactivé par
// défaut, qui en change.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const bar = await import(SRC + '/data/baremes.js');


let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const proche = (a, b) => Math.abs(a - b) < 0.005;

// ⚠️ La date est FIXÉE au 2026-09-02 : les montants attendus sont ceux du barème
// du 1ᵉʳ juin 2026. Sans cela, la suite échouait le jour d'une revalorisation
// (le 1ᵉʳ décembre 2026, MG 4,39 €) sans que rien ne soit cassé.
const JOUR = '2026-09-02';
const faire = (patch) => { const a = creerApp(initialState, patch); a.aujourdhuiISO = () => JOUR; return a; };
/** L'état historique : le réglage d'entretien que les utilisatrices ont déjà. */
const ancien = (s) => { s.reglages.entretien = 3.5; };

// ---------- 0. le harnais lui-même ----------
// Ce contrôle existe parce que l'oubli a eu lieu : en ajoutant
// `logic/entretien.js`, la liste de mixins de deux suites est devenue fausse et
// `payBreakdown` a cessé de fonctionner — dans les tests seulement.
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  const ecarts = verifierMixins();
  ok('aucun domaine oublié dans tests/lib/app.mjs', ecarts.length === 0, ecarts.join(' | '));
}

// ---------- 1. le barème ----------
console.log('\n--- 1. Le barème est daté et centralisé');
{
  ok('les barèmes sont rangés du plus récent au plus ancien',
    bar.BAREMES.every((b, i) => i === 0 || bar.BAREMES[i - 1].depuis > b.depuis));
  ok('chaque entrée porte sa date, son montant et sa source',
    bar.BAREMES.every((b) => /^\d{4}-\d{2}-\d{2}$/.test(b.depuis) && b.minimumGaranti > 0 && !!b.source));
  ok('le barème de juin 2026 est en vigueur',
    bar.baremeCourant(new Date('2026-09-02')).minimumGaranti === 4.35);
  ok('celui de janvier 2026 s’appliquait avant',
    bar.baremeCourant(new Date('2026-03-15')).minimumGaranti === 4.25);
  const app = faire();
  ok('le taux horaire vaut 90 % du MG sur 9 h',
    proche(app.tauxEntretienMini(), 0.435), app.tauxEntretienMini().toFixed(4) + ' €/h');
}

// ---------- 2. les minimums publiés ----------
console.log('\n--- 2. Les minimums correspondent aux montants publiés');
{
  const app = faire();
  ok('journée de 9 h : 3,92 €', proche(app.entretienMiniJourneeReference(), 3.92),
    eur(app.entretienMiniJourneeReference()));
  const attendus = [[7, 3.05], [8.5, 3.70], [9, 3.92], [10.5, 4.57]];
  let tous = true;
  for (const [h, att] of attendus) {
    const v = app.entretienMiniPourHeures(h);
    if (!proche(v, att)) { tous = false; console.log('    ' + h + ' h : ' + eur(v) + ' au lieu de ' + eur(att)); }
  }
  ok('le prorata suit la durée de la journée', tous, '7 h, 8h30, 9 h, 10h30');
  ok('les montants sont arrondis au centime supérieur',
    proche(app.entretienMiniPourHeures(9), 3.92), '3,915 -> 3,92');
  ok('le plancher tient les journées courtes',
    proche(app.entretienMiniPourHeures(4), bar.PLANCHER_ENTRETIEN_JOUR)
    && proche(app.entretienMiniPourHeures(6), bar.PLANCHER_ENTRETIEN_JOUR),
    eur(bar.PLANCHER_ENTRETIEN_JOUR) + ' en dessous de ~6 h');
  ok('une journée sans heure ne vaut rien', app.entretienMiniPourHeures(0) === 0);
}

// ---------- 3. l'avertissement ----------
console.log("\n--- 3. L'avertissement, enfant par enfant");
{
  const app = faire(ancien);
  const bilans = app.state.enfants.map((en) => ({ prenom: en.prenom, ...app.bilanEntretien(en) }));
  const lea = bilans.find((b) => b.prenom === 'Léa');
  ok('Léa (8h30/jour) est signalée', lea.sous === true && proche(lea.mini, 3.70),
    'payé ' + eur(lea.paye) + ' pour un minimum de ' + eur(lea.mini));
  ok('le manque est chiffré', proche(lea.manque, 0.20), eur(lea.manque));
  ok('Tom (7 h) et Jade (7h30) sont conformes',
    bilans.filter((b) => b.prenom !== 'Léa').every((b) => b.sous === false));
  ok('la liste des enfants à revoir est juste',
    app.enfantsEntretienSousMini().map((e) => e.prenom).join(',') === 'Léa');
  ok('le réglage neuf est au minimum, donc rien à signaler',
    faire().enfantsEntretienSousMini().length === 0);
}

// ---------- 4. la durée de journée déduite du contrat ----------
console.log('\n--- 4. La durée de journée vient du contrat');
{
  const app = faire();
  const en = app.state.enfants.find((e) => e.id === 'lea');
  ok('42h30 sur 5 jours donne 8h30', proche(app.heuresJourContrat(en), 8.5),
    app.heuresJourContrat(en).toFixed(2) + ' h');
  const sansContrat = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, joursSem: 0, heuresSem: 0 } : e));
  });
  ok('sans contrat exploitable, on retient la journée de 9 h — le cas le plus exigeant',
    proche(sansContrat.heuresJourContrat(sansContrat.state.enfants.find((e) => e.id === 'lea')), 9));
}

// ---------- 5. aucun montant ne bouge par défaut ----------
console.log('\n--- 5. Le mode forfait reste le comportement par défaut');
{
  const app = faire(ancien);
  ok('le mode horaire est désactivé', app.entretienHoraireActif() === false);
  // Montants relevés sur la version d'avant, avec le réglage à 3,50 €.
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
      const t = app.monthTotal(en, mk);
      if (!proche(t, att)) { tous = false; console.log('    ' + id + ' ' + mk + ' : ' + eur(t) + ' au lieu de ' + eur(att)); }
    }
  }
  ok('les totaux des mois saisis sont inchangés', tous && n > 0, n + ' mois comparés');
  const en = app.state.enfants.find((e) => e.id === 'lea');
  const wk = app.getWeeks('lea', '2026-06');
  ok('le forfait reste tarif × journées', proche(app.entretienMois(en, wk), 20 * 3.5),
    eur(app.entretienMois(en, wk)) + ' pour 20 journées');
}

// ---------- 6. le mode horaire, une fois demandé ----------
console.log("\n--- 6. Le mode horaire, quand l'utilisatrice le demande");
{
  const app = faire(ancien);
  const en = app.state.enfants.find((e) => e.id === 'lea');
  const wk = app.getWeeks('lea', '2026-06');
  const forfait = app.entretienMois(en, wk);
  app.basculerEntretienHoraire();
  ok('la bascule prend effet', app.entretienHoraireActif() === true);
  const horaire = app.entretienMois(en, wk);
  ok('le montant suit la durée réelle des journées', !proche(horaire, forfait),
    eur(forfait) + ' au forfait, ' + eur(horaire) + " à l'heure");
  // Journées de 8h à 9h payées 3,50 € les 9 h : le montant horaire doit rester
  // dans un voisinage crédible du forfait, jamais du double ni de la moitié.
  ok('il reste du même ordre', horaire > forfait * 0.8 && horaire < forfait * 1.2);
  const courtes = [{ days: [3, 3, 3, 3, 3, 0, 0], midi: 0, gouter: 0, km: 0 }];
  ok('une journée courte ne descend pas sous le plancher',
    proche(app.entretienMois(en, courtes), 5 * bar.PLANCHER_ENTRETIEN_JOUR),
    eur(app.entretienMois(en, courtes)) + ' pour 5 journées de 3 h');
  app.basculerEntretienHoraire();
  ok('un second appui revient au forfait',
    app.entretienHoraireActif() === false && proche(app.entretienMois(en, wk), forfait));
}

// ---------- 7. l'alignement en un geste ----------
console.log('\n--- 7. Aligner sur le minimum');
{
  const g = faire(ancien);
  ok('le réglage global passe à 3,92 €', proche(g.alignerEntretien(null), 3.92)
    && proche(+g.state.reglages.entretien, 3.92), eur(+g.state.reglages.entretien));
  const e = faire(ancien);
  ok('un enfant passe à son propre minimum', proche(e.alignerEntretien('lea'), 3.70),
    eur(e.alignerEntretien ? 3.70 : 0));
  const lea = e.state.enfants.find((x) => x.id === 'lea');
  ok('la valeur est écrite comme personnalisée', proche(+lea.paie.entretien, 3.70));
  ok("l'avertissement disparaît", e.bilanEntretien(lea).sous === false);
  ok('un identifiant inconnu ne casse rien', faire().alignerEntretien('fantome') === null);
}

// ---------- 8. la migration n'active rien ----------
console.log("\n--- 8. Les données déjà enregistrées ne changent pas de mode");
const browser = await chromium.launch();
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(JOUR + 'T10:00:00'));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  // Sauvegarde d'une version antérieure : ni `entretienHoraire`, ni le nouveau défaut.
  // Les sections des Réglages sont ouvertes (§5.6 sexies) : la suite lit leur contenu.
  await page.evaluate((ouverts) => {
    localStorage.setItem('am_outil_v3', JSON.stringify({
      onboarded: true, screen: 'reglages', reglagesSections: ouverts,
      reglages: { taux: 4.0, major: 25, entretien: 3.5, midi: 4.5, gouter: 1.5, km: 0.32 },
      optionsJours: { deduireAbsences: false, majoFerieTrav: 0 },
      enfants: [], saisie: {}, paye: {}, observations: {},
    }));
  }, REGLAGES_OUVERTS);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1000);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('le mode horaire est ajouté, à faux', st.optionsJours.entretienHoraire === false);
  ok('le tarif enregistré est respecté', +st.reglages.entretien === 3.5, String(st.reglages.entretien));
  const t = await page.evaluate(() => document.body.innerText);
  ok('les Réglages annoncent le minimum', /3,92/.test(t));
  ok('et le datent', /1ᵉʳ juin 2026|juin 2026/.test(t));
  ok('le tarif sous le minimum est signalé', /sous ce minimum/i.test(t));
  ok('avec un bouton pour aligner', /Mettre à 3,92/.test(t));
  ok('le mode horaire est proposé', /durée réelle de chaque journée/i.test(t));
  ok('et prévient qu’il change les montants', /change les montants/i.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 9. l'avertissement dans la fiche ----------
console.log("\n--- 9. L'avertissement sur la fiche de l'enfant");
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  s.reglages.entretien = 3.5;
  s.ficheSections = { paie: true };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(JOUR + 'T10:00:00'));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(s));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  const t = await page.evaluate(() => document.body.innerText);
  ok('le minimum de Léa est affiché', /Minimum 3,70/.test(t));
  ok('avec la durée de ses journées', /8h30/.test(t));
  ok('et le bouton qui aligne', /Mettre à 3,70/.test(t));

  // le bouton fait ce qu'il annonce
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Mettre à 3,70 €');
    el.click();
  });
  await page.waitForTimeout(500);
  const apres = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const lea = apres.enfants.find((e) => e.id === 'lea');
  ok('le tarif personnalisé est enregistré', Math.abs(+lea.paie.entretien - 3.70) < 0.005,
    String(lea.paie.entretien));
  ok("l'avertissement a disparu", !/Minimum 3,70/.test(await page.evaluate(() => document.body.innerText)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
await browser.close();

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
