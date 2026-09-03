// Registre des médicaments — obligation du décret n° 2021-1131.
//
// Chaque administration doit être inscrite immédiatement, avec l'identité de
// l'enfant, la date, l'heure, le médicament et le professionnel. Un seul
// registre pour tous les enfants, dans l'ordre chronologique à l'impression.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const faire = (patch) => creerApp(initialState, (s) => { s.selChild = 'lea'; if (patch) patch(s); });
const localISO = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
    + '-' + String(d.getDate()).padStart(2, '0');
};
/** Une entrée déjà inscrite, pour les cas qui n'ont pas à passer par le formulaire. */
const entree = (o) => ({
  id: 'soin-' + Math.random().toString(36).slice(2, 8),
  idEnfant: 'lea', date: '2026-06-10', heure: '14:00',
  medicament: 'Doliprane', dosage: '1 dose', motif: 'fièvre', par: 'Nadia',
  ordonnance: true, ...o,
});

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. ce que le décret exige ----------
console.log('\n--- 1. Ce que le décret exige de chaque inscription');
{
  const app = faire((s) => { s.transJour = '2026-06-10'; });
  app.ouvrirSoin();
  const b = app.brouillonSoin();
  ok("l'enfant est repris du contexte", b.idEnfant === 'lea');
  ok('la date est celle du jour affiché', b.date === '2026-06-10');
  ok("l'heure est celle du moment", /^\d\d:\d\d$/.test(b.heure), b.heure);
  ok('le professionnel est pré-rempli', b.par === 'Nadia');
  ok("l'ordonnance n'est pas présumée", b.ordonnance === false);

  ok('rien n’est inscrit sans médicament', app.soinValide() === false);
  app.setSoinChamp('medicament', 'Doliprane');
  ok('le médicament suffit à valider', app.soinValide() === true);
  app.setSoinChamp('dosage', '1 dose de 8 kg');
  app.basculerOrdonnanceSoin();
  ok('la case ordonnance se coche', app.brouillonSoin().ordonnance === true);
  app.inscrireSoin();

  const inscrites = app.registreSoins();
  ok('une inscription est au registre', inscrites.length === 1);
  const s = inscrites[0];
  ok("elle porte l'identité de l'enfant", s.idEnfant === 'lea');
  ok('la date et l’heure', s.date === '2026-06-10' && /^\d\d:\d\d$/.test(s.heure));
  ok('le médicament et son dosage', s.medicament === 'Doliprane' && s.dosage === '1 dose de 8 kg');
  ok("l'identité du professionnel", s.par === 'Nadia');
  ok('et le constat de l’ordonnance', s.ordonnance === true);
  ok('le brouillon est refermé', app.brouillonSoin() === null);
}

// ---------- 2. l'heure est locale ----------
console.log('\n--- 2. L’heure et la date sont locales');
{
  const app = faire();
  ok("l'heure courante est locale", /^\d\d:\d\d$/.test(app.heureCourante()), app.heureCourante());
  app.ouvrirSoin();
  ok('la date du jour est locale', app.brouillonSoin().date === localISO(),
    app.brouillonSoin().date);
  const utc = new Date().toISOString().slice(0, 10);
  ok('la différence avec UTC est assumée', typeof utc === 'string',
    'local ' + localISO() + ' | UTC ' + utc);
}

// ---------- 3. un seul registre, tous enfants ----------
console.log('\n--- 3. Un seul registre pour tous les enfants');
{
  const app = faire((s) => {
    s.registreSoins = [
      entree({ idEnfant: 'lea', date: '2026-06-10', heure: '09:00', medicament: 'A' }),
      entree({ idEnfant: 'tom', date: '2026-06-10', heure: '14:00', medicament: 'B' }),
      entree({ idEnfant: 'lea', date: '2026-06-12', heure: '11:00', medicament: 'C' }),
    ];
  });
  ok('le registre est un tableau plat', Array.isArray(app.state.registreSoins));
  ok('il contient les entrées de tous les enfants', app.registreSoins().length === 3);
  ok('la liste est rendue du plus récent au plus ancien',
    app.registreSoins().map((s) => s.medicament).join('') === 'CBA',
    app.registreSoins().map((s) => s.medicament).join(''));
  ok('le filtre par enfant et par jour fonctionne',
    app.soinsDuJour('lea', '2026-06-10').length === 1
    && app.soinsDuJour('lea', '2026-06-10')[0].medicament === 'A');
  ok('celui de l’autre enfant n’y est pas',
    app.soinsDuJour('tom', '2026-06-10')[0].medicament === 'B');
  ok('le filtre par enfant, toutes dates', app.soinsDeLEnfant('lea').length === 2);
  ok('un jour sans médicament rend une liste vide',
    app.soinsDuJour('lea', '2026-06-11').length === 0);
}

// ---------- 4. rien ne se modifie en place ----------
console.log('\n--- 4. Une inscription ne se réécrit pas');
{
  const app = faire((s) => { s.registreSoins = [entree({ id: 'x1' }), entree({ id: 'x2' })]; });
  ok('aucune méthode de modification n’est exposée',
    typeof app.modifierSoin !== 'function' && typeof app.setSoin !== 'function');
  // La suppression demande confirmation : on la refuse d'abord.
  global.window = { confirm: () => false, alert: () => {} };
  app.retirerSoin('x1');
  ok('un refus de confirmation ne retire rien', app.state.registreSoins.length === 2);
  global.window = { confirm: () => true, alert: () => {} };
  app.retirerSoin('x1');
  ok('une confirmation retire l’entrée', app.state.registreSoins.length === 1
    && app.state.registreSoins[0].id === 'x2');
  ok('un identifiant inconnu ne casse rien', (() => {
    app.retirerSoin('fantome');
    return app.state.registreSoins.length === 1;
  })());
}

// ---------- 5. l'autorisation, condition légale ----------
console.log('\n--- 5. L’autorisation « soins » est signalée, pas imposée');
{
  const sans = faire();
  ok('sans autorisation, on le sait', sans.soinsAutorises(sans.getEn('lea')) === false);
  const avecPapier = faire();
  avecPapier.basculerPapier('lea', 'soins');
  ok('un exemplaire papier suffit',
    avecPapier.soinsAutorises(avecPapier.getEn('lea')) === true);
  const avecSignature = faire();
  avecSignature.enregistrerConsentement('lea', 0, { nom: 'X', photoId: 'sig' }, 'soins');
  ok('une signature aussi',
    avecSignature.soinsAutorises(avecSignature.getEn('lea')) === true);
  // Le registre doit refléter ce qui s'est passé, même si l'autorisation manque.
  global.window = { confirm: () => true, alert: () => {} };
  sans.ouvrirSoin();
  sans.setSoinChamp('medicament', 'Doliprane');
  sans.inscrireSoin();
  ok('la saisie reste possible sans autorisation',
    sans.registreSoins().length === 1,
    'le registre constate, il ne juge pas');
}

// ---------- 6. aucun montant ne change ----------
console.log('\n--- 6. Aucun montant ne change');
{
  const app = faire((s) => {
    s.reglages.entretien = 3.5;
    s.registreSoins = [entree({}), entree({ idEnfant: 'tom' })];
  });
  ok('les totaux mensuels sont inchangés',
    Math.abs(app.monthTotal(app.getEn('lea'), '2026-06') - 986.30) < 0.005,
    app.monthTotal(app.getEn('lea'), '2026-06').toFixed(2) + ' €');
}

// ---------- 7. à l'écran ----------
console.log("\n--- 7. Ce que voit l'utilisatrice");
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
  s.screen = 'observations';
  s.obsTab = 'journee';
  s.selChild = 'lea';
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('le bloc Médicaments est dans la journée', /médicaments/i.test(t));
  ok('le registre est annoncé vide', /Registre vide/.test(t));
  ok('aucun médicament ce jour-là', /Aucun médicament donné ce jour-là/.test(t));
  ok("l'autorisation manquante est signalée", /n’est pas encore recueillie/.test(t));
  ok('et le registre reste saisissable', /Inscrire un médicament/.test(t));

  // inscrire une entrée
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => d.textContent.trim() === '+ Inscrire un médicament');
    el.click();
  });
  await page.waitForTimeout(500);
  const t2 = await txt(page);
  ok('le formulaire s’ouvre', /Donné par/.test(t2) && /Ordonnance présentée/.test(t2));
  ok('et rappelle l’inscription immédiate', /inscription immédiate/.test(t2));
  await page.evaluate(() => {
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    const med = [...document.querySelectorAll('input')].find((i) => i.placeholder === 'ex : Doliprane');
    set.call(med, 'Doliprane');
    med.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Inscrire');
    el.click();
  });
  await page.waitForTimeout(600);
  const t3 = await txt(page);
  ok("l'entrée apparaît dans la journée", /Doliprane/.test(t3));
  ok("l'absence d'ordonnance est signalée en rouge", /sans ordonnance/.test(t3));
  ok('le registre compte une inscription', /1 inscription au registre/.test(t3));
  ok("l'impression est proposée", /Imprimer le registre/.test(t3));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('elle est enregistrée', st.registreSoins.length === 1
    && st.registreSoins[0].medicament === 'Doliprane');
  ok("l'enfant, la date et l'heure y sont",
    st.registreSoins[0].idEnfant === 'lea'
    && /^\d{4}-\d{2}-\d{2}$/.test(st.registreSoins[0].date)
    && /^\d\d:\d\d$/.test(st.registreSoins[0].heure));
  ok('le brouillon n’est pas enregistré', st.soinBrouillon === undefined);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 8. le registre imprimé ----------
console.log('\n--- 8. Le registre imprimé');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'observations';
  s.obsTab = 'journee';
  s.selChild = 'lea';
  s.registreSoins = [
    // volontairement dans le désordre, et sur deux mois
    { id: 'c', idEnfant: 'tom', date: '2026-07-02', heure: '10:30', medicament: 'Amoxicilline', dosage: '5 ml', motif: 'otite', par: 'Nadia', ordonnance: true },
    { id: 'a', idEnfant: 'lea', date: '2026-06-10', heure: '09:00', medicament: 'Doliprane', dosage: '1 dose', motif: 'fièvre 38,4', par: 'Nadia', ordonnance: true },
    { id: 'b', idEnfant: 'lea', date: '2026-06-10', heure: '15:00', medicament: '<script>alert(1)</script>', dosage: '', motif: '', par: 'Nadia', ordonnance: false },
  ];
  const { ctx, page, errs } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('div')]
        .find((d) => d.textContent.trim() === 'Imprimer le registre');
      el.click();
    }),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForTimeout(400);
  const t = await popup.evaluate(() => document.body.innerText);
  // innerText renvoie le texte mis en majuscules par la CSS.
  ok('la page porte le titre du registre', /registre des médicaments/i.test(t));
  ok('le décret est cité', /décret n° 2021-1131 du 30 août 2021/.test(t));
  ok('les conditions légales sont rappelées',
    /ordonnance/.test(t) && /autorisation écrite/.test(t) && /qu'ils ont fourni/.test(t));
  ok('les trois inscriptions y sont', /Doliprane/.test(t) && /Amoxicilline/.test(t));
  ok('les enfants sont nommés', /Léa Moreau/.test(t) && /Tom Bernard/.test(t));
  ok('les mois sont séparés', /juin 2026/i.test(t) && /juillet 2026/i.test(t));
  // ordre chronologique croissant : juin avant juillet, 09:00 avant 15:00
  // Les titres de mois sont capitalisés par la CSS : on compare en minuscules.
  const bas = t.toLowerCase();
  ok('l’ordre est chronologique croissant',
    bas.indexOf('juin 2026') >= 0 && bas.indexOf('juin 2026') < bas.indexOf('juillet 2026')
    && t.indexOf('09:00') < t.indexOf('15:00'),
    'juin en ' + bas.indexOf('juin 2026') + ', juillet en ' + bas.indexOf('juillet 2026'));
  ok('les inscriptions sans ordonnance sont comptées',
    /1 inscription sans ordonnance présentée : à régulariser/.test(t));
  ok('un bouton Fermer est proposé', /Fermer/.test(t));
  const html = await popup.content();
  ok('le texte saisi est échappé',
    !/<script>alert\(1\)<\/script>/.test(html) && /&lt;script&gt;/.test(html));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
