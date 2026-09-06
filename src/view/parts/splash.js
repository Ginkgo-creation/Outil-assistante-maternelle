/**
 * Écran d'accueil du lancement : salutation, prénom de l'assistante maternelle,
 * message positif du jour et illustration tirée au sort.
 *
 * La salutation dépend du contexte :
 *  - première utilisation (pas encore passée par l'accueil) → « Bienvenue » ;
 *  - avant 12 h → « Bonne journée » ;
 *  - sinon → « Bon retour ».
 */

import { ILLUSTRATIONS_ACCUEIL, SPLASH_FONDU } from '../../data/accueil.js';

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
    // La teinte vient du thème (§5.12). Hors saison, c'est celle d'origine.
    splashFond: app.theme().fondAccueil,
    splashSalutation: nom ? salutation + ',' : salutation,
    splashNom: nom,
    // ⚠️ Le tirage se fait sur le MÊME assortiment que dans `startSplash` :
    // les messages de saison s'ajoutent aux messages généraux, et l'index
    // rangé dans l'état doit porter sur la liste complète, sinon les messages
    // de saison ne sortiraient jamais.
    splashMessage: (() => {
      const pool = app.messagesAccueil();
      return pool[st.splashMsg % pool.length] || pool[0];
    })(),
    splashImage: ILLUSTRATIONS_ACCUEIL[(st.splashImg || 0) % ILLUSTRATIONS_ACCUEIL.length],
    splashDismiss: () => app.dismissSplash(),
  };
}
