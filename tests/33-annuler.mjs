// Annuler la dernière action.
//
// L'application n'avait aucun retour en arrière. Le cas qui fait mal :
// « Congé AM » et « Férié chômé » s'appliquent à TOUS les enfants et mettent
// leurs heures à zéro. Un appui de travers effaçait trois journées saisies.
//
// ⚠️ Ce que cette suite garde, et qui compte plus que l'annulation elle-même :
//
//   1. **une annulation restaure une photo.** Si quelque chose d'autre écrit
//      entre-temps, la restaurer effacerait ce travail-là. Chaque écrivain de
//      `state.saisie` doit donc soit POUSSER une photo, soit OUBLIER la pile —
//      jamais ni l'un ni l'autre. Un contrôle statique compte les deux ;
//   2. **la pile vit hors de l'état React** : rien n'en est enregistré, rien
//      n'en part dans la sauvegarde ;
//   3. **la proposition ne s'affiche que sur l'écran de l'action** : une
//      annulation retrouvée trois écrans plus loin ne voudrait plus rien dire.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { URL_APP, SRC, RACINE } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { PILE_MAX } = await import(SRC + '/logic/annuler.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const MK = '2026-06';
/** Une App sur Léa, semaine du 8 juin 2026, écran Saisie. */
const faire = (patch) => creerApp(initialState, (s) => {
  s.screen = 'saisie'; s.selChild = 'lea'; s.selMonth = MK; s.selWeek = 1;
  if (patch) patch(s);
});
const jours = (app, id) => JSON.stringify(app.state.saisie[id][MK][1].days);
const nature = (app, id) => JSON.stringify(app.state.saisie[id][MK][1].nature || []);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));

// ---------- 1. l'invariant : tout écrivain de `saisie` se déclare ----------
console.log('\n--- 1. Chaque écrivain de `saisie` pousse une photo ou oublie la pile');
{
  // ⚠️ C'est LE contrôle de cette suite. Un écrivain qui ne ferait ni l'un ni
  // l'autre rendrait une annulation ultérieure destructrice : elle restaurerait
  // un état antérieur à son écriture et l'effacerait.
  const lire = (f) => fs.readFileSync(path.join(RACINE, 'src', 'logic', f), 'utf8');
  const compte = (s, re) => (s.match(re) || []).length;
  const src = lire('saisie.js');
  const ecritures = compte(src, /setState\(\{ saisie/g);
  const declares = compte(src, /oublierAnnulation\(\)|memoriserPourAnnuler\(/g);
  ok('logic/saisie.js : autant de déclarations que d’écritures',
    ecritures === declares && ecritures > 0, ecritures + ' écritures · ' + declares + ' déclarations');

  // Les autres écrivains vivent ailleurs : remise à zéro et restauration.
  ['enfants.js', 'storage.js'].forEach((f) => {
    const s = lire(f);
    const ecrit = /saisie:\s*\{\}|setState\(data\)/.test(s);
    ok(f + ' : l’écrivain se déclare', !ecrit || /oublierAnnulation\(\)/.test(s));
  });
}

// ---------- 2. l'action qui a le plus besoin d'être annulable ----------
console.log('\n--- 2. Une nature globale touche tous les enfants — et s’annule');
{
  const app = faire();
  const avant = { lea: jours(app, 'lea'), tom: jours(app, 'tom'), jade: jours(app, 'jade') };
  ok('rien à annuler au départ', app.annulable() === null);

  app.setDayNature(2, 'congeAM');
  ok('les trois enfants ont perdu leur mercredi',
    jours(app, 'lea') !== avant.lea && jours(app, 'tom') !== avant.tom
    && jours(app, 'jade') !== avant.jade,
    'lea ' + jours(app, 'lea'));
  const a = app.annulable();
  ok('l’action est annulable', !!a);
  ok('et le libellé dit quoi', a.libelle === 'Mercredi marqué « Congé AM »', a.libelle);
  ok('sur l’écran de saisie', a.ecran === 'saisie');

  app.annuler();
  ok('les trois heures sont revenues',
    jours(app, 'lea') === avant.lea && jours(app, 'tom') === avant.tom
    && jours(app, 'jade') === avant.jade, 'lea ' + jours(app, 'lea'));
  ok('la nature aussi', !JSON.parse(nature(app, 'lea')).some((n) => n));
  ok('et il n’y a plus rien à annuler', app.annulable() === null);
}
{
  // Une absence ne touche qu'un enfant, mais met tout de même ses heures à zéro.
  const app = faire();
  const avant = jours(app, 'lea');
  app.setDayNature(2, 'absE');
  ok('l’absence a effacé les heures', jours(app, 'lea') !== avant);
  ok('le libellé la nomme',
    app.annulable().libelle === 'Mercredi marqué « Absence »', app.annulable().libelle);
  app.annuler();
  ok('l’annulation les rend', jours(app, 'lea') === avant);
}
{
  // Repasser en présence est aussi une action, donc aussi annulable.
  const app = faire((s) => {
    s.saisie.lea[MK][1].nature = ['', '', 'absE', '', '', '', ''];
    s.saisie.lea[MK][1].days[2] = 0;
  });
  app.setDayNature(2, '');
  ok('le libellé dit le retour en présence',
    app.annulable().libelle === 'Mercredi repassé en présence', app.annulable().libelle);
  app.annuler();
  ok('l’absence est remise', JSON.parse(nature(app, 'lea'))[2] === 'absE');
}

// ---------- 3. le pré-remplissage s'annule aussi ----------
console.log('\n--- 3. Une semaine pré-remplie s’annule');
{
  const j = (on) => ({ on, debut: '08:30', fin: '17:00' });
  const app = faire((s) => {
    s.selWeek = 0;
    s.enfants.find((e) => e.id === 'lea').horairesJours =
      [j(true), j(true), j(true), j(true), j(true), j(false), j(false)];
    s.saisie.lea[MK][0] = { label: 'Sem. du 1 juin', days: [0, 6, 0, 0, 0, 0, 0], midi: 0, gouter: 0, km: 0 };
  });
  const avant = JSON.stringify(app.state.saisie.lea[MK][0].days);
  app.remplirSemaineHoraires();
  ok('quatre jours sont posés',
    JSON.stringify(app.state.saisie.lea[MK][0].days) === '[8.5,6,8.5,8.5,8.5,0,0]',
    JSON.stringify(app.state.saisie.lea[MK][0].days));
  ok('le libellé compte les jours',
    app.annulable().libelle === '4 jours pré-remplis', app.annulable().libelle);
  app.annuler();
  ok('la semaine revient comme avant',
    JSON.stringify(app.state.saisie.lea[MK][0].days) === avant, avant);
  ok('y compris le jour qui avait été tapé à la main',
    app.state.saisie.lea[MK][0].days[1] === 6);
}

// ---------- 4. toute autre écriture efface la pile ----------
console.log('\n--- 4. Toute autre écriture efface ce qui pouvait être annulé');
{
  const cas = [
    ['une heure tapée', (app) => app.setDay(0, 5)],
    ['un repas noté', (app) => app.setExtra('midi', 3)],
    ['une heure posée depuis la vue journée', (app) => app.setHeuresLe('lea', '2026-06-09', 7)],
  ];
  cas.forEach(([nom, action]) => {
    const app = faire();
    app.setDayNature(2, 'congeAM');
    ok(nom + ' : il y avait quelque chose à annuler', app.annulable() !== null);
    action(app);
    ok(nom + ' : il n’y a plus rien', app.annulable() === null,
      'sinon l’annulation effacerait cette écriture');
  });
}
{
  // Repartir à vide efface aussi la pile — sans quoi annuler ferait revenir
  // des données que l'utilisatrice venait d'effacer volontairement.
  const app = faire();
  app.setDayNature(2, 'congeAM');
  app.startEmpty();
  ok('repartir à vide efface la pile', app.annulable() === null);
}

// ---------- 5. la pile ----------
console.log('\n--- 5. La pile');
{
  const app = faire();
  const avant = jours(app, 'lea');
  app.setDayNature(2, 'absE');
  const apres1 = jours(app, 'lea');
  app.setDayNature(3, 'absE');
  const apres2 = jours(app, 'lea');
  ok('deux actions, deux états différents', avant !== apres1 && apres1 !== apres2);
  app.annuler();
  ok('la première annulation défait la seconde action', jours(app, 'lea') === apres1);
  app.annuler();
  ok('la seconde défait la première', jours(app, 'lea') === avant);
  ok('et la pile est vide', app.annulable() === null);
  app.annuler();
  ok('annuler à vide ne casse rien', jours(app, 'lea') === avant);
}
{
  const app = faire();
  for (let i = 0; i < PILE_MAX + 3; i++) app.setDayNature(2, i % 2 ? 'absE' : '');
  ok('la pile est bornée', app._pileAnnuler.length === PILE_MAX,
    app._pileAnnuler.length + ' pour un maximum de ' + PILE_MAX);
}
{
  // ⚠️ La pile vit hors de l'état React : rien n'en est enregistré.
  const app = faire();
  app.setDayNature(2, 'congeAM');
  ok('rien dans l’état', !('_pileAnnuler' in app.state) && !('pileAnnuler' in app.state));
  ok('rien dans une sérialisation de l’état',
    !/pileAnnuler/.test(JSON.stringify(app.state)));
}
{
  // Le tampon de saisie numérique prime sur l'état à l'affichage (§5.4).
  const app = faire();
  app.setDayNature(2, 'congeAM');
  app._numEdit = { 'day.0': '9' };
  app.annuler();
  ok('le tampon numérique est vidé', Object.keys(app._numEdit).length === 0,
    'sinon un champ garderait la valeur qu’on vient de défaire');
}

// ---------- 6. la proposition suit l'écran ----------
console.log('\n--- 6. La proposition ne s’affiche que là où l’action a eu lieu');
{
  const app = faire();
  app.setDayNature(2, 'congeAM');
  ok('visible sur Saisie', app.annulable() !== null);
  app.setState({ screen: 'reglages' });
  ok('invisible ailleurs', app.annulable() === null);
  app.setState({ screen: 'saisie' });
  ok('de retour sur Saisie, elle revient', app.annulable() !== null,
    'la pile n’a pas été touchée entre-temps');
}

// ---------- 7. les montants suivent ----------
console.log('\n--- 7. Les montants reviennent avec les heures');
{
  const app = faire((s) => {
    s.optionsJours = { ...(s.optionsJours || {}), deduireAbsences: true };
  });
  const en = () => app.state.enfants.find((e) => e.id === 'lea');
  const avant = app.payBreakdown(en(), MK);
  app.setDayNature(2, 'absE');
  const pendant = app.payBreakdown(en(), MK);
  ok('marquer une absence change le total', pendant.total !== avant.total,
    avant.total.toFixed(2) + ' € → ' + pendant.total.toFixed(2) + ' €');
  app.annuler();
  const apres = app.payBreakdown(en(), MK);
  ok('annuler rend le total au centime', apres.total === avant.total,
    apres.total.toFixed(2) + ' €');
  ok('et les heures aussi', apres.hr === avant.hr);
}

// ---------- 8. à l'écran ----------
console.log('\n--- 8. À l’écran');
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
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);
/** Ouvre la feuille des natures sur un jour, puis y choisit une option. */
async function marquer(page, jour, option) {
  await page.evaluate((i) => {
    const p = [...document.querySelectorAll('div')].filter((d) =>
      /cursor:\s*pointer/.test(d.getAttribute('style') || '')
      && d.querySelectorAll('div').length === 0
      && /Présence|Absence|Congé|Férié/.test(d.innerText));
    p[i].click();
  }, jour);
  await page.waitForTimeout(400);
  await page.evaluate((lib) => {
    const o = [...document.querySelectorAll('div')].filter((d) => d.innerText.trim().startsWith(lib));
    let el = o[o.length - 1];
    while (el && !/cursor:\s*pointer/.test(el.getAttribute('style') || '')) el = el.parentElement;
    el.click();
  }, option);
  await page.waitForTimeout(500);
}
const lu = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));

{
  const s = {
    ...JSON.parse(JSON.stringify(initialState)),
    onboarded: true, screen: 'saisie', selChild: 'lea', selMonth: MK, selWeek: 1,
  };
  const { ctx, page, errs } = await ouvre(s);
  ok('aucune proposition au départ', !/Annuler/.test(await txt(page)));

  await marquer(page, 2, 'Congé / absence (AM)');
  const t = await txt(page);
  ok('la proposition apparaît', /Mercredi marqué « Congé AM »/.test(t),
    t.split('\n').find((l) => /marqué/.test(l)) || '(absente)');
  const pendant = await lu(page);
  ok('les trois enfants ont bien perdu leur mercredi',
    pendant.saisie.lea[MK][1].days[2] === 0 && pendant.saisie.tom[MK][1].days[2] === 0
    && pendant.saisie.jade[MK][1].days[2] === 0);

  await page.evaluate(() => {
    [...document.querySelectorAll('[role="button"]')]
      .find((d) => d.innerText.trim() === 'Annuler').click();
  });
  await page.waitForTimeout(500);
  const apres = await lu(page);
  ok('un appui rend les heures des trois enfants',
    apres.saisie.lea[MK][1].days[2] === initialState.saisie.lea[MK][1].days[2]
    && apres.saisie.tom[MK][1].days[2] === initialState.saisie.tom[MK][1].days[2]
    && apres.saisie.jade[MK][1].days[2] === initialState.saisie.jade[MK][1].days[2],
    JSON.stringify(apres.saisie.lea[MK][1].days));
  ok('la proposition disparaît', !/Annuler/.test(await txt(page)));
  ok('rien de la pile n’est enregistré', !/pileAnnuler/.test(JSON.stringify(apres)));
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{
  // ⚠️ LE contrôle qui manquait. On marque une nature APRÈS avoir fait défiler
  // jusqu'au jour concerné : une proposition posée en haut de la zone défilante
  // se retrouve alors plusieurs centaines de pixels au-dessus de l'œil, et on
  // ne la voit jamais. Elle est donc hors du défilement, au-dessus de la barre
  // de navigation. Sans ce contrôle, le défaut a existé.
  const s = {
    ...JSON.parse(JSON.stringify(initialState)),
    onboarded: true, screen: 'saisie', selChild: 'lea', selMonth: MK, selWeek: 1,
  };
  const { ctx, page } = await ouvre(s);
  await page.evaluate(() => { document.querySelector('.om-screen').scrollTop = 420; });
  await page.waitForTimeout(300);
  const defile = await page.evaluate(() => document.querySelector('.om-screen').scrollTop);
  ok('l’écran est bien défilé', defile > 300, defile + ' px');

  await marquer(page, 2, 'Congé / absence (AM)');
  const vu = await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((d) => d.innerText.trim() === 'Annuler');
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { haut: Math.round(r.top), bas: Math.round(r.bottom), ecran: window.innerHeight };
  });
  ok('la proposition existe', vu !== null);
  ok('et elle est DANS l’écran', vu.bas > 0 && vu.haut < vu.ecran,
    'haut ' + vu.haut + ' · bas ' + vu.bas + ' · hauteur ' + vu.ecran);
  ok('juste au-dessus de la barre de navigation', vu.bas < vu.ecran && vu.bas > vu.ecran - 200,
    vu.ecran - vu.bas + ' px du bas');

  // Elle doit rester visible même en continuant à faire défiler.
  await page.evaluate(() => { document.querySelector('.om-screen').scrollTop = 0; });
  await page.waitForTimeout(300);
  const vu2 = await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((d) => d.innerText.trim() === 'Annuler');
    const r = b.getBoundingClientRect();
    return { haut: Math.round(r.top), bas: Math.round(r.bottom), ecran: window.innerHeight };
  });
  ok('elle ne bouge pas avec le défilement', vu2.haut === vu.haut,
    'elle est hors de la zone défilante');
  await ctx.close();
}
{
  // Une frappe fait disparaître la proposition : elle ne doit pas pouvoir
  // effacer ce qui vient d'être tapé.
  const s = {
    ...JSON.parse(JSON.stringify(initialState)),
    onboarded: true, screen: 'saisie', selChild: 'lea', selMonth: MK, selWeek: 1,
  };
  const { ctx, page } = await ouvre(s);
  await marquer(page, 2, 'Congé / absence (AM)');
  ok('la proposition est là', /Annuler/.test(await txt(page)));
  const champ = (await page.$$('input[inputmode="decimal"]'))[0];
  await champ.fill('9');
  await champ.evaluate((el) => el.blur());
  await page.waitForTimeout(500);
  ok('une frappe la fait disparaître', !/Annuler/.test(await txt(page)));
  ok('et la frappe est bien enregistrée', (await lu(page)).saisie.lea[MK][1].days[0] === 9);
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
