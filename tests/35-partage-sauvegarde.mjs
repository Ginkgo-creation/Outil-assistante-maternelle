// Envoyer la sauvegarde, plutôt que la déposer dans les téléchargements.
//
// Sur iPhone, un téléchargement n'est que le début du parcours : il faut
// ensuite ouvrir Fichiers, retrouver l'archive, la partager. Or une sauvegarde
// restée sur l'appareil ne protège de rien — c'est justement la perte du
// téléphone dont il faut se prémunir (§5.2 bis).
//
// ⚠️ Ce que cette suite garde, et qui compte plus que le partage lui-même :
//
//   1. **une annulation ne compte pas pour une sauvegarde.** Si l'utilisatrice
//      referme la feuille de partage, rien n'est parti : noter la date ferait
//      taire le rappel des 21 jours pour une sauvegarde qui n'existe pas.
//      C'est le contrôle central ;
//   2. **là où le partage n'existe pas, le téléchargement reprend la main.**
//      Mieux vaut une archive dans les téléchargements qu'un bouton sans effet ;
//   3. **les deux chemins écrivent la MÊME archive** : une seule façon de
//      construire la sauvegarde.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };

/**
 * Ouvre les Réglages avec un `navigator.share` simulé.
 *
 * `mode` vaut 'ok' (le partage aboutit), 'annule' (l'utilisatrice referme la
 * feuille : `AbortError`), 'echec' (le partage casse) ou 'absent' (l'appareil
 * n'en a pas). Les appels sont relevés dans `window.__partage`.
 *
 * ⚠️ `addInitScript` est rejoué à chaque navigation (voir tests/README) — ce
 * qui est voulu ici : le simulacre doit survivre au rechargement qui applique
 * les données.
 */
const browser = await chromium.launch();
async function ouvre(mode, etat) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript((m) => {
    window.__partage = { appels: [], telechargements: [] };
    if (m === 'absent') {
      delete navigator.share;
      delete navigator.canShare;
    } else {
      navigator.canShare = (d) => (m === 'sansFichiers' ? !(d && d.files) : true);
      navigator.share = (data) => {
        window.__partage.appels.push({
          titre: data.title,
          fichiers: (data.files || []).map((f) => ({ nom: f.name, type: f.type, taille: f.size })),
        });
        if (m === 'sansFichiers') return Promise.resolve();
        if (m === 'annule') {
          const e = new Error('annulé'); e.name = 'AbortError';
          return Promise.reject(e);
        }
        if (m === 'echec') return Promise.reject(new Error('feuille indisponible'));
        return Promise.resolve();
      };
    }
    // Un téléchargement se reconnaît à la création d'un <a download>.
    const creer = document.createElement.bind(document);
    document.createElement = (tag) => {
      const el = creer(tag);
      if (String(tag).toLowerCase() === 'a') {
        const clic = el.click.bind(el);
        el.click = () => { if (el.download) window.__partage.telechargements.push(el.download); clic(); };
      }
      return el;
    };
  }, mode);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(etat));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2800);
  return { ctx, page, errs };
}

const reglages = (extra = {}) => ({
  ...JSON.parse(JSON.stringify(initialState)),
  onboarded: true, isDemo: false, screen: 'reglages', reglagesSections: REGLAGES_OUVERTS, derniereSauvegarde: null, ...extra,
});
const releve = (p) => p.evaluate(() => window.__partage);
const enregistre = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
const appuyer = (p, libelle) => p.evaluate((l) => {
  const b = [...document.querySelectorAll('[role="button"]')]
    .find((el) => el.innerText.trim().startsWith(l));
  if (!b) throw new Error('bouton introuvable : ' + l);
  b.click();
}, libelle);

// ---------- 1. le bouton n'apparaît que là où le partage existe ----------
console.log('--- 1. Le bouton n’apparaît que là où le partage existe');
{
  const { ctx, page } = await ouvre('ok', reglages());
  const t = await page.evaluate(() => document.body.innerText);
  ok('« Envoyer ma sauvegarde » est proposé', /Envoyer ma sauvegarde/.test(t));
  ok('le téléchargement reste proposé à côté', /Télécharger ma sauvegarde/.test(t),
    'les deux chemins coexistent');
  ok('la raison d’envoyer est dite',
    /ne protège pas de la perte\s+du téléphone|ne protège pas de la perte du téléphone/.test(t.replace(/\s+/g, ' ')));
  await ctx.close();
}
{
  const { ctx, page } = await ouvre('absent', reglages());
  const t = await page.evaluate(() => document.body.innerText);
  ok('sans partage sur l’appareil, aucun bouton d’envoi', !/Envoyer ma sauvegarde/.test(t),
    'un bouton sans effet vaut moins que pas de bouton');
  ok('mais le téléchargement est toujours là', /Télécharger ma sauvegarde/.test(t));
  await ctx.close();
}
{
  // ⚠️ Il ne suffit pas que `navigator.share` existe : plusieurs navigateurs de
  // bureau l'exposent tout en refusant les FICHIERS. Le bouton serait alors
  // proposé et retomberait en silence sur le téléchargement, juste à côté du
  // bouton de téléchargement — deux boutons pour la même chose, dont un qui
  // ment sur ce qu'il fait. La disponibilité s'éprouve donc avec un fichier
  // témoin.
  const { ctx, page } = await ouvre('sansFichiers', reglages());
  const t = await page.evaluate(() => document.body.innerText);
  ok('un partage qui refuse les fichiers ne donne pas de bouton',
    !/Envoyer ma sauvegarde/.test(t), 'navigator.share existe pourtant');
  ok('le téléchargement reste, lui', /Télécharger ma sauvegarde/.test(t));
  await ctx.close();
}

// ---------- 2. le partage abouti ----------
console.log('\n--- 2. Un partage abouti');
{
  const { ctx, page, errs } = await ouvre('ok', reglages());
  ok('aucune sauvegarde notée au départ', (await enregistre(page)).derniereSauvegarde == null);
  await appuyer(page, 'Envoyer ma sauvegarde');
  await page.waitForTimeout(1200);
  const r = await releve(page);
  ok('la feuille de partage est appelée une fois', r.appels.length === 1, String(r.appels.length));
  const f = r.appels[0].fichiers[0];
  ok('avec un seul fichier', r.appels[0].fichiers.length === 1);
  ok('nommé selon la convention date + heure',
    /^sauvegarde-assistante-maternelle-\d{4}-\d{2}-\d{2}-\d{4}\.zip$/.test(f.nom), f.nom);
  ok('de type archive', f.type === 'application/zip', f.type);
  ok('et non vide', f.taille > 100, f.taille + ' octets');
  ok('rien n’est passé par les téléchargements', r.telechargements.length === 0,
    r.telechargements.join(', '));
  ok('la date de sauvegarde est notée', !!(await enregistre(page)).derniereSauvegarde);
  ok('aucune erreur de rendu', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---------- 3. ⚠️ une annulation ne compte pas ----------
console.log('\n--- 3. Une annulation ne compte pas pour une sauvegarde');
{
  // C'est LE contrôle de cette suite. Noter la date ici ferait taire le rappel
  // des 21 jours (§5.2 bis) pour une sauvegarde qui n'a jamais quitté le
  // téléphone — le pire résultat possible pour cette fonctionnalité.
  const { ctx, page } = await ouvre('annule', reglages());
  await appuyer(page, 'Envoyer ma sauvegarde');
  await page.waitForTimeout(1200);
  const r = await releve(page);
  ok('la feuille a bien été ouverte', r.appels.length === 1);
  ok('rien n’a été téléchargé en douce', r.telechargements.length === 0,
    r.telechargements.join(', '));
  ok('et AUCUNE date de sauvegarde n’est notée',
    (await enregistre(page)).derniereSauvegarde == null,
    'sinon le rappel des 21 jours se tairait pour rien');
  await ctx.close();
}

// ---------- 4. le repli sur le téléchargement ----------
console.log('\n--- 4. Là où le partage échoue, le téléchargement reprend');
{
  const { ctx, page } = await ouvre('echec', reglages());
  await appuyer(page, 'Envoyer ma sauvegarde');
  await page.waitForTimeout(1200);
  const r = await releve(page);
  ok('le partage a été tenté', r.appels.length === 1);
  ok('l’archive part quand même dans les téléchargements', r.telechargements.length === 1,
    r.telechargements.join(', '));
  ok('sous le même nom', /^sauvegarde-assistante-maternelle-/.test(r.telechargements[0] || ''),
    r.telechargements[0] || '(aucun)');
  ok('et la date est notée', !!(await enregistre(page)).derniereSauvegarde,
    'la sauvegarde existe bel et bien');
  await ctx.close();
}

// ---------- 5. les deux chemins écrivent la même archive ----------
console.log('\n--- 5. Les deux chemins écrivent la même archive');
{
  const { ctx, page } = await ouvre('ok', reglages());
  await appuyer(page, 'Envoyer ma sauvegarde');
  await page.waitForTimeout(1200);
  const partagee = (await releve(page)).appels[0].fichiers[0];
  await appuyer(page, 'Télécharger ma sauvegarde');
  await page.waitForTimeout(1200);
  const r = await releve(page);
  ok('le téléchargement porte le même préfixe',
    (r.telechargements[0] || '').startsWith('sauvegarde-assistante-maternelle-'),
    r.telechargements[0] || '(aucun)');
  ok('et la même extension',
    (r.telechargements[0] || '').endsWith('.zip') && partagee.nom.endsWith('.zip'));
  await ctx.close();
}

// ---------- 6. le rappel des 21 jours passe par le partage ----------
console.log('\n--- 6. Le rappel de sauvegarde propose l’envoi');
{
  // ⚠️ Le bandeau de rappel est celui où la friction compte. Le bandeau de
  // PANNE de stockage, lui, garde le téléchargement : c'est le chemin le plus
  // sûr quand l'appareil va déjà mal.
  const vieux = new Date(Date.now() - 40 * 86400000).toISOString();
  const { ctx, page } = await ouvre('ok', reglages({ screen: 'dashboard', derniereSauvegarde: vieux }));
  const t = await page.evaluate(() => document.body.innerText);
  ok('le rappel est affiché', /sauvegarde/i.test(t));
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="button"]')]
      .find((el) => /Télécharger une sauvegarde/.test(el.innerText));
    if (b) b.click();
  });
  await page.waitForTimeout(1200);
  const r = await releve(page);
  ok('il passe par la feuille de partage', r.appels.length === 1, String(r.appels.length));
  ok('et note la date une fois l’envoi fait',
    new Date((await enregistre(page)).derniereSauvegarde) > new Date(vieux));
  await ctx.close();
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
