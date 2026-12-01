// Autorisation photo : texte, signatures électroniques, exemplaire papier.
import { chromium } from 'playwright';
import { URL_APP, CAPTURES, preparerCaptures, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;
const SHOTS = preparerCaptures();

const { initialState } = await import(SRC + '/data/seed.js');

const browser = await chromium.launch();
let ko = 0;
const ok = (n, c, d = '') => { if (!c) ko++; console.log((c ? '✓ ' : '✗ ') + n + (d ? '   ' + d : '')); };

// Le bloc de consentement est replié par défaut : les tests qui portent sur son
// contenu l'ouvrent explicitement, le repli est vérifié dans sa propre section.
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'fiche', selChild: 'lea',
  consentOuvert: true, ...extra,
});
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
  await page.waitForTimeout(400);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
const stock = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
// `rang` = 0 pour le premier élément portant ce libellé, -1 pour le dernier.
const clic = (p, label, rang = -1) => p.evaluate(([l, r]) => {
  const c = [...document.querySelectorAll('div,span,button')].filter((e) => e.textContent.trim() === l);
  const el = r < 0 ? c[c.length - 1] : c[r];
  if (!el) throw new Error('introuvable : ' + l);
  (el.closest('[style*="cursor"]') || el).click();
}, [label, rang]);
const photosEnBase = (p) => p.evaluate(() => new Promise((res) => {
  const r = indexedDB.open('am_photos_v1', 1);
  r.onsuccess = () => {
    const q = r.result.transaction('photos', 'readonly').objectStore('photos').getAll();
    q.onsuccess = () => res(q.result.map((x) => x.id));
  };
  r.onerror = () => res([]);
}));
// trace une signature au doigt sur le canevas
async function signer(page) {
  const box = await page.locator('canvas').boundingBox();
  await page.mouse.move(box.x + 30, box.y + box.height * 0.6);
  await page.mouse.down();
  for (let i = 0; i <= 20; i++) {
    const x = box.x + 30 + (box.width - 70) * (i / 20);
    const y = box.y + box.height * (0.6 - 0.3 * Math.sin(i / 20 * Math.PI));
    await page.mouse.move(x, y);
  }
  await page.mouse.up();
  await page.waitForTimeout(250);
}

// ---------- 1. le bloc de consentement ----------
console.log('--- 1. Le texte affiché dans la fiche');
{
  const { page, errs, ctx } = await ouvre(base());
  const t = await txt(page);
  ok('un bloc « Autorisations des parents » existe', /autorisations des parents/i.test(t));
  ok('le texte nomme l\'enfant', /sur l'enfant Léa Moreau/.test(t));
  ok('il nomme l\'assistante maternelle', /autorise\(nt\) Nadia, assistante maternelle agréée/.test(t));
  ok('il rappelle la date de naissance', /né\(e\) le 12\/02\/2024/.test(t));
  ok('il limite l\'usage au cahier de vie', /cahier de vie de mon enfant, remis à sa famille/.test(t));
  ok('il annonce l\'absence de diffusion', /ni publiées, ni diffusées sur les réseaux sociaux/.test(t));
  ok('il mentionne le retrait possible', /retirer cette autorisation à tout moment/.test(t));
  ok('il porte la mention « Lu et approuvé »', /Lu et approuvé/.test(t));
  ok('le papier est présenté comme obligatoire', /exemplaire papier.*signé.*conservé/is.test(t));
  ok('la signature écran est présentée comme un complément', /complément, pas un remplacement/.test(t));
  ok('deux emplacements de signature', /papa/i.test(t) && /maman/i.test(t));
  ok('bilan : rien de signé au départ', /Aucune signature enregistrée/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 2. signer à l'écran ----------
console.log('\n--- 2. Signature électronique');
{
  const { page, errs, ctx } = await ouvre(base());
  await clic(page, 'Faire signer', 0);   // parent 1
  await page.waitForTimeout(500);
  ok('la feuille de signature s\'ouvre', /Signature du parent 1/.test(await txt(page)));
  ok('le nom est pré-rempli depuis la fiche', /Thomas Moreau/.test(await page.locator('input[placeholder="Prénom et nom du signataire"]').inputValue()),
    await page.locator('input[placeholder="Prénom et nom du signataire"]').inputValue());
  ok('le texte signé est rappelé dans la feuille', /Lu et approuvé/.test(await txt(page)));
  ok('la zone est annoncée vide', /Zone vide/.test(await txt(page)));

  await signer(page);
  ok('la zone est annoncée tracée', /Signature tracée/.test(await txt(page)));
  await page.screenshot({ path: SHOTS + '/signature-feuille.png' });

  await clic(page, 'Enregistrer la signature');
  await page.waitForTimeout(900);
  const st = await stock(page);
  const c = st.enfants.find((e) => e.id === 'lea').autorisations.photo;
  ok('la signature est enregistrée à l emplacement 1', !!c && (c.signatures||[]).filter(Boolean).length === 1 && !!c.signatures[0] && !c.signatures[1]);
  ok('avec le nom du signataire', c.signatures[0].nom === 'Thomas Moreau', c.signatures[0].nom);
  ok('avec la date', /^\d{4}-\d{2}-\d{2}T/.test(c.signatures[0].date), c.signatures[0].date);
  ok('le texte signé est figé sur l\'enfant', /Lu et approuvé/.test(c.texte || ''));
  ok('la version du texte est notée', c.version === 1, String(c.version));
  ok('l\'image est rangée dans IndexedDB', (await photosEnBase(page)).includes(c.signatures[0].photoId));
  ok('aucune image dans localStorage', !/data:image|\/9j\//.test(JSON.stringify(st)));

  const t = await txt(page);
  ok('la fiche affiche la signature', /Camille/.test(t));
  ok('le bilan réclame toujours le papier', /Il reste à faire signer l'exemplaire papier/.test(t), (t.match(/Signature recueillie[^\n]*/) || [])[0]);
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await page.screenshot({ path: SHOTS + '/consent-signe.png' });
  await ctx.close();
}

// ---------- 3. exemplaire papier ----------
console.log('\n--- 3. Exemplaire papier');
{
  const s = base();
  s.enfants = s.enfants.map((e) => (e.id === 'lea'
    ? { ...e, consentement: { version: 1, texte: 'Texte signé.', signatures: [{ nom: 'Camille Moreau', date: '2026-09-01T08:00:00.000Z', photoId: 'x' }], papier: { signe: false, date: null } } }
    : e));
  const { page, ctx } = await ouvre(s);
  await clic(page, 'Exemplaire papier signé et conservé');
  await page.waitForTimeout(400);
  const c = (await stock(page)).enfants.find((e) => e.id === 'lea').autorisations.photo;
  ok('la case papier est enregistrée', c.papier.signe === true);
  ok('avec sa date', /^\d{4}-\d{2}-\d{2}T/.test(c.papier.date || ''), c.papier.date);
  ok('le bilan devient complet', /Autorisation complète/.test(await txt(page)), (await txt(page)).match(/Autorisation[^\n]*/)?.[0]);
  await ctx.close();
}

// ---------- 4. version imprimable ----------
console.log('\n--- 4. Autorisation imprimable');
{
  const { page, errs, ctx } = await ouvre(base());
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    clic(page, "Imprimer l'autorisation à signer"),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  await popup.waitForTimeout(400);
  const t = await popup.evaluate(() => document.body.innerText);
  ok('le document a un titre clair', /autorisation — photographier l’enfant/i.test(t));
  ok('il nomme l\'enfant', /Léa Moreau/.test(t));
  ok('il reprend le texte', /Lu et approuvé/.test(t));
  ok('il rappelle l\'obligation du papier', /complément, pas un remplacement/.test(t));
    ok('deux emplacements de signature', /titulaire de l'autorité parentale · papa/i.test(t)
    && /titulaire de l'autorité parentale · maman/i.test(t));
    ok('les noms de la fiche y figurent', /Thomas Moreau/.test(t) && /Camille Moreau/.test(t));
  ok('des lignes à signer à la main', (t.match(/Date et signature :/g) || []).length === 2);
  ok('un bouton Fermer est proposé', /Fermer/.test(t));
  await popup.setViewportSize({ width: 800, height: 1120 });
  await popup.waitForTimeout(300);
  await popup.screenshot({ path: SHOTS + '/autorisation.png', fullPage: true });
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await popup.close();
  await ctx.close();
}

// ---------- 5. la signature survit et part dans la sauvegarde ----------
console.log('\n--- 5. Conservation');
{
  const { page, errs, ctx } = await ouvre(base());
  await clic(page, 'Faire signer', 0);   // parent 1
  await page.waitForTimeout(500);
  await signer(page);
  ok('le tracé est pris en compte', /Signature tracée/.test(await txt(page)));
  await clic(page, 'Enregistrer la signature');
  await page.waitForTimeout(1200);
  const idSig = (await stock(page)).enfants.find((e) => e.id === 'lea').autorisations.photo.signatures[0].photoId;
  // le ménage des orphelines ne doit pas l'effacer
  for (let i = 0; i < 2; i++) {
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }
  ok('la signature survit aux rechargements', (await photosEnBase(page)).includes(idSig));
  ok('elle est toujours affichée', /Camille/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 6. le modèle est modifiable dans les Réglages ----------
console.log('\n--- 6. Modèle modifiable');
{
  const { page, ctx } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  ok('le modèle apparaît dans les Réglages', /Texte de l'autorisation photo/i.test(await txt(page)));
  const zone = page.locator('textarea').first();
  ok('il contient le texte proposé', /Lu et approuvé/.test(await zone.inputValue()));
  await zone.fill('Mon texte à moi pour {enfant}.');
  await page.waitForTimeout(400);
  ok('la modification est enregistrée', /Mon texte à moi/.test((await stock(page)).consentementTexte));
  await ctx.close();

  const b = await ouvre(base({ consentementTexte: 'Mon texte à moi pour {enfant}.' }));
  ok('la fiche utilise le nouveau modèle', /Mon texte à moi pour Léa Moreau/.test(await txt(b.page)));
  await b.ctx.close();
}

// ---------- 7. un texte déjà signé ne change pas ----------
console.log('\n--- 7. Le texte signé est figé');
{
  const s = base({ consentementTexte: 'NOUVEAU MODELE pour {enfant}.' });
  s.enfants = s.enfants.map((e) => (e.id === 'lea'
    ? { ...e, consentement: { version: 1, texte: 'ANCIEN TEXTE signé le 1er juin.', signatures: [{ nom: 'Camille', date: '2026-06-01T08:00:00.000Z', photoId: 'x' }], papier: { signe: true, date: '2026-06-01T08:00:00.000Z' } } }
    : e));
  const { page, ctx } = await ouvre(s);
  const t = await txt(page);
  ok('le texte signé reste affiché', /ANCIEN TEXTE signé le 1er juin/.test(t));
  ok('le nouveau modèle ne l\'écrase pas', !/NOUVEAU MODELE/.test(t));
  await ctx.close();
}

// ---------- 8. repli du bloc ----------
console.log('\n--- 8. Bloc repliable');
{
  const { page, errs, ctx } = await ouvre(base({ consentOuvert: false }));
  const t = await txt(page);
  ok('replié par défaut', !/Lu et approuvé/.test(t));
  ok('un résumé compte les documents complets', /0 sur 5 complète/.test(t));
  const ferme = await page.evaluate(() => document.querySelector('.om-screen').scrollHeight);
  await clic(page, 'Autorisations des parents');
  await page.waitForTimeout(400);
  ok('un appui déplie', /Lu et approuvé/.test(await txt(page)));
  const ouvert = await page.evaluate(() => document.querySelector('.om-screen').scrollHeight);
  ok('le repli économise de la place', ouvert - ferme > 400, (ouvert - ferme) + ' px');
  ok("l'état est mémorisé", (await stock(page)).consentOuvert === true);
  await clic(page, 'Autorisations des parents');
  await page.waitForTimeout(400);
  ok('un second appui replie', !/Lu et approuvé/.test(await txt(page)));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 9. le renvoi du cahier de vie ouvre la section ----------
console.log('\n--- 9. Renvoi depuis le cahier de vie');
{
  const s = base({
    consentOuvert: false, screen: 'observations', obsTab: 'activites', selAct: 'a1',
    activites: { lea: [{ id: 'a1', date: '2026-06-12', categorie: 'dessin', titre: 'T', description: 'x', photos: [] }] },
  });
  const { page, ctx } = await ouvre(s);
  await page.evaluate(() => {
    const e = [...document.querySelectorAll('div')].filter((d) => d.textContent.trim() === "Ouvrir la fiche de l'enfant").pop();
    e.click();
  });
  await page.waitForTimeout(1200);
  ok('la section est dépliée à l\'arrivée', /Lu et approuvé/.test(await txt(page)));
  ok('et la ligne est surlignée', await page.evaluate(() => {
    const lab = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Autorisation photo des parents');
    const e = lab && lab.closest('[style*="box-shadow"]');
    return !!e && /rgb\(255, 246, 223\)/.test(getComputedStyle(e).backgroundColor);
  }));
  await ctx.close();
}

// ---------- 10. noms du papa et de la maman, saisis dans la fiche ----------
console.log('\n--- 10. Noms des parents');
{
  // Enfant sans noms de parents : on part du blanc.
  const s = base();
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, nomPapa: '', nomMaman: '', parents: '' } : e));
  const { page, errs, ctx } = await ouvre(s);
  ok('un blanc au départ', /Je soussigné\(e\) \.{10,}/.test(await txt(page)));
  const papa = page.locator('input[placeholder="Prénom et nom"]').first();
  const maman = page.locator('input[placeholder="Prénom et nom"]').nth(1);
  ok('deux champs dans la fiche', await page.locator('input[placeholder="Prénom et nom"]').count() === 2,
    String(await page.locator('input[placeholder="Prénom et nom"]').count()));
  ok('ils sont intitulés papa et maman',
    /Nom du papa/.test(await txt(page)) && /Nom de la maman/.test(await txt(page)));
  ok("le bloc d'autorisation renvoie vers la fiche",
    /Renseignez le nom du papa et de la maman/.test(await txt(page)));
  await papa.fill('Thomas Moreau');
  await page.waitForTimeout(400);
  ok('le nom entre dans le texte', /Je soussigné\(e\) Thomas Moreau, titulaire/.test(await txt(page)));
  await maman.fill('Camille Moreau');
  await page.waitForTimeout(400);
  const t = await txt(page);
  ok('les deux noms apparaissent', /Thomas Moreau et Camille Moreau/.test(t));
  ok('la formule passe au pluriel', /Nous soussigné\(e\)s Thomas Moreau et Camille Moreau/.test(t));
  ok('le bloc rappelle les noms repris', /Noms repris de la fiche : Thomas Moreau & Camille Moreau/.test(t));
  const en = (await stock(page)).enfants.find((e) => e.id === 'lea');
  ok('les noms sont enregistrés sur l enfant',
    en.nomPapa === 'Thomas Moreau' && en.nomMaman === 'Camille Moreau',
    JSON.stringify([en.nomPapa, en.nomMaman]));
  ok('rien n est dupliqué dans le consentement',
    !en.autorisations || !en.autorisations.photo || en.autorisations.photo.parents === undefined,
    JSON.stringify(en.autorisations && en.autorisations.photo && en.autorisations.photo.parents));
  ok('le sous-titre de la fiche les reprend', /Thomas Moreau & Camille Moreau/.test(t));
  ok('les emplacements de signature portent leur nom',
    /papa/i.test(t) && /maman/i.test(t));
  await clic(page, 'Faire signer', 0);
  await page.waitForTimeout(500);
  ok('la feuille reprend le nom du papa',
    (await page.locator('input[placeholder="Prénom et nom du signataire"]').inputValue()) === 'Thomas Moreau');
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 10 bis. l'ancienne saisie libre n'est pas perdue ----------
console.log('\n--- 10 bis. Reprise de l ancien champ');
{
  const s = base();
  s.enfants = s.enfants.map((e) => (e.id === 'lea'
    ? { ...e, nomPapa: '', nomMaman: '', parents: 'Camille & Thomas Moreau' } : e));
  const { page, ctx } = await ouvre(s);
  const t = await txt(page);
  ok('elle est rappelée à l utilisatrice', /Ancienne saisie à répartir/.test(t));
  ok('avec son contenu', /Camille & Thomas Moreau/.test(t));
  await page.locator('input[placeholder="Prénom et nom"]').first().fill('Thomas Moreau');
  await page.waitForTimeout(400);
  ok('le rappel disparaît une fois reprise',
    !/Ancienne saisie à répartir/.test(await txt(page)));
  await ctx.close();
}

// ---------- 11. les noms figurent sur le document imprimé ----------
console.log('\n--- 11. Noms sur le document imprimé');
{
  const s = base();
  s.enfants = s.enfants.map((e) => (e.id === 'lea'
        ? { ...e, nomPapa: 'Thomas Moreau', nomMaman: 'Camille Moreau' }
    : e));
  const { page, ctx } = await ouvre(s);
  const [popup] = await Promise.all([
    page.waitForEvent('popup', { timeout: 20000 }),
    clic(page, "Imprimer l'autorisation à signer"),
  ]);
  await popup.waitForLoadState('domcontentloaded');
  await popup.waitForFunction(() => !/Préparation/.test(document.body.innerText), null, { timeout: 15000 });
  const t = await popup.evaluate(() => document.body.innerText);
      ok('le document porte les deux noms', /Nous soussigné\(e\)s Thomas Moreau et Camille Moreau/.test(t),
    (t.match(/Nous soussigné[^,]*/) || [])[0]);
  await popup.close();
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
