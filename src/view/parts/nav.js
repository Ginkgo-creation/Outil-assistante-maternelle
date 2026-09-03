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
    navDashColor: navColor('dashboard'),
    navSaisieColor: navColor('saisie'),
    navEnfantsColor: (screen === 'enfants' || screen === 'fiche') ? ACT : INACT,
    navRecapColor: (screen === 'recapHome' || screen === 'recap' || screen === 'pajemploi' || screen === 'conges'
      || screen === 'regularisation') ? ACT : INACT,
    navObsColor: navColor('observations'),
    navReglColor: navColor('reglages'),
  };
}
