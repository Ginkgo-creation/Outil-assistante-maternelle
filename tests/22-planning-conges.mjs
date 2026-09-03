// Planification des congés — ses semaines, et les absences des familles.
//
// Ce que la suite garde surtout : les jours se comptent en OUVRABLES (la même
// unité que les droits acquis), la règle du 1ᵉʳ mars est rappelée, et rien
// n'est écrit dans la saisie des heures.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { FENETRE_ETE, ECHEANCE_MOIS, ECHEANCE_JOUR } = await import(SRC + '/logic/planning.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const faire = (patch) => creerApp(initialState, patch);
const periode = (o) => ({
  id: 'p-' + Math.random().toString(36).slice(2, 8),
  debut: '2026-07-06', fin: '2026-07-12', type: 'am', idEnfant: null,
  libelle: '', communique: false, ...o,
});

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. la règle de la convention ----------
console.log('\n--- 1. La règle de la convention est celle du code');
{
  ok('la fenêtre va du 1ᵉʳ mai au 31 octobre',
    FENETRE_ETE.debut === '05-01' && FENETRE_ETE.fin === '10-31',
    FENETRE_ETE.debut + ' → ' + FENETRE_ETE.fin);
  ok('l’échéance est le 1ᵉʳ mars', ECHEANCE_MOIS === 3 && ECHEANCE_JOUR === 1);
  const app = faire();
  ok('une période de juillet est dans la fenêtre',
    app.dansFenetreEte(periode({ debut: '2026-07-06' })) === true);
  ok('une de décembre non', app.dansFenetreEte(periode({ debut: '2026-12-21' })) === false);
  ok('le 1ᵉʳ mai est dedans', app.dansFenetreEte(periode({ debut: '2026-05-01' })) === true);
  ok('le 31 octobre aussi', app.dansFenetreEte(periode({ debut: '2026-10-31' })) === true);
  ok('le 30 avril non', app.dansFenetreEte(periode({ debut: '2026-04-30' })) === false);
  ok('le 1ᵉʳ novembre non plus', app.dansFenetreEte(periode({ debut: '2026-11-01' })) === false);
}

// ---------- 2. les jours ouvrables ----------
console.log('\n--- 2. Les jours se comptent en OUVRABLES');
{
  const app = faire();
  // Lundi 6 au dimanche 12 juillet 2026 : sept jours calendaires, six ouvrables.
  const p = periode({ debut: '2026-07-06', fin: '2026-07-12' });
  ok('sept jours calendaires', app.joursPeriode(p) === 7, String(app.joursPeriode(p)));
  ok('six jours ouvrables', app.joursOuvrablesPeriode(p) === 6, String(app.joursOuvrablesPeriode(p)),
  );
  ok('c’est l’unité des congés payés', app.joursOuvrablesPeriode(p) * 5 === 30,
    'cinq semaines = 30 jours ouvrables');
  // Quatre semaines d'affilée : 24 ouvrables.
  const quatre = periode({ debut: '2026-07-06', fin: '2026-08-02' });
  ok('quatre semaines font 24 jours ouvrables',
    app.joursOuvrablesPeriode(quatre) === 24, String(app.joursOuvrablesPeriode(quatre)));
  ok('un seul jour ouvrable compte pour un',
    app.joursOuvrablesPeriode(periode({ debut: '2026-07-06', fin: '2026-07-06' })) === 1);
  ok('un dimanche seul ne compte pas',
    app.joursOuvrablesPeriode(periode({ debut: '2026-07-12', fin: '2026-07-12' })) === 0);
  ok('une période inversée ne compte pas',
    app.joursOuvrablesPeriode(periode({ debut: '2026-07-12', fin: '2026-07-06' })) === 0,
    'la fin doit venir après le début');
  ok('une date illisible non plus',
    app.joursOuvrablesPeriode(periode({ debut: 'bientôt', fin: '2026-07-12' })) === 0);
}

// ---------- 3. poser et retirer ----------
console.log('\n--- 3. Poser, modifier, retirer');
{
  const app = faire((s) => { s.congesAnnee = 2026; });
  app.ajouterPeriode('am');
  ok('une période est ajoutée', app.periodesConges(2026).length === 1);
  const p = app.periodesConges(2026)[0];
  ok('elle est pré-remplie sur une semaine d’été',
    p.debut === '2026-07-06' && p.fin === '2026-07-12', p.debut + ' → ' + p.fin);
  ok('elle est à moi', p.type === 'am' && p.idEnfant === null);
  ok('elle n’est pas encore communiquée', p.communique === false);
  app.setPeriode(p.id, 'debut', '2026-08-03');
  ok('les dates se modifient', app.periodesConges(2026)[0].debut === '2026-08-03');
  app.basculerCommunique(p.id);
  ok('la case « communiquée » se coche', app.periodesConges(2026)[0].communique === true);
  app.ajouterPeriode('famille', 'lea');
  const fam = app.periodesConges(2026).find((x) => x.type === 'famille');
  ok('une absence de famille est rattachée à l’enfant', fam.idEnfant === 'lea');
  global.window = { confirm: () => false, alert: () => {} };
  app.retirerPeriode(p.id);
  ok('un refus de confirmation ne retire rien', app.periodesConges(2026).length === 2);
  global.window = { confirm: () => true, alert: () => {} };
  app.retirerPeriode(p.id);
  ok('une confirmation retire la période', app.periodesConges(2026).length === 1);
  ok('les périodes sont triées par date',
    faire((s) => {
      s.congesAnnee = 2026;
      s.conges = [periode({ debut: '2026-12-21' }), periode({ debut: '2026-07-06' })];
    }).periodesConges(2026)[0].debut === '2026-07-06');
  ok('une autre année n’apparaît pas',
    faire((s) => { s.congesAnnee = 2026; s.conges = [periode({ debut: '2027-07-05' })]; })
      .periodesConges(2026).length === 0);
}

// ---------- 4. le bilan ----------
console.log('\n--- 4. Le bilan de l’année');
{
  const app = faire((s) => {
    s.congesAnnee = 2026;
    s.conges = [
      // quatre semaines d'été : du lundi 6 juillet au dimanche 2 août
      periode({ debut: '2026-07-06', fin: '2026-08-02', libelle: 'Été', communique: true }),
      // une semaine en hiver
      periode({ debut: '2026-12-21', fin: '2026-12-27', libelle: 'Noël' }),
      // une absence de famille
      periode({ debut: '2026-04-13', fin: '2026-04-19', type: 'famille', idEnfant: 'lea' }),
    ];
  });
  const b = app.planningConges(2026);
  ok('deux périodes à moi, une de famille',
    b.miennes.length === 2 && b.familles.length === 1);
  ok('30 jours ouvrables posés', b.ouvrables === 30, b.ouvrables + ' jours');
  ok('dont 24 en été', b.ouvrablesEte === 24, b.ouvrablesEte + ' jours');
  ok('les quatre semaines d’été sont atteintes', b.quatreSemainesEte === true);
  ok('une seule période est communiquée', b.nbCommunique === 1 && b.toutCommunique === false);
  ok('plusieurs employeurs sont détectés', b.plusieursEmployeurs === true, '3 enfants');
  const seul = faire((s) => { s.enfants = [s.enfants[0]]; s.congesAnnee = 2026; });
  ok('un seul employeur aussi', seul.planningConges(2026).plusieursEmployeurs === false);

  const court = faire((s) => {
    s.congesAnnee = 2026;
    s.conges = [periode({ debut: '2026-07-06', fin: '2026-07-19' })];
  });
  ok('deux semaines ne suffisent pas aux quatre',
    court.planningConges(2026).quatreSemainesEte === false,
    court.planningConges(2026).ouvrablesEte + ' jours en été');
}

// ---------- 5. l'échéance du 1er mars ----------
console.log('\n--- 5. L’échéance du 1ᵉʳ mars');
{
  const annee = new Date().getFullYear();
  const app = faire((s) => { s.congesAnnee = annee; });
  const b = app.planningConges(annee);
  ok("l'échéance porte sur l'année affichée",
    b.echeance.getFullYear() === annee && b.echeance.getMonth() === 2 && b.echeance.getDate() === 1,
    // ⚠️ toISOString() basculerait en UTC et afficherait le 28 février :
    // on formate en local pour que le détail dise la vérité.
    b.echeance.toLocaleDateString('fr-FR'));
  ok('le nombre de jours restants est calculé', typeof b.joursAvantEcheance === 'number',
    String(b.joursAvantEcheance));
  const futur = app.planningConges(annee + 2);
  ok('une année à venir laisse du temps', futur.joursAvantEcheance > 0
    && futur.echeancePassee === false);
  const passe = app.planningConges(annee - 2);
  ok('une année passée le dit', passe.echeancePassee === true);
}

// ---------- 6. la comparaison aux droits acquis ----------
console.log('\n--- 6. La comparaison aux droits acquis');
{
  const app = faire((s) => {
    s.congesAnnee = 2026;
    s.conges = [periode({ debut: '2026-07-06', fin: '2026-08-02' })];
  });
  const b = app.planningConges(2026);
  ok('les droits acquis sont estimés', b.acquisMax >= 0, b.acquisMax + ' jours');
  ok('le reste à poser est calculé quand des droits existent',
    b.acquisMax === 0 || b.reste !== null);
  // Beaucoup de jours posés, peu de droits : le dépassement se dit.
  const trop = faire((s) => {
    s.congesAnnee = 2026;
    s.conges = [periode({ debut: '2026-05-04', fin: '2026-08-30' })];
  });
  const bt = trop.planningConges(2026);
  ok('poser plus que ses droits est signalé', bt.acquisMax === 0 || bt.depasse === true,
    bt.ouvrables + ' posés pour ' + bt.acquisMax + ' acquis');
  const sansDroits = faire((s) => {
    s.congesAnnee = 2026;
    s.saisie = {};
    s.conges = [periode({ debut: '2026-07-06', fin: '2026-08-02' })];
  });
  ok('sans droits connus, aucun dépassement n’est annoncé',
    sansDroits.planningConges(2026).depasse === false,
    'on ne reproche pas un dépassement qu’on ne peut pas établir');
}

// ---------- 7. rien n'est écrit dans la saisie ----------
console.log('\n--- 7. La planification n’écrit rien dans la saisie');
{
  const app = faire((s) => { s.congesAnnee = 2026; s.reglages.entretien = 3.5; });
  const avant = JSON.stringify(app.state.saisie);
  app.ajouterPeriode('am');
  app.setPeriode(app.periodesConges(2026)[0].id, 'debut', '2026-06-08');
  ok('la saisie des heures est intacte', JSON.stringify(app.state.saisie) === avant);
  ok('les totaux mensuels sont inchangés',
    Math.abs(app.monthTotal(app.getEn('lea'), '2026-06') - 986.30) < 0.005,
    app.monthTotal(app.getEn('lea'), '2026-06').toFixed(2) + ' €');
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
  s.screen = 'planning';
  s.congesAnnee = 2026;
  s.conges = [
    { id: 'a', debut: '2026-07-06', fin: '2026-08-02', type: 'am', idEnfant: null, libelle: 'Été', communique: true },
    { id: 'b', debut: '2026-12-21', fin: '2026-12-27', type: 'am', idEnfant: null, libelle: 'Noël', communique: false },
    { id: 'c', debut: '2026-04-13', fin: '2026-04-19', type: 'famille', idEnfant: 'lea', libelle: 'Vacances', communique: false },
  ];
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok("l'écran s'affiche", /Mes congés/.test(t));
  ok('la règle du 1ᵉʳ mars est rappelée', /au plus tard le 1ᵉʳ mars/.test(t));
  ok('la règle des quatre semaines aussi',
    /quatre semaines entre le 1ᵉʳ mai et le 31 octobre/.test(t));
  ok('les jours ouvrables posés sont comptés', /30 j ouvrables posés/.test(t));
  ok('la part d’été est distinguée', /24 j entre le 1ᵉʳ mai et le 31 octobre/.test(t));
  ok('les quatre semaines sont validées', /quatre semaines d’été sont posées/.test(t));
  ok('les périodes sont listées', /lun\. 6 juil/.test(t) && /lun\. 21 déc/.test(t));
  ok('les étiquettes été / hors été sont là', /été/.test(t) && /hors été/.test(t));
  // innerText renvoie le texte mis en majuscules par la CSS.
  ok('les absences des familles sont séparées', /absences des familles/i.test(t));
  ok("l'enfant concerné est nommé", /Léa/.test(t));
  ok('le suivi de la communication est affiché', /1 période sur 2/.test(t));
  ok('la note à remettre est proposée', /Note de congés à remettre/.test(t));
  ok('et le fait que rien n’est écrit dans la saisie', /elle ne calcule pas/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));

  // ajouter une période
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => d.textContent.trim() === '+ Ajouter une période');
    el.click();
  });
  await page.waitForTimeout(600);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('elle est enregistrée', st.conges.length === 4);
  ok("l'année consultée n'est pas enregistrée", st.congesAnnee === undefined);
  await ctx.close();
}

// ---------- 9. la note imprimable ----------
console.log('\n--- 9. La note de congés');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'planning';
  s.congesAnnee = 2026;
  s.amNom = 'Nadia';
  s.amNomFamille = 'Durand';
  s.conges = [
    { id: 'a', debut: '2026-07-06', fin: '2026-08-02', type: 'am', idEnfant: null, libelle: 'Congés d’été', communique: false },
    { id: 'x', debut: '2026-12-21', fin: '2026-12-27', type: 'am', idEnfant: null, libelle: '<script>alert(1)</script>', communique: false },
  ];
  const { ctx, page, errs } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('span')]
        .find((x) => /Note de congés à remettre/.test(x.textContent));
      el.closest('[style*="cursor"]').click();
    }),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForTimeout(400);
  const t = await popup.evaluate(() => document.body.innerText);
  ok('la note porte l’année', /mes dates de congés 2026/i.test(t));
  ok('et le nom de l’assistante maternelle', /Nadia Durand/.test(t));
  ok('elle est adressée aux parents', /Madame, Monsieur/.test(t));
  ok('les dates sont en clair', /lundi 6 juillet 2026/.test(t) && /dimanche 2 août 2026/.test(t));
  ok('les jours ouvrables sont comptés', /24 jours/.test(t));
  ok('la règle est rappelée', /au plus tard le 1ᵉʳ mars/.test(t));
  ok('la règle des quatre semaines aussi', /quatre semaines entre le 1ᵉʳ mai/.test(t));
  ok('les familles destinataires sont nommées', /Note remise à/.test(t));
  ok('la date d’édition y est', /Fait le \d\d\/\d\d\/\d{4}/.test(t));
  ok('un bouton Fermer est proposé', /Fermer/.test(t));
  const html = await popup.content();
  ok('le texte saisi est échappé',
    !/<script>alert\(1\)<\/script>/.test(html) && /&lt;script&gt;/.test(html));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}
{
  // le chemin depuis l'accueil
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  const { ctx, page } = await ouvre(s);
  ok("l'accueil propose la planification", /Mes congés/.test(await txt(page)));
  await page.evaluate(() => {
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Mes congés').pop();
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(800);
  ok('et le lien y conduit', /au plus tard le 1ᵉʳ mars/.test(await txt(page)));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
