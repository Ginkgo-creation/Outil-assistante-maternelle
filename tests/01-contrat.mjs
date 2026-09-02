// Vérifie la synchronisation horaires -> contrat, et surtout qu'AUCUN montant
// ne bouge tant que les horaires ne sont pas touchés.
// Suite purement logique : elle n'ouvre pas de navigateur.
import { SRC } from './lib/env.mjs';

const { initialState } = await import(SRC + '/data/seed.js');
const mods = await Promise.all(
  ['dates', 'enfants', 'horaires', 'paie', 'saisie', 'numeric', 'storage', 'observations', 'exports']
    .map((n) => import(SRC + '/logic/' + n + '.js')));

function makeApp(state) {
  const app = Object.assign({}, ...mods.map((m) => m.default));
  app.state = JSON.parse(JSON.stringify(state));
  app._numEdit = {};
  // setState synchrone : suffisant pour tester la logique
  app.setState = (patch) => { Object.assign(app.state, typeof patch === 'function' ? patch(app.state) : patch); };
  app.forceUpdate = () => {};
  return app;
}
const en = (app, id) => app.state.enfants.find((e) => e.id === id);
let ko = 0;
function ok(nom, cond, detail = '') {
  if (!cond) ko++;
  console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : ''));
}

// ---------- 1. NON-RÉGRESSION : rien ne change sans toucher aux horaires ----
console.log('--- 1. Montants inchangés tant que les horaires ne sont pas modifiés');
const ref = { lea: 773.5, tom: 606.6666666666667, jade: 460 };
{
  const app = makeApp(initialState);
  for (const c of app.state.enfants) {
    const sal = app.salaireMensu(c);
    ok('salaire mensualisé ' + c.prenom + ' inchangé',
      Math.abs(sal - ref[c.id]) < 0.005, sal.toFixed(2) + ' € (attendu ' + ref[c.id].toFixed(2) + ')');
  }
  for (const c of app.state.enfants) {
    ok('heures de référence ' + c.prenom + ' = contrat saisi',
      app.heuresSemRef(c) === +c.heuresSem, app.heuresSemRef(c) + ' h');
  }
  ok('horaires détectés comme NON renseignés',
    app.state.enfants.every((c) => !app.horairesRenseignes(c)));
  ok('résumé n\'affiche plus de total inventé',
    !app.resumeHoraires(en(app, 'tom')).includes('42h30'),
    JSON.stringify(app.resumeHoraires(en(app, 'tom'))));
  ok('résumé rappelle le contrat réel de Tom',
    app.resumeHoraires(en(app, 'tom')).includes('35h00'));
}

// ---------- 2. SYNCHRONISATION sur modification d'un horaire ----------------
console.log('\n--- 2. Modifier un horaire remplit heures/jours par semaine');
{
  const app = makeApp(initialState);
  // Tom : contrat 35 h / 5 j. On active les horaires en changeant lundi.
  app.setHoraireJour('tom', 0, { on: true, debut: '08:00', fin: '16:00' });
  const t = en(app, 'tom');
  ok('horaires devenus renseignés', app.horairesRenseignes(t));
  // grille par défaut 5 j 08:30-17:00 (8,5 h), lundi passe à 8 h -> 42 h
  ok('heures/semaine reprises des horaires', t.heuresSem === 42, t.heuresSem + ' h');
  ok('jours/semaine repris des horaires', t.joursSem === 5, t.joursSem + ' j');
  ok('le salaire suit désormais les horaires',
    Math.abs(app.salaireMensu(t) - 42 * 52 / 12 * app.taux(t)) < 0.005,
    app.salaireMensu(t).toFixed(2) + ' €');

  // On désactive mercredi -> 4 jours, 33,5 h
  app.setHoraireJour('tom', 2, { on: false });
  const t2 = en(app, 'tom');
  ok('désactiver un jour met à jour les deux champs',
    t2.heuresSem === 33.5 && t2.joursSem === 4, t2.heuresSem + ' h / ' + t2.joursSem + ' j');
}

// ---------- 3. GARDE-FOU : jamais de contrat à zéro ------------------------
console.log('\n--- 3. Garde-fou : ne jamais écraser le contrat par des zéros');
{
  const app = makeApp(initialState);
  app.setHoraireJour('jade', 0, { on: true });          // matérialise la grille
  for (let i = 0; i < 7; i++) app.setHoraireJour('jade', i, { on: false });
  const j = en(app, 'jade');
  // Chaque état intermédiaire est un planning valide et se synchronise ; seul le
  // dernier (aucun jour, 0 h) est refusé. Le contrat garde donc la dernière
  // valeur non nulle — 1 jour de 8h30 — et jamais zéro.
  ok('tous les jours désactivés : le contrat n\'est jamais mis à zéro',
    j.heuresSem === 8.5 && j.joursSem === 1, j.heuresSem + ' h / ' + j.joursSem + ' j');
  ok('la grille reste bien vide de son côté',
    app.heuresSemGrille(app.joursActifs(j)) === 0);
  ok('contratDepuisHoraires renvoie null si aucune heure',
    app.contratDepuisHoraires(j, [app.horairesJours(j).map((d) => ({ ...d, on: false }))]) === null);
}

// ---------- 4. CYCLE : moyenne, et pas de synchro sur simple activation ----
console.log('\n--- 4. Cycle pluri-hebdomadaire');
{
  const app = makeApp(initialState);
  const avant = en(app, 'lea').heuresSem;
  app.setCycleActif('lea', true);                       // horaires non renseignés
  ok('activer le cycle ne touche pas au contrat (horaires non saisis)',
    en(app, 'lea').heuresSem === avant, en(app, 'lea').heuresSem + ' h');

  const app2 = makeApp(initialState);
  app2.setHoraireJour('lea', 0, { on: true, debut: '08:30', fin: '17:00' }); // renseigne
  app2.setCycleActif('lea', true);
  app2.setState({ cycleSel: 1 });
  app2.setHoraireJour('lea', 0, { on: false });         // semaine 2 : 4 jours
  const l = en(app2, 'lea');
  const moy = (42.5 + 34) / 2;
  ok('heures/semaine = moyenne du cycle', Math.abs(l.heuresSem - moy) < 0.01, l.heuresSem + ' h (attendu ' + moy + ')');
  ok('jours/semaine = moyenne du cycle', l.joursSem === 4.5, l.joursSem + ' j');
  ok('heuresSemRef concorde avec le champ', Math.abs(app2.heuresSemRef(l) - l.heuresSem) < 0.01);
}

// ---------- 5. Écart manuel + bouton de reprise ----------------------------
console.log('\n--- 5. Saisie manuelle divergente puis reprise');
{
  const app = makeApp(initialState);
  app.setHoraireJour('tom', 0, { on: true, debut: '08:30', fin: '17:00' }); // 42,5 h / 5 j
  app.setEnfant('tom', { heuresSem: 42 });                                  // override manuel
  const c = app.contratDepuisHoraires(en(app, 'tom'));
  ok('écart détectable', Math.abs(c.heuresSem - en(app, 'tom').heuresSem) > 0.01,
    'horaires ' + c.heuresSem + ' h vs contrat ' + en(app, 'tom').heuresSem + ' h');
  ok('override respecté par le calcul', app.heuresSemRef(en(app, 'tom')) === 42);
  app.reprendreHoraires('tom');
  ok('bouton de reprise réaligne', en(app, 'tom').heuresSem === 42.5, en(app, 'tom').heuresSem + ' h');
}

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
