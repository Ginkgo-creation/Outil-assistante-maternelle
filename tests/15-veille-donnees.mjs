// Veille sur les données : les quatre garde-fous du groupe 06 à 09 de l'audit.
//
// Écriture vérifiée, garde-fou de rendu, purge Safari, suivi de la sauvegarde.
// Aucun ne change un montant : ce sont des avertissements.
import { chromium } from 'playwright';
import { URL_APP, SRC } from './lib/env.mjs';
import { creerApp, verifierMixins } from './lib/app.mjs';
import { REGLAGES_OUVERTS } from './lib/app.mjs';
const URL = URL_APP;

const { initialState } = await import(SRC + '/data/seed.js');
const { VERSION_DONNEES, JOURS_AVANT_RAPPEL } = await import(SRC + '/logic/veille.js');

let ko = 0;
const ok = (nom, cond, detail = '') => { if (!cond) ko++; console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : '')); };
const faire = (patch) => creerApp(initialState, patch);
const ilYA = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
// Le rappel ne dérange pas en mode démo : les données d'exemple n'ont rien à
// perdre. On part donc d'une utilisatrice réelle, avec des heures saisies.
const reelle = (extra) => (s) => { s.isDemo = false; if (extra) extra(s); };

const browser = await chromium.launch();
/** Ouvre l'application avec un état donné, en option après avoir cassé quelque chose. */
async function ouvre(state, avant) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  if (state) await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(state));
  if (avant) await page.addInitScript(avant);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1200);
  return { ctx, page, errs };
}
const txt = (p) => p.evaluate(() => document.body.innerText);

// ---------- 0. le harnais ----------
console.log("--- 0. La liste de mixins des tests suit celle d'App.jsx");
{
  ok('aucun domaine oublié', verifierMixins().length === 0, verifierMixins().join(' | '));
}

// ---------- 1. l'écriture est relue ----------
console.log("\n--- 1. L'écriture est relue, l'échec n'est plus silencieux");
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  const { ctx, page } = await ouvre(s);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('les données portent un numéro de version', st.versionDonnees === VERSION_DONNEES,
    'version ' + st.versionDonnees);
  ok("l'état de panne n'est pas enregistré", st.stockageKo === undefined);
  ok('aucun bandeau quand tout va bien', !/refuse d’enregistrer/.test(await txt(page)));
  await ctx.close();
}

// ---------- 2. un stockage qui refuse ----------
console.log('\n--- 2. Un stockage qui refuse est signalé');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'saisie';
  // setItem accepte sans rien conserver : le cas que seule la relecture révèle.
  const { ctx, page, errs } = await ouvre(s, () => {
    const vrai = Storage.prototype.setItem;
    Storage.prototype.setItem = function (cle, valeur) {
      if (cle === 'am_outil_v3') return;      // avalé en silence
      return vrai.call(this, cle, valeur);
    };
  });
  // une saisie déclenche une écriture, donc la vérification
  await page.evaluate(() => {
    const i = [...document.querySelectorAll('input')].find((x) => x.inputMode === 'decimal');
    if (i) {
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      set.call(i, '7,5');
      i.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await page.waitForTimeout(700);
  const t = await txt(page);
  ok("l'échec est détecté", /refuse d’enregistrer/.test(t));
  ok('le risque est nommé', /sera perdu au prochain rechargement/.test(t));
  ok('une sauvegarde est proposée', /Télécharger une sauvegarde/.test(t));
  ok('aucune erreur console', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 3. le garde-fou de rendu ----------
console.log('\n--- 3. Le garde-fou de rendu remplace la page blanche');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'fiche';
  s.selChild = 'lea';
  // On casse une donnée dont le rendu de la fiche a besoin.
  s.enfants = s.enfants.map((e) => (e.id === 'lea' ? { ...e, colors: null } : e));
  const { ctx, page } = await ouvre(s);
  const t = await txt(page);
  ok("l'écran de secours s'affiche", /L'application s'est arrêtée/.test(t));
  ok('il rassure sur les données', /Vos données sont intactes/.test(t));
  ok('il propose de sauvegarder', /Télécharger une sauvegarde/.test(t));
  ok('et de rouvrir', /Rouvrir l'application/.test(t));
  ok("la page n'est pas blanche", t.trim().length > 100, t.trim().length + ' caractères');

  // le bouton produit bien un fichier
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 8000 }),
    page.evaluate(() => {
      [...document.querySelectorAll('button')]
        .find((b) => /Télécharger une sauvegarde/.test(b.textContent)).click();
    }),
  ]);
  ok('la sauvegarde de secours est un .json', /\.json$/.test(dl.suggestedFilename()),
    dl.suggestedFilename());
  ok('elle avertit que les photos n’y sont pas',
    /photos n'y sont pas/.test(await txt(page)));
  await ctx.close();
}

// ---------- 4. le rappel de sauvegarde ----------
console.log('\n--- 4. Le suivi de la dernière sauvegarde');
{
  const jamais = faire(reelle((s) => { s.derniereSauvegarde = null; }));
  ok('sans sauvegarde, le rappel se déclenche', jamais.rappelerSauvegarde() === true);
  ok('et le dit', /Aucune sauvegarde/.test(jamais.libelleDerniereSauvegarde()));
  ok('aucun jour à compter', jamais.joursDepuisSauvegarde() === null);

  const hier = faire(reelle((s) => { s.derniereSauvegarde = ilYA(1); }));
  ok('une sauvegarde d’hier suffit', hier.rappelerSauvegarde() === false);
  ok('et est nommée ainsi', /hier/.test(hier.libelleDerniereSauvegarde()),
    hier.libelleDerniereSauvegarde());

  const vieille = faire(reelle((s) => { s.derniereSauvegarde = ilYA(JOURS_AVANT_RAPPEL + 2); }));
  ok('passé le délai, le rappel revient', vieille.rappelerSauvegarde() === true);
  ok('avec le nombre de jours', /il y a \d+ jours/.test(vieille.libelleDerniereSauvegarde()),
    vieille.libelleDerniereSauvegarde());

  const vide = faire(reelle((s) => { s.enfants = []; s.derniereSauvegarde = null; }));
  ok('mais jamais sur une base sans enfant', vide.rappelerSauvegarde() === false);
  ok('ni en mode démo', faire((s) => { s.isDemo = true; s.derniereSauvegarde = null; })
    .rappelerSauvegarde() === false, 'les données d’exemple n’ont rien à perdre');
  ok('ni tant qu’aucune heure n’est saisie',
    faire(reelle((s) => { s.saisie = {}; s.derniereSauvegarde = null; }))
      .rappelerSauvegarde() === false);

  const app = faire(reelle());
  app.noterSauvegarde();
  ok('télécharger remet le compteur à zéro', app.joursDepuisSauvegarde() === 0);
}

// ---------- 5. la purge de Safari ----------
console.log("\n--- 5. Le conseil d'ajout à l'écran d'accueil");
{
  const app = faire();
  ok('hors iOS, aucun conseil', app.conseillerEcranAccueil() === false,
    'le test tourne sous Chromium');
  const masque = faire((s) => { s.accueilExplique = true; });
  ok('une fois écarté, il ne revient pas', masque.conseillerEcranAccueil() === false);
  const a = faire();
  a.masquerConseilAccueil();
  ok('le fait de l’écarter est retenu', a.state.accueilExplique === true);
}
{
  // On se fait passer pour un iPhone hors plein écran.
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'dashboard';
  s.accueilExplique = false;
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
      + ' (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate((d) => localStorage.setItem('am_outil_v3', d), JSON.stringify(s));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const t = await txt(page);
  ok('sur iPhone en onglet, le conseil apparaît', /écran d’accueil/.test(t));
  ok('la purge est expliquée', /efface vos données après environ une semaine/.test(t));
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === '✕');
    el.click();
  });
  await page.waitForTimeout(600);
  ok('il se ferme', !/efface vos données après environ une semaine/.test(await txt(page)));
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('et ne revient pas au rechargement', st.accueilExplique === true);
  await ctx.close();
}

// ---------- 6. la sauvegarde note sa date ----------
console.log('\n--- 6. Télécharger une sauvegarde note la date');
{
  const s = JSON.parse(JSON.stringify(initialState));
  s.onboarded = true;
  s.screen = 'reglages';
  s.reglagesSections = REGLAGES_OUVERTS;
  s.isDemo = false;
  s.derniereSauvegarde = null;
  const { ctx, page } = await ouvre(s);
  ok('les Réglages annoncent l’absence de sauvegarde',
    /Aucune sauvegarde/.test(await txt(page)));
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.evaluate(() => {
      const el = [...document.querySelectorAll('div')]
        .find((d) => /Télécharger ma sauvegarde/.test(d.textContent)
          && /cursor:\s*pointer/.test(d.getAttribute('style') || ''));
      if (!el) throw new Error('bouton de sauvegarde introuvable');
      el.click();
    }),
  ]);
  ok('une archive .zip est produite', /\.zip$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  await page.waitForTimeout(800);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('am_outil_v3')));
  ok('la date est enregistrée', !!st.derniereSauvegarde, String(st.derniereSauvegarde).slice(0, 10));
  ok('et affichée', /aujourd’hui/.test(await txt(page)));
  await ctx.close();
}

// ---------- 7. rien ne change dans les montants ----------
console.log('\n--- 7. Aucun montant ne change');
{
  const app = faire((s) => { s.reglages.entretien = 3.5; });
  const ATTENDU = {
    lea: { '2026-05': 994.22, '2026-06': 986.30 },
    tom: { '2026-05': 796.67, '2026-06': 790.67 },
    jade: { '2026-05': 540.00, '2026-06': 538.50 },
  };
  let tous = true;
  let n = 0;
  for (const [id, mois] of Object.entries(ATTENDU)) {
    const en = app.state.enfants.find((e) => e.id === id);
    for (const [mk, att] of Object.entries(mois)) {
      if (!app.monthHasData(id, mk)) continue;
      n++;
      if (Math.abs(app.monthTotal(en, mk) - att) > 0.005) {
        tous = false;
        console.log('    ' + id + ' ' + mk + ' : ' + app.monthTotal(en, mk).toFixed(2));
      }
    }
  }
  ok('les totaux mensuels sont inchangés', tous && n > 0, n + ' mois comparés');
}

await browser.close();
console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
