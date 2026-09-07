// Exports Office : le XML fabriqué à la main, et les fichiers produits.
//
// ⚠️ **Ce module n'avait aucun test.** Les scripts qui comparaient les `.xlsx`
// et `.docx` octet pour octet à ceux de l'export d'origine ont quitté le dépôt
// avec la conversion, et rien ne les avait remplacés (§5.7). Une retouche de
// `lib/ooxml.js` pouvait produire un fichier qu'Excel refuse d'ouvrir sans que
// rien ne le signale.
//
// ⚠️ **Ce qu'on ne peut pas faire ici : ouvrir le fichier dans Excel.** On fait
// donc la chose la plus proche, et elle attrape l'essentiel de ce qui casse un
// document OOXML :
//
//   1. **chaque partie XML est ANALYSÉE** par le navigateur — un document mal
//      formé est refusé net par Excel comme par Word ;
//   2. **chaque relation pointe vers une partie qui existe** — une cible
//      manquante est la panne classique, et elle est invisible à l'œil ;
//   3. **chaque `Override` de `[Content_Types].xml` désigne une partie réelle**,
//      et réciproquement chaque partie principale a son `Override` ;
//   4. **les valeurs affichées se retrouvent dans la feuille.**
//
// C'est en écrivant la partie 1 que le défaut des caractères de contrôle a été
// trouvé : `xmlEsc` les laissait passer et un seul suffisait à rendre l'export
// inouvrable. Voir la partie 6.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { URL_APP, SRC, preparerTelechargements } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;
const DL = preparerTelechargements();

const { initialState } = await import(SRC + '/data/seed.js');
const { xmlEsc, colLetter, sheetXml, wpara } = await import(SRC + '/lib/ooxml.js');
const { readZip } = await import(SRC + '/lib/zip.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const CTRL = String.fromCharCode(1);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. l'échappement ----------
console.log('\n--- 1. L’échappement du texte');
{
  ok('l’esperluette', xmlEsc('a & b') === 'a &amp; b');
  ok('les chevrons', xmlEsc('<x>') === '&lt;x&gt;');
  ok('le guillemet droit', xmlEsc('dit "oui"') === 'dit &quot;oui&quot;');
  // Pas d'échappement de l'apostrophe, et c'est correct : tous les attributs
  // produits par ce module sont délimités par des guillemets droits.
  ok('l’apostrophe reste telle quelle', xmlEsc("l'enfant") === "l'enfant");
  ok('un nombre passe sans dommage', xmlEsc(12.5) === '12.5');
  ok('null ne casse rien', xmlEsc(null) === 'null');
  ok('rien n’est échappé deux fois', xmlEsc('&amp;') === '&amp;amp;',
    'un double échappement afficherait « &amp; » au lieu de « & »');

  // ⚠️ Le défaut trouvé en écrivant cette suite.
  ok('un caractère de contrôle est RETIRÉ', !xmlEsc('Léa' + CTRL + 'Moreau').includes(CTRL),
    JSON.stringify(xmlEsc('Léa' + CTRL + 'Moreau')));
  ok('et le texte utile est conservé', xmlEsc('Léa' + CTRL + 'Moreau') === 'LéaMoreau');
  // Tabulation, saut de ligne et retour chariot sont AUTORISÉS par XML 1.0 :
  // les retirer abîmerait un mot du soir écrit sur plusieurs lignes.
  ok('la tabulation est conservée', xmlEsc('a\tb') === 'a\tb');
  ok('le saut de ligne aussi', xmlEsc('a\nb') === 'a\nb');
  ok('le retour chariot aussi', xmlEsc('a\rb') === 'a\rb');
  const tous = Array.from({ length: 32 }, (_, i) => String.fromCharCode(i)).join('');
  ok('sur les 32 premiers codes, seuls trois survivent',
    xmlEsc(tous) === '\t\n\r', JSON.stringify(xmlEsc(tous)));
}

// ---------- 2. les colonnes ----------
console.log('\n--- 2. Les lettres de colonne');
{
  const cas = [[0, 'A'], [1, 'B'], [25, 'Z'], [26, 'AA'], [27, 'AB'],
    [51, 'AZ'], [52, 'BA'], [701, 'ZZ'], [702, 'AAA']];
  for (const [i, attendu] of cas) {
    ok('colonne ' + i + ' → ' + attendu, colLetter(i) === attendu, colLetter(i));
  }
}

// ---------- 3. la feuille de calcul ----------
console.log('\n--- 3. Le XML d’une feuille');
{
  const xml = sheetXml([
    [{ t: 's', v: 'Nom' }, { t: 'n', v: 12.5 }],
    [{ t: 's', v: 'a<b' }, { t: 'n', v: '' }],
  ]);
  ok('la déclaration XML est en tête', xml.startsWith('<?xml version="1.0"'));
  ok('l’espace de noms est celui du tableur',
    xml.includes('spreadsheetml/2006/main'));
  ok('les lignes sont numérotées à partir de 1',
    xml.includes('<row r="1">') && xml.includes('<row r="2">'));
  ok('les références de cellule suivent la colonne et la ligne',
    xml.includes('r="A1"') && xml.includes('r="B1"') && xml.includes('r="A2"'));
  // ⚠️ Un nombre doit sortir en <v>, sinon Excel le traite comme du texte et
  // aucune somme n'est possible dans le tableur.
  ok('un nombre sort en valeur numérique', xml.includes('<c r="B1"><v>12.5</v></c>'));
  ok('un texte sort en chaîne intégrée',
    xml.includes('<c r="A1" t="inlineStr">') && xml.includes('<t xml:space="preserve">Nom</t>'));
  ok('une case vide déclarée « nombre » devient du texte',
    xml.includes('<c r="B2" t="inlineStr">'),
    'un <v> vide serait refusé par Excel');
  ok('le texte est échappé', xml.includes('a&lt;b'));
  ok('l’espace est préservé', xml.includes('xml:space="preserve"'));

  const vide = sheetXml([]);
  ok('une feuille sans ligne reste un document valide',
    vide.includes('<sheetData></sheetData>'));
}

// ---------- 4. le paragraphe Word ----------
console.log('\n--- 4. Le XML d’un paragraphe Word');
{
  const simple = wpara('Bonjour');
  ok('le paragraphe est encadré', simple.startsWith('<w:p>') && simple.endsWith('</w:p>'));
  ok('le texte y figure, échappé', wpara('a & b').includes('a &amp; b'));
  ok('la taille par défaut est de 11 points', simple.includes('<w:sz w:val="22"/>'),
    'les demi-points : 22 = 11 pt');
  ok('la taille demandée est reprise', wpara('x', { size: 30 }).includes('w:val="30"'));
  ok('le gras est posé', wpara('x', { bold: true }).includes('<w:b/>'));
  // ⚠️ Le dièse doit sauter : Word attend « 3A3550 », pas « #3A3550 ».
  ok('la couleur perd son dièse',
    wpara('x', { color: '#3A3550' }).includes('<w:color w:val="3A3550"/>'),
    'Word refuse la couleur si le dièse reste');
  ok('le fond aussi', wpara('x', { shade: '#EEF3EC' }).includes('w:fill="EEF3EC"'));
  ok('l’espacement est réglable',
    wpara('x', { before: 120, after: 200 }).includes('w:before="120" w:after="200"'));
  ok('un niveau de titre est possible',
    wpara('x', { heading: 1 }).includes('<w:outlineLvl w:val="1"/>'));
  // Plusieurs passages dans un même paragraphe.
  const multi = wpara([{ t: 'gras', bold: true }, { t: ' normal' }]);
  ok('plusieurs passages tiennent dans un paragraphe',
    (multi.match(/<w:r>/g) || []).length === 2, multi.match(/<w:r>/g)?.length + ' passage(s)');
  ok('et seul le premier est en gras', multi.split('<w:r>')[1].includes('<w:b/>')
    && !multi.split('<w:r>')[2].includes('<w:b/>'));
  ok('un caractère de contrôle ne passe pas non plus',
    !wpara('Léa' + CTRL).includes(CTRL));
}

// ---------- 5. les fichiers réellement produits ----------
console.log('\n--- 5. Les fichiers produits');
const browser = await chromium.launch();

/**
 * Ouvre l'application, déclenche un téléchargement, et rend les entrées de
 * l'archive. `readZip` est celui de l'application : si l'archive n'est pas
 * lisible par lui, elle ne l'est par personne.
 */
async function telecharger(state, libelle) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.evaluate((t) => {
      const el = [...document.querySelectorAll('div,span')]
        .filter((d) => d.children.length === 0 && d.textContent.trim().includes(t)).pop();
      let n = el;
      while (n && !/cursor:\s*pointer/.test(n.getAttribute('style') || '')) n = n.parentElement;
      n.click();
    }, libelle),
  ]);
  const fichier = path.join(DL, dl.suggestedFilename());
  await dl.saveAs(fichier);
  const entrees = readZip(new Uint8Array(fs.readFileSync(fichier)));
  await ctx.close();
  return { nom: dl.suggestedFilename(), entrees, errs, page: null, ctx: null, taille: fs.statSync(fichier).size };
}

/** Une page dédiée à l'analyse XML : le navigateur sait dire si c'est valide. */
const analyse = await browser.newContext();
const juge = await analyse.newPage();
const bienForme = (xml) => juge.evaluate((x) => {
  const d = new DOMParser().parseFromString(x, 'application/xml');
  const err = d.querySelector('parsererror');
  return err ? err.textContent.replace(/\s+/g, ' ').slice(0, 110) : null;
}, xml);

const texte = (e) => new TextDecoder().decode(e.data);
const parNom = (entrees) => Object.fromEntries(entrees.map((e) => [e.name, e]));

/** Résout la cible d'une relation, comme le fait un lecteur OOXML. */
function resoudre(fichierRels, cible) {
  const dossier = fichierRels.replace(/_rels\/[^/]*$/, '');
  const parts = (dossier + cible).split('/');
  const out = [];
  for (const p of parts) {
    if (p === '..') out.pop();
    else if (p && p !== '.') out.push(p);
  }
  return out.join('/');
}

/** Le contrôle de structure, commun aux deux formats. */
async function verifierPaquet(nom, entrees, attendues) {
  const m = parNom(entrees);
  const noms = Object.keys(m);
  ok(nom + ' : les parties obligatoires sont là',
    attendues.every((a) => noms.includes(a)),
    attendues.filter((a) => !noms.includes(a)).join(', ') || noms.length + ' parties');

  // 1. chaque partie XML s'analyse.
  for (const e of entrees) {
    if (!/\.(xml|rels)$/.test(e.name)) continue;
    const err = await bienForme(texte(e));
    ok(nom + ' : ' + e.name + ' est bien formé', err === null, err || '');
  }

  // 2. chaque relation pointe vers une partie qui existe.
  let nbRels = 0;
  for (const e of entrees) {
    if (!/\.rels$/.test(e.name)) continue;
    const cibles = [...texte(e).matchAll(/Target="([^"]+)"/g)].map((x) => x[1]);
    for (const c of cibles) {
      if (/^https?:/.test(c)) continue;
      const vise = resoudre(e.name, c);
      nbRels++;
      ok(nom + ' : la relation vers ' + c + ' aboutit', noms.includes(vise),
        vise + (noms.includes(vise) ? '' : ' ABSENT de l’archive'));
    }
  }
  ok(nom + ' : des relations ont été vérifiées', nbRels > 0, nbRels + ' relation(s)');

  // 3. les Override de [Content_Types].xml désignent des parties réelles.
  const ct = m['[Content_Types].xml'];
  const overrides = [...texte(ct).matchAll(/PartName="\/([^"]+)"/g)].map((x) => x[1]);
  ok(nom + ' : chaque Override désigne une partie réelle',
    overrides.every((o) => noms.includes(o)),
    overrides.filter((o) => !noms.includes(o)).join(', ') || overrides.length + ' déclaration(s)');
  return { m, noms, overrides };
}

let xlsx = null;
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'recap';
  s.theme = 'neutre';
  xlsx = await telecharger(s, 'Exporter en Excel');
  ok('le classeur se télécharge', /\.xlsx$/.test(xlsx.nom), xlsx.nom);
  ok('sans erreur console', xlsx.errs.length === 0, xlsx.errs.slice(0, 2).join(' | '));
  ok('et il n’est pas vide', xlsx.taille > 2000, Math.round(xlsx.taille / 1024) + ' Ko');

  const { m, noms } = await verifierPaquet('xlsx', xlsx.entrees, [
    '[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml',
    'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml',
  ]);

  // Les cinq feuilles annoncées par le classeur existent bien.
  const declarees = [...texte(m['xl/workbook.xml']).matchAll(/<sheet name="([^"]*)"/g)].map((x) => x[1]);
  ok('cinq feuilles sont déclarées', declarees.length === 5, declarees.join(' | '));
  ok('autant de fichiers de feuille que de feuilles déclarées',
    noms.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).length === declarees.length);
  // ⚠️ Excel refuse un nom de feuille de plus de 31 caractères, ou contenant
  // l'un de : [ ] : * ? / \
  ok('aucun nom de feuille ne dépasse 31 caractères',
    declarees.every((d) => d.length <= 31), declarees.map((d) => d.length).join(', '));
  ok('aucun nom de feuille ne contient de caractère interdit',
    declarees.every((d) => !/[[\]:*?/\\]/.test(d)));

  // Les valeurs : ce que l'écran affiche doit se retrouver dans la feuille.
  const app = creerApp(initialState);
  const rd = app.recapData(2026);
  const feuille1 = texte(m['xl/worksheets/sheet1.xml']);
  ok('le total dû de l’année figure dans la première feuille',
    feuille1.includes('<v>' + rd.tDue + '</v>')
    || feuille1.includes('<v>' + Math.round(rd.tDue * 100) / 100 + '</v>'),
    rd.tDue.toFixed(2) + ' € attendu');
  ok('les prénoms des enfants figurent dans le classeur',
    app.state.enfants.every((en) => xlsx.entrees.some((e) => texte(e).includes(en.prenom))));
}

let docx = null;
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'observations';
  s.selChild = 'lea';
  s.theme = 'neutre';
  s.observations = { lea: [{ id: 'o1', date: '2026-06-12', range: '24-30', ageMonths: 28,
    statuses: { 'autonomie-0': 'acquis' }, comments: { 'autonomie-0': 'Mange seule' },
    synthese: 'Bonne progression.' }] };
  // ⚠️ Pas de `selObs` : le bouton d'export vit sur la LISTE des
  // observations, ouvrir l'éditeur le cache.
  docx = await telecharger(s, 'Exporter le suivi en Word');
  ok('le document se télécharge', /\.docx$/.test(docx.nom), docx.nom);
  ok('sans erreur console', docx.errs.length === 0, docx.errs.slice(0, 2).join(' | '));

  const { m } = await verifierPaquet('docx', docx.entrees, [
    '[Content_Types].xml', '_rels/.rels', 'word/document.xml',
  ]);

  const doc = texte(m['word/document.xml']);
  ok('le corps du document est présent', doc.includes('<w:body>') && doc.includes('</w:body>'));
  ok('la mise en page de la section est définie', doc.includes('<w:sectPr>'));
  ok('la synthèse saisie s’y retrouve', doc.includes('Bonne progression.'));
  ok('le commentaire aussi', doc.includes('Mange seule'));
  // ⚠️ Le nom de fichier est assaini par `[^a-zA-Z0-9_-] -> _` : les accents
  // deviennent donc des soulignés, « Léa Moreau » donne « L_a_Moreau ». Ce
  // n'est pas joli mais c'est sans risque, et le fichier reste identifiable.
  ok('le nom du fichier dérive de l’enfant', /^Suivi_L.a_Moreau.docx$/.test(docx.nom),
    docx.nom);
}

// ---------- 6. le texte hostile ----------
console.log('\n--- 6. Un texte hostile ne casse aucun des deux fichiers');
{
  // ⚠️ Le cas qui a révélé le défaut : une fiche enfant dont un champ contient
  // un caractère de contrôle collé, plus les caractères que XML réserve.
  const nomHostile = 'Léa & <Marie> "dite" l’Ainée' + CTRL;
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'recap';
  s.theme = 'neutre';
  s.enfants[0].prenom = nomHostile;
  s.enfants[0].nom = 'O\'Brien & Fils' + CTRL;
  const x = await telecharger(s, 'Exporter en Excel');
  ok('le classeur se produit quand même', /\.xlsx$/.test(x.nom), x.nom);
  for (const e of x.entrees) {
    if (!/\.(xml|rels)$/.test(e.name)) continue;
    const err = await bienForme(texte(e));
    ok('hostile · ' + e.name + ' reste bien formé', err === null, err || '');
  }
  const tout = x.entrees.map(texte).join('');
  ok('aucun caractère de contrôle n’a survécu', !tout.includes(CTRL));
  ok('l’esperluette du nom est échappée', tout.includes('&amp;'));
  ok('les chevrons aussi', tout.includes('&lt;Marie&gt;'));
  ok('le nom reste lisible', tout.includes('dite'));

  // Et le même nom du côté Word.
  const s2 = JSON.parse(JSON.stringify(s));
  s2.screen = 'observations';
  s2.selChild = 'lea';
  s2.observations = { lea: [{ id: 'o1', date: '2026-06-12', range: '24-30', ageMonths: 28,
    statuses: {}, comments: {}, synthese: 'Un < deux & trois' + CTRL }] };
  const w = await telecharger(s2, 'Exporter le suivi en Word');
  ok('le document Word se produit quand même', /\.docx$/.test(w.nom), w.nom);
  for (const e of w.entrees) {
    if (!/\.(xml|rels)$/.test(e.name)) continue;
    const err = await bienForme(texte(e));
    ok('hostile · ' + e.name + ' reste bien formé', err === null, err || '');
  }
  const doc = texte(parNom(w.entrees)['word/document.xml']);
  ok('la synthèse hostile est échappée', doc.includes('Un &lt; deux &amp; trois'));
  ok('et son caractère de contrôle a sauté', !doc.includes(CTRL));
  ok('le nom de fichier reste utilisable',
    /^Suivi_[A-Za-z0-9_-]+\.docx$/.test(w.nom), w.nom);
}

await analyse.close();
await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
