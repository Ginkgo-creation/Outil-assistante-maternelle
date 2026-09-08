// Vérifie la synchronisation horaires -> contrat, et surtout qu'AUCUN montant
// ne bouge tant que les horaires ne sont pas touchés.
// Suite purement logique : elle n'ouvre pas de navigateur.
import { SRC } from './lib/env.mjs';
import { creerApp } from './lib/app.mjs';

const { initialState } = await import(SRC + '/data/seed.js');

// Le tarif d'entretien livré par défaut a changé (minimum conventionnel) ; les
// montants de référence de cette suite datent d'avant, d'où l'ancien tarif.
const makeApp = (state) => creerApp(state, (s) => { s.reglages.entretien = 3.5; });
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
  // ⚠️ Les données livrées portent désormais une grille d'horaires, et elle
  // CONCORDE avec le contrat de chaque enfant. Elles n'en avaient pas :
  // `creneauPrevu` retombait alors sur la grille PAR DÉFAUT et la vue journée
  // annonçait « 08:30 → 17:00 » à un enfant dont le contrat disait autre chose
  // (§5.2 quindecies ter). Le texte libre de Tom annonçait même 8h00–16h00,
  // soit 40 h, pour un contrat de 35 h : les données d'exemple se
  // contredisaient elles-mêmes.
  ok('les données livrées ont une grille',
    app.state.enfants.every((c) => app.horairesRenseignes(c)));
  app.state.enfants.forEach((c) => {
    const d = app.contratDepuisHoraires(c);
    ok('grille de ' + c.prenom + ' = son contrat',
      d && d.heuresSem === +c.heuresSem && d.joursSem === +c.joursSem,
      d ? d.heuresSem + ' h / ' + d.joursSem + ' j' : '(aucune)');
  });
  ok('le résumé n\'invente donc rien',
    app.resumeHoraires(en(app, 'tom')).includes('35h00'),
    JSON.stringify(app.resumeHoraires(en(app, 'tom'))));

  // Le cas « grille pas encore saisie » reste à couvrir : on le fabrique.
  const neuf = makeApp(initialState);
  delete en(neuf, 'tom').horairesJours;
  ok('sans grille, les horaires sont dits non renseignés',
    !neuf.horairesRenseignes(en(neuf, 'tom')));
  ok('et le résumé n\'affiche aucun total inventé',
    !neuf.resumeHoraires(en(neuf, 'tom')).includes('42h30'),
    JSON.stringify(neuf.resumeHoraires(en(neuf, 'tom'))));
}

// ---------- 2. SYNCHRONISATION sur modification d'un horaire ----------------
console.log('\n--- 2. Modifier un horaire remplit heures/jours par semaine');
{
  const app = makeApp(initialState);
  // Tom : grille livrée de 5 jours à 7 h (08:00-15:00), soit ses 35 h.
  // On allonge le lundi à 8 h : 35 - 7 + 8 = 36 h.
  app.setHoraireJour('tom', 0, { on: true, debut: '08:00', fin: '16:00' });
  const t = en(app, 'tom');
  ok('horaires toujours renseignés', app.horairesRenseignes(t));
  ok('heures/semaine reprises des horaires', t.heuresSem === 36, t.heuresSem + ' h');
  ok('jours/semaine repris des horaires', t.joursSem === 5, t.joursSem + ' j');
  ok('le salaire suit désormais les horaires',
    Math.abs(app.salaireMensu(t) - 36 * 52 / 12 * app.taux(t)) < 0.005,
    app.salaireMensu(t).toFixed(2) + ' €');

  // On désactive mercredi (7 h) -> 4 jours, 29 h
  app.setHoraireJour('tom', 2, { on: false });
  const t2 = en(app, 'tom');
  ok('désactiver un jour met à jour les deux champs',
    t2.heuresSem === 29 && t2.joursSem === 4, t2.heuresSem + ' h / ' + t2.joursSem + ' j');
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
  // valeur non nulle — un jour de 7h30, la grille livrée de Jade — jamais zéro.
  ok('tous les jours désactivés : le contrat n\'est jamais mis à zéro',
    j.heuresSem === 7.5 && j.joursSem === 1, j.heuresSem + ' h / ' + j.joursSem + ' j');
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
  // Les semaines du cycle sont recopiées depuis la grille : leur moyenne vaut
  // donc exactement la grille, et le contrat ne bouge pas.
  app.setCycleActif('lea', true);
  ok('activer le cycle ne touche pas au contrat',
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
  // Lundi allongé à 8,5 h sur une grille de 7 h : 35 - 7 + 8,5 = 36,5 h
  app.setHoraireJour('tom', 0, { on: true, debut: '08:30', fin: '17:00' });
  app.setEnfant('tom', { heuresSem: 42 });                                  // override manuel
  const c = app.contratDepuisHoraires(en(app, 'tom'));
  ok('écart détectable', Math.abs(c.heuresSem - en(app, 'tom').heuresSem) > 0.01,
    'horaires ' + c.heuresSem + ' h vs contrat ' + en(app, 'tom').heuresSem + ' h');
  ok('override respecté par le calcul', app.heuresSemRef(en(app, 'tom')) === 42);
  app.reprendreHoraires('tom');
  ok('bouton de reprise réaligne', en(app, 'tom').heuresSem === 36.5, en(app, 'tom').heuresSem + ' h');
}

console.log('\n' + (ko === 0 ? 'Toutes les vérifications passent.' : ko + ' vérification(s) en échec.'));
process.exit(ko ? 1 : 0);
