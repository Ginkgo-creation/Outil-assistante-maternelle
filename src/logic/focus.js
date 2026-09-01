/**
 * Amener l'utilisatrice à un endroit précis d'un autre écran.
 *
 * Cas d'usage : depuis le cahier de vie, « Ouvrir la fiche de l'enfant » doit
 * conduire à la ligne « Autorisation photo », pas seulement en haut d'une fiche
 * de six écrans de long où il faut ensuite la chercher.
 *
 * Deux temps, imposés par React :
 *  1. `allerVers(ecran, ancre)` change d'écran ; le rendu n'a pas encore eu lieu,
 *     l'élément visé n'existe donc pas dans le document ;
 *  2. le composant appelle `signalerAncre(el)` via une `ref` quand il est monté.
 *     C'est à ce moment qu'on fait défiler et qu'on allume le surlignage.
 *
 * Le surlignage s'éteint tout seul : il attire l'œil sans rester en travers.
 */

const DUREE_SURLIGNAGE = 2600;

export default {
  allerVers(ecran, ancre) {
    this._ancreAttendue = ancre;
    this.setState({ screen: ecran, ancre });
  },

  /** Appelé par le composant cible, via `ref`, quand il apparaît. */
  signalerAncre(el, nom) {
    if (!el || this._ancreAttendue !== nom) return;
    this._ancreAttendue = null;
    // Un temps de repos avant de faire défiler : la mise en page de l'écran
    // qui vient d'apparaître doit être stabilisée, sinon la position visée
    // change juste après le défilement.
    clearTimeout(this._ancreT);
    this._ancreT = setTimeout(() => {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (e) {
        el.scrollIntoView();
      }
    }, 60);
    // On éteint le surlignage sans repasser par l'état de l'écran courant :
    // l'utilisatrice a pu changer d'écran entre-temps.
    clearTimeout(this._surlignageT);
    this._surlignageT = setTimeout(() => {
      if (this.state.ancre === nom) this.setState({ ancre: null });
    }, DUREE_SURLIGNAGE);
  },

  teardownAncre() {
    clearTimeout(this._ancreT);
    clearTimeout(this._surlignageT);
  },
};
