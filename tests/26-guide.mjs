// Le guide : mentions légales et explications, en mots simples.
//
// ⚠️ **Ce que cette suite garde par-dessus tout : le guide ne recopie aucun
// montant.** Un guide qui répéterait les chiffres deviendrait faux à la
// première revalorisation, et il vaudrait alors moins que rien — il ferait
// croire à un montant périmé. Deux contrôles s'en assurent, et ils se
// complètent :
//
//   1. `src/data/guide.js` ne contient **aucun symbole €** (contrôle statique) :
//      rien n'y est recopié, par construction ;
//   2. chaque montant affiché **égale ce que l'application calcule** : ce qui
//      est montré est ce qui sert.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, SRC, RACINE } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { SECTIONS_GUIDE } = await import(SRC + '/data/guide.js');
const { PART_SMIC_DEDUCTION, smicAuJour } = await import(SRC + '/data/baremes.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. aucun montant recopié dans le contenu ----------
console.log('\n--- 1. Le contenu ne recopie aucun montant');
{
  const src = fs.readFileSync(path.join(RACINE, 'src', 'data', 'guide.js'), 'utf8');
  const euros = (src.match(/€/g) || []).length;
  ok('aucun symbole € dans src/data/guide.js', euros === 0,
    euros ? euros + ' occurrence(s) — un montant y a été recopié' : '');

  // Les repères sont la seule façon d'y faire entrer un chiffre légal.
  const reperes = new Set();
  JSON.stringify(SECTIONS_GUIDE).replace(/\{(\w+)\}/g, (m, c) => { reperes.add(c); return m; });
  ok('le contenu utilise des repères', reperes.size >= 10,
    reperes.size + ' repères : ' + [...reperes].sort().join(', '));
}

// ---------- 2. la structure ----------
console.log('\n--- 2. La structure du guide');
{
  ok('seize sections', SECTIONS_GUIDE.length === 16, String(SECTIONS_GUIDE.length));
  ok('chaque section a une clé, un titre et des blocs',
    SECTIONS_GUIDE.every((s) => s.cle && s.titre && Array.isArray(s.blocs) && s.blocs.length));
  ok('les clés sont uniques',
    new Set(SECTIONS_GUIDE.map((s) => s.cle)).size === SECTIONS_GUIDE.length);
  ok('chaque section repliée montre un résumé',
    SECTIONS_GUIDE.every((s) => s.ouvertParDefaut || (s.resume && s.resume.length > 5)),
    'sans résumé, replier cacherait l’information au lieu de dégager de la place');
  ok('une seule section est ouverte au départ',
    SECTIONS_GUIDE.filter((s) => s.ouvertParDefaut).length === 1,
    'seize sections dépliées feraient une page qu’on ne parcourt pas');
  const types = new Set();
  SECTIONS_GUIDE.forEach((s) => s.blocs.forEach((b) => types.add(b.t)));
  ok('les types de blocs sont ceux prévus',
    [...types].every((t) => ['p', 'liste', 'chiffres', 'alerte', 'source'].includes(t)),
    [...types].sort().join(', '));
}

// ---------- 3. le repli ----------
console.log('\n--- 3. Le repli des sections');
{
  const app = creerApp(initialState);
  ok('« À quoi sert cette application » est ouverte au départ',
    app.sectionGuideOuverte('apropos') === true);
  ok('les autres sont repliées', app.sectionGuideOuverte('impots') === false);
  app.basculerSectionGuide('impots');
  ok('un appui la déplie', app.sectionGuideOuverte('impots') === true);
  app.basculerSectionGuide('impots');
  ok('un second la replie', app.sectionGuideOuverte('impots') === false);
  ok('et le choix est enregistré', app.state.guideSections.impots === false);

  app.toutDeplierGuide(true);
  ok('« tout déplier » ouvre les seize',
    app.sectionsGuideOuvertes() === SECTIONS_GUIDE.length, String(app.sectionsGuideOuvertes()));
  app.toutDeplierGuide(false);
  ok('« tout replier » les ferme toutes', app.sectionsGuideOuvertes() === 0);
}

// ---------- 4. l'écran ----------
console.log('\n--- 4. L’écran, dans un vrai navigateur');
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
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(800);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);

const etatTout = (extra = {}) => {
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'guide';
  s.guideSections = {};
  SECTIONS_GUIDE.forEach((sec) => { s.guideSections[sec.cle] = true; });
  return { ...s, ...extra };
};

let texteComplet = '';
{
  const { ctx, page, errs } = await ouvre(etatTout());
  texteComplet = await txt(page);
  ok('sans erreur', errs.length === 0, errs.join(' | '));
  ok('l’écran s’affiche', /Tout savoir, simplement/.test(texteComplet));

  // ⚠️ Le contrôle qui compte : plus aucun repère entre accolades. Un repère
  // mal orthographié resterait visible tel quel — c'est voulu, mais il ne doit
  // jamais atteindre l'utilisatrice.
  const restants = texteComplet.match(/\{\w+\}/g);
  ok('aucun repère non résolu', !restants, restants ? restants.join(', ') : '');

  // Les quinze titres sont là.
  const manquants = SECTIONS_GUIDE.filter((s) => !texteComplet.includes(s.titre));
  ok('les seize sections s’affichent', manquants.length === 0,
    manquants.map((s) => s.cle).join(', '));
  await ctx.close();
}

// ---------- 5. les montants sont ceux qui servent aux calculs ----------
console.log('\n--- 5. Les montants affichés sont ceux qui servent');
{
  const app = creerApp(initialState);
  const b = app.bareme();
  // Le SMIC du jour : la déduction suit celui de chaque date (BOFiP, § 490).
  const auj = new Date();
  const smicJour = smicAuJour(auj.getFullYear() + '-' + String(auj.getMonth() + 1).padStart(2, '0') + '-' + String(auj.getDate()).padStart(2, '0'));

  const attendus = [
    ['le SMIC horaire', eur(b.smicHoraireBrut)],
    ['le plancher légal', eur(Math.round(app.plancherLegalBrut() * 100) / 100)],
    ['le minimum conventionnel brut', eur(b.conventionnelBrut)],
    ['le minimum conventionnel net', eur(b.conventionnelNet)],
    ['le minimum garanti', eur(b.minimumGaranti)],
    ['l’indemnité d’entretien de référence', eur(app.entretienMiniJourneeReference())],
    ['le SMIC du jour, pour l’impôt', eur(smicJour)],
    ['la déduction par journée de 8 h', eur(PART_SMIC_DEDUCTION * smicJour)],
  ];
  for (const [quoi, valeur] of attendus) {
    ok(quoi + ' est affiché tel que calculé', texteComplet.includes(valeur), valeur);
  }
  ok('le minimum net retenu est affiché',
    texteComplet.includes(eur(app.minimumNetHoraire())), eur(app.minimumNetHoraire()));
  ok('la date du barème est affichée', texteComplet.includes(b.libelle), b.libelle);
  ok('et sa source', texteComplet.includes(b.source.slice(0, 20)));
}

// ---------- 6. le seuil de majoration annoncé est le vrai ----------
console.log('\n--- 6. Le seuil de 45 h annoncé correspond au calcul');
{
  // ⚠️ Ce seuil est écrit en dur dans `weekExtra` (logic/paie.js) et n'y est pas
  // une constante nommée : on ne touche pas au cœur de la paie pour un libellé.
  // On vérifie donc le COMPORTEMENT, ce qui vaut mieux qu'une constante
  // partagée — si la règle changeait, ce test tomberait.
  ok('le guide annonce 45 heures', /Au-delà de 45 heures/.test(texteComplet));
  const app = creerApp(initialState);
  const en = { ...app.state.enfants[0], heuresSem: 35, typeAnnee: 'Complète', semaines: 52 };
  // Une semaine de 46 h sur un contrat de 35 h : 10 h au taux normal, 1 h majorée.
  const semaine = { days: [10, 9, 9, 9, 9, 0, 0], midi: 0, gouter: 0, km: 0, label: '' };
  const ex = app.weekExtra(en, semaine);
  ok('une semaine de 46 h donne bien 1 h majorée', Math.abs(ex.maj - 1) < 0.001,
    'normal ' + ex.normal + ' h, majoré ' + ex.maj + ' h');
  ok('et 10 h au taux normal', Math.abs(ex.normal - 10) < 0.001, String(ex.normal));
  // À 45 h pile, rien n'est majoré : le seuil est bien 45 et non 44.
  const pile = { days: [9, 9, 9, 9, 9, 0, 0], midi: 0, gouter: 0, km: 0, label: '' };
  ok('à 45 h pile, rien n’est majoré', app.weekExtra(en, pile).maj === 0);
}

// ---------- 7. les références légales ----------
console.log('\n--- 7. Les mentions légales sont citées');
{
  const refs = [
    ['la convention collective de la branche', /IDCC 3239/],
    ['l’article 80 sexies du CGI', /article 80 sexies/i],
    ['le décret sur les médicaments', /2021-1131/],
    ['le règlement eIDAS', /eIDAS/],
    ['l’article 1367 du code civil', /1367/],
    ['le plancher légal de rémunération', /D\. ?423-9/],
    ['les congés payés au code du travail', /L\. ?3141-3/],
  ];
  for (const [quoi, re] of refs) ok(quoi + ' est cité', re.test(texteComplet));
}

// ---------- 8. le guide ne surpromet pas ----------
console.log('\n--- 8. Le guide ne promet pas plus que l’application ne tient');
{
  ok('il dit que Pajemploi fait foi', /Pajemploi/.test(texteComplet)
    && /fait foi/.test(texteComplet));
  ok('il dit que les montants sont des estimations', /estimations/.test(texteComplet));
  ok('il dit que tout peut être perdu', /tout est perdu/.test(texteComplet));
  ok('il dit que personne ne peut restituer les données',
    /pas même l’auteur de l’application/.test(texteComplet));
  ok('il énumère ce que l’application ne fait pas',
    /n’établit pas de bulletin de paie/.test(texteComplet));
  ok('il dit que le contrat prime sur la convention',
    /c’est le contrat qui s’applique/.test(texteComplet));
  ok('il renvoie au relais petite enfance', /relais petite enfance/.test(texteComplet));
  ok('il rappelle la purge de Safari', /sept jours/.test(texteComplet));
  ok('il rappelle que l’exemplaire papier protège',
    /Gardez toujours l’exemplaire papier/.test(texteComplet));
  ok('il ne se présente pas comme un texte de référence',
    /pas un texte de référence/.test(texteComplet));
}

// ---------- 9. l'accès depuis les Réglages ----------
console.log('\n--- 9. On y accède depuis le bas des Réglages');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'reglages';
  s.reglagesSections = REGLAGES_OUVERTS;
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok('les Réglages proposent le guide', /Guide et mentions légales/.test(t));
  ok('avec un sous-titre qui dit ce qu’on y trouve',
    /Comment les calculs sont faits/.test(t));
  await page.evaluate(() => {
    const titre = [...document.querySelectorAll('div')]
      .filter((d) => d.children.length === 0 && d.textContent.trim() === 'Guide et mentions légales').pop();
    let el = titre;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(700);
  const t2 = await txt(page);
  ok('et le lien y conduit', /Tout savoir, simplement/.test(t2));
  ok('l’onglet Réglages reste celui qui est actif', /Réglages/.test(t2));

  // Le retour ramène aux Réglages.
  await page.evaluate(() => {
    const svg = document.querySelector('svg path[d="M15 18l-6-6 6-6"]');
    let el = svg;
    while (el && !/cursor:\s*pointer/.test(el.getAttribute?.('style') || '')) el = el.parentElement;
    el.click();
  });
  await page.waitForTimeout(600);
  ok('le retour ramène aux Réglages', /Repartir de zéro/i.test(await txt(page)));
  await ctx.close();
}

// ---------- 10. le repli survit au rechargement ----------
console.log('\n--- 10. Le guide reste arrangé comme on l’a laissé');
{
  const { ctx, page } = await ouvre(etatTout({ guideSections: { impots: true } }));
  ok('la section dépliée l’est bien',
    /article 80 sexies/i.test(await txt(page)));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1000);
  ok('et elle l’est encore après un rechargement',
    /article 80 sexies/i.test(await txt(page)));
  const enregistre = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')).guideSections);
  ok('l’état est bien dans le stockage', enregistre && enregistre.impots === true,
    JSON.stringify(enregistre));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
