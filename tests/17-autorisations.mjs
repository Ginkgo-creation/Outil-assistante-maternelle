// Les cinq autorisations parentales.
//
// L'autorisation photo existait seule, sous `enfant.consentement`. Ce que la
// suite garde surtout : la migration ne perd aucune signature, et le ménage des
// images orphelines les retrouve dans les DEUX formes de données.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { AUTORISATIONS, AUTORISATION_DEFAUT, autorisationInfo } = await import(SRC + '/data/autorisations.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const faire = (patch) => creerApp(initialState, (s) => { s.selChild = 'lea'; if (patch) patch(s); });

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. les cinq documents ----------
console.log('\n--- 1. Les cinq documents');
{
  ok('cinq documents', AUTORISATIONS.length === 5, AUTORISATIONS.map((a) => a.code).join(', '));
  ok('la photo est en tête et garde son code',
    AUTORISATIONS[0].code === 'photo' && AUTORISATION_DEFAUT === 'photo');
  ok('les codes sont uniques',
    new Set(AUTORISATIONS.map((a) => a.code)).size === AUTORISATIONS.length);
  ok('chacun a titre, résumé, emoji et texte',
    AUTORISATIONS.every((a) => a.titre && a.court && a.emoji && a.resume && a.texte));
  ok('chaque texte emploie les repères de remplissage',
    AUTORISATIONS.every((a) => /\{soussigne\}/.test(a.texte) && /\{parent\}/.test(a.texte)
      && /\{enfant\}/.test(a.texte) && /\{am\}/.test(a.texte)));
  ok('chacun porte la mention « Lu et approuvé »',
    AUTORISATIONS.every((a) => /Lu et approuvé/.test(a.texte)));
  ok('chacun rappelle le retrait possible',
    AUTORISATIONS.every((a) => /retirer cette autorisation à tout moment/.test(a.texte)));
  ok('un code inconnu retombe sur la photo', autorisationInfo('fantome').code === 'photo');
}

// ---------- 2. ce que les textes doivent dire ----------
console.log('\n--- 2. Ce que chaque texte doit dire');
{
  const texte = (code) => autorisationInfo(code).texte;
  ok('le transport parle d’assurance et de siège homologué',
    /informé son assureur/.test(texte('transport'))
    && /dispositif de retenue homologué/.test(texte('transport')));
  ok('et qu’aucun enfant ne reste seul dans le véhicule',
    /jamais laissé seul dans le véhicule/.test(texte('transport')));
  // Décret n° 2021-1131 : les quatre conditions doivent y être.
  ok('les soins exigent une ordonnance', /ordonnance médicale/.test(texte('soins')));
  ok('et écartent l’intervention d’un auxiliaire médical',
    /auxiliaire médical|infirmier/.test(texte('soins')));
  ok('et le médicament fourni par les parents', /fourni par nous/.test(texte('soins')));
  ok('et le médicament, le dosage et la durée',
    /médicament, le dosage et la durée/.test(texte('soins')));
  ok('et annoncent le registre', /inscrite dans un registre/.test(texte('soins')));
  ok('et refusent tout médicament sans ordonnance',
    /aucun médicament ne sera donné sans ordonnance/i.test(texte('soins')));
  ok('la baignade exclut les piscines et plans d’eau',
    /piscines enterrées ou hors-sol/.test(texte('baignade'))
    && /plans d'eau/.test(texte('baignade')));
  ok('et rappelle que la PMI tranche',
    /service départemental de PMI/.test(texte('baignade'))
    && /leur décision prime/.test(texte('baignade')));
  ok('les sorties distinguent le transport',
    /autorisation distincte/.test(texte('sortie')));
}

// ---------- 3. chaque document a son propre état ----------
console.log('\n--- 3. Chaque document a son propre état');
{
  const app = faire();
  app.basculerPapier('lea', 'transport');
  const t = app.consentementDe(app.getEn('lea'), 'transport');
  ok('le papier du transport est coché', t.papier.signe === true);
  ok('celui de la photo ne l’est pas',
    app.consentementDe(app.getEn('lea'), 'photo').papier.signe === false);
  ok('celui de la baignade non plus',
    app.consentementDe(app.getEn('lea'), 'baignade').papier.signe === false);

  app.enregistrerConsentement('lea', 0, { nom: 'Thomas Moreau', photoId: 'sig-transport' }, 'transport');
  const t2 = app.consentementDe(app.getEn('lea'), 'transport');
  ok('la signature va sur le bon document', t2.signatures[0].nom === 'Thomas Moreau');
  ok('la photo reste vierge',
    app.consentementDe(app.getEn('lea'), 'photo').signatures.filter(Boolean).length === 0);
  ok('le texte du transport est figé à la signature',
    /informé son assureur/.test(t2.texte));
  ok('et pas celui de la photo',
    app.consentementDe(app.getEn('lea'), 'photo').texte === '');
}

// ---------- 4. le texte de chaque document ----------
console.log('\n--- 4. Le texte est rempli avec les bons noms');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea'
      ? { ...e, nomPapa: 'Thomas Moreau', nomMaman: 'Camille Moreau' } : e));
  });
  const en = app.getEn('lea');
  for (const a of AUTORISATIONS) {
    const t = app.texteConsentement(en, a.code);
    if (!/Nous soussigné\(e\)s Thomas Moreau et Camille Moreau/.test(t)
      || !/Léa Moreau/.test(t) || !/Nadia/.test(t)) {
      ok('le texte de ' + a.code + ' est rempli', false, t.slice(0, 70));
    }
  }
  ok('les cinq textes sont remplis avec les noms, l’enfant et l’assistante', true,
    AUTORISATIONS.length + ' documents');
  ok('seule la photo suit le modèle des Réglages', (() => {
    const perso = faire((s) => { s.consentementTexte = 'Mon texte {parent} {enfant} {am}'; });
    return /Mon texte/.test(perso.texteConsentement(perso.getEn('lea'), 'photo'))
      && !/Mon texte/.test(perso.texteConsentement(perso.getEn('lea'), 'sortie'));
  })());
}

// ---------- 5. la migration ----------
console.log("\n--- 5. La migration de l'ancienne forme");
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
  // Une sauvegarde d'avant : l'autorisation photo sous `consentement`.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  s.ficheSections = { sante: true };
  s.consentOuvert = true;
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? {
    ...e,
    consentement: {
      version: 1,
      texte: 'Ancien texte signé, à conserver tel quel.',
      signatures: [{ nom: 'Thomas Moreau', date: '2026-01-15T10:00:00.000Z', photoId: 'sig-ancienne' }, null],
      papier: { signe: true, date: '2026-01-15T10:00:00.000Z' },
    },
  } : e));
  const { ctx, page, errs } = await ouvre(s);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const lea = st.enfants.find((e) => e.id === 'lea');
  ok('elle est rangée sous autorisations.photo',
    !!lea.autorisations && !!lea.autorisations.photo);
  ok('la signature est reprise',
    lea.autorisations.photo.signatures[0].photoId === 'sig-ancienne');
  ok('le texte signé est conservé tel quel',
    /Ancien texte signé/.test(lea.autorisations.photo.texte));
  ok('le papier aussi', lea.autorisations.photo.papier.signe === true);
  ok("l'ancienne clé n'est PAS supprimée",
    !!lea.consentement && lea.consentement.signatures[0].photoId === 'sig-ancienne',
    'filet de sécurité contre une restauration sans migration');
  ok('les quatre autres documents restent vierges',
    ['sortie', 'transport', 'soins', 'baignade'].every((c) => !lea.autorisations[c]));
  ok("l'écran affiche le texte migré", /Ancien texte signé/.test(await txt(page)));
  ok('et le bilan compte une autorisation complète', /1 sur 5 complète/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 6. le ménage retrouve les signatures des deux formes ----------
console.log('\n--- 6. Le ménage des images retrouve toutes les signatures');
{
  const app = faire((s) => {
    s.enfants = s.enfants.map((e) => (e.id === 'lea' ? {
      ...e,
      // Les deux formes en même temps : c'est l'état après migration.
      consentement: { signatures: [{ photoId: 'sig-ancienne' }, null] },
      autorisations: {
        photo: { signatures: [{ photoId: 'sig-ancienne' }, null] },
        transport: { signatures: [null, { photoId: 'sig-transport' }] },
      },
    } : e));
  });
  const refs = app.signaturesReferencees();
  ok("l'ancienne forme est balayée", refs.includes('sig-ancienne'));
  ok('la nouvelle aussi', refs.includes('sig-transport'));
  ok('elles entrent dans les images référencées',
    app.photosReferencees().includes('sig-transport'),
    'sans quoi le ménage des orphelines les effacerait');
}

// ---------- 7. la liste à l'écran ----------
console.log("\n--- 7. La liste des cinq documents à l'écran");
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  s.ficheSections = { sante: true };
  s.consentOuvert = true;
  const { ctx, page, errs } = await ouvre(s);
  const t = await txt(page);
  ok('les cinq titres sont listés',
    AUTORISATIONS.every((a) => t.includes(a.titre)),
    AUTORISATIONS.map((a) => a.court).join(', '));
  ok('la photo est sélectionnée par défaut', /pendant les temps d'accueil/.test(t));
  ok('le bilan est affiché', /0 sur 5 complète/.test(t));

  // choisir un autre document change le texte affiché
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => d.children.length === 0 && d.textContent.trim() === 'Transport en véhicule');
    let n = el;
    while (n && !/cursor:\s*pointer/.test(n.getAttribute('style') || '')) n = n.parentElement;
    n.click();
  });
  await page.waitForTimeout(600);
  const t2 = await txt(page);
  ok('le texte suit la sélection', /informé son assureur/.test(t2));
  ok('et le titre du document est rappelé', /Transport en véhicule/.test(t2));
  ok('la mention du modèle des Réglages disparaît',
    /Texte fourni par l’application/.test(t2) && !/Modifiable dans les Réglages/.test(t2));

  // cocher le papier du transport
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')]
      .find((d) => /Exemplaire papier signé et conservé/.test(d.textContent) && d.children.length === 0);
    el.parentElement.querySelector('[style*="cursor"]').click();
  });
  await page.waitForTimeout(600);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  const lea = st.enfants.find((e) => e.id === 'lea');
  ok('le papier est enregistré sur le bon document',
    lea.autorisations.transport.papier.signe === true);
  ok('et pas sur la photo',
    !lea.autorisations.photo || !lea.autorisations.photo.papier
    || lea.autorisations.photo.papier.signe !== true);
  ok('le document sélectionné n’est pas enregistré', st.autorisationOuverte === undefined);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 8. la version imprimable de chaque document ----------
console.log('\n--- 8. La version imprimable porte le bon document');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  s.ficheSections = { sante: true };
  s.consentOuvert = true;
  s.autorisationOuverte = 'soins';
  const { ctx, page, errs } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('div')]
        .find((d) => /Imprimer l'autorisation à signer/.test(d.textContent)
          && /cursor:\s*pointer/.test(d.getAttribute('style') || ''));
      el.click();
    }),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  const t = await popup.evaluate(() => document.body.innerText);
  ok('le titre est celui du document', /Autorisation — Soins et médicaments/i.test(t));
  ok("c'est bien le texte des soins", /ordonnance médicale/.test(t));
  ok("ce n'est pas celui de la photo", !/cahier de vie de mon enfant/.test(t));
  ok('les deux emplacements de signature y sont',
    /titulaire de l'autorité parentale · papa/i.test(t)
    && /titulaire de l'autorité parentale · maman/i.test(t));
  ok("l'obligation du papier est rappelée", /complément, pas un remplacement/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}

// ---------- 9. aucun montant ne change ----------
console.log('\n--- 9. Aucun montant ne change');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; });
  app.basculerPapier('lea', 'baignade');
  app.enregistrerConsentement('lea', 0, { nom: 'X', photoId: 'sig-x' }, 'sortie');
  const en = app.getEn('lea');
  ok('les totaux mensuels sont inchangés',
    Math.abs(app.monthTotal(en, '2026-06') - 986.30) < 0.005,
    app.monthTotal(en, '2026-06').toFixed(2) + ' €');
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
