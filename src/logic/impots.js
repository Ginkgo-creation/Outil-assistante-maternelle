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
 * ⚠️ **Deux règles du BOFiP (BOI-RSA-CHAMP-10-20-10), longtemps manquées.**
 *
 *  4. **Chaque journée se compte au SMIC de SA date** (§ 490, remarque 1 :
 *     « celui (ou ceux) en vigueur au cours de la période de garde »). Un SMIC
 *     unique par année était faux : en 2026 il a valu 12,02 €, 12,31 € puis
 *     12,51 €, et retenir 12,31 € pour toute l'année déduisait trop de janvier
 *     à mai. L'historique daté est `SMIC_HORAIRE` (`data/baremes.js`).
 *  5. **Sous huit heures de garde, la déduction se réduit au prorata** (§ 480) :
 *     part × SMIC × heures ÷ 8. Compter une journée de 7 h comme une pleine
 *     déduisait 12,5 % de trop, donc faisait déclarer trop peu.
 *
 * Le SMIC reste **modifiable à l'écran** : une valeur saisie remplace tout
 * l'historique pour l'année (un seul SMIC pour tous les jours). C'est une
 * échappatoire, pas le cas courant, et l'écran le dit.
 *
 * ⚠️ **Une journée appartient à l'année de SA date**, pas à celle du mois où
 * sa semaine est rangée : la semaine du lundi 29 décembre 2025 porte le
 * 1ᵉʳ janvier 2026, qui compte en 2026. D'où le passage par décembre de
 * l'année précédente. Les sommes reçues, elles, restent comptées par mois.
 *
 * Le résultat est une **estimation** destinée à préparer la déclaration, pas à
 * la remplacer. L'écran le dit, comme partout où l'application affiche un euro.
 */

import {
  smicAuJour, smicsDeLAnnee, PART_SMIC_DEDUCTION, PART_SMIC_DEDUCTION_MAJOREE, HEURES_DEDUCTION_PLEINE,
} from '../data/baremes.js';

const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export default {
  /**
   * Le SMIC saisi à l'écran pour une année, ou `null` : sans saisie, chaque
   * journée prend le SMIC de sa date (`smicAuJour`).
   */
  smicImpotsSaisi(annee) {
    const saisi = (this.state.smicImpots || {})[annee];
    return (saisi != null && saisi !== '' && +saisi > 0) ? +saisi : null;
  },

  /** Le SMIC appliqué à une journée donnée. */
  smicDuJour(dateISO) {
    const saisi = this.smicImpotsSaisi(+dateISO.slice(0, 4));
    return saisi != null ? saisi : smicAuJour(dateISO);
  },

  /**
   * Les SMIC qui ont compté dans l'année : `[{ du, au, valeur }]`. Un seul
   * quand l'utilisatrice en a saisi un.
   */
  smicsImpots(annee) {
    const saisi = this.smicImpotsSaisi(annee);
    return saisi != null ? [{ du: annee + '-01-01', au: annee + '-12-31', valeur: saisi }] : smicsDeLAnnee(annee);
  },

  /** Le SMIC de référence de l'année : le dernier en vigueur (affichage). */
  smicImpots(annee) {
    const s = this.smicsImpots(annee);
    return s[s.length - 1].valeur;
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
   * Les journées de garde d'un enfant sur une année civile, chacune avec sa
   * date et ses heures.
   *
   * Une journée de garde est une cellule où des heures ont été saisies —
   * exactement la définition de `rawAgg().jp`, qui sert aussi à l'indemnité
   * d'entretien. Une absence, un congé ou un férié chômé ont zéro heure :
   * pas de garde effective, pas de déduction (BOFiP, § 480).
   */
  journeesDeGarde(idEnfant, annee) {
    const out = [];
    // Décembre de l'année précédente : sa dernière semaine peut porter des
    // jours de janvier.
    const mois = [(annee - 1) + '-12'];
    for (let m = 1; m <= 12; m++) mois.push(annee + '-' + String(m).padStart(2, '0'));
    mois.forEach((mk) => {
      const lundi = this.firstMondayOfMonth(mk);
      (this.getWeeks(idEnfant, mk) || []).forEach((w, wi) => {
        (w.days || []).forEach((h, di) => {
          const heures = +h || 0;
          if (heures <= 0) return;
          const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + 7 * wi + di);
          if (d.getFullYear() !== annee) return;
          out.push({ date: iso(d), heures });
        });
      });
    });
    return out;
  },

  /** Décompte d'un enfant sur une année civile. */
  impotsEnfant(en, annee) {
    let salaire = 0, entretien = 0, repas = 0, km = 0, mois = 0;
    for (let m = 1; m <= 12; m++) {
      const mk = annee + '-' + String(m).padStart(2, '0');
      if (!this.monthHasData(en.id, mk)) continue;
      const b = this.payBreakdown(en, mk);
      salaire += b.salaireTotal;
      entretien += b.entretien;
      repas += b.repas;
      km += b.km;
      mois += 1;
    }
    const part = this.deductionMajoree(en) ? PART_SMIC_DEDUCTION_MAJOREE : PART_SMIC_DEDUCTION;
    // Jour par jour : le SMIC de la date, et le prorata sous huit heures.
    const journees = this.journeesDeGarde(en.id, annee);
    let brute = 0, joursCourts = 0;
    journees.forEach((j) => {
      const fraction = Math.min(j.heures, HEURES_DEDUCTION_PLEINE) / HEURES_DEDUCTION_PLEINE;
      if (fraction < 1) joursCourts += 1;
      brute += part * this.smicDuJour(j.date) * fraction;
    });
    const jours = journees.length;
    // Assiette : rémunération + indemnités d'entretien et d'hébergement.
    // Les kilomètres remboursent un déplacement, pas de l'entretien.
    const recu = salaire + entretien + repas;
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
      joursCourts,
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
      smics: this.smicsImpots(annee),
      corrige: this.smicImpotsCorrige(annee),
      totalJours: avecData.reduce((a, r) => a + r.jours, 0),
      totalRecu: avecData.reduce((a, r) => a + r.recu, 0),
      totalKm: avecData.reduce((a, r) => a + r.km, 0),
      totalDeduction: avecData.reduce((a, r) => a + r.deduction, 0),
      totalADeclarer: avecData.reduce((a, r) => a + r.aDeclarer, 0),
    };
  },
};
