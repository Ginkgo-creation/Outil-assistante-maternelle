/**
 * Identité professionnelle de l'assistante maternelle : agrément, assurance,
 * coordonnées.
 *
 * Ces données n'existaient pas : l'application connaissait le prénom de
 * l'utilisatrice (`amNom`) et rien d'autre. Le contrat de travail les exige
 * toutes — numéro d'agrément, assurance responsabilité civile professionnelle,
 * adresse complète — et le suivi des échéances en a besoin aussi.
 *
 * Elles vivent à la racine de l'état, à côté de `amNom`, parce qu'elles
 * décrivent la professionnelle et non un enfant ni un tarif :
 *
 *   state.amNom          prénom, déjà là (salutation de l'écran d'accueil)
 *   state.amNomFamille   nom de famille
 *   state.amAdresse      adresse complète, sur plusieurs lignes
 *   state.amTelephone, state.amEmail
 *   state.amAgrement  = { numero, delivrePar, obtenu, validiteFin, capacite }
 *   state.amAssurance = { compagnie, police, validiteFin }
 *
 * ⚠️ Aucune de ces données n'entre dans un calcul de paie. Elles ne servent
 * qu'aux documents et aux rappels d'échéance.
 */

export default {
  /** Le nom complet, tel qu'il figure sur un contrat. */
  amNomComplet() {
    return [(this.state.amNom || '').trim(), (this.state.amNomFamille || '').trim()]
      .filter(Boolean).join(' ');
  },

  /** L'agrément, toujours sous forme d'objet pour éviter les tests partout. */
  agrement() {
    const a = this.state.amAgrement || {};
    return {
      numero: a.numero || '',
      delivrePar: a.delivrePar || '',
      obtenu: a.obtenu || '',
      validiteFin: a.validiteFin || '',
      capacite: a.capacite || '',
    };
  },

  /** L'assurance responsabilité civile professionnelle. */
  assurance() {
    const a = this.state.amAssurance || {};
    return {
      compagnie: a.compagnie || '',
      police: a.police || '',
      validiteFin: a.validiteFin || '',
    };
  },

  setAgrement(champ, valeur) {
    this.setState({ amAgrement: { ...this.agrement(), [champ]: valeur } });
  },

  setAssurance(champ, valeur) {
    this.setState({ amAssurance: { ...this.assurance(), [champ]: valeur } });
  },

  /**
   * Jours restants avant une échéance au format `JJ/MM/AAAA`.
   * `null` si la date n'est pas exploitable — on ne devine pas.
   */
  joursAvant(dateFr) {
    const d = this.parseDateFR(dateFr);
    if (!d) return null;
    const auj = new Date();
    const zero = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    return Math.round((d.getTime() - zero.getTime()) / 86400000);
  },

  /**
   * Les enfants comptés dans la capacité d'agrément : ceux dont le contrat
   * court aujourd'hui. Un contrat terminé ne prend plus de place.
   */
  enfantsEnCours(aujourdhui = new Date()) {
    const zero = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
    return (this.state.enfants || []).filter((en) => {
      const debut = this.parseDateFR(en.debutContrat);
      const fin = this.parseDateFR(en.finContrat);
      if (debut && debut > zero) return false;
      if (fin && fin < zero) return false;
      return true;
    });
  },

  /**
   * La capacité d'agrément est-elle dépassée ?
   *
   * Sans capacité renseignée on ne dit rien : inventer un plafond serait pire
   * que de se taire, l'agrément fixe un nombre propre à chaque professionnelle.
   */
  bilanCapacite() {
    const capacite = +this.agrement().capacite || 0;
    const enCours = this.enfantsEnCours().length;
    return {
      capacite,
      enCours,
      connue: capacite > 0,
      depassee: capacite > 0 && enCours > capacite,
      reste: capacite > 0 ? Math.max(0, capacite - enCours) : null,
    };
  },
};
