/**
 * Déduction forfaitaire de l'impôt sur le revenu — art. 80 sexies du CGI.
 *
 * L'assistante maternelle ne déclare pas ce qu'elle a perçu : elle déclare la
 * différence entre les sommes reçues et une déduction forfaitaire assise sur le
 * SMIC horaire et le nombre de journées de garde, enfant par enfant.
 *
 *     à déclarer = sommes reçues − (part × SMIC horaire × jours × par enfant)
 *
 * Ce calcul est fastidieux à la main — il demande de compter les journées de
 * garde de chaque enfant sur l'année — et l'application détient déjà chacune
 * d'elles. C'est probablement le plus grand service qu'elle puisse rendre pour
 * le moins de code.
 *
 * ⚠️ **Trois règles à ne pas perdre.**
 *
 *  1. **La part est de 3 fois le SMIC horaire par jour et par enfant**, portée
 *     à 4 pour un enfant ouvrant droit à la majoration de salaire du code de
 *     l'action sociale (handicap, maladie, inaptitude) — `enfant.majorationHandicap`.
 *  2. **La déduction ne peut pas dépasser les sommes reçues.** Le revenu
 *     déclaré ne devient jamais négatif ; l'article le dit explicitement.
 *  3. **L'assiette est la rémunération et les indemnités d'entretien et
 *     d'hébergement** — salaire, entretien, repas. Les indemnités
 *     kilométriques remboursent des frais de déplacement, pas de l'entretien :
 *     elles sont exclues, et l'écran le dit pour qu'on puisse en juger.
 *
 * ⚠️ **Le SMIC retenu est celui de l'année déclarée**, pas celui du moment
 * (`data/baremes.js`). Il reste **modifiable à l'écran** : c'est lui qui
 * commande tout le calcul, et la référence exacte peut se discuter selon
 * l'année.
 *
 * Le résultat est une **estimation** destinée à préparer la déclaration, pas à
 * la remplacer. L'écran le dit, comme partout où l'application affiche un euro.
 */

import { smicFiscal, PART_SMIC_DEDUCTION, PART_SMIC_DEDUCTION_MAJOREE } from '../data/baremes.js';

export default {
  /** Le SMIC horaire retenu : celui saisi, sinon celui de l'année. */
  smicImpots(annee) {
    const saisi = (this.state.smicImpots || {})[annee];
    if (saisi != null && saisi !== '' && +saisi > 0) return +saisi;
    return smicFiscal(annee);
  },

  /** L'utilisatrice a-t-elle corrigé le SMIC de cette année ? */
  smicImpotsCorrige(annee) {
    const saisi = (this.state.smicImpots || {})[annee];
    return saisi != null && saisi !== '' && +saisi > 0;
  },

  setSmicImpots(annee, valeur) {
    const tout = { ...(this.state.smicImpots || {}) };
    if (valeur === '' || valeur == null) delete tout[annee];
    else tout[annee] = valeur;
    this.setState({ smicImpots: tout });
  },

  /** Un enfant ouvre-t-il droit à la déduction majorée ? */
  deductionMajoree(en) { return !!(en && en.majorationHandicap); },

  basculerMajorationHandicap(idEnfant) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant);
    if (!en) return;
    this.setEnfant(idEnfant, { majorationHandicap: !en.majorationHandicap });
  },

  /**
   * Décompte d'un enfant sur une année civile.
   *
   * Les journées de garde sont les cellules où des heures ont été saisies :
   * `rawAgg().jp` les compte déjà, mois par mois, et c'est la même valeur qui
   * sert à l'indemnité d'entretien — donc la même définition partout.
   */
  impotsEnfant(en, annee) {
    let jours = 0, salaire = 0, entretien = 0, repas = 0, km = 0, mois = 0;
    for (let m = 1; m <= 12; m++) {
      const mk = annee + '-' + String(m).padStart(2, '0');
      if (!this.monthHasData(en.id, mk)) continue;
      const b = this.payBreakdown(en, mk);
      jours += b.jp;
      salaire += b.salaireTotal;
      entretien += b.entretien;
      repas += b.repas;
      km += b.km;
      mois += 1;
    }
    const part = this.deductionMajoree(en) ? PART_SMIC_DEDUCTION_MAJOREE : PART_SMIC_DEDUCTION;
    const parJour = part * this.smicImpots(annee);
    // Assiette : rémunération + indemnités d'entretien et d'hébergement.
    // Les kilomètres remboursent un déplacement, pas de l'entretien.
    const recu = salaire + entretien + repas;
    const brute = jours * parJour;
    // La déduction ne peut pas dépasser les sommes reçues (art. 80 sexies).
    const deduction = Math.min(brute, recu);
    return {
      enfant: en,
      annee,
      mois,
      jours,
      salaire,
      entretien,
      repas,
      km,
      recu,
      part,
      parJour,
      deductionBrute: brute,
      deduction,
      plafonnee: brute > recu + 0.005,
      majoree: this.deductionMajoree(en),
      aDeclarer: Math.max(0, recu - deduction),
    };
  },

  /** Le décompte de tous les enfants pour une année. */
  impotsData(annee) {
    const rows = (this.state.enfants || []).map((en) => this.impotsEnfant(en, annee));
    const avecData = rows.filter((r) => r.mois > 0);
    return {
      annee,
      rows,
      avecData,
      smic: this.smicImpots(annee),
      corrige: this.smicImpotsCorrige(annee),
      totalJours: avecData.reduce((a, r) => a + r.jours, 0),
      totalRecu: avecData.reduce((a, r) => a + r.recu, 0),
      totalKm: avecData.reduce((a, r) => a + r.km, 0),
      totalDeduction: avecData.reduce((a, r) => a + r.deduction, 0),
      totalADeclarer: avecData.reduce((a, r) => a + r.aDeclarer, 0),
    };
  },
};
