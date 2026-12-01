// Le rideau : un code à quatre chiffres à l'ouverture.
//
// L'application détient des allergies, des PAI, des photos d'enfants et des
// signatures de parents, sur un téléphone qui se prête et se pose. Rien n'en
// interdisait la lecture.
//
// ⚠️ Ce que cette suite garde, et qui compte plus que le verrouillage :
//
//   1. **rien par défaut.** Une base neuve ne demande aucun code : personne ne
//      doit se retrouver devant un écran qu'elle n'a pas choisi ;
//   2. **on ne peut PAS perdre ses données à cause du code.** « Code oublié »
//      le retire sans rien supprimer, et l'écran le dit d'avance. Un code qui
//      pourrait enfermer dehors ferait de ce rideau une machine à perdre un
//      mois de saisie — l'exact contraire de ce que §5.2 bis protège ;
//   3. **la mention d'honnêteté est là.** Ce code masque, il ne chiffre pas :
//      le présenter autrement donnerait une fausse sécurité (§5.2 septies) ;
//   4. **le déverrouillage ne survit pas à une fermeture**, sinon le code ne
//      serait demandé qu'une fois dans la vie de l'appareil.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { empreinteCode, LONGUEUR_CODE } = await import(SRC + '/logic/verrou.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const app = (patch) => creerApp(initialState, patch);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. rien par défaut ----------
console.log('\n--- 1. Aucun code n’est demandé sans l’avoir choisi');
{
  const a = app();
  ok('les données livrées n’ont pas de code', !a.state.codeAcces);
  ok('donc aucun rideau', a.verrouille() === false);
  ok('et le réglage le dit', a.codeActif() === false);
}

// ---------- 2. poser, vérifier, retirer ----------
console.log('\n--- 2. Poser un code, l’éprouver, le retirer');
{
  const a = app();
  '1234'.split('').forEach((c) => a.frapperNouveauCode(+c));
  ok('le code est posé', a.codeActif() === true);
  ok('et l’on est déverrouillé du même geste', a.verrouille() === false,
    'on vient de le choisir, le redemander serait absurde');

  // Un nouveau départ, comme après un rechargement.
  const b = app((s) => { s.codeAcces = empreinteCode('1234'); });
  ok('à l’ouverture, le rideau est là', b.verrouille() === true);
  '1235'.split('').forEach((c) => b.frapperCode(+c));
  ok('un mauvais code ne passe pas', b.verrouille() === true);
  ok('et il est signalé', b.state.codeErreur === true);
  ok('la frappe est repartie de zéro', b.saisieCode() === '');
  '1234'.split('').forEach((c) => b.frapperCode(+c));
  ok('le bon code ouvre', b.verrouille() === false);
  ok('sans laisser de trace de la frappe', b.saisieCode() === '' && !b.state.codeErreur);

  b.retirerCode();
  ok('retirer le code lève le rideau', b.codeActif() === false && b.verrouille() === false);
}
{
  const a = app((s) => { s.codeAcces = empreinteCode('0000'); });
  a.frapperCode(0); a.frapperCode(0);
  ok('la frappe intermédiaire ne valide rien', a.verrouille() === true);
  ok('et se compte', a.saisieCode().length === 2, a.saisieCode());
  a.effacerChiffre();
  ok('on peut effacer', a.saisieCode().length === 1);
  a.frapperCode(0); a.frapperCode(0); a.frapperCode(0);
  ok('quatre chiffres justes ouvrent', a.verrouille() === false);
  ok('la longueur est bien de quatre', LONGUEUR_CODE === 4);
}

// ---------- 3. ⚠️ on ne peut pas perdre ses données ----------
console.log('\n--- 3. Le code ne peut pas faire perdre de données');
{
  // C'est LE contrôle de cette suite. Un rideau qui enfermerait dehors serait
  // pire que pas de rideau du tout.
  const a = app((s) => { s.codeAcces = empreinteCode('4321'); });
  const avant = JSON.stringify({ enfants: a.state.enfants, saisie: a.state.saisie,
    paye: a.state.paye, observations: a.state.observations });
  const salaireAvant = a.payBreakdown(a.state.enfants[0], '2026-06').total;

  a.retirerCode();   // ce que fait « Code oublié ? » une fois confirmé

  const apres = JSON.stringify({ enfants: a.state.enfants, saisie: a.state.saisie,
    paye: a.state.paye, observations: a.state.observations });
  ok('retirer le code ne touche à aucune donnée', avant === apres);
  ok('ni à un seul montant',
    a.payBreakdown(a.state.enfants[0], '2026-06').total === salaireAvant,
    salaireAvant.toFixed(2) + ' €');
  ok('et l’application est accessible', a.verrouille() === false);
}
{
  // Aucun compteur d'échecs, aucun blocage : ce serait feindre une sécurité
  // que ce rideau n'a pas, et finir par enfermer dehors pour rien.
  const a = app((s) => { s.codeAcces = empreinteCode('1111'); });
  for (let i = 0; i < 30; i++) '9999'.split('').forEach((c) => a.frapperCode(+c));
  ok('trente essais ratés ne bloquent rien', a.verrouille() === true);
  '1111'.split('').forEach((c) => a.frapperCode(+c));
  ok('le bon code ouvre toujours', a.verrouille() === false);
}

// ---------- 4. le code n'est pas écrit en clair ----------
console.log('\n--- 4. Le code n’est pas écrit en clair');
{
  const a = app();
  '7391'.split('').forEach((c) => a.frapperNouveauCode(+c));
  const brut = JSON.stringify(a.state);
  ok('le code frappé n’apparaît pas dans l’état', !brut.includes('"7391"'), a.state.codeAcces);
  ok('une empreinte est enregistrée à la place', typeof a.state.codeAcces === 'string');
  ok('deux codes différents donnent deux empreintes',
    empreinteCode('1234') !== empreinteCode('1235'));
  ok('le même code donne la même', empreinteCode('1234') === empreinteCode('1234'));
  // ⚠️ Ce n'est PAS du chiffrement et la documentation le dit : quatre chiffres
  // se retrouvent en dix mille essais. Ce contrôle constate la nature du
  // rideau, il ne prétend pas le contraire.
  const trouve = [];
  for (let n = 0; n < 10000 && trouve.length === 0; n++) {
    const c = String(n).padStart(4, '0');
    if (empreinteCode(c) === a.state.codeAcces) trouve.push(c);
  }
  ok('quatre chiffres se retrouvent par force brute', trouve[0] === '7391',
    'c’est la nature d’un rideau, et c’est écrit');
}

// ---------- 5. à l'écran ----------
console.log('\n--- 5. À l’écran');
const browser = await chromium.launch();
async function ouvre(etat) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
const frapper = async (page, code) => {
  for (const c of String(code).split('')) {
    await page.evaluate((n) => {
      const b = [...document.querySelectorAll('[role="button"]')]
        .find((el) => el.getAttribute('aria-label') === 'Chiffre ' + n);
      b.click();
    }, c);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(500);
};
const base = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)), onboarded: true, screen: 'dashboard', ...extra,
});

{
  const { ctx, page } = await ouvre(base());
  ok('sans code, aucun rideau à l’écran', !/Votre code/.test(await txt(page)));
  await ctx.close();
}
{
  const { ctx, page, errs } = await ouvre(base({ codeAcces: empreinteCode('1234') }));
  const t = await txt(page);
  ok('avec un code, le rideau s’affiche', /Votre code/.test(t));
  ok('le contenu est masqué', !/Récapitulatif/.test(t));
  // ⚠️ La mention d'honnêteté doit être VISIBLE, pas seulement dans le code.
  ok('il dit qu’il ne chiffre rien', /ne chiffre rien/.test(t));
  ok('et qu’il n’est pas un coffre', /rideau, pas un coffre/.test(t));
  ok('une sortie est proposée', /Code oublié/.test(t));

  await frapper(page, '9999');
  ok('un mauvais code est refusé', /Code incorrect/.test(await txt(page)));
  await frapper(page, '1234');
  const t2 = await txt(page);
  ok('le bon code ouvre l’application', !/Votre code/.test(t2) && /Récapitulatif/.test(t2));
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));

  // ⚠️ Le déverrouillage est transitoire : il ne doit pas être enregistré.
  const enr = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('le déverrouillage n’est pas enregistré', !('deverrouille' in enr));
  ok('ni la frappe', !('codeSaisi' in enr) && !('codeErreur' in enr));
  ok('le code reste sous forme d’empreinte', enr.codeAcces && !JSON.stringify(enr).includes('"1234"'),
    String(enr.codeAcces));
  await ctx.close();
}
{
  // Rechargement : le rideau revient. Sans cela le code ne serait demandé
  // qu'une seule fois dans la vie de l'appareil.
  const { ctx, page } = await ouvre(base({ codeAcces: empreinteCode('1234') }));
  await frapper(page, '1234');
  ok('ouvert une première fois', /Récapitulatif/.test(await txt(page)));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2800);
  ok('après rechargement, le rideau est de retour', /Votre code/.test(await txt(page)));
  await ctx.close();
}
{
  // Le réglage, dans les Réglages : la mention y est aussi, et l'oubli est
  // annoncé AVANT de choisir un code.
  const { ctx, page } = await ouvre(base({ screen: 'reglages', reglagesSections: REGLAGES_OUVERTS }));
  const t = await txt(page);
  ok('le réglage existe', /Code d'accès/i.test(t));
  ok('il dit qu’aucun code n’est demandé', /Aucun code n’est demandé/.test(t));
  ok('la mention d’honnêteté y figure', /ne chiffre rien/.test(t));
  ok('et l’oubli est annoncé d’avance', /vous ne pouvez pas perdre vos données/.test(t));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
