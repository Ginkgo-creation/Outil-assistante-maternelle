/**
 * Écran d'accueil du lancement : salutation, prénom de l'assistante maternelle,
 * message positif du jour et illustration tirée au sort.
 *
 * La salutation dépend du contexte :
 *  - première utilisation (pas encore passée par l'accueil) → « Bienvenue » ;
 *  - avant 12 h → « Bonne journée » ;
 *  - sinon → « Bon retour ».
 */

import {
  MESSAGES_ACCUEIL, ILLUSTRATIONS_ACCUEIL, FOND_ACCUEIL, SPLASH_FONDU,
} from '../../data/accueil.js';

export function splashVals(app, base) {
  const { st } = base;
  const nom = (st.amNom || '').trim();
  const heure = new Date().getHours();
  const salutation = !st.onboarded ? 'Bienvenue' : (heure < 12 ? 'Bonne journée' : 'Bon retour');

  return {
    splashOpen: !!st.splash,
    // Le fondu de sortie est piloté par une classe, pas par un style en ligne :
    // il faut une animation CSS (voir styles/global.css).
    splashClass: 'am-splash' + (st.splashLeaving ? ' am-splash-part' : ''),
    splashFonduMs: SPLASH_FONDU,
    splashFond: FOND_ACCUEIL,
    splashSalutation: nom ? salutation + ',' : salutation,
    splashNom: nom,
    splashMessage: MESSAGES_ACCUEIL[st.splashMsg % MESSAGES_ACCUEIL.length] || MESSAGES_ACCUEIL[0],
    splashImage: ILLUSTRATIONS_ACCUEIL[(st.splashImg || 0) % ILLUSTRATIONS_ACCUEIL.length],
    splashDismiss: () => app.dismissSplash(),
  };
}
