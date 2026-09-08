/**
 * Le guide : navigation et repli des sections.
 *
 * Le contenu est dans `src/data/guide.js`, les valeurs dans
 * `src/view/parts/guide.js`. Ce module ne fait que l'ouverture et le repli —
 * il n'y a rien à calculer ici, et rien à enregistrer d'autre.
 *
 * L'écran est atteint depuis le bas des Réglages : c'est un endroit discret,
 * qu'on trouve quand on le cherche, et qui ne s'impose pas à chaque ouverture.
 */

import { SECTIONS_GUIDE } from '../data/guide.js';

const PAR_DEFAUT = SECTIONS_GUIDE.reduce((o, s) => {
  o[s.cle] = !!s.ouvertParDefaut;
  return o;
}, {});

export default {
  /**
   * Une section du guide est-elle dépliée ?
   *
   * Même principe que la fiche enfant (§5.2 decies) : un choix de
   * l'utilisatrice prime, sinon on applique le défaut. Seule la première
   * section est ouverte au départ — quinze sections dépliées feraient une page
   * qu'on ne parcourt pas.
   */
  sectionGuideOuverte(cle) {
    const s = this.state.guideSections || {};
    if (Object.prototype.hasOwnProperty.call(s, cle)) return !!s[cle];
    return !!PAR_DEFAUT[cle];
  },

  /**
   * Ouvrir amène la section sous les yeux (§5.6 quinquies) ; replier ne bouge
   * rien — il n'y a plus rien à montrer.
   */
  basculerSectionGuide(cle) {
    const s = { ...(this.state.guideSections || {}) };
    s[cle] = !this.sectionGuideOuverte(cle);
    this.setState({ guideSections: s }, () => { if (s[cle]) this.montrerSection(cle); });
  },

  /** Tout déplier / tout replier : utile avant d'imprimer ou de chercher. */
  toutDeplierGuide(ouvrir) {
    const s = {};
    SECTIONS_GUIDE.forEach((sec) => { s[sec.cle] = !!ouvrir; });
    this.setState({ guideSections: s });
  },

  /** Combien de sections sont ouvertes — pour savoir quel bouton proposer. */
  sectionsGuideOuvertes() {
    return SECTIONS_GUIDE.filter((s) => this.sectionGuideOuverte(s.cle)).length;
  },
};
