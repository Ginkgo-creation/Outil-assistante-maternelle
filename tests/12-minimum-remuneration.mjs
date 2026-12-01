// Minimum de rémunération, et passage brut ↔ net.
//
// L'application saisit en NET (ce que demande Pajemploi) mais les minimums sont
// publiés en BRUT. La suite vérifie le pont entre les deux, et surtout qu'il
// reste indicatif : aucun montant déclaré ne change.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const bar = await import(SRC + '/data/baremes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => (n == null ? '—' : n.toFixed(2).replace('.', ',') + ' €');
const proche = (a, b) => Math.abs(a - b) < 0.005;
// ⚠️ La date est FIXÉE au 2026-09-03 : les montants attendus sont ceux du barème
// du 1ᵉʳ juin 2026. Sans cela, la suite échouait le jour d'une revalorisation
// (le 1ᵉʳ décembre 2026, MG 4,39 €) sans que rien ne soit cassé.
const JOUR = '2026-09-03';
const faire = (patch) => { const a = creerApp(initialState, patch); a.aujourdhuiISO = () => JOUR; return a; };

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  const ecarts = verifierMixins();
  ok('aucun domaine oublié dans tests/lib/app.mjs', ecarts.length === 0, ecarts.join(' | '));
}

// ---------- 1. les montants publiés ----------
console.log('\n--- 1. Les montants correspondent à ceux publiés');
{
  const app = faire();
  const b = bar.baremeCourant(new Date('2026-09-03'));
  ok('le SMIC horaire brut est au barème', b.smicHoraireBrut === 12.31, eur(b.smicHoraireBrut));
  ok('le plancher légal vaut 0,281 × SMIC', proche(app.plancherLegalBrut(), 3.459),
    eur(app.plancherLegalBrut()) + ' brut');
  ok('le minimum conventionnel lui est supérieur',
    b.conventionnelBrut > app.plancherLegalBrut(), eur(b.conventionnelBrut) + ' > ' + eur(app.plancherLegalBrut()));
  ok("c'est donc lui qui s'applique", app.minimumRetenu() === 'conventionnel');
  ok('minimum brut : 4,20 €', proche(app.minimumBrutHoraire(), 4.20), eur(app.minimumBrutHoraire()));
  ok('minimum net : 3,28 €', proche(app.minimumNetHoraire(), 3.28), eur(app.minimumNetHoraire()));
}

// ---------- 2. la conversion brut ↔ net ----------
console.log('\n--- 2. La conversion brut ↔ net');
{
  const app = faire();
  ok('elle suit le rapport publié par la branche',
    proche(app.rapportNetBrut(), 3.28 / 4.20), app.rapportNetBrut().toFixed(4));
  ok('4,20 € brut donne bien 3,28 € net', proche(app.brutVersNet(4.20), 3.28),
    eur(app.brutVersNet(4.20)));
  ok('et le retour est cohérent', proche(app.netVersBrut(3.28), 4.20), eur(app.netVersBrut(4.20 * 0.781)));
  ok('un aller-retour ne dérive pas', proche(app.netVersBrut(app.brutVersNet(7.5)), 7.5));
  ok('zéro reste zéro', proche(app.brutVersNet(0), 0) && proche(app.netVersBrut(0), 0));
}

// ---------- 3. Alsace-Moselle ----------
console.log('\n--- 3. Alsace-Moselle');
{
  const am = faire((s) => { s.amAlsaceMoselle = true; });
  ok('le net du minimum descend à 3,23 €', proche(am.minimumNetHoraire(), 3.23),
    eur(am.minimumNetHoraire()));
  ok('le brut, lui, ne bouge pas', proche(am.minimumBrutHoraire(), 4.20));
  ok('à net égal, le brut équivalent est plus haut',
    am.netVersBrut(3.28) > faire().netVersBrut(3.28),
    eur(am.netVersBrut(3.28)) + ' contre ' + eur(faire().netVersBrut(3.28)));
  ok('la bascule fonctionne dans les deux sens', (() => {
    const a = faire();
    a.basculerAlsaceMoselle();
    const apres = a.estAlsaceMoselle();
    a.basculerAlsaceMoselle();
    return apres === true && a.estAlsaceMoselle() === false;
  })());
}

// ---------- 4. le titre professionnel ----------
console.log('\n--- 4. Le titre professionnel');
{
  const t = faire((s) => { s.amTitre = true; });
  ok('le minimum brut est majoré de 4 %', proche(t.minimumBrutHoraire(), 4.37),
    eur(t.minimumBrutHoraire()));
  ok('le net suit', proche(t.minimumNetHoraire(), 3.42), eur(t.minimumNetHoraire()));
  ok('sans le titre, on reste à 4,20 €', proche(faire().minimumBrutHoraire(), 4.20));
  ok('les deux options se cumulent', (() => {
    const d = faire((s) => { s.amTitre = true; s.amAlsaceMoselle = true; });
    return proche(d.minimumBrutHoraire(), 4.37) && d.minimumNetHoraire() < 3.42;
  })());
}

// ---------- 5. l'avertissement ----------
console.log("\n--- 5. L'avertissement, enfant par enfant");
{
  const app = faire();
  ok('rien à signaler avec le taux livré par défaut',
    app.enfantsTauxSousMini().length === 0, '4,00 € net');
  const bas = faire((s) => { s.reglages.taux = 2.0; });
  ok('un taux de 2,00 € signale les enfants concernés',
    bas.enfantsTauxSousMini().map((e) => e.prenom).join(',') === 'Tom,Jade');
  ok('Léa échappe au signalement grâce à son taux personnalisé',
    !bas.enfantsTauxSousMini().some((e) => e.id === 'lea'), 'paie.taux = 4,20 €');
  const b = bas.bilanTaux(bas.state.enfants.find((e) => e.id === 'tom'));
  ok('le manque est chiffré', proche(b.manque, 1.28), eur(b.manque));
  ok('le brut équivalent est donné', proche(b.brut, 2.0 / (3.28 / 4.20)), eur(b.brut));
}

// ---------- 6. aucun montant déclaré ne change ----------
console.log('\n--- 6. Aucun montant déclaré ne change');
{
  // Montants relevés avant ce chantier, avec le tarif d'entretien historique.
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
      const t = app.monthTotal(en, mk);
      if (!proche(t, att)) { tous = false; console.log('    ' + id + ' ' + mk + ' : ' + eur(t) + ' au lieu de ' + eur(att)); }
    }
  }
  ok('les totaux sont inchangés', tous && n > 0, n + ' mois comparés');
  const avecTitre = faire((s) => { s.reglages.entretien = 3.5; s.amTitre = true; });
  const en = avecTitre.state.enfants.find((e) => e.id === 'lea');
  ok('cocher le titre ne change aucun montant',
    proche(avecTitre.monthTotal(en, '2026-06'), 986.30), eur(avecTitre.monthTotal(en, '2026-06')));
}

// ---------- 7. l'alignement ----------
console.log('\n--- 7. Aligner sur le minimum');
{
  const g = faire((s) => { s.reglages.taux = 2.0; });
  ok('le réglage global passe à 3,28 €', proche(g.alignerTaux(null), 3.28)
    && proche(+g.state.reglages.taux, 3.28), eur(+g.state.reglages.taux));
  const e = faire((s) => { s.reglages.taux = 2.0; });
  e.alignerTaux('tom');
  const tom = e.state.enfants.find((x) => x.id === 'tom');
  ok('un enfant reçoit un taux personnalisé', proche(+tom.paie.taux, 3.28), String(tom.paie.taux));
  ok("son avertissement disparaît", e.bilanTaux(tom).sous === false);
  ok('avec le titre, on aligne plus haut', (() => {
    const t = faire((s) => { s.reglages.taux = 2.0; s.amTitre = true; });
    return proche(t.alignerTaux(null), 3.42);
  })());
  ok('un identifiant inconnu ne casse rien', faire().alignerTaux('fantome') === null);
}

// ---------- 8. à l'écran ----------
console.log("\n--- 8. Ce que voit l'utilisatrice");
const browser = await chromium.launch();
async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(JOUR + 'T10:00:00'));
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  return { ctx, page, errs };
}
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'reglages';
  s.reglagesSections = REGLAGES_OUVERTS;
  s.reglages.taux = 2.0;
  const { ctx, page, errs } = await ouvre(s);
  const t = await page.evaluate(() => document.body.innerText);
  ok('le minimum est annoncé en brut et en net', /4,20 €/.test(t) && /3,28 €/.test(t));
  ok('et daté', /juin 2026/.test(t));
  ok('le taux sous le minimum est signalé', /sous ce minimum/i.test(t));
  ok('avec un bouton pour aligner', /Mettre à 3,28/.test(t));
  ok('le taux saisi est converti en brut', /2,00 € net correspond à environ/.test(t));
  ok('la conversion est présentée comme indicative', /Conversion indicative/.test(t));
  ok('et renvoie au bulletin Pajemploi', /Pajemploi fait seul foi/.test(t));
  ok('les enfants concernés sont nommés', /Tom, Jade/.test(t));
  ok('le titre professionnel est proposé', /titre professionnel de la branche/i.test(t));
  ok('Alsace-Moselle aussi', /Alsace-Moselle/.test(t));

  // cocher le titre relève le minimum affiché
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => d.textContent.trim() === 'Je détiens le titre professionnel de la branche');
    el.closest('[style*="cursor"]').click();
  });
  await page.waitForTimeout(500);
  const t2 = await page.evaluate(() => document.body.innerText);
  ok('cocher le titre relève le minimum', /4,37 €/.test(t2) && /3,42 €/.test(t2));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('le choix est enregistré', st.amTitre === true);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 9. l'avertissement dans la fiche ----------
console.log("\n--- 9. L'avertissement sur la fiche de l'enfant");
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'tom';
  s.reglages.taux = 2.0;
  s.ficheSections = { paie: true };
  const { ctx, page, errs } = await ouvre(s);
  const t = await page.evaluate(() => document.body.innerText);
  ok('le minimum net et brut est affiché', /Minimum 3,28 € net, soit 4,20 € brut/.test(t));
  ok('le taux de Tom est converti en brut', /2,00 € net de l’heure, soit environ/.test(t));
  ok('le bouton qui aligne est là', /Mettre à 3,28/.test(t));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Mettre à 3,28 €');
    el.click();
  });
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const tom = st.enfants.find((e) => e.id === 'tom');
  ok('le taux personnalisé est enregistré', Math.abs(+tom.paie.taux - 3.28) < 0.005, String(tom.paie.taux));
  ok("l'avertissement a disparu",
    !/Minimum 3,28 € net/.test(await page.evaluate(() => document.body.innerText)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
await browser.close();

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
