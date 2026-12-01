// Déduction forfaitaire de l'impôt sur le revenu — art. 80 sexies du CGI.
//
// Les règles gardées ici : 3 fois le SMIC horaire par jour et par enfant,
// 4 fois pour un enfant majoré, une déduction qui ne dépasse JAMAIS les
// sommes reçues — et, depuis la vérification du BOFiP (BOI-RSA-CHAMP-10-20-10) :
// chaque journée au SMIC de SA date (§ 490), réduite au prorata sous 8 h (§ 480).
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const bar = await import(SRC + '/data/baremes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const proche = (a, b) => Math.abs(a - b) < 0.005;
// Tarif d'entretien historique : les montants de référence datent d'avant.
const faire = (patch) => creerApp(initialState, (s) => { s.reglages.entretien = 3.5; if (patch) patch(s); });

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. le barème ----------
console.log('\n--- 1. Le SMIC, daté');
{
  ok('trois fois le SMIC par jour et par enfant', bar.PART_SMIC_DEDUCTION === 3);
  ok('quatre fois pour un enfant majoré', bar.PART_SMIC_DEDUCTION_MAJOREE === 4);
  ok('pleine à partir de 8 heures', bar.HEURES_DEDUCTION_PLEINE === 8);
  // Valeurs des décrets, écrites en dur : les recalculer ne prouverait rien.
  [['2024-06-15', 11.65], ['2024-11-01', 11.88], ['2025-07-14', 11.88], ['2026-01-01', 12.02],
    ['2026-05-31', 12.02], ['2026-06-01', 12.31], ['2026-11-30', 12.31], ['2026-12-01', 12.51]]
    .forEach(([j, v]) => ok('le ' + j + ', le SMIC vaut ' + eur(v), bar.smicAuJour(j) === v, eur(bar.smicAuJour(j))));
  const p26 = bar.smicsDeLAnnee(2026);
  ok('2026 a connu trois SMIC', p26.length === 3, JSON.stringify(p26));
  ok('bornés au jour près', p26[0].au === '2026-05-31' && p26[1].du === '2026-06-01'
    && p26[1].au === '2026-11-30' && p26[2].du === '2026-12-01' && p26[2].au === '2026-12-31');
  ok('2025 n’en a connu qu’un', bar.smicsDeLAnnee(2025).length === 1 && bar.smicsDeLAnnee(2025)[0].valeur === 11.88);
  const app = faire();
  ok('l’application suit l’historique', app.smicsImpots(2026).length === 3);
  ok('chaque SMIC a sa source', bar.SMIC_HORAIRE.every((x) => (x.liens || []).length > 0));
}

// ---------- 2. le SMIC est corrigeable ----------
console.log('\n--- 2. Le SMIC retenu est corrigeable');
{
  const app = faire();
  ok('aucune correction au départ', app.smicImpotsCorrige(2026) === false);
  app.setSmicImpots(2026, 12.5);
  ok('la valeur saisie prime sur tous les jours', proche(app.smicDuJour('2026-03-02'), 12.5)
    && proche(app.smicDuJour('2026-12-15'), 12.5) && app.smicsImpots(2026).length === 1);
  ok('et est signalée comme corrigée', app.smicImpotsCorrige(2026) === true);
  ok('une autre année n’est pas touchée', proche(app.smicDuJour('2025-03-03'), 11.88));
  app.setSmicImpots(2026, '');
  ok('effacer revient à l’historique', app.smicsImpots(2026).length === 3
    && app.smicImpotsCorrige(2026) === false);
  app.setSmicImpots(2026, 0);
  ok('zéro ne remplace pas l’historique', app.smicsImpots(2026).length === 3,
    'sinon la déduction tomberait à zéro sans le dire');
}

// ---------- 3. le calcul ----------
console.log('\n--- 3. Le calcul, enfant par enfant');
{
  const app = faire();
  const d = app.impotsData(2026);
  ok('les trois enfants sont décomptés', d.rows.length === 3);
  ok('seuls les mois saisis comptent', d.avecData.every((r) => r.mois > 0));
  const lea = d.rows.find((r) => r.enfant.id === 'lea');
  ok('les journées de garde sont comptées', lea.jours === 40, lea.jours + ' journées');
  // Le calcul refait à la main, sur les cellules saisies.
  const attendu = app.journeesDeGarde('lea', 2026)
    .reduce((a, j) => a + 3 * bar.smicAuJour(j.date) * Math.min(j.heures, 8) / 8, 0);
  ok('la déduction somme 3 × SMIC du jour × heures/8', proche(lea.deductionBrute, attendu),
    eur(lea.deductionBrute) + ' / ' + eur(attendu));
  ok('elle n’est plus 40 × 3 × 12,31 €', !proche(lea.deductionBrute, 40 * 3 * 12.31));
  const tom = d.rows.find((r) => r.enfant.id === 'tom');
  ok('les journées de 7 h sont réduites', tom.joursCourts === 40, tom.joursCourts + ' courtes');
  ok('les sommes reçues excluent les kilomètres',
    proche(lea.recu, lea.salaire + lea.entretien + lea.repas) && lea.km > 0,
    eur(lea.recu) + ' hors ' + eur(lea.km) + ' de kilomètres');
  ok('le montant à déclarer est la différence',
    proche(lea.aDeclarer, lea.recu - lea.deduction), eur(lea.aDeclarer));
}

// ---------- 3 bis. les deux règles du BOFiP, sur des cas construits ----------
console.log('\n--- 3 bis. SMIC de la date, prorata sous 8 h, jour de l’an');
{
  // Léa seule, et des semaines vierges où l'on pose quelques journées.
  const vierge = (mk) => JSON.parse(JSON.stringify(faire().genWeeks(mk)));
  const construit = (poser) => faire((s) => {
    s.enfants = s.enfants.filter((e) => e.id === 'lea');
    s.saisie = { lea: {} };
    poser(s.saisie.lea);
  });
  const lea = () => faire().getEn('lea');
  // Le premier lundi de mai 2026 est le 4 ; celui de juin, le 1er.
  const deux = construit((sa) => {
    sa['2026-05'] = vierge('2026-05'); sa['2026-05'][0].days[0] = 8;
    sa['2026-06'] = vierge('2026-06'); sa['2026-06'][0].days[0] = 8;
  }).impotsEnfant(lea(), 2026);
  ok('mai au SMIC de mai, juin au SMIC de juin', proche(deux.deductionBrute, 3 * 12.02 + 3 * 12.31),
    eur(deux.deductionBrute) + ' attendu ' + eur(3 * 12.02 + 3 * 12.31));
  const courte = construit((sa) => {
    sa['2026-06'] = vierge('2026-06'); sa['2026-06'][0].days[0] = 6;
  }).impotsEnfant(lea(), 2026);
  ok('6 h de garde : les six huitièmes', proche(courte.deductionBrute, 3 * 12.31 * 6 / 8)
    && courte.joursCourts === 1, eur(courte.deductionBrute));
  const longue = construit((sa) => {
    sa['2026-06'] = vierge('2026-06'); sa['2026-06'][0].days[0] = 10.5;
  }).impotsEnfant(lea(), 2026);
  ok('10 h 30 : pas plus qu’une journée pleine', proche(longue.deductionBrute, 3 * 12.31)
    && longue.joursCourts === 0, eur(longue.deductionBrute));
  // La semaine du lundi 29 décembre 2025 est rangée en décembre 2025, mais
  // son jeudi est le 1er janvier 2026.
  const an = construit((sa) => {
    const w = vierge('2025-12'); const i = w.findIndex((x) => /29 déc/.test(x.label));
    w[i].days[3] = 8; sa['2025-12'] = w;
  });
  ok('le 1er janvier 2026 compte en 2026', an.journeesDeGarde('lea', 2026).some((j) => j.date === '2026-01-01'));
  ok('et pas en 2025', !an.journeesDeGarde('lea', 2025).some((j) => j.date === '2026-01-01'));
}

// ---------- 4. le plafond ----------
console.log('\n--- 4. La déduction ne dépasse jamais les sommes reçues');
{
  const app = faire();
  const jade = app.impotsData(2026).rows.find((r) => r.enfant.id === 'jade');
  ok('le cas se présente sur les données d’exemple', jade.plafonnee === true,
    'brute ' + eur(jade.deductionBrute) + ' > reçu ' + eur(jade.recu));
  ok('la déduction est ramenée aux sommes reçues', proche(jade.deduction, jade.recu));
  ok('le montant à déclarer est nul, jamais négatif', proche(jade.aDeclarer, 0));
  // Un cas construit : beaucoup de journées, très peu payées.
  const maigre = faire((s) => { s.reglages.taux = 0.5; s.reglages.entretien = 0.1; });
  const r = maigre.impotsData(2026).rows.find((x) => x.enfant.id === 'tom');
  ok('un salaire très bas ne rend jamais un montant négatif', r.aDeclarer >= 0,
    eur(r.aDeclarer));
}

// ---------- 5. la majoration ----------
console.log('\n--- 5. La déduction majorée');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'tom' ? { ...e, majorationHandicap: true } : e));
  });
  const tom = app.impotsData(2026).rows.find((r) => r.enfant.id === 'tom');
  ok('la majoration est reconnue', tom.majoree === true && tom.part === 4);
  const sans = faire().impotsData(2026).rows.find((r) => r.enfant.id === 'tom');
  ok('la déduction passe de 3 à 4 × SMIC', proche(tom.deductionBrute, sans.deductionBrute * 4 / 3),
    eur(tom.deductionBrute) + ' = 4/3 × ' + eur(sans.deductionBrute));
  ok('la déduction majorée est plus élevée', tom.deductionBrute > sans.deductionBrute,
    eur(tom.deductionBrute) + ' contre ' + eur(sans.deductionBrute));
  const bascule = faire();
  bascule.basculerMajorationHandicap('tom');
  ok('la bascule fonctionne',
    bascule.getEn('tom').majorationHandicap === true
    && bascule.impotsEnfant(bascule.getEn('tom'), 2026).part === 4);
  bascule.basculerMajorationHandicap('tom');
  ok('et dans les deux sens', bascule.getEn('tom').majorationHandicap === false);
}

// ---------- 6. les totaux ----------
console.log('\n--- 6. Les totaux');
{
  const app = faire();
  const d = app.impotsData(2026);
  ok('le total reçu est la somme des enfants',
    proche(d.totalRecu, d.avecData.reduce((a, r) => a + r.recu, 0)), eur(d.totalRecu));
  ok('le total à déclarer aussi',
    proche(d.totalADeclarer, d.avecData.reduce((a, r) => a + r.aDeclarer, 0)), eur(d.totalADeclarer));
  ok('les journées sont additionnées', d.totalJours === d.avecData.reduce((a, r) => a + r.jours, 0),
    d.totalJours + ' journées');
  ok('les kilomètres sont comptés à part', d.totalKm > 0, eur(d.totalKm));
  ok('une année vide ne donne rien',
    app.impotsData(2019).avecData.length === 0 && proche(app.impotsData(2019).totalADeclarer, 0));
}

// ---------- 7. aucun montant mensuel ne change ----------
console.log('\n--- 7. Aucun montant mensuel ne change');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, majorationHandicap: true } : e));
  });
  app.setSmicImpots(2026, 15);
  const en = app.getEn('lea');
  ok('les totaux mensuels sont inchangés',
    proche(app.monthTotal(en, '2026-06'), 986.30), app.monthTotal(en, '2026-06').toFixed(2) + ' €');
}

// ---------- 8. à l'écran ----------
console.log("\n--- 8. Ce que voit l'utilisatrice");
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
  s.screen = 'impots';
  s.impotsAnnee = 2026;
  s.reglages.entretien = 3.5;
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok("l'écran s'affiche", /Ma déclaration de revenus/.test(t));
  ok("l'article est cité", /article 80 sexies/.test(t));
  ok('la méthode est expliquée', /3 fois le SMIC horaire par journée de garde/.test(t));
  ok('le SMIC retenu est affiché', /SMIC horaire retenu pour 2026/.test(t));
  ok('chaque SMIC de l’année a son montant par journée',
    /36,06 € du 01\/01 au 31\/05, puis 36,93 € du 01\/06 au 30\/11, puis 37,53 € du 01\/12 au 31\/12/.test(t));
  ok('et le montant majoré aussi', /48,08 €/.test(t) && /50,04 €/.test(t), '4 × 12,02 et 4 × 12,51');
  ok('le prorata sous 8 h est dit', /réduite au prorata des heures/.test(t));
  ok('et chiffré par enfant', /dont 40 de moins de 8 h/.test(t));
  ok('les sources sont à portée', /Voir les barèmes et leurs sources officielles/.test(t));
  ok('les journées de garde sont comptées', /40 journées de garde/.test(t));
  ok('le détail du calcul est visible',
    /Sommes reçues/.test(t) && /déduction forfaitaire/.test(t));
  ok('le plafonnement est expliqué', /Déduction plafonnée aux sommes reçues/.test(t));
  ok('les kilomètres sont signalés comme exclus', /ne sont pas comptées dans les/.test(t));
  ok('le plafond est rappelé', /ne devient jamais négatif/.test(t));
  ok('le caractère estimatif est rappelé', /pas à la remplacer/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));

  // corriger le SMIC recalcule tout
  await page.evaluate(() => {
    const i = [...document.querySelectorAll('input')].find((x) => x.placeholder === '12.51');
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    set.call(i, '13');
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(600);
  const t2 = await txt(page);
  ok('corriger le SMIC recalcule la déduction', /39,00 €/.test(t2), '3 × 13,00 €');
  ok('et le signale comme saisi', /Valeur que vous avez saisie/.test(t2));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('la correction est enregistrée', String(st.smicImpots['2026']) === '13',
    JSON.stringify(st.smicImpots));
  await ctx.close();
}

// ---------- 9. depuis le sommaire, et la bascule dans la fiche ----------
console.log('\n--- 9. Les chemins d’accès');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'recapHome';
  const { ctx, page, errs } = await ouvre(s);
  ok('le sommaire Récap propose l’entrée',
    /Ma déclaration de revenus/.test(await txt(page)));
  await page.evaluate(() => {
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Ma déclaration de revenus').pop();
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(800);
  ok('et le lien y conduit', /article 80 sexies/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'tom';
  s.ficheSections = { sante: true };
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('la fiche propose la majoration', /Majoration de salaire \(handicap, maladie\)/.test(t));
  ok('et explique à quoi elle sert', /ouvre droit à la majoration de salaire/.test(t));
  // La bascule est le dernier enfant de la rangée qui porte le libellé : les
  // couleurs inline sont sérialisées en rgb() par le navigateur, s'y fier
  // rendrait le test fragile.
  await page.evaluate(() => {
    const label = [...document.querySelectorAll('div')]
      .find((d) => d.children.length === 0
        && d.textContent.trim() === 'Majoration de salaire (handicap, maladie)');
    if (!label) throw new Error('libellé de majoration introuvable');
    const rangee = label.parentElement.parentElement;
    const bascule = [...rangee.children]
      .find((c) => /cursor:\s*pointer/.test(c.getAttribute('style') || ''));
    if (!bascule) throw new Error('bascule introuvable');
    bascule.click();
  });
  await page.waitForTimeout(600);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const tom = st.enfants.find((e) => e.id === 'tom');
  ok('la bascule est enregistrée', tom.majorationHandicap === true);
  ok('et expliquée', /4 × SMIC par journée au lieu de 3/.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
