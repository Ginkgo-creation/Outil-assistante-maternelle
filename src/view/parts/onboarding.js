/**
 * Premier lancement et état global de la base.
 *
 * `showOnboarding` s'affiche tant que `state.onboarded` est faux. Deux entrées
 * possibles : « Découvrir avec des exemples » (garde les données de démo) ou
 * « Démarrer à vide » (efface tout et va sur l'écran Enfants).
 */

export function onboardingVals(app, base) {
  const { st } = base;
  return {
    showOnboarding: !st.onboarded,
    showDemoBadge: st.isDemo === true,
    hasChildren: st.enfants.length > 0,
    onboardEmpty: () => app.startEmpty(),
    onboardDemo: () => app.startDemo(),
    repartirZero: () => app.repartirZero(),
  };
}
