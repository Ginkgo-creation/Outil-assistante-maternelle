// Mois incomplet : début ou fin de contrat en cours de mois.
//
// La convention collective proratise le salaire mensualisé sur les jours
// CALENDAIRES du mois. Ce que cette suite garde surtout, c'est la propriété
// inverse : hors début et fin de contrat, aucun montant ne bouge.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const mods = await Promise.all(
  ['dates', 'enfants', 'horaires', 'paie', 'saisie', 'numeric', 'storage', 'observations', 'exports']
    .map((n) => import(SRC + '/logic/' + n + '.js')));
const { fmtProrata } = await import(SRC + '/lib/format.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
const proche = (a, b) => Math.abs(a - b) < 0.005;

function faire(state) {
  const app = Object.assign({}, ...mods.map((m) => m.default));
  app.state = JSON.parse(JSON.stringify(state));
  app._numEdit = {};
  app.setState = (o) => Object.assign(app.state, typeof o === 'function' ? o(app.state) : o);
  app.forceUpdate = () => {};
  return app;
}
const PLEINE = { days: [8.5, 8.5, 8.5, 8.5, 8.5, 0, 0], midi: 5, gouter: 5, km: 24 };
const VIDE = { days: [0, 0, 0, 0, 0, 0, 0], midi: 0, gouter: 0, km: 0 };

/** Juin 2026 pour Léa, avec les dates de contrat et les semaines demandées. */
function juin(patch, semaines) {
  const s = JSON.parse(JSON.stringify(initialState));
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, ...patch } : e));
  if (semaines) s.saisie.lea['2026-06'] = semaines.map((w, i) => ({ label: 'S' + (i + 1), ...w }));
  const app = faire(s);
  const en = app.state.enfants.find((e) => e.id === 'lea');
  return { app, en, b: app.payBreakdown(en, '2026-06') };
}

// ---------- 1. la propriété qui compte le plus ----------
console.log('--- 1. Aucun montant ne bouge sur un mois entier');
{
  // Montants relevés sur la version d'AVANT la proratisation (git stash, puis
  // `monthTotal` sur chaque mois saisi des données d'exemple). Ils ne doivent
  // pas changer : les trois contrats d'exemple encadrent largement ces mois.
  const ATTENDU = {
    lea: { '2026-05': 994.22, '2026-06': 986.30 },
    tom: { '2026-05': 796.67, '2026-06': 790.67 },
    jade: { '2026-05': 540.00, '2026-06': 538.50 },
  };
  const app = faire(initialState);
  let tousJustes = true;
  let compares = 0;
  for (const [id, mois] of Object.entries(ATTENDU)) {
    const en = app.state.enfants.find((e) => e.id === id);
    for (const [mk, attendu] of Object.entries(mois)) {
      if (!app.monthHasData(id, mk)) continue;
      compares++;
      const t = app.monthTotal(en, mk);
      if (!proche(t, attendu)) {
        tousJustes = false;
        console.log('    ' + id + ' ' + mk + ' : ' + eur(t) + ' au lieu de ' + eur(attendu));
      }
    }
  }
  ok('les totaux des mois entiers sont inchangés', tousJustes && compares > 0,
    compares + ' mois comparés');
  const en = app.state.enfants.find((e) => e.id === 'lea');
  ok('aucun prorata quand le contrat encadre le mois', app.prorataMois(en, '2026-06') === null);
  ok('le contrat de 2024 ne proratise pas 2026',
    app.prorataMois(en, '2026-04') === null && app.prorataMois(en, '2026-05') === null);
}

// ---------- 2. début de contrat ----------
console.log('\n--- 2. Contrat qui démarre en cours de mois');
{
  const { b } = juin({ debutContrat: '15/06/2026' }, [VIDE, VIDE, PLEINE, PLEINE]);
  ok('le mois est reconnu comme incomplet', !!b.prorata && b.prorata.entame === true);
  ok('16 jours couverts sur 30', b.prorata.jours === 16 && b.prorata.joursMois === 30,
    b.prorata.jours + '/' + b.prorata.joursMois);
  ok('la borne de début est identifiée',
    b.prorata.commence === true && b.prorata.termine === false);
  ok('le salaire est proratisé', proche(b.salaireFixe, 773.5 * 16 / 30), eur(b.salaireFixe));
  ok('les heures mensualisées le sont aussi',
    proche(b.heuresPrevues, (773.5 / 4.2) * 16 / 30), b.heuresPrevues.toFixed(2) + ' h');
  ok("l'écart d'heures redevient lisible", Math.abs(b.ecart) < 20, b.ecart.toFixed(2) + ' h');
  ok('les indemnités restent comptées au réel', proche(b.entretien, 10 * 3.5), eur(b.entretien));
}

// ---------- 3. fin de contrat ----------
console.log('\n--- 3. Contrat qui se termine en cours de mois');
{
  const { b } = juin({ finContrat: '12/06/2026' }, [PLEINE, PLEINE, VIDE, VIDE]);
  ok('12 jours couverts sur 30', b.prorata.jours === 12, String(b.prorata.jours));
  ok('la borne de fin est identifiée',
    b.prorata.termine === true && b.prorata.commence === false);
  ok('le salaire est proratisé', proche(b.salaireFixe, 773.5 * 12 / 30), eur(b.salaireFixe));
}

// ---------- 4. contrat entier dans le mois ----------
console.log('\n--- 4. Contrat commencé ET terminé dans le mois');
{
  const { b } = juin({ debutContrat: '05/06/2026', finContrat: '25/06/2026' },
    [VIDE, PLEINE, PLEINE, PLEINE]);
  ok('21 jours couverts', b.prorata.jours === 21, String(b.prorata.jours));
  ok('les deux bornes sont signalées', b.prorata.commence && b.prorata.termine);
  ok('le salaire suit', proche(b.salaireFixe, 773.5 * 21 / 30), eur(b.salaireFixe));
}

// ---------- 5. les bornes exactes ----------
console.log('\n--- 5. Les bornes ne déclenchent rien à tort');
{
  ok('contrat démarrant le 1er du mois : mois entier',
    juin({ debutContrat: '01/06/2026' }, null).b.prorata === null);
  ok('contrat finissant le dernier jour du mois : mois entier',
    juin({ finContrat: '30/06/2026' }, null).b.prorata === null);
  ok('dates vides : mois entier',
    juin({ debutContrat: '', finContrat: '' }, null).b.prorata === null);
  ok('date illisible : mois entier',
    juin({ debutContrat: 'à compléter' }, null).b.prorata === null);
  // Février : le nombre de jours du mois doit venir du calendrier, pas de 30.
  const fev = (() => {
    const s = JSON.parse(JSON.stringify(initialState));
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, debutContrat: '15/02/2027' } : e));
    const app = faire(s);
    return app.prorataMois(app.state.enfants.find((e) => e.id === 'lea'), '2027-02');
  })();
  ok('février 2027 compte bien 28 jours', fev.joursMois === 28 && fev.jours === 14,
    fev.jours + '/' + fev.joursMois);
}

// ---------- 6. mois entièrement hors contrat ----------
console.log('\n--- 6. Mois entièrement hors contrat');
{
  const avant = juin({ debutContrat: '01/07/2026' }, null).b;
  ok('un mois avant le contrat ne donne aucun salaire mensualisé',
    avant.prorata.avant === true && proche(avant.salaireFixe, 0), eur(avant.salaireFixe));
  const apres = juin({ finContrat: '31/05/2026' }, null).b;
  ok('un mois après la fin non plus',
    apres.prorata.apres === true && proche(apres.salaireFixe, 0));
  ok('et la mention alerte au lieu de simplement expliquer',
    fmtProrata(avant.prorata).alerte === true
    && /Vérifiez la date de début/.test(fmtProrata(avant.prorata).long));
}

// ---------- 7. les heures en plus ne sont jamais proratisées ----------
console.log('\n--- 7. Les heures en plus restent payées en entier');
{
  const { b } = juin({ debutContrat: '15/06/2026' },
    [VIDE, VIDE, PLEINE, { days: [10.5, 10.5, 10.5, 10.5, 10, 0, 0], midi: 5, gouter: 5, km: 24 }]);
  ok('9h30 en plus détectées', proche(b.exTotal, 9.5), b.exTotal.toFixed(2) + ' h');
  ok('dont 7h majorées au-delà de 45 h/sem.', proche(b.exMaj, 7), b.exMaj.toFixed(2) + ' h');
  // 2,5 h au taux plein + 7 h majorées à 25 %
  ok('payées au tarif plein malgré le prorata',
    proche(b.montExtra, 2.5 * 4.2 + 7 * 4.2 * 1.25), eur(b.montExtra));
}

// ---------- 8. la mention est mise en mots ----------
console.log('\n--- 8. Mise en mots');
{
  ok('rien à dire sur un mois entier', fmtProrata(null) === null);
  const p = fmtProrata({ jours: 16, joursMois: 30, commence: true, termine: false, entame: true });
  ok('la fraction est annoncée', /16 des 30 jours/.test(p.long));
  ok('la cause est nommée', /Début de contrat en cours de mois/.test(p.long));
  ok('le renvoi au contrat est là', /vérifier avec le contrat/i.test(p.long));
  ok('la forme courte tient dans une pastille', p.court === 'Proratisé 16/30 jours', p.court);
}

// ---------- 9. à l'écran ----------
console.log("\n--- 9. Ce que voit l'utilisatrice");
const browser = await chromium.launch();
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'pajemploi';
  s.pajeMonth = '2026-06';
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, debutContrat: '15/06/2026' } : e));
  s.saisie.lea['2026-06'] = [VIDE, VIDE, PLEINE, PLEINE].map((w, i) => ({ label: 'S' + i, ...w }));

  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(s));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  const t = await page.evaluate(() => document.body.innerText);

  ok("l'écran de déclaration montre le salaire proratisé", /412,53/.test(t));
  ok('et le nomme', /Proratisé 16\/30 jours/.test(t));
  ok('la cause est lisible', /Début de contrat en cours de mois/.test(t));
  ok('Tom et Jade gardent leur montant habituel', /790,67/.test(t) && /538,50/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));

  // La fiche de l'enfant porte la même mention, sous le total dû.
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('am_outil_v3'));
    d.screen = 'fiche';
    d.selChild = 'lea';
    d.payMonth = '2026-06';
    d.ficheSections = { paiement: true };
    localStorage.setItem('am_outil_v3', JSON.stringify(d));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1100);
  const tf = await page.evaluate(() => document.body.innerText);
  ok('la fiche affiche le total dû proratisé', /522,89/.test(tf));
  ok('avec la même explication', /Proratisé 16\/30 jours/.test(tf));
  await ctx.close();
}
await browser.close();

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
