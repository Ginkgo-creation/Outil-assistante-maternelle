/**
 * Écran d'accueil du lancement : salutation, prénom de l'assistante maternelle,
 * message positif du jour et petite scène animée.
 *
 * La salutation dépend du contexte :
 *  - première utilisation (pas encore passée par l'accueil) → « Bienvenue » ;
 *  - avant 12 h → « Bonne journée » ;
 *  - sinon → « Bon retour ».
 */

import { MESSAGES_ACCUEIL, SCENE_ACCUEIL, SCENE_ACCUEIL_FOND, SPLASH_FONDU } from '../../data/accueil.js';

export function splashVals(app, base) {
  const { st } = base;
  const nom = (st.amNom || '').trim();
  const heure = new Date().getHours();
  const salutation = !st.onboarded ? 'Bienvenue' : (heure < 12 ? 'Bonne journée' : 'Bon retour');

  // Les tailles sont exprimées en `min(Npx, Mvw)` : sur un écran plus étroit que
  // la référence (390 px), toute la scène rétrécit proportionnellement au lieu
  // de déborder — les rangées sont mesurées en test de 320 à 430 px.
  const REF = 390;
  const taillePx = (t) => 'min(' + t + 'px,' + (Math.round(t / REF * 10000) / 100) + 'vw)';
  const scene = (liste) => liste.map((e) => ({
    emoji: e.emoji,
    style: 'font-size:' + taillePx(e.taille) + ';line-height:1;'
      + 'animation:' + (e.flotte ? 'am-flotte 2.6s' : 'am-rebond 1.5s') + ' ease-in-out ' + e.retard + 's infinite;',
  }));

  return {
    splashOpen: !!st.splash,
    // Le fondu de sortie est piloté par une classe, pas par un style en ligne :
    // il faut une animation CSS (voir styles/global.css).
    splashClass: 'am-splash' + (st.splashLeaving ? ' am-splash-part' : ''),
    splashFonduMs: SPLASH_FONDU,
    splashSalutation: nom ? salutation + ',' : salutation,
    splashNom: nom,
    splashMessage: MESSAGES_ACCUEIL[st.splashMsg % MESSAGES_ACCUEIL.length] || MESSAGES_ACCUEIL[0],
    splashScene: scene(SCENE_ACCUEIL),
    splashSceneFond: scene(SCENE_ACCUEIL_FOND),
    splashDismiss: () => app.dismissSplash(),
  };
}
