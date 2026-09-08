/**
 * Navigation : écran courant et couleurs de la barre du bas.
 *
 * `state.screen` est la seule source de vérité de l'écran affiché. Les
 * booléens `isXxx` pilotent l'affichage dans Shell.jsx ; les couleurs
 * `navXxxColor` l'onglet actif. Deux onglets couvrent plusieurs écrans :
 * « Enfants » reste actif sur la fiche, « Récap » sur le sommaire, le récap
 * annuel, Pajemploi, les congés payés et la régularisation annuelle.
 */

export function navVals(app, base) {
  const { st, screen, ACT, INACT } = base;
  // ---- nav colors ----
  const navColor = (s) => (screen === s ? ACT : INACT);

  // ---- veille sur les données (logic/veille.js) ----
  // Trois bandeaux, du plus grave au plus anodin, affichés au-dessus de
  // l'écran courant par Shell.jsx. Aucun ne change un montant.
  const stockageKo = app.stockageEnPanne();
  // Seule la panne de stockage suit l'utilisatrice partout : elle peut lui
  // coûter son mois. Les deux autres attendent l'accueil, sans quoi ils
  // seraient partout et ne seraient plus lus nulle part.
  const surAccueil = screen === 'dashboard';
  const conseilAccueil = surAccueil && app.conseillerEcranAccueil();
  const rappelSauvegarde = surAccueil && !stockageKo && app.rappelerSauvegarde();

  // ---- annuler la dernière action (logic/annuler.js) ----
  // Ne s'affiche que sur l'écran où l'action a eu lieu, et disparaît dès qu'une
  // autre écriture a lieu : on annule ce qu'on vient de faire, rien d'autre.
  const annul = app.annulable();

  return {
    isSaisie: screen === 'saisie',
    isDashboard: screen === 'dashboard',
    isEnfants: screen === 'enfants',
    isFiche: screen === 'fiche',
    isReglages: screen === 'reglages',
    isRecapHome: screen === 'recapHome',
    navRecapHome: () => app.setState({ screen: 'recapHome' }),
    navRecapMensuel: () => app.setState({ screen: 'recap' }),
    isRecap: screen === 'recap',
    isObservations: screen === 'observations',
    // nav
    navDashboard: () => app.setState({ screen: 'dashboard' }),
    navSaisie: () => app.setState({ screen: 'saisie' }),
    navEnfants: () => app.setState({ screen: 'enfants' }),
    navRecap: () => app.setState({ screen: 'recapHome' }),
    navObservations: () => app.setState({ screen: 'observations' }),
    navReglages: () => app.setState({ screen: 'reglages' }),
    navDashColor: (screen === 'dashboard' || screen === 'journee' || screen === 'planning'
      || screen === 'rappels')
      ? ACT : INACT,
    navSaisieColor: navColor('saisie'),
    navEnfantsColor: (screen === 'enfants' || screen === 'fiche') ? ACT : INACT,
    navRecapColor: (screen === 'recapHome' || screen === 'recap' || screen === 'pajemploi' || screen === 'conges'
      || screen === 'regularisation' || screen === 'impots') ? ACT : INACT,
    navObsColor: navColor('observations'),
    navReglColor: (screen === 'reglages' || screen === 'guide') ? ACT : INACT,

    // --- bandeaux de veille ---
    // 1. L'écriture a échoué : c'est le seul cas où l'utilisatrice risque
    // de perdre son travail sans le voir. Le bandeau ne se ferme pas.
    veilleStockageKo: stockageKo,
    veilleStockageTexte: 'Cet appareil refuse d’enregistrer vos données. Ce que vous saisissez'
      + ' maintenant sera perdu au prochain rechargement. Téléchargez une sauvegarde tout de'
      + ' suite, puis fermez la navigation privée ou libérez de l’espace.',
    veilleStockageAction: () => app.doBackup(),
    // 2. Safari purge le stockage des sites non ajoutés à l'écran d'accueil.
    veilleAccueil: conseilAccueil,
    veilleAccueilTexte: 'Ajoutez Doudou à votre écran d’accueil : appuyez sur Partager, puis'
      + ' « Sur l’écran d’accueil ». Sans cela, iPhone efface vos données après environ une'
      + ' semaine sans ouvrir l’application.',
    veilleAccueilFermer: () => app.masquerConseilAccueil(),
    // 3. Rappel de sauvegarde, une fois passé le délai.
    veilleSauvegarde: rappelSauvegarde,
    veilleSauvegardeTexte: app.libelleDerniereSauvegarde()
      + ' Téléchargez-en une : si ce téléphone est perdu ou vidé, il n’y a pas d’autre copie.',
    // Le rappel des 21 jours passe par le PARTAGE : c'est là que la friction
    // compte. Il retombe de lui-même sur le téléchargement là où le partage
    // n'existe pas. Le bandeau de panne de stockage, lui, garde le
    // téléchargement : c'est le chemin le plus sûr quand l'appareil va déjà mal.
    veilleSauvegardeAction: () => app.partagerSauvegarde(),
    veilleAucun: !stockageKo && !conseilAccueil && !rappelSauvegarde,

    // --- annuler ---
    annulerShow: !!annul,
    annulerTexte: annul ? annul.libelle : '',
    annulerAction: () => app.annuler(),
  };
}
