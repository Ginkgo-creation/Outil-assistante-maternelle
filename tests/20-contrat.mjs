// Projet de contrat de travail, engendré depuis la fiche.
//
// Ce que la suite garde surtout : les mentions obligatoires y sont toutes, ce
// qui manque est listé AVANT d'imprimer, et le document se présente comme un
// projet — pas comme un contrat.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/** Un état complet : identité professionnelle et employeur renseignés. */
const COMPLET = (s) => {
  s.selChild = 'lea';
  s.amNom = 'Nadia';
  s.amNomFamille = 'Durand';
  s.amAdresse = '12 rue des Lilas\n31000 Toulouse';
  s.amTelephone = '06 11 22 33 44';
  s.amEmail = 'nadia.durand@mail.fr';
  s.amAgrement = {
    numero: '31-2024-0142', delivrePar: 'Conseil départemental de la Haute-Garonne',
    obtenu: '02/01/2024', validiteFin: '02/01/2029', capacite: '3',
  };
  s.amAssurance = { compagnie: 'MAIF', police: 'RC-99887', validiteFin: '31/12/2026' };
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? {
    ...e,
    nomPapa: 'Thomas Moreau',
    nomMaman: 'Camille Moreau',
    adresseParents: '4 impasse du Verger\n31000 Toulouse',
    numeroPajemploi: '123456789',
    periodeEssai: '2 mois',
    jourPaiement: 'le 2 de chaque mois',
    congesModalite: 'mensuel',
    ferieTravailles: false,
    horairesJours: [
      { on: true, debut: '08:30', fin: '17:00' }, { on: true, debut: '08:30', fin: '17:00' },
      { on: true, debut: '08:30', fin: '17:00' }, { on: true, debut: '08:30', fin: '17:00' },
      { on: true, debut: '08:30', fin: '17:00' }, { on: false }, { on: false },
    ],
  } : e));
};
const faire = (patch) => creerApp(initialState, (s) => { s.selChild = 'lea'; if (patch) patch(s); });

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. ce qui manque est dit d'abord ----------
console.log("\n--- 1. Ce qui manque est listé avant d'imprimer");
{
  const app = faire();
  const m = app.contratManquants(app.getEn('lea'));
  ok('le contrat est signalé incomplet', app.contratComplet(app.getEn('lea')) === false);
  ok('la liste est non vide', m.length > 0, m.length + ' éléments');
  ok('chaque entrée dit OÙ renseigner la donnée',
    m.every((x) => /Réglages|fiche,/.test(x)), m[0]);
  ok('le nom de famille est demandé', m.some((x) => /nom de famille/.test(x)));
  ok("l'agrément aussi", m.some((x) => /agrément/.test(x)));
  ok("l'assurance aussi", m.some((x) => /assurance/.test(x)));
  ok("l'adresse des parents aussi", m.some((x) => /adresse des parents/i.test(x)));
  ok('le numéro Pajemploi aussi', m.some((x) => /Pajemploi/.test(x)));
  // ⚠️ Les données livrées portent désormais une grille d'horaires
  // (§5.2 quindecies ter) : ils ne manquent donc plus à Léa. On refait le cas
  // avec une fiche dont la grille n'a jamais été saisie, qui reste celui de
  // toute fiche neuve.
  ok('les horaires ne manquent plus à Léa', !m.some((x) => /horaires/i.test(x)),
    'sa grille est renseignée');
  const neuf = faire();
  delete neuf.getEn('lea').horairesJours;
  ok('mais ils sont réclamés quand la grille est vide',
    neuf.contratManquants(neuf.getEn('lea')).some((x) => /horaires/i.test(x)));

  const plein = faire(COMPLET);
  ok('un état complet ne manque de rien',
    plein.contratManquants(plein.getEn('lea')).length === 0,
    JSON.stringify(plein.contratManquants(plein.getEn('lea'))));
  ok('et se dit complet', plein.contratComplet(plein.getEn('lea')) === true);
}

// ---------- 2. les mentions obligatoires ----------
console.log('\n--- 2. Les mentions obligatoires sont toutes là');
{
  const app = faire(COMPLET);
  const html = app._pageContrat(app.getEn('lea'));
  const attendu = [
    ['identité de la salariée', /Nadia Durand/],
    ['son adresse', /12 rue des Lilas/],
    ['son numéro d’agrément', /31-2024-0142/],
    ['son assurance', /MAIF/, /RC-99887/],
    ['identité de l’employeur', /Thomas Moreau &amp; Camille Moreau/],
    ['adresse de l’employeur', /4 impasse du Verger/],
    ['numéro Pajemploi', /123456789/],
    ['identité de l’enfant', /Léa Moreau/],
    ['sa date de naissance', /12\/02\/2024/],
    ['date de début du contrat', /02\/09\/2024/],
    ['période d’essai', /2 mois/],
    ['type d’année', /Année complète/],
    ['durée hebdomadaire', /42h30/],
    ['horaires jour par jour', /Lundi/, /08:30/, /17:00/],
    ['salaire horaire', /4,20/],
    ['salaire mensualisé', /773,50/],
    ['indemnité d’entretien', /par journée d’accueil/],
    ['repas et goûter', /par repas fourni/, /par goûter fourni/],
    ['frais kilométriques', /par kilomètre/],
    ['congés payés', /2,5 jours ouvrables/, /1ᵉʳ juin au 31 mai/],
    ['modalité de paiement des congés', /versée chaque mois/],
    ['jours fériés', /jours fériés sont non travaillés/],
    ['le 1er mai payé double', /1ᵉʳ mai travaillé est payé double/],
    ['les autorisations annexées', /autorisations parentales/i],
    ['la fin de contrat', /préavis/],
    ['les pièces annexées', /Copie de l’agrément/, /assurance responsabilité civile/],
    ['la convention collective', /IDCC 3239/],
    ['deux emplacements de signature', /L’employeur/, /La salariée/],
    ['la mention « lu et approuvé »', /lu et approuvé/],
  ];
  let tous = true;
  for (const [nom, ...regs] of attendu) {
    if (!regs.every((r) => r.test(html))) { tous = false; console.log('    MANQUE : ' + nom); }
  }
  ok('les ' + attendu.length + ' mentions attendues sont présentes', tous);
  ok('le document compte neuf sections', (html.match(/<h2>/g) || []).length === 9,
    (html.match(/<h2>/g) || []).length + ' sections');
}

// ---------- 3. c'est un projet, et il le dit ----------
console.log('\n--- 3. Le document se présente comme un projet');
{
  const app = faire(COMPLET);
  const html = app._pageContrat(app.getEn('lea'));
  ok('le titre dit « projet »', /Projet de contrat de travail/.test(html));
  ok('et le corps le répète', /Ce document est un projet, pas un contrat/.test(html));
  ok('il renvoie à la convention collective', /convention collective de la branche/.test(html));
  ok('et au relais petite enfance ou à la PMI',
    /relais petite enfance/.test(html) && /PMI/.test(html));
  ok('il ne se présente jamais comme signé', !/contrat signé/i.test(html));
}

// ---------- 4. un contrat incomplet laisse des pointillés ----------
console.log('\n--- 4. Un contrat incomplet laisse des pointillés, et le dit');
{
  const app = faire();
  const html = app._pageContrat(app.getEn('lea'));
  ok('les blancs sont visibles', /\.{20,}/.test(html));
  ok("l'alerte liste ce qui manque", /Ce projet est incomplet/.test(html));
  ok('avec chaque élément', /numéro d’agrément/.test(html));
  const plein = faire(COMPLET);
  ok("un contrat complet n'affiche pas l'alerte",
    !/Ce projet est incomplet/.test(plein._pageContrat(plein.getEn('lea'))));
}

// ---------- 5. le texte saisi est échappé ----------
console.log('\n--- 5. Le texte saisi est échappé');
{
  const app = faire((s) => {
    COMPLET(s);
    s.amNomFamille = '<script>alert(1)</script>';
    s.enfants = s.enfants.map((e) => (e.id === 'lea'
      ? { ...e, adresseParents: '<img onerror=alert(2)>' } : e));
  });
  const html = app._pageContrat(app.getEn('lea'));
  ok('aucune balise script ne passe',
    !/<script>alert\(1\)<\/script>/.test(html) && /&lt;script&gt;/.test(html));
  ok('aucun attribut d’événement non plus',
    !/<img onerror=/.test(html) && /&lt;img onerror/.test(html));
}

// ---------- 6. la capacité d'agrément ----------
console.log("\n--- 6. La capacité d'agrément");
{
  const sans = faire();
  ok('sans capacité renseignée, on ne dit rien', sans.bilanCapacite().connue === false,
    'inventer un plafond serait pire que se taire');
  const app = faire(COMPLET);
  const b = app.bilanCapacite();
  ok('la capacité est lue', b.capacite === 3 && b.connue === true);
  ok('les enfants en cours sont comptés', b.enCours === 3, b.enCours + ' enfants');
  ok('la capacité n’est pas dépassée', b.depassee === false);
  const trop = faire((s) => {
    COMPLET(s);
    s.amAgrement = { ...s.amAgrement, capacite: '2' };
  });
  ok('un dépassement est signalé', trop.bilanCapacite().depassee === true,
    '3 enfants pour 2 places');
  // Un contrat terminé ne prend plus de place.
  const fini = faire((s) => {
    COMPLET(s);
    s.enfants = s.enfants.map((e) => (e.id === 'jade' ? { ...e, finContrat: '01/01/2025' } : e));
  });
  ok('un contrat terminé ne compte plus', fini.bilanCapacite().enCours === 2,
    fini.bilanCapacite().enCours + ' enfants en cours');
  const futur = faire((s) => {
    COMPLET(s);
    s.enfants = s.enfants.map((e) => (e.id === 'jade' ? { ...e, debutContrat: '01/01/2030' } : e));
  });
  ok('un contrat pas encore commencé non plus', futur.bilanCapacite().enCours === 2);
}

// ---------- 7. les échéances ----------
console.log('\n--- 7. Les échéances');
{
  const app = faire(COMPLET);
  ok('une date lisible donne un nombre de jours',
    typeof app.joursAvant('31/12/2026') === 'number', String(app.joursAvant('31/12/2026')));
  ok('une date passée donne un nombre négatif', app.joursAvant('01/01/2020') < 0);
  ok('une date illisible ne devine rien', app.joursAvant('bientôt') === null);
  ok('une date vide non plus', app.joursAvant('') === null);
}

// ---------- 8. aucun montant ne change ----------
console.log('\n--- 8. Aucun montant ne change');
{
  const app = faire((s) => { COMPLET(s); s.reglages.entretien = 3.5; });
  ok('les totaux mensuels sont inchangés',
    Math.abs(app.monthTotal(app.getEn('lea'), '2026-06') - 986.30) < 0.005,
    app.monthTotal(app.getEn('lea'), '2026-06').toFixed(2) + ' €');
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
  // les Réglages portent l'identité professionnelle
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'reglages';
  s.reglagesSections = REGLAGES_OUVERTS;
  COMPLET(s);
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('les Réglages portent mon identité professionnelle', /mon identité professionnelle/i.test(t));
  // ⚠️ innerText ne rend PAS la valeur des champs de saisie : on les lit.
  const saisies = await page.evaluate(() => [...document.querySelectorAll('input,textarea')]
    .map((i) => i.value).join(' | '));
  ok('mon agrément y est', /mon agrément/i.test(t) && /31-2024-0142/.test(saisies));
  ok('mon assurance aussi', /responsabilité civile/i.test(t) && /MAIF/.test(saisies));
  ok('mon adresse aussi', /12 rue des Lilas/.test(saisies));
  ok('la capacité est comptée', /3 enfants en cours d’accueil sur 3 autorisés/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
{
  // la fiche porte les champs de l'employeur et le bouton
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.ficheSections = { contrat: true };
  COMPLET(s);
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok("la fiche porte l'adresse des parents", /Adresse des parents/.test(t));
  ok('le numéro Pajemploi', /N° Pajemploi de l'employeur/.test(t));
  ok('la période d’essai', /Période d'essai/.test(t));
  ok('la date de paiement', /Date de paiement du salaire/.test(t));
  ok('la modalité des congés', /Indemnité de congés payés versée/.test(t));
  ok('les jours fériés', /Jours fériés/.test(t));
  ok('le bouton du contrat', /Projet de contrat de travail/.test(t));
  ok('et sa mise en garde', /elle ne garantit pas qu’un contrat/.test(t));
  ok("aucune liste de manquants sur un contrat complet", !/manque au contrat/.test(t));

  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('div')]
        .find((d) => d.textContent.trim() === 'Projet de contrat de travail'
          && /cursor:\s*pointer/.test(d.getAttribute('style') || ''));
      el.click();
    }),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForTimeout(400);
  const tc = await popup.evaluate(() => document.body.innerText);
  ok('le document s’ouvre', /projet de contrat de travail/i.test(tc));
  ok('il porte les deux parties', /Nadia Durand/.test(tc) && /Thomas Moreau/.test(tc));
  ok('et les horaires jour par jour', /Lundi/.test(tc) && /08:30/.test(tc));
  ok('un bouton Fermer est proposé', /Fermer/.test(tc));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}
{
  // un contrat incomplet affiche la liste dans la fiche
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  s.ficheSections = { contrat: true };
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('la fiche annonce ce qui manque', /manquent au contrat|manque au contrat/.test(t));
  ok('et où le renseigner', /Réglages/.test(t) && /fiche, Contrat/.test(t));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
