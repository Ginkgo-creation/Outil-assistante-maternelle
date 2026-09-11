/**
 * La forme de l'application : téléphone ou ordinateur.
 *
 * Voir `src/data/affichage.js` pour les seuils et §5.15 pour le raisonnement
 * d'ensemble. Ce module ne fait que trois choses : résoudre le réglage en une
 * forme, surveiller la fenêtre, et enregistrer le choix.
 *
 * ⚠️ **Aucun montant ne dépend de quoi que ce soit d'ici.** C'est une
 * disposition d'écran, rien d'autre — une suite le vérifie au centime en
 * comparant les deux formes.
 *
 * ⚠️ **Ce que la fenêtre mesure ne vit PAS dans l'état React**, mais dans
 * `this._largeurPC` et `this._railLarge`. Même raison que le tampon de saisie
 * numérique (§5.4) et la pile d'annulation (§5.2 octodecies) : c'est une
 * propriété de l'appareil et de l'instant, pas une donnée. Rangé dans l'état,
 * cela partirait dans le fichier de sauvegarde et provoquerait une écriture
 * dans le `localStorage` à chaque redimensionnement de la fenêtre.
 */

import {
  AFFICHAGE_AUTO, AFFICHAGE_PC, AFFICHAGE_TELEPHONE,
  REQUETE_PC, REQUETE_RAIL_LARGE,
} from '../data/affichage.js';

/** Interroge une requête média, en se taisant hors navigateur. */
function media(requete) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try { return window.matchMedia(requete); } catch (e) { return null; }
}

export default {
  /**
   * Le réglage tel que l'utilisatrice l'a laissé.
   *
   * Un code inconnu retombe sur l'automatique plutôt que sur une page blanche :
   * une forme retirée d'une version à l'autre ne doit rien casser (même règle
   * que les thèmes, §5.12).
   */
  affichageChoisi() {
    const c = this.state.affichage;
    return (c === AFFICHAGE_TELEPHONE || c === AFFICHAGE_PC) ? c : AFFICHAGE_AUTO;
  },

  /** Ce que la fenêtre dit, indépendamment du réglage. */
  affichageDetecte() {
    if (this._largeurPC === undefined) {
      const mq = media(REQUETE_PC);
      this._largeurPC = mq ? mq.matches : false;
    }
    return this._largeurPC ? AFFICHAGE_PC : AFFICHAGE_TELEPHONE;
  },

  /** La forme réellement appliquée : le réglage, ou la fenêtre s'il est sur auto. */
  affichage() {
    const c = this.affichageChoisi();
    return c === AFFICHAGE_AUTO ? this.affichageDetecte() : c;
  },

  /** Raccourci de lecture, utilisé partout dans le modèle de vue. */
  estPC() {
    return this.affichage() === AFFICHAGE_PC;
  },

  /**
   * La barre latérale a-t-elle la place d'afficher ses libellés ?
   *
   * Ne se pose que sur la forme ordinateur. En automatique la réponse est
   * toujours oui, le seuil de détection étant plus haut que celui-ci ; elle
   * compte quand la forme est imposée sur une fenêtre étroite.
   */
  railLarge() {
    if (this._railLarge === undefined) {
      const mq = media(REQUETE_RAIL_LARGE);
      this._railLarge = mq ? mq.matches : true;
    }
    return this._railLarge;
  },

  setAffichage(code) {
    this.setState({ affichage: code });
  },

  /**
   * Suit la fenêtre.
   *
   * ⚠️ On écoute les REQUÊTES MÉDIA, pas `resize`. Une requête ne prévient
   * qu'au franchissement du seuil : tirer le bord d'une fenêtre déclenche un
   * rendu, pas deux cents. Aucun étranglement à écrire.
   *
   * `forceUpdate` plutôt que `setState` : rien n'a changé dans l'état, donc
   * `saveToStorage` s'arrête d'emblée (il compare les références) et le
   * défilement n'est pas remis en haut (§5.6 ter). Redimensionner une fenêtre
   * ne doit ni écrire dans le `localStorage`, ni faire perdre sa place.
   */
  surveillerAffichage() {
    const brancher = (requete, champ) => {
      const mq = media(requete);
      if (!mq) return null;
      this[champ] = mq.matches;
      const suivre = (e) => {
        if (this[champ] === e.matches) return;
        this[champ] = e.matches;
        this.forceUpdate();
      };
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', suivre);
      else if (typeof mq.addListener === 'function') mq.addListener(suivre);
      else return null;
      return { mq, suivre };
    };
    this._veilleAffichage = [
      brancher(REQUETE_PC, '_largeurPC'),
      brancher(REQUETE_RAIL_LARGE, '_railLarge'),
    ].filter(Boolean);
  },

  teardownAffichage() {
    (this._veilleAffichage || []).forEach(({ mq, suivre }) => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', suivre);
      else if (typeof mq.removeListener === 'function') mq.removeListener(suivre);
    });
    this._veilleAffichage = [];
  },
};
