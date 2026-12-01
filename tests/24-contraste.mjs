// Contraste des textes — le seuil AA, écran par écran.
//
// Constat 18 de l'audit : deux gris portaient du texte à 2,15:1 et 2,98:1, très
// en dessous des 4,5:1 que demande le niveau AA pour du texte de taille
// ordinaire. Sur un téléphone en plein soleil, ce n'est pas une question de
// conformité : c'est du texte qu'on ne lit pas.
//
// ⚠️ **La mesure est faite dans le navigateur, pas sur le code source.** Une
// couleur ne se juge que devant son fond, et le fond vient souvent d'un
// ancêtre, parfois translucide. Un contrôle qui lirait les hexadécimaux du code
// se tromperait sur la moitié des cas.
//
// Le seuil suit la règle : 4,5:1 pour le texte courant, 3:1 pour le grand texte
// (24 px, ou 18,66 px en gras).
//
// ⚠️ **Deux surfaces restent hors de portée d'ici**, et c'est assumé : la
// visionneuse de photos demande une image dans IndexedDB, et le garde-fou de
// rendu (`screens/GardeFou.jsx`) demande une erreur de rendu. Leurs couleurs
// sont écrites en dur dans leur propre fichier et ne dépendent d'aucun modèle
// de vue — mais elles ne sont pas mesurées ici. À vérifier à la main si on y
// touche.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { SECTIONS_GUIDE } = await import(SRC + '/data/guide.js');
const { THEMES, THEME_NEUTRE } = await import(SRC + '/data/themes.js');
const S = () => JSON.parse(JSON.stringify(initialState));
const ecran = (screen, extra = {}) => ({ ...S(), onboarded: true, screen, ...extra });

// Les écrans passés en revue : un par surface d'affichage.
const ECRANS = {
  'accueil': ecran('dashboard'),
  'accueil-semaine': ecran('dashboard', { period: 'semaine' }),
  'saisie': ecran('saisie'),
  'saisie-nature': ecran('saisie', { natureSheetOpen: true, natureSheetDay: 2 }),
  'enfants': ecran('enfants'),
  'fiche': ecran('fiche', { selChild: 'lea' }),
  'fiche-heure': ecran('fiche', { selChild: 'lea', timeSheet: { day: 1, field: 'debut' } }),
  'observations': ecran('observations'),
  'activites': ecran('observations', { obsTab: 'activites' }),
  'journee-transmissions': ecran('observations', { obsTab: 'journee' }),
  'recap-sommaire': ecran('recapHome'),
  'recap-annuel': ecran('recap'),
  'pajemploi': ecran('pajemploi'),
  'conges': ecran('conges'),
  'regularisation': ecran('regularisation'),
  'impots': ecran('impots'),
  'baremes': ecran('baremes'),
  'journee': ecran('journee'),
  'planning': ecran('planning'),
  'rappels': ecran('rappels'),
  'reglages': ecran('reglages', { reglagesSections: REGLAGES_OUVERTS }),
  'reglages-replie': ecran('reglages'),
  // Le guide, toutes ses sections dépliées : c'est l'écran le plus dense en
  // texte de l'application.
  'guide': ecran('guide', { guideSections: Object.fromEntries(SECTIONS_GUIDE.map((x) => [x.cle, true])) }),
  'premier-lancement': { ...S(), onboarded: false },
  // Les surcouches : elles couvrent l'écran et portent leur propre texte, donc
  // leur propre contraste. Les oublier laissait cinq surfaces non mesurées.
  'choix-semaine': ecran('saisie', { pickerOpen: true, pickerMonth: '2026-06' }),
  'signature': ecran('fiche', { selChild: 'lea', signature: { idEnfant: 'lea', index: 0, code: 'photo' }, signatureNom: 'Marc Moreau', signatureVide: true }),
  'ouverture': { ...S(), onboarded: true, screen: 'dashboard', splash: true, splashMsg: 0 },
  'registre': ecran('observations', { obsTab: 'journee', soinBrouillon: { idEnfant: 'lea', date: '2026-06-15', heure: '14:30', medicament: 'Doliprane', dosage: '2,5 ml', motif: 'Fièvre', par: 'Nadia', ordonnance: true } }),
  // ⚠️ **Chaque thème de saison est mesuré.** Un thème ne change que des fonds
  // (§5.12), mais un fond plus sombre ferait passer une encre sous le seuil sans
  // que rien ne le dise. C'est la garantie qui rend les thèmes sûrs : en ajouter
  // un qui assombrit le fond fait échouer les tests.
  ...Object.fromEntries([...THEMES, THEME_NEUTRE].map((t) => [
    'theme-' + t.code, ecran('dashboard', { theme: t.code }),
  ])),
  // Les Réglages portent la liste des thèmes, donc beaucoup de petit texte sur
  // des pastilles teintées.
  'reglages-themes': ecran('reglages', { theme: 'halloween', reglagesSections: REGLAGES_OUVERTS }),
};

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/**
 * Relevé des textes dont le contraste est insuffisant, exécuté dans la page.
 * Rendu : [{ texte, couleur, fond, ratio, seuil, taille, graisse }]
 *
 * ⚠️ Deux angles morts, tous deux traités ici, et tous deux vérifiés par les
 * témoins de la partie 1 :
 *
 *  1. **Les fonds en dégradé.** `backgroundColor` renvoie « transparent » sur
 *     un élément dont le fond est un `linear-gradient` : sans traitement, la
 *     mesure remonte jusqu'au fond de l'application et croit voir du blanc sur
 *     crème. On relève donc les arrêts du dégradé et on retient le PIRE.
 *  2. **Les emoji n'obéissent pas à `color`.** Un 🦊 dans une pastille reste
 *     orange quelle que soit l'encre déclarée : mesurer son contraste n'a
 *     aucun sens. Les textes entièrement composés de pictogrammes sont écartés.
 */
const RELEVE = () => {
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const lire = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map((x) => parseFloat(x));
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  // Une couleur translucide se compose avec ce qu'il y a derrière.
  const poser = (dessus, dessous) => [0, 1, 2].map(
    (i) => Math.round(dessus[i] * dessus[3] + dessous[i] * (1 - dessus[3])));
  const hex = (c) => '#' + c.slice(0, 3).map(
    (x) => Math.round(x).toString(16).padStart(2, '0').toUpperCase()).join('');

  /** Les fonds opaques possibles derrière un élément (plusieurs si dégradé). */
  const fondsDe = (el) => {
    const couches = [];
    let bases = [[255, 255, 255]];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const bi = cs.backgroundImage || '';
      if (bi.indexOf('gradient') >= 0) {
        const stops = (bi.match(/rgba?\([^)]+\)/g) || [])
          .map((s) => lire(s)).filter((c) => c && c[3] === 1);
        if (stops.length) { bases = stops.map((c) => c.slice(0, 3)); break; }
      }
      const bg = lire(cs.backgroundColor);
      if (bg && bg[3] > 0) {
        if (bg[3] === 1) { bases = [bg.slice(0, 3)]; break; }
        couches.push(bg);
      }
    }
    // Les couches translucides se posent de la plus lointaine à la plus proche.
    return bases.map((b) => {
      let f = b;
      for (let i = couches.length - 1; i >= 0; i--) f = poser(couches[i], f);
      return f;
    });
  };

  const PICTO = /^[\p{Extended_Pictographic}️‍\s\d#*]+$/u;

  const out = [];
  for (const el of document.querySelectorAll('*')) {
    // Seuls les éléments qui portent eux-mêmes du texte.
    const propre = [...el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim())
      .map((n) => n.textContent.trim()).join(' ');
    if (!propre) continue;
    if (PICTO.test(propre)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;

    // L'opacité se cumule sur toute la lignée.
    let opac = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) opac *= parseFloat(getComputedStyle(n).opacity);
    if (opac < 0.05) continue;

    const brut = lire(cs.color);
    if (!brut) continue;
    const taille = parseFloat(cs.fontSize);
    const graisse = parseInt(cs.fontWeight, 10) || 400;
    const grand = taille >= 24 || (taille >= 18.66 && graisse >= 700);
    const seuil = grand ? 3 : 4.5;

    // Le pire des fonds possibles : c'est lui qui décide.
    let pire = null;
    for (const fond of fondsDe(el)) {
      const encre = poser([brut[0], brut[1], brut[2], brut[3] * opac], fond);
      const rr = ratio(encre, fond);
      if (!pire || rr < pire.ratio) pire = { ratio: rr, fond, encre };
    }
    if (pire && pire.ratio < seuil) {
      out.push({
        texte: propre.slice(0, 42),
        couleur: hex(pire.encre),
        fond: hex(pire.fond),
        ratio: +pire.ratio.toFixed(2),
        seuil,
        taille,
        graisse,
      });
    }
  }
  return out;
};

const browser = await chromium.launch();
async function ouvre(state) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.am-splash'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
  return { ctx, page };
}

// ---------- 1. le relevé lui-même est fiable ----------
// Un contrôle de contraste qui se trompe est pire qu'aucun : il donne un
// blanc-seing. Ces témoins vérifient qu'il voit ce qu'il doit voir, et surtout
// qu'il ne se trompe pas sur ses deux angles morts.
console.log('--- 1. Le relevé sait ce qu’il mesure');
{
  const { ctx, page } = await ouvre(ecran('dashboard'));
  await page.evaluate(() => {
    const poser = (style, texte) => {
      const d = document.createElement('div');
      d.setAttribute('style', 'position:fixed;top:0;left:0;font-size:12px;' + style);
      d.textContent = texte;
      document.body.appendChild(d);
    };
    poser('background:#FFFFFF;color:#EEEEEE', 'TEMOIN-pale');
    poser('background:#FFFFFF;color:#111111', 'TEMOIN-franc');
    // Sur un dégradé clair, du blanc est illisible : c'est le cas que
    // `backgroundColor` ne sait pas voir.
    poser('background:linear-gradient(135deg,#F6F8F5,#FFFFFF);color:#FFFFFF', 'TEMOIN-degrade');
    // Le même dégradé, mais sombre : là, le blanc convient.
    poser('background:linear-gradient(135deg,#2E3A33,#1A211D);color:#FFFFFF', 'TEMOIN-degrade-sombre');
    // Un emoji ne suit pas `color` : le mesurer n'a pas de sens.
    poser('background:#FFFFFF;color:#FFFFFF', '🦊');
    // Un texte franc mais à demi transparent redevient illisible.
    poser('background:#FFFFFF;color:#111111;opacity:.12', 'TEMOIN-translucide');
    // Un grand titre en gras se juge à 3:1, pas à 4,5:1.
    poser('background:#FFFFFF;color:#8A8A8A;font-size:26px;font-weight:800', 'TEMOIN-grand');
  });
  const releve = await page.evaluate(RELEVE);
  const vu = (t) => releve.some((x) => x.texte.includes(t));
  ok('un texte trop pâle est vu', vu('TEMOIN-pale'));
  ok('un texte franc ne l’est pas', !vu('TEMOIN-franc'));
  ok('du blanc sur un dégradé clair est vu', vu('TEMOIN-degrade'),
    'sans quoi toutes les cartes en dégradé passeraient au travers');
  ok('le même blanc sur un dégradé sombre ne l’est pas', !vu('TEMOIN-degrade-sombre'));
  ok('un emoji est écarté', !releve.some((x) => x.texte.includes('🦊')));
  ok('une opacité faible est prise en compte', vu('TEMOIN-translucide'));
  ok('un grand titre est jugé à 3:1', !vu('TEMOIN-grand'),
    '#8A8A8A sur blanc vaut 3,54:1 : insuffisant en petit, suffisant en grand');
  await ctx.close();
}

// ---------- 2. chaque écran ----------
console.log('\n--- 2. Chaque écran passe le seuil AA');
const tous = [];
for (const [nom, state] of Object.entries(ECRANS)) {
  const { ctx, page } = await ouvre(state);
  const releve = await page.evaluate(RELEVE);
  await ctx.close();
  tous.push(...releve.map((x) => ({ ...x, ecran: nom })));
  ok(nom, releve.length === 0,
    releve.length ? releve.length + ' texte(s) sous le seuil' : '');
  for (const x of releve.slice(0, 6)) {
    console.log('      ' + x.ratio + ':1 (seuil ' + x.seuil + ') ' + x.couleur + ' sur ' + x.fond
      + '  ' + x.taille + 'px/' + x.graisse + '  « ' + x.texte + ' »');
  }
}

// ---------- 3. le récapitulatif ----------
// Groupé par couple encre / fond : c'est ainsi qu'une correction se décide,
// une couleur ne se jugeant jamais seule.
console.log('\n--- 3. Récapitulatif');
{
  const couples = new Map();
  for (const x of tous) {
    const k = x.couleur + ' sur ' + x.fond;
    if (!couples.has(k)) couples.set(k, { n: 0, ratio: x.ratio, seuil: x.seuil, ex: x.texte, ecrans: new Set() });
    const c = couples.get(k);
    c.n++;
    c.ecrans.add(x.ecran);
    if (x.ratio < c.ratio) c.ratio = x.ratio;
  }
  const liste = [...couples.entries()].sort((a, b) => a[1].ratio - b[1].ratio);
  for (const [k, c] of liste) {
    console.log('      ' + c.ratio + ':1 (seuil ' + c.seuil + ')  ' + k + '  x' + c.n
      + '  [' + [...c.ecrans].slice(0, 3).join(', ') + ']  « ' + c.ex + ' »');
  }
  ok('aucune encre fautive', liste.length === 0, liste.length + ' couple(s) encre/fond');
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
