/**
 * Les mois non soldés.
 *
 * L'application enregistrait déjà les encaissements (`state.paye`, saisis sur
 * la fiche sous « Reste à payer ») et connaissait le jour de paiement convenu
 * (`en.jourPaiement`, imprimé par le projet de contrat, §5.2 quaterdecies).
 * Rien ne rapprochait les deux : personne ne disait qu'un mois passé n'avait
 * pas été réglé. C'était le seul risque financier direct que l'application ne
 * couvrait pas.
 *
 * ⚠️ **On ne réclame rien à qui ne note pas ses encaissements.** C'est la
 * garde qui rend ce rappel supportable. Une utilisatrice qui ne se sert pas du
 * champ « payé » verrait sinon *tous* ses mois signalés comme impayés, en
 * permanence : elle apprendrait à ignorer les rappels, et le jour où l'un
 * d'eux compte vraiment il ne serait plus lu (§5.2 septdecies, §5.2 bis).
 * `suitLesPaiements` exige donc au moins un encaissement noté pour cet enfant.
 *
 * ⚠️ **On n'invente aucune date d'échéance.** Sans jour de paiement renseigné,
 * le mois qui vient de s'achever n'est **pas** réclamé : on ne sait pas quand
 * il devait être réglé. On attend qu'il ait un mois entier de retard. Le
 * projet de contrat propose « 18 » comme exemple — c'est un exemple, pas une
 * donnée, et il n'a pas à devenir une échéance.
 *
 * ⚠️ **L'application ne sait pas si l'argent est arrivé**, seulement ce qui a
 * été noté. Les libellés le disent : ils invitent à noter l'encaissement s'il
 * a été reçu, avant de suggérer de relancer. Accuser des parents à tort sur la
 * foi d'un champ oublié serait le pire service à rendre.
 */

import { MONTHS_FULL } from '../lib/format.js';

/**
 * Tolérance, en euros. La même que la fiche, qui affiche « Solde réglé » en
 * dessous de ce seuil : une seule définition de « soldé » dans l'application.
 */
export const SEUIL_IMPAYE = 0.5;

/** On ne remonte pas au-delà d'un an : au-delà, ce n'est plus un rappel. */
export const MOIS_REGARDES = 12;

/** « 2026-03 » → « mars 2026 ». */
function moisCourt(mk) {
  const [y, m] = String(mk).split('-').map(Number);
  return (MONTHS_FULL[m - 1] || '').toLowerCase() + ' ' + y;
}

export default {
  /**
   * Le jour de paiement convenu, entre 1 et 31, ou `null`.
   * Le champ est libre : on en extrait le premier nombre plausible.
   */
  jourPaiementDe(en) {
    const m = String((en && en.jourPaiement) || '').match(/\d{1,2}/);
    if (!m) return null;
    const j = +m[0];
    return (j >= 1 && j <= 31) ? j : null;
  },

  /**
   * Cette utilisatrice note-t-elle les encaissements de cet enfant ?
   * Sans un seul montant noté, on ne peut pas conclure à un impayé.
   */
  suitLesPaiements(idEnfant) {
    const p = (this.state.paye || {})[idEnfant];
    return !!p && Object.keys(p).some((mk) => +p[mk] > 0);
  },

  /** Le mois en cours, en heure LOCALE (§5.2 undecies). */
  moisCourant() { return this.aujourdhuiISO().slice(0, 7); },

  /**
   * Les mois clos et non soldés d'un enfant, du plus ancien au plus récent.
   *
   * Un mois n'est examiné que s'il a été « saisi » au sens de `recapData` et
   * d'`aggAnnee` (§5.9) : des heures y figurent, ou un encaissement y a été
   * noté. Une seule définition dans toute l'application.
   */
  impayesEnfant(en) {
    const vide = { mois: [], reste: 0, nb: 0 };
    if (!en || !this.suitLesPaiements(en.id)) return vide;
    const jourPaie = this.jourPaiementDe(en);
    const aujourdhui = +this.aujourdhuiISO().slice(8, 10);
    const courant = this.moisCourant();
    const mois = [];
    for (let recul = 1; recul <= MOIS_REGARDES; recul++) {
      const mk = this.shiftMonth(courant, -recul);
      if (!this.monthHasData(en.id, mk) && !(this.paidAmount(en.id, mk) > 0)) continue;
      // Le mois qui vient de s'achever n'est en retard que si le jour de
      // paiement convenu est passé. Sans jour convenu, on ne réclame pas.
      if (recul === 1 && (jourPaie === null || aujourdhui <= jourPaie)) continue;
      const du = this.payBreakdown(en, mk).total;
      const paye = this.paidAmount(en.id, mk);
      const reste = du - paye;
      if (reste <= SEUIL_IMPAYE) continue;
      mois.push({ mk, libelle: moisCourt(mk), du, paye, reste, recul });
    }
    mois.reverse();
    return {
      mois,
      nb: mois.length,
      reste: mois.reduce((a, m) => a + m.reste, 0),
      // Le plus ancien : c'est celui vers lequel renvoyer.
      premier: mois[0] || null,
    };
  },

  /**
   * Tous les enfants qui ont au moins un mois non soldé, le plus gros reste
   * en tête — c'est celui qui pèse le plus.
   */
  impayes() {
    // ⚠️ Jamais en mode démo. Les données d'exemple portent de vrais mois non
    // soldés — c'est ce qui les rend réalistes — mais ce n'est l'argent de
    // personne. Trois bandeaux rouges à la première ouverture apprendraient
    // tout de suite à ignorer les rappels. Même garde que le rappel de
    // sauvegarde (§5.2 bis).
    if (this.state.isDemo) return [];
    return (this.state.enfants || [])
      .map((en) => ({ enfant: en, ...this.impayesEnfant(en) }))
      .filter((x) => x.nb > 0)
      .sort((a, b) => b.reste - a.reste);
  },
};
