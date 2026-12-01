/**
 * Indemnité d'entretien : minimum légal et mode de calcul.
 *
 * La convention collective fixe l'indemnité à au moins 90 % du minimum garanti
 * pour une journée d'accueil de neuf heures, à proratiser sur la durée réelle,
 * sans jamais descendre sous un plancher par journée. Au 1ᵉʳ juin 2026, cela
 * donne 0,435 € par heure, un minimum de 3,92 € pour neuf heures, et un
 * plancher de 2,65 € par journée.
 * Au 1ᵉʳ décembre 2026 (MG 4,39 €) : 0,439 € par heure, 3,96 € pour neuf heures.
 *
 *     minimum de la journée = max(plancher, heures d'accueil × taux horaire)
 *
 * ⚠️ Deux choses distinctes, à ne pas confondre en lisant ce fichier :
 *
 *  1. **L'AVERTISSEMENT** est toujours actif. Il compare le tarif saisi au
 *     minimum du moment et le signale s'il est en dessous. Il ne change aucun
 *     montant : c'est de l'information, elle ne peut pas nuire.
 *
 *  2. **LE MODE HORAIRE** est un choix, désactivé par défaut
 *     (`optionsJours.entretienHoraire`). Il fait suivre l'indemnité à la durée
 *     réelle de chaque journée au lieu d'appliquer un forfait. Il CHANGE les
 *     montants : il ne s'active donc que si l'utilisatrice le demande, comme
 *     les autres ajustements des natures de jours (voir §5.1 de CLAUDE.md).
 *
 * Le tarif d'entretien est une clause du contrat, négociée avec les parents.
 * L'application ne peut pas la corriger d'autorité — elle prévient, propose de
 * l'aligner en un geste, et laisse le dernier mot.
 */

import {
  baremeCourant, PART_MG_ENTRETIEN, HEURES_JOURNEE_REFERENCE, PLANCHER_ENTRETIEN_JOUR,
} from '../data/baremes.js';

export default {
  /** Le barème en vigueur aujourd'hui. */
  /**
   * Le barème en vigueur AUJOURD'HUI. La date passe par `aujourdhuiISO()` —
   * l'heure locale (§5.2 undecies) — pour qu'un test puisse la fixer : sans
   * cela, une suite qui vérifie un minimum échouerait le jour d'une
   * revalorisation, sans que rien ne soit cassé.
   */
  bareme() {
    const [y, m, j] = this.aujourdhuiISO().split('-').map(Number);
    return baremeCourant(new Date(y, m - 1, j));
  },

  /** Taux horaire minimum d'entretien : 90 % du MG ramené à l'heure. */
  tauxEntretienMini() {
    return (this.bareme().minimumGaranti * PART_MG_ENTRETIEN) / HEURES_JOURNEE_REFERENCE;
  },

  /**
   * Minimum arrondi au centime SUPÉRIEUR.
   *
   * C'est la convention retenue par la branche : 0,435 × 9 = 3,915 est publié
   * comme 3,92 €, et non 3,91 €. Arrondir vers le haut évite en plus d'annoncer
   * comme conforme un tarif inférieur d'un centime au minimum.
   */
  arrondiEntretien(v) { return Math.ceil((v - 1e-9) * 100) / 100; },

  /** Minimum pour une journée d'accueil de référence (neuf heures) : 3,92 €. */
  entretienMiniJourneeReference() {
    return this.arrondiEntretien(this.tauxEntretienMini() * HEURES_JOURNEE_REFERENCE);
  },

  /**
   * Minimum pour une journée d'une durée donnée. Le plancher s'applique aux
   * journées courtes : en dessous d'environ six heures, c'est lui qui gagne.
   */
  entretienMiniPourHeures(heures) {
    const h = +heures || 0;
    if (h <= 0) return 0;
    return this.arrondiEntretien(Math.max(PLANCHER_ENTRETIEN_JOUR, h * this.tauxEntretienMini()));
  },

  /**
   * Durée moyenne d'une journée d'accueil au contrat, qui sert de référence
   * pour comparer le forfait de l'enfant au minimum. Sans horaires ni contrat
   * exploitable, on retombe sur la journée de référence de neuf heures — la
   * comparaison est alors la plus exigeante, ce qui est le bon sens ici.
   */
  heuresJourContrat(en) {
    const jours = +(en && en.joursSem) || 0;
    const heures = this.heuresSemRef(en) || 0;
    if (jours > 0 && heures > 0) return heures / jours;
    return HEURES_JOURNEE_REFERENCE;
  },

  /**
   * L'indemnité d'entretien de cet enfant est-elle sous le minimum ?
   * Renvoie toujours un objet : `sous` dit s'il faut avertir.
   */
  bilanEntretien(en) {
    const paye = this.p(en, 'entretien');
    const heuresJour = this.heuresJourContrat(en);
    const mini = this.entretienMiniPourHeures(heuresJour);
    return {
      paye,
      mini,
      heuresJour,
      manque: Math.max(0, mini - paye),
      sous: paye < mini - 0.005,
      plancherApplique: heuresJour * this.tauxEntretienMini() < PLANCHER_ENTRETIEN_JOUR,
      bareme: this.bareme(),
    };
  },

  /** Les enfants dont le tarif d'entretien est sous le minimum. */
  enfantsEntretienSousMini() {
    return (this.state.enfants || []).filter((en) => this.bilanEntretien(en).sous);
  },

  /** Le mode horaire est-il actif ? Désactivé par défaut. */
  entretienHoraireActif() {
    return !!(this.state.optionsJours || {}).entretienHoraire;
  },

  basculerEntretienHoraire() {
    const o = { ...(this.state.optionsJours || {}) };
    o.entretienHoraire = !o.entretienHoraire;
    this.setState({ optionsJours: o });
  },

  /**
   * Indemnité d'entretien du mois.
   *
   * En mode forfait (par défaut) : tarif × nombre de journées d'accueil, ce
   * qu'a toujours fait l'application. En mode horaire : chaque journée est
   * calculée sur sa durée réelle, avec le plancher.
   */
  entretienMois(en, weeks) {
    const tarif = this.p(en, 'entretien');
    if (!this.entretienHoraireActif()) {
      let jp = 0;
      (weeks || []).forEach((w) => (w.days || []).forEach((h) => { if ((+h || 0) > 0) jp++; }));
      return tarif * jp;
    }
    // Au réel : le tarif saisi est ramené à l'heure sur la journée de
    // référence, puis appliqué à la durée de chaque journée. Le plancher
    // conventionnel vaut aussi ici : une journée d'accueil courte ne descend
    // pas en dessous.
    const tauxHeure = tarif / HEURES_JOURNEE_REFERENCE;
    let total = 0;
    (weeks || []).forEach((w) => (w.days || []).forEach((h) => {
      const heures = +h || 0;
      if (heures > 0) total += Math.max(PLANCHER_ENTRETIEN_JOUR, heures * tauxHeure);
    }));
    return total;
  },

  /** Aligne le tarif d'entretien sur le minimum : Réglages ou enfant. */
  alignerEntretien(idEnfant) {
    if (!idEnfant) {
      // Dans les Réglages, la référence est la journée de neuf heures.
      const v = this.entretienMiniJourneeReference();
      this.setReglage('entretien', v);
      return v;
    }
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant);
    if (!en) return null;
    const b = this.bilanEntretien(en);
    const v = b.mini;
    this.setPaieKey(idEnfant, 'entretien', v);
    return v;
  },
};
