/**
 * Écran d'accueil du lancement (« splash »).
 *
 * Cycle de vie : `state.splash` est vrai au montage, puis
 *   SPLASH_DUREE - SPLASH_FONDU  ->  `splashLeaving` (déclenche le fondu CSS)
 *   SPLASH_DUREE                 ->  `splash: false` (l'écran est retiré)
 * Un appui n'importe où sur l'écran suit le même chemin, pour que le fondu ait
 * lieu aussi quand l'utilisatrice l'écourte.
 *
 * Le message positif est tiré au sort ICI, une seule fois, et son index est
 * rangé dans l'état : le modèle de vue étant recalculé à chaque rendu, un
 * `Math.random()` là-bas ferait changer le message plusieurs fois par seconde.
 */

import { ILLUSTRATIONS_ACCUEIL, SPLASH_DUREE, SPLASH_FONDU } from '../data/accueil.js';

export default {
  startSplash() {
    this.setState({
      splash: true,
      splashLeaving: false,
      // Message ET illustration sont tirés au sort ici, une seule fois, pour la
      // même raison : le modèle de vue est recalculé à chaque rendu.
      // Sur l’assortiment du thème, messages de saison compris (§5.12).
      splashMsg: Math.floor(Math.random() * this.messagesAccueil().length),
      splashImg: Math.floor(Math.random() * ILLUSTRATIONS_ACCUEIL.length),
    });
    this._splashT1 = setTimeout(() => this.setState({ splashLeaving: true }), Math.max(0, SPLASH_DUREE - SPLASH_FONDU));
    this._splashT2 = setTimeout(() => this.setState({ splash: false }), SPLASH_DUREE);
  },

  // Appui sur l'écran : on écourte, en gardant le fondu.
  dismissSplash() {
    if (!this.state.splash || this.state.splashLeaving) return;
    clearTimeout(this._splashT1);
    clearTimeout(this._splashT2);
    this.setState({ splashLeaving: true });
    this._splashT2 = setTimeout(() => this.setState({ splash: false }), SPLASH_FONDU);
  },

  teardownSplash() {
    clearTimeout(this._splashT1);
    clearTimeout(this._splashT2);
  },
};
