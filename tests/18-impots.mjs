// Déduction forfaitaire de l'impôt sur le revenu — art. 80 sexies du CGI.
//
// Trois règles gardées ici : 3 fois le SMIC horaire par jour et par enfant,
// 4 fois pour un enfant majoré, et une déduction qui ne dépasse JAMAIS les
// sommes reçues.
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
console.log('\n--- 1. Le SMIC fiscal, par année');
{
  ok('trois fois le SMIC par jour et par enfant', bar.PART_SMIC_DEDUCTION === 3);
  ok('quatre fois pour un enfant majoré', bar.PART_SMIC_DEDUCTION_MAJOREE === 4);
  ok('le SMIC de 2025 est connu', bar.smicFiscal(2025) === 11.88, eur(bar.smicFiscal(2025)));
  ok('celui de 2026 aussi', bar.smicFiscal(2026) === 12.31, eur(bar.smicFiscal(2026)));
  ok('une année inconnue retombe sur la plus récente',
    bar.smicFiscal(2031) === bar.smicFiscal(2026), eur(bar.smicFiscal(2031)));
  const app = faire();
  ok("l'application retient le SMIC de l'année", proche(app.smicImpots(2025), 11.88));
  ok('et non celui du moment', !proche(app.smicImpots(2025), app.smicImpots(2026)));
}

// ---------- 2. le SMIC est corrigeable ----------
console.log('\n--- 2. Le SMIC retenu est corrigeable');
{
  const app = faire();
  ok('aucune correction au départ', app.smicImpotsCorrige(2026) === false);
  app.setSmicImpots(2026, 12.5);
  ok('la valeur saisie prime', proche(app.smicImpots(2026), 12.5));
  ok('et est signalée comme corrigée', app.smicImpotsCorrige(2026) === true);
  ok('une autre année n’est pas touchée', proche(app.smicImpots(2025), 11.88));
  app.setSmicImpots(2026, '');
  ok('effacer revient à la valeur proposée', proche(app.smicImpots(2026), 12.31)
    && app.smicImpotsCorrige(2026) === false);
  app.setSmicImpots(2026, 0);
  ok('zéro ne remplace pas la valeur proposée', proche(app.smicImpots(2026), 12.31),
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
  ok('la déduction vaut jours × 3 × SMIC',
    proche(lea.deductionBrute, 40 * 3 * 12.31), eur(lea.deductionBrute));
  ok('les sommes reçues excluent les kilomètres',
    proche(lea.recu, lea.salaire + lea.entretien + lea.repas) && lea.km > 0,
    eur(lea.recu) + ' hors ' + eur(lea.km) + ' de kilomètres');
  ok('le montant à déclarer est la différence',
    proche(lea.aDeclarer, lea.recu - lea.deduction), eur(lea.aDeclarer));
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
  ok('la déduction passe à 4 × SMIC', proche(tom.parJour, 4 * 12.31), eur(tom.parJour));
  const sans = faire().impotsData(2026).rows.find((r) => r.enfant.id === 'tom');
  ok('sans majoration, elle reste à 3 × SMIC', proche(sans.parJour, 3 * 12.31), eur(sans.parJour));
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
  ok('le montant par journée est donné', /36,93 €/.test(t), '3 × 12,31 €');
  ok('et le montant majoré aussi', /49,24 €/.test(t), '4 × 12,31 €');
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
    const i = [...document.querySelectorAll('input')].find((x) => x.placeholder === '12.31');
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
