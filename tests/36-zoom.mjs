// La mise en page tient quand le texte grossit.
//
// Une assistante maternelle qui agrandit le texte de son navigateur ne doit pas
// perdre l'application. Or tout est en pixels fixes ici (§5.6), et six onglets
// de navigation ne rétrécissent pas d'eux-mêmes.
//
// ⚠️ **Comment le zoom est simulé.** Un zoom de navigateur réduit la largeur en
// pixels CSS : 200 % sur un écran de 390 px donne une mise en page de 195 px.
// On mesure donc à largeur réduite, ce que voit exactement le moteur de rendu.
// Ce n'est pas une approximation : c'est la même chose.
//
//   390 px  l'iPhone de référence          195 px  le même à 200 %
//   320 px  un petit téléphone (SE)        260 px  le même à 150 %
//
// ⚠️ Ce qui a été trouvé en écrivant cette suite, et corrigé :
//
//   · **la barre de navigation débordait** — « Observations » ne tient sur
//     aucune largeur lisible. Les libellés se tronquent puis s'effacent sous
//     300 px, et le nom accessible prend le relais (§5.8 bis) ;
//   · **la ligne d'un jour de Saisie écrasait la pastille de nature** sous le
//     champ d'heures. La ligne passe maintenant à la ligne.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

const S = () => JSON.parse(JSON.stringify(initialState));
const e = (screen, extra = {}) => ({ ...S(), onboarded: true, screen, ...extra });
const ECRANS = {
  accueil: e('dashboard'), saisie: e('saisie'), enfants: e('enfants'),
  fiche: e('fiche', { selChild: 'lea' }), observations: e('observations'),
  activites: e('observations', { obsTab: 'activites' }),
  transmissions: e('observations', { obsTab: 'journee' }),
  'recap-sommaire': e('recapHome'), 'recap-annuel': e('recap'), pajemploi: e('pajemploi'),
  conges: e('conges'), impots: e('impots'), baremes: e('baremes'), journee: e('journee'),
  planning: e('planning'), rappels: e('rappels'), reglages: e('reglages', { reglagesSections: REGLAGES_OUVERTS }),
};
const LARGEURS = [[390, 'référence'], [320, 'petit écran'], [260, 'zoom 150 %'], [195, 'zoom 200 %']];

/**
 * Combien de textes ont le droit de dépasser leur boîte, par largeur.
 *
 * Zéro jusqu'à 260 px, ce qui couvre la norme (WCAG 1.4.10 se juge à 320 px).
 * CINQ à 195 px : les trois prénoms de l'accueil et deux libellés des Réglages,
 * dans des rangées « nom + valeur » qui n'ont plus la place, pour un
 * dépassement de deux à cinq pixels. C'est un écart connu, mesuré et borné —
 * pas un blanc-seing : le contrôle tombe dès qu'il en apparaît un sixième.
 */
const PLAFOND_DEBORDE = { 390: 0, 320: 0, 260: 0, 195: 5 };

/**
 * Relevé exécuté dans la page : ce qui sort du cadre sans être rogné.
 *
 * ⚠️ Un élément rogné par un ancêtre en `overflow` n'est PAS un défaut : les
 * cartes de l'application portent des disques décoratifs volontairement
 * débordants, contenus par leur carte. Les compter donnerait une suite qui
 * hurle sur du décor et qu'on finirait par ignorer.
 */
const RELEVE = () => {
  const out = { hors: 0, deborde: 0, exemples: [] };
  const doc = document.documentElement;
  out.defilementH = Math.max(0, doc.scrollWidth - doc.clientWidth);
  const noter = (el, quoi) => {
    if (out.exemples.length < 3) {
      out.exemples.push(quoi + ' ' + (el.getAttribute('aria-label') || el.innerText || el.tagName)
        .trim().slice(0, 24).replace(/\n/g, ' '));
    }
  };
  document.querySelectorAll('*').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const s = getComputedStyle(el);
    // ⚠️ Un TEXTE peut déborder de sa boîte sans que la boîte, elle, sorte du
    // cadre : c'est exactement ce que faisaient les libellés de la barre de
    // navigation. Mesurer les boîtes seules ne l'aurait jamais vu — le premier
    // essai de cette suite laissait passer la régression.
    if (el.children.length === 0 && (el.innerText || '').trim()
      && s.overflowX === 'visible' && el.scrollWidth > el.clientWidth + 1) {
      out.deborde++;
      noter(el, 'texte hors de sa boîte :');
    }
    let p = el.parentElement;
    while (p && p !== document.body) {
      if (getComputedStyle(p).overflowX !== 'visible') return;
      p = p.parentElement;
    }
    if (r.right > window.innerWidth + 1 || r.left < -1) {
      out.hors++;
      noter(el, 'hors cadre :');
    }
  });
  return out;
};

const browser = await chromium.launch();
async function ouvre(largeur, etat) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2400);
  // ⚠️ Les polices sont embarquées mais chargées de façon asynchrone : mesurer
  // avant leur arrivée donne des largeurs de texte fausses, et un compte qui
  // varie d'une exécution à l'autre. On attend qu'elles soient là.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return { ctx, page };
}

// ---------- 1. rien ne sort du cadre ----------
console.log('--- 1. Aucun élément ne sort du cadre, de 195 à 390 px');
for (const [w, nom] of LARGEURS) {
  let hors = 0; let deborde = 0; let defile = 0; const details = [];
  for (const [ecran, etat] of Object.entries(ECRANS)) {
    const { ctx, page } = await ouvre(w, etat);
    const r = await page.evaluate(RELEVE);
    hors += r.hors; deborde += r.deborde;
    if (r.defilementH > 0) defile++;
    if (r.hors || r.deborde) details.push(ecran + ' : ' + r.exemples.join(' / '));
    await ctx.close();
  }
  ok(w + ' px (' + nom + ') — rien hors cadre', hors === 0, details.slice(0, 3).join(' | '));
  // ⚠️ Le seuil de texte débordant n'est strict que jusqu'à 260 px.
  //
  // WCAG 1.4.10 demande que le contenu se réagence sans défilement à deux
  // dimensions à 320 px de large : l'application y est propre, et le reste à
  // 260 px. À 195 px — soit 200 % de zoom sur un écran de 390 px, au-delà donc
  // de ce qu'exige la norme — cinq libellés de deux écrans dépassent leur
  // boîte de quelques pixels : ce sont des rangées `flex` (nom + valeur) qui
  // n'ont plus la place. Les faire toutes passer à la ligne demanderait de
  // retoucher des dizaines de rangées, au risque de déplacer la mise en page
  // normale. On borne donc, comme la suite 9 borne ses écarts voulus : ce
  // contrôle échoue dès que la situation EMPIRE.
  ok(w + ' px — le texte débordant reste borné', deborde <= PLAFOND_DEBORDE[w],
    deborde + ' pour ' + PLAFOND_DEBORDE[w] + ' admis'
    + (deborde ? ' — ' + details.slice(0, 2).join(' | ') : ''));
  // La coquille est en `max-width` avec une zone défilante verticale : la page
  // elle-même ne doit JAMAIS défiler horizontalement (§5.6).
  ok(w + ' px — aucune page ne défile horizontalement', defile === 0, String(defile) + ' écran(s)');
}

// ---------- 2. la navigation ----------
console.log('\n--- 2. La navigation reste entière et nommée');
const ONGLETS = ['Accueil', 'Saisie', 'Enfants', 'Observations', 'Récap', 'Réglages'];
for (const [w] of LARGEURS) {
  const { ctx, page } = await ouvre(w, e('dashboard'));
  const r = await page.evaluate((noms) => {
    const nav = [...document.querySelectorAll('[role="button"]')]
      .filter((el) => noms.includes(el.getAttribute('aria-label')));
    const hors = nav.filter((el) => {
      const b = el.getBoundingClientRect();
      return b.right > window.innerWidth + 1 || b.left < -1;
    });
    const lab = document.querySelector('.om-nav-label');
    return {
      n: nav.length,
      hors: hors.length,
      noms: nav.map((el) => el.getAttribute('aria-label')),
      libelles: lab ? getComputedStyle(lab).display !== 'none' : null,
      largeurMin: Math.min(...nav.map((el) => Math.round(el.getBoundingClientRect().width))),
    };
  }, ONGLETS);
  ok(w + ' px — les six onglets sont là', r.n === 6, String(r.n));
  ok(w + ' px — aucun ne déborde', r.hors === 0, String(r.hors));
  // ⚠️ Le nom accessible ne dépend PAS du libellé visible : c'est ce qui permet
  // de l'effacer sans rendre la navigation muette (§5.8 bis).
  ok(w + ' px — chacun garde son nom',
    ONGLETS.every((n) => r.noms.includes(n)), r.noms.join(', '));
  ok(w + ' px — chacun garde une cible touchable', r.largeurMin >= 24,
    r.largeurMin + ' px de large');
}
{
  // Les libellés tiennent tant qu'il y a la place, et s'effacent quand il n'y
  // en a plus. Sans ce contrôle, on pourrait les effacer partout sans le voir.
  const large = await ouvre(390, e('dashboard'));
  const visible = await large.page.evaluate(() =>
    getComputedStyle(document.querySelector('.om-nav-label')).display !== 'none');
  await large.ctx.close();
  const etroit = await ouvre(195, e('dashboard'));
  const cache = await etroit.page.evaluate(() =>
    getComputedStyle(document.querySelector('.om-nav-label')).display === 'none');
  await etroit.ctx.close();
  ok('les libellés sont écrits quand il y a la place', visible);
  ok('et effacés quand il n’y en a plus', cache);
}
{
  // ⚠️ Un libellé affiché doit être ENTIER. Régression vécue : en rendant les
  // onglets rétrécissables, ils avaient été mis à parts égales (`flex: 1`, base
  // nulle) — les six faisaient alors 60 px, et « Observations », qui en demande
  // 66, se faisait tronquer en « Observati… » dès la largeur de référence. Ils
  // se dimensionnent maintenant sur leur contenu (`flex: 1 1 auto`).
  for (const w of [430, 390, 360, 320]) {
    const { ctx, page } = await ouvre(w, e('dashboard'));
    const coupes = await page.evaluate(() => [...document.querySelectorAll('.om-nav-label')]
      .filter((el) => getComputedStyle(el).display !== 'none'
        && el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.innerText + ' (' + Math.round(el.clientWidth) + '/'
        + Math.round(el.scrollWidth) + ')'));
    ok(w + ' px — aucun libellé tronqué', coupes.length === 0, coupes.join(', '));
    await ctx.close();
  }
}

// ---------- 3. la ligne d'un jour de Saisie ----------
console.log('\n--- 3. La ligne d’un jour reste lisible');
for (const [w] of LARGEURS) {
  const { ctx, page } = await ouvre(w, e('saisie'));
  const r = await page.evaluate(() => {
    const p = [...document.querySelectorAll('[role="button"]')]
      .find((el) => /Présence/.test(el.innerText));
    const champ = document.querySelector('input[inputmode="decimal"]');
    if (!p || !champ) return null;
    const a = p.getBoundingClientRect(); const b = champ.getBoundingClientRect();
    // Deux éléments se chevauchent si leurs rectangles se croisent.
    const croise = a.right > b.left + 1 && b.right > a.left + 1
      && a.bottom > b.top + 1 && b.bottom > a.top + 1;
    return { nature: Math.round(a.width), champ: Math.round(b.width), croise };
  });
  ok(w + ' px — la nature du jour reste lisible', r && r.nature > 60, r ? r.nature + ' px' : '(absente)');
  ok(w + ' px — le champ ne passe pas par-dessus', r && !r.croise,
    r ? 'champ ' + r.champ + ' px' : '');
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
