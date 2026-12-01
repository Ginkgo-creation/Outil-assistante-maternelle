// Accessibilité des cibles cliquables.
//
// L'application était bâtie en `<div onClick>` : un seul `<button>` existait
// dans tout le projet. Mesuré avant correction, sur 22 écrans :
//
//   · 370 cibles cliquables, AUCUNE annoncée comme telle par un lecteur
//     d'écran, AUCUNE atteignable au clavier ;
//   · 37 d'entre elles — chevrons, flèches de retour, croix de fermeture —
//     n'étaient pas lues du tout, faute de texte comme d'`aria-label`.
//
// C'est le pendant du travail sur le contraste (§5.8), qui s'était arrêté aux
// couleurs. Cette suite mesure dans le NAVIGATEUR, comme la 24, et non dans le
// code source : c'est le rendu réel qui compte.
//
// ⚠️ Comment une cible cliquable est reconnue : par `cursor: pointer`. C'est la
// convention du projet, tenue partout, et c'est la seule marque observable
// depuis le DOM — React n'expose pas ses gestionnaires. Un contrôle vérifie
// d'ailleurs qu'aucun écran n'a zéro cible, ce qui trahirait un changement de
// convention plutôt qu'une réussite.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { SECTIONS_GUIDE } = await import(SRC + '/data/guide.js');
const { SECTIONS_FICHE } = await import(SRC + '/logic/sections.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const S = () => JSON.parse(JSON.stringify(initialState));
const e = (screen, extra = {}) => ({ ...S(), onboarded: true, screen, ...extra });

/** Un écran par surface cliquable, surcouches et sections dépliées comprises. */
const ECRANS = {
  accueil: e('dashboard'),
  saisie: e('saisie'),
  // ⚠️ `natureSheetOpen` n'est pas rétabli depuis les données enregistrées :
  // la feuille des natures s'ouvre par un clic, plus bas (partie 3).
  'choix-semaine': e('saisie', { pickerOpen: true, pickerMonth: '2026-06' }),
  enfants: e('enfants'),
  fiche: e('fiche', { selChild: 'lea' }),
  // ⚠️ Toutes sections dépliées : la fiche cache la moitié de ses cibles quand
  // elles sont repliées (§5.2 decies), et c'est là que vivent les sélecteurs
  // d'heure, sept lignes identiques qu'il faut distinguer les unes des autres.
  'fiche-ouverte': e('fiche', { selChild: 'lea',
    ficheSections: Object.fromEntries(SECTIONS_FICHE.map((x) => [x.cle, true])) }),
  'fiche-heure': e('fiche', { selChild: 'lea', timeSheet: { day: 1, field: 'debut' } }),
  observations: e('observations'),
  activites: e('observations', { obsTab: 'activites' }),
  journee: e('observations', { obsTab: 'journee' }),
  'recap-sommaire': e('recapHome'),
  'recap-annuel': e('recap'),
  pajemploi: e('pajemploi'),
  conges: e('conges'),
  regularisation: e('regularisation'),
  impots: e('impots'),
  baremes: e('baremes'),
  'vue-journee': e('journee'),
  planning: e('planning'),
  rappels: e('rappels'),
  reglages: e('reglages', { reglagesSections: REGLAGES_OUVERTS }),
  reglagesReplie: e('reglages'),
  guide: e('guide', { guideSections: Object.fromEntries(SECTIONS_GUIDE.map((x) => [x.cle, true])) }),
  'premier-lancement': { ...S(), onboarded: false },
};

/**
 * Relevé exécuté dans la page.
 *
 * Ne sont retenues que les cibles les plus EXTÉRIEURES : une pastille
 * cliquable à l'intérieur d'une carte cliquable ne compte pas deux fois. Les
 * fonds de surcouche (`aria-hidden`) sont écartés : ce sont des zones de
 * fermeture, pas des boutons (voir lib/a11y.js).
 */
const RELEVE = () => {
  const NATIF = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL'];
  const out = { total: 0, sansRole: 0, sansNom: 0, sansFocus: 0, imbrique: 0, details: [] };
  document.querySelectorAll('*').forEach((el) => {
    if (getComputedStyle(el).cursor !== 'pointer') return;
    if (NATIF.includes(el.tagName)) return;
    if (el.closest('[aria-hidden="true"]')) return;
    let p = el.parentElement;
    while (p && p !== document.body) {
      if (getComputedStyle(p).cursor === 'pointer') return;
      p = p.parentElement;
    }
    out.total++;
    const role = el.getAttribute('role');
    const nom = (el.getAttribute('aria-label') || el.innerText || '').trim();
    const decrire = () => (el.getAttribute('aria-label') || '')
      + ' <' + el.tagName.toLowerCase() + '> ' + (el.innerText || '').trim().slice(0, 24);
    if (role !== 'button' && role !== 'switch') { out.sansRole++; out.details.push('rôle: ' + decrire()); }
    if (!nom) {
      out.sansNom++;
      const q = el.querySelector('path');
      out.details.push('nom: ' + (q ? q.getAttribute('d') : 'sans pictogramme')
        + ' ' + Math.round(el.getBoundingClientRect().width) + 'px');
    }
    if (el.tabIndex < 0) { out.sansFocus++; out.details.push('focus: ' + decrire()); }
    // `role="button"` sur un élément qui CONTIENT un champ est invalide : le
    // lecteur d'écran annoncerait un bouton et n'atteindrait jamais le champ.
    if (el.querySelector('input,textarea,select,button,a')) {
      out.imbrique++; out.details.push('imbriqué: ' + decrire());
    }
  });
  return out;
};

const browser = await chromium.launch();
async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2600);
  return { ctx, page };
}

// ---------- 1. chaque écran ----------
console.log('--- 1. Chaque cible cliquable est annoncée, nommée et atteignable');
let total = 0;
for (const [nom, etat] of Object.entries(ECRANS)) {
  const { ctx, page } = await ouvre(etat);
  const r = await page.evaluate(RELEVE);
  total += r.total;
  const pb = r.sansRole + r.sansNom + r.sansFocus + r.imbrique;
  ok(nom.padEnd(18) + ' ' + String(r.total).padStart(3) + ' cibles', pb === 0,
    pb ? r.details.slice(0, 4).join(' | ') : '');
  // Une convention qui changerait ferait tomber le compte à zéro : le contrôle
  // passerait alors pour une réussite alors qu'il ne mesure plus rien.
  ok(nom.padEnd(18) + ' en compte au moins une', r.total > 0);
  await ctx.close();
}
console.log('\n(' + total + ' cibles passées en revue)');

// ---------- 2. le clavier ----------
console.log('\n--- 2. Le clavier atteint et déclenche');
{
  const { ctx, page } = await ouvre(e('saisie'));
  // Tabulation depuis le haut de la page : la première cible doit se prendre
  // le focus. Sans `tabIndex`, la tabulation sauterait tout le contenu.
  const atteintes = await page.evaluate(() => {
    let n = 0;
    document.querySelectorAll('[role="button"],[role="switch"]').forEach((el) => {
      el.focus();
      if (document.activeElement === el) n++;
    });
    return { n, total: document.querySelectorAll('[role="button"],[role="switch"]').length };
  });
  ok('toutes les cibles prennent le focus', atteintes.n === atteintes.total,
    atteintes.n + '/' + atteintes.total);

  // Entrée déclenche l'action, comme sur un vrai bouton.
  const avant = await page.evaluate(() => document.body.innerText.match(/Sem\. du [^\n]*/)[0]);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((el) => el.getAttribute('aria-label') === 'Semaine suivante');
    b.focus();
  });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const apres = await page.evaluate(() => document.body.innerText.match(/Sem\. du [^\n]*/)[0]);
  ok('Entrée déclenche l’action', apres !== avant, avant + ' → ' + apres);

  // Espace aussi, sans faire défiler la page sous le doigt.
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((el) => el.getAttribute('aria-label') === 'Semaine précédente');
    b.focus();
  });
  await page.keyboard.press(' ');
  await page.waitForTimeout(500);
  const retour = await page.evaluate(() => document.body.innerText.match(/Sem\. du [^\n]*/)[0]);
  ok('Espace aussi', retour === avant, apres + ' → ' + retour);
  await ctx.close();
}
{
  // L'anneau de focus doit se voir : sans lui, on tabulerait à l'aveugle.
  const { ctx, page } = await ouvre(e('saisie'));
  const anneau = await page.evaluate(() => {
    const b = document.querySelector('[role="button"]');
    b.focus();
    const s = getComputedStyle(b);
    return { style: s.outlineStyle, largeur: s.outlineWidth };
  });
  ok('le focus est visible', anneau.style !== 'none' && parseFloat(anneau.largeur) >= 2,
    anneau.style + ' ' + anneau.largeur);
  await ctx.close();
}

// ---------- 3. les fonds de surcouche ----------
console.log('\n--- 3. Un fond de surcouche n’est pas un bouton');
{
  // ⚠️ Il ferme au doigt, mais il ne doit être ni annoncé ni tabulable : ce
  // serait un arrêt muet, et un « bouton » qui n'est qu'une zone vide.
  const { ctx, page } = await ouvre(e('saisie'));
  // La feuille s'ouvre par un appui sur la pastille de nature d'un jour.
  await page.evaluate(() => {
    const p = [...document.querySelectorAll('[role="button"]')]
      .filter((d) => /Présence|Absence|Congé|Férié/.test(d.innerText));
    p[2].click();
  });
  await page.waitForTimeout(600);
  const releve = await page.evaluate(RELEVE);
  ok('la feuille des natures est ouverte', releve.total > 19, releve.total + ' cibles');
  ok('et toutes ses cibles sont conformes',
    releve.sansRole + releve.sansNom + releve.sansFocus + releve.imbrique === 0,
    releve.details.slice(0, 4).join(' | '));
  const fond = await page.evaluate(() => {
    const el = document.querySelector('[aria-hidden="true"]');
    if (!el) return null;
    return { role: el.getAttribute('role'), tab: el.tabIndex,
      couvre: Math.round(el.getBoundingClientRect().width) };
  });
  ok('le fond existe et est masqué aux lecteurs', fond !== null,
    fond ? 'largeur ' + fond.couvre + 'px' : 'aucun élément aria-hidden');
  if (!fond) { console.log('  (contrôles suivants sans objet)'); ko++; }
  ok('sans rôle de bouton', !fond || fond.role === null, fond ? String(fond.role) : '');
  ok('et sans arrêt de tabulation', !fond || fond.tab < 0, fond ? String(fond.tab) : '');
  // La fermeture reste possible au clavier, par la croix de la feuille.
  const croix = await page.evaluate(() => [...document.querySelectorAll('[role="button"]')]
    .some((el) => /fermer/i.test(el.getAttribute('aria-label') || '')
      || el.closest('[style*="border-radius: 28px 28px 0px 0px"]')));
  ok('la feuille garde une fermeture atteignable', croix);
  await ctx.close();
}

// ---------- 4. les noms disent lequel ----------
console.log('\n--- 4. Des cibles répétées portent des noms distincts');
{
  // Trois enfants, trois fois « Ouvrir la fiche » : le nom doit dire laquelle.
  const { ctx, page } = await ouvre(e('enfants'));
  const noms = await page.evaluate(() => [...document.querySelectorAll('[aria-label]')]
    .map((el) => el.getAttribute('aria-label')));
  // Une même action peut être portée par deux cibles de la même ligne — la
  // pastille et le chevron. Ce qui compte est qu'il y ait bien TROIS noms
  // distincts, un par enfant.
  const fiches = [...new Set(noms.filter((n) => /^Ouvrir la fiche de /.test(n)))];
  ok('la fiche de chaque enfant est nommée', fiches.length === 3, fiches.join(' · '));
  ok('la suppression aussi',
    new Set(noms.filter((n) => /^Supprimer /.test(n))).size === 3);
  ok('et chaque nom dit de quel enfant il s’agit',
    fiches.every((n) => /Moreau|Bernard|Petit/.test(n)));
  await ctx.close();
}
{
  // Sept lignes d'horaires, chacune avec une borne d'arrivée et une de départ.
  // ⚠️ Les sélecteurs d'heure n'existent que pour les jours d'accueil OUVERTS :
  // on ouvre donc les sept, sans quoi on n'en mesurerait que cinq.
  const tous = { on: true, debut: '08:30', fin: '17:00' };
  const etat = e('fiche', { selChild: 'lea',
    ficheSections: Object.fromEntries(SECTIONS_FICHE.map((x) => [x.cle, true])) });
  etat.enfants.find((x) => x.id === 'lea').horairesJours = Array.from({ length: 7 }, () => ({ ...tous }));
  const { ctx, page } = await ouvre(etat);
  const noms = await page.evaluate(() => [...document.querySelectorAll('[aria-label]')]
    .map((el) => el.getAttribute('aria-label')));
  const arrivees = new Set(noms.filter((n) => /^Heure d’arrivée, /.test(n)));
  ok('les heures d’arrivée nomment leur jour', arrivees.size === 7, [...arrivees].join(' · '));
  ok('les heures de départ aussi',
    new Set(noms.filter((n) => /^Heure de départ, /.test(n))).size === 7);
  ok('et les jours d’accueil sont nommés un par un',
    new Set(noms.filter((n) => /^Accueil le /.test(n))).size === 7);
  await ctx.close();
}
{
  // Une bascule n'est pas un bouton : elle dit aussi dans quel état elle est.
  const { ctx, page } = await ouvre(e('reglages', { reglagesSections: REGLAGES_OUVERTS }));
  const bascule = await page.evaluate(() => {
    const el = document.querySelector('[role="switch"]');
    return el ? { nom: el.getAttribute('aria-label'), etat: el.getAttribute('aria-checked') } : null;
  });
  ok('la bascule porte le rôle « switch »', bascule !== null);
  ok('elle est nommée', !!bascule.nom, bascule.nom || '');
  ok('et elle dit son état', bascule.etat === 'true' || bascule.etat === 'false', bascule.etat);
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
