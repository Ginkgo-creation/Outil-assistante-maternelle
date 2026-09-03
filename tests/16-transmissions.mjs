// Transmissions quotidiennes — l'onglet « Journée ».
//
// Ce que la suite garde surtout : la date est LOCALE (une transmission saisie à
// 23 h se rangerait au mauvais jour avec toISOString), les trois carnets
// restent cloisonnés, et rien de tout cela ne touche à la paie.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { APPETITS, HUMEURS, optionInfo } = await import(SRC + '/data/transmissions.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const proche = (a, b) => Math.abs(a - b) < 0.005;
/** Une instance avec un enfant sélectionné, prête à recevoir des transmissions. */
const faire = (patch) => creerApp(initialState, (s) => { s.selChild = 'lea'; if (patch) patch(s); });
const localISO = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
    + '-' + String(d.getDate()).padStart(2, '0');
};

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. la date est locale ----------
console.log('\n--- 1. La date du jour est LOCALE, pas UTC');
{
  const app = faire();
  ok("aujourd'hui est calculé en local", app.aujourdhuiISO() === localISO(), app.aujourdhuiISO());
  ok('le jour affiché vaut aujourd’hui par défaut', app.jourTrans() === localISO());
  // En début de nuit l'été, toISOString() renvoie la veille : c'est le piège.
  const utc = new Date().toISOString().slice(0, 10);
  ok('la différence avec UTC est connue et assumée', typeof utc === 'string',
    'UTC : ' + utc + ' | local : ' + localISO());
}

// ---------- 2. la navigation entre les jours ----------
console.log('\n--- 2. Naviguer entre les jours');
{
  const app = faire();
  app.decalerJourTrans(-1);
  const hier = app.jourTrans();
  ok('reculer d’un jour fonctionne', hier < localISO(), hier);
  app.decalerJourTrans(1);
  ok('et avancer ramène à aujourd’hui', app.jourTrans() === localISO());
  app.decalerJourTrans(-40);
  ok('on peut remonter loin', app.jourTrans() < localISO(), app.jourTrans());
  app.revenirAujourdhui();
  ok('le retour à aujourd’hui est direct', app.jourTrans() === localISO());
  // Le passage de mois et d'année doit tenir.
  const bascule = faire((s) => { s.transJour = '2027-01-01'; });
  bascule.decalerJourTrans(-1);
  ok('le passage d’année tient', bascule.jourTrans() === '2026-12-31', bascule.jourTrans());
  const fev = faire((s) => { s.transJour = '2028-03-01'; });
  fev.decalerJourTrans(-1);
  ok('le 29 février d’une année bissextile aussi', fev.jourTrans() === '2028-02-29', fev.jourTrans());
}

// ---------- 3. la saisie ----------
console.log('\n--- 3. Tout se choisit d’un appui');
{
  const app = faire((s) => { s.transJour = '2026-09-01'; });
  ok('rien n’est renseigné au départ', app.transRenseignee(app.transCourante()) === false);
  app.basculerTrans('midi', 'tout');
  ok('un choix est retenu', app.transCourante().midi === 'tout');
  ok('la journée compte comme renseignée', app.transRenseignee(app.transCourante()) === true);
  app.basculerTrans('midi', 'tout');
  ok('le même appui l’annule', app.transCourante().midi === '');
  app.basculerTrans('midi', 'peu');
  app.basculerTrans('humeur', 'super');
  ok('deux champs coexistent',
    app.transCourante().midi === 'peu' && app.transCourante().humeur === 'super');

  app.compterTrans('pipis', 1);
  app.compterTrans('pipis', 1);
  ok('un compteur monte', app.transCourante().pipis === 2);
  app.compterTrans('pipis', -1);
  ok('et descend', app.transCourante().pipis === 1);
  app.compterTrans('pipis', -5);
  ok('jamais en dessous de zéro', app.transCourante().pipis === 0);

  app.setTrans('mot', 'Bonne journée, il a beaucoup ri.');
  ok('le mot du soir est enregistré', /beaucoup ri/.test(app.transCourante().mot));
}

// ---------- 4. les siestes ----------
console.log('\n--- 4. Les siestes et le total de sommeil');
{
  const app = faire((s) => { s.transJour = '2026-09-01'; });
  app.ajouterSieste();
  ok('une sieste est proposée pré-remplie',
    app.transCourante().siestes.length === 1 && app.transCourante().siestes[0].debut === '13:00',
    JSON.stringify(app.transCourante().siestes[0]));
  ok('elle vaut deux heures', proche(app.dureeSiestes(app.transCourante()), 2));
  app.setSieste(0, 'fin', '14:30');
  ok('la modifier recalcule le total', proche(app.dureeSiestes(app.transCourante()), 1.5),
    app.dureeSiestes(app.transCourante()) + ' h');
  app.ajouterSieste();
  ok('la seconde ne se superpose pas à la première',
    app.transCourante().siestes[1].debut === '15:30');
  ok('le total additionne les deux', proche(app.dureeSiestes(app.transCourante()), 2),
    app.dureeSiestes(app.transCourante()) + ' h');
  app.retirerSieste(0);
  ok('en retirer une garde l’autre',
    app.transCourante().siestes.length === 1 && app.transCourante().siestes[0].debut === '15:30');
  app.retirerSieste(0);
  ok('les retirer toutes remet le total à zéro',
    app.transCourante().siestes.length === 0 && proche(app.dureeSiestes(app.transCourante()), 0));
}

// ---------- 5. un jour, un enfant ----------
console.log('\n--- 5. Chaque jour et chaque enfant ont leur transmission');
{
  const app = faire((s) => { s.transJour = '2026-09-01'; });
  app.basculerTrans('humeur', 'super');
  app.decalerJourTrans(-1);
  ok('le jour précédent est vierge', app.transCourante().humeur === '');
  app.basculerTrans('humeur', 'difficile');
  app.decalerJourTrans(1);
  ok('et le premier jour est intact', app.transCourante().humeur === 'super');

  app.setState({ selChild: 'tom' });
  ok('un autre enfant est vierge le même jour', app.transCourante().humeur === '');
  app.basculerTrans('humeur', 'calme');
  app.setState({ selChild: 'lea' });
  ok('sans écraser celui d’à côté', app.transCourante().humeur === 'super');
  ok('les deux journées de Léa sont retenues',
    app.joursRenseignes('lea').length === 2, app.joursRenseignes('lea').join(', '));
  ok('elles sont rendues du plus récent au plus ancien',
    app.joursRenseignes('lea')[0] > app.joursRenseignes('lea')[1]);
}

// ---------- 6. cloisonnement ----------
console.log('\n--- 6. Les trois carnets restent cloisonnés');
{
  const app = faire((s) => { s.transJour = '2026-09-01'; });
  const avantAct = JSON.stringify(app.state.activites || {});
  const avantObs = JSON.stringify(app.state.observations || {});
  app.basculerTrans('midi', 'tout');
  app.setTrans('mot', 'un mot');
  ok('les activités ne bougent pas', JSON.stringify(app.state.activites || {}) === avantAct);
  ok('les observations non plus', JSON.stringify(app.state.observations || {}) === avantObs);
  ok('la saisie des heures non plus',
    JSON.stringify(app.state.saisie.lea['2026-06']) === JSON.stringify(initialState.saisie.lea['2026-06']));
}

// ---------- 7. aucun montant ne change ----------
console.log('\n--- 7. Aucun montant ne change');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; s.transJour = '2026-06-01'; });
  app.basculerTrans('midi', 'tout');
  app.compterTrans('biberons', 3);
  const ATTENDU = { lea: { '2026-05': 994.22, '2026-06': 986.30 } };
  let tous = true;
  for (const [id, mois] of Object.entries(ATTENDU)) {
    const en = app.state.enfants.find((e) => e.id === id);
    for (const [mk, att] of Object.entries(mois)) {
      if (Math.abs(app.monthTotal(en, mk) - att) > 0.005) { tous = false; }
    }
  }
  ok('les totaux mensuels sont inchangés', tous, 'malgré des transmissions saisies en juin');
}

// ---------- 8. les options ----------
console.log('\n--- 8. Les options proposées');
{
  ok('cinq appétits', APPETITS.length === 5, APPETITS.map((o) => o.code).join(', '));
  ok('cinq humeurs', HUMEURS.length === 5, HUMEURS.map((o) => o.code).join(', '));
  ok('chaque option a un code, un libellé et un emoji',
    [...APPETITS, ...HUMEURS].every((o) => o.code && o.label && o.court && o.emoji));
  ok('les codes sont uniques',
    new Set(APPETITS.map((o) => o.code)).size === APPETITS.length
    && new Set(HUMEURS.map((o) => o.code)).size === HUMEURS.length);
  ok('une option se retrouve par son code', optionInfo(APPETITS, 'peu').label === 'Peu mangé');
  ok('un code inconnu ne casse rien', optionInfo(APPETITS, 'fantome') === null);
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
  s.screen = 'observations';
  s.obsTab = 'journee';
  s.selChild = 'lea';
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('le troisième sous-onglet existe', /Journée/.test(t));
  ok("il s'ouvre sur aujourd'hui", /Aujourd'hui/.test(t));
  // innerText renvoie le texte mis en majuscules par la CSS : comparaison
  // insensible à la casse (piège recensé dans tests/README.md).
  ok('les blocs sont là',
    /sommeil/i.test(t) && /repas du midi/i.test(t) && /goûter/i.test(t)
    && /propreté/i.test(t) && /humeur de la journée/i.test(t) && /mot du soir/i.test(t));
  ok('la page invite à commencer', /tout se remplit d’un appui/.test(t));

  // un appui suffit à noter le midi
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('span')].find((x) => x.textContent.trim() === 'Tout');
    el.closest('[style*="cursor"]').click();
  });
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const jours = Object.keys(st.transmissions.lea || {});
  ok('le choix est enregistré', jours.length === 1 && st.transmissions.lea[jours[0]].midi === 'tout',
    jours[0]);
  ok('le jour affiché n’est pas enregistré', st.transJour === undefined);
  ok("l'invitation disparaît", !/tout se remplit d’un appui/.test(await txt(page)));

  // une sieste
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => d.textContent.trim() === '+ Ajouter une sieste');
    el.click();
  });
  await page.waitForTimeout(500);
  const t2 = await txt(page);
  ok('une sieste apparaît avec sa durée', /13:00/.test(t2) && /15:00/.test(t2) && /2h00/.test(t2));
  ok('le total de sommeil est annoncé', /2h00 de sommeil/.test(t2));

  // la feuille d'heure est celle des horaires, réutilisée
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === '13:00');
    el.click();
  });
  await page.waitForTimeout(500);
  ok('la feuille de sélection d’heure s’ouvre', /Début de la sieste/.test(await txt(page)));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === '12:30');
    if (el) el.click();
  });
  await page.waitForTimeout(500);
  ok("l'heure choisie est appliquée", /12:30/.test(await txt(page)));
  ok('et la durée suit', /2h30/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 10. la feuille imprimable ----------
console.log('\n--- 10. La journée imprimable');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'observations';
  s.obsTab = 'journee';
  s.selChild = 'lea';
  const jour = localISO();
  s.transmissions = {
    lea: {
      [jour]: {
        siestes: [{ debut: '13:00', fin: '15:00' }],
        midi: 'tout', gouter: 'peu', biberons: 0,
        propreteMode: 'couches', pipis: 4, selles: 1,
        humeur: 'super', temperature: '37,2',
        mot: 'Elle a fait un dessin pour vous.\n<script>alert(1)</script>',
      },
    },
  };
  const { ctx, page, errs } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('span')]
        .find((x) => /Imprimer la journée/.test(x.textContent));
      el.closest('[style*="cursor"]').click();
    }),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForTimeout(400);
  const t = await popup.evaluate(() => document.body.innerText);
  ok('la page porte le prénom', /Léa/.test(t));
  ok('et la date en clair', /septembre|octobre|janvier|février|mars|avril|mai|juin|juillet|août|novembre|décembre/.test(t));
  ok('le sommeil y figure', /13:00 → 15:00/.test(t) && /2h00 au total/.test(t));
  ok('les repas aussi', /Tout mangé/.test(t) && /Peu mangé/.test(t));
  ok('le change est détaillé', /4 pipis/.test(t) && /1 selle/.test(t));
  ok('la température est reportée', /37,2 °C/.test(t));
  ok("l'humeur est nommée", /Journée joyeuse/.test(t));
  ok('le mot du soir est là', /dessin pour vous/.test(t));
  ok('un bouton Fermer est proposé', /Fermer/.test(t));

  const html = await popup.content();
  ok('le texte saisi est échappé', !/<script>alert\(1\)<\/script>/.test(html)
    && /&lt;script&gt;/.test(html));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}

// ---------- 11. la sauvegarde emporte les transmissions ----------
console.log('\n--- 11. Les transmissions partent dans la sauvegarde');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'observations';
  s.obsTab = 'journee';
  s.selChild = 'lea';
  s.transmissions = { lea: { '2026-09-01': { midi: 'tout', humeur: 'super', siestes: [], gouter: '', biberons: 0, propreteMode: '', pipis: 0, selles: 0, temperature: '', mot: '' } } };
  const { ctx, page } = await ouvre(s);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('elles sont enregistrées', st.transmissions.lea['2026-09-01'].midi === 'tout');
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  ok('et survivent au rechargement',
    /Aujourd'hui|septembre/.test(await txt(page))
    && (await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3'))))
      .transmissions.lea['2026-09-01'].humeur === 'super');
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
