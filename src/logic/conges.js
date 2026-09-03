/**
 * Congés payés : acquisition et indemnité.
 *
 * Déplacé depuis `logic/paie.js`, où le calcul tenait en quinze lignes et
 * portait deux approximations. Les deux sont corrigées ici.
 *
 * **Acquisition.** 2,5 jours ouvrables par période de QUATRE SEMAINES de
 * travail effectif, plafonnés à 30 jours ouvrables (cinq semaines). L'ancienne
 * version accordait 2,5 jours à tout mois contenant au moins une donnée : un
 * mois où l'enfant était venu une seule journée comptait autant qu'un mois
 * plein. On compte donc les semaines réellement travaillées.
 *
 * Le résultat est arrondi au jour entier SUPÉRIEUR : c'est la règle du Code du
 * travail quand le compte ne tombe pas juste.
 *
 * **Indemnité.** Deux méthodes, et c'est **la plus favorable** qui s'applique :
 *
 *  - le **dixième** de la rémunération de la période de référence ;
 *  - le **maintien de salaire**, c'est-à-dire ce que l'assistante maternelle
 *    aurait gagné en travaillant pendant ses congés.
 *
 * L'ancienne version ne calculait que la première et se contentait de nommer
 * la seconde : l'écran mentionnait une comparaison que personne ne faisait.
 *
 * ⚠️ **Les montants sont en NET**, comme partout dans l'application — les
 * indemnités d'entretien, de repas et de kilomètres en sont exclues, elles ne
 * sont pas du salaire. La loi raisonne en brut ; le rapport entre les deux
 * méthodes est le même dans les deux monnaies, donc la comparaison tient. Le
 * montant, lui, reste une **estimation** : l'écran le dit.
 */

/** Jours ouvrables acquis par période de quatre semaines travaillées. */
const JOURS_PAR_MOIS = 2.5;
const SEMAINES_PAR_MOIS = 4;
/** Plafond légal, en jours ouvrables. */
export const PLAFOND_JOURS = 30;
/** Une semaine de congé compte six jours ouvrables. */
const JOURS_OUVRABLES_SEMAINE = 6;

export default {
  /** Les douze clés de mois de la période de référence : 1ᵉʳ juin → 31 mai. */
  moisPeriodeConges(endYear) {
    const keys = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(endYear - 1, 5 + i, 1);   // juin = mois 5
      keys.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
    }
    return keys;
  },

  /** Semaines réellement travaillées par un enfant sur une liste de mois. */
  semainesTravaillees(idEnfant, monthKeys) {
    let n = 0;
    (monthKeys || []).forEach((mk) => {
      if (!this.monthHasData(idEnfant, mk)) return;
      (this.getWeeks(idEnfant, mk) || []).forEach((w) => { if (this.weekTotal(w) > 0) n += 1; });
    });
    return n;
  },

  /**
   * Jours ouvrables acquis pour un nombre de semaines travaillées.
   * Arrondi au jour entier supérieur, plafonné à 30.
   */
  joursAcquis(semaines) {
    if (!semaines) return 0;
    const brut = (JOURS_PAR_MOIS * semaines) / SEMAINES_PAR_MOIS;
    return Math.min(PLAFOND_JOURS, Math.ceil(brut - 1e-9));
  },

  /**
   * Maintien de salaire : ce que l'assistante maternelle aurait gagné en
   * travaillant pendant ses congés. Une semaine de congé vaut six jours
   * ouvrables, et une semaine de travail vaut ses heures habituelles.
   */
  maintienSalaire(en, jours) {
    const semaines = (+jours || 0) / JOURS_OUVRABLES_SEMAINE;
    return semaines * (this.heuresSemRef(en) || 0) * this.taux(en);
  },

  /**
   * Estimation des congés payés sur la période de référence qui s'achève au
   * 31 mai de `endYear`.
   */
  congesData(endYear) {
    const monthKeys = this.moisPeriodeConges(endYear);
    let tCumul = 0, tIndemn = 0, tJours = 0, tMois = 0;
    const rows = (this.state.enfants || []).map((c) => {
      let cumul = 0, mois = 0;
      monthKeys.forEach((mk) => {
        if (!this.monthHasData(c.id, mk)) return;
        // Salaire net du mois, indemnités exclues : ce ne sont pas des salaires.
        const sal = this.monthBreakdown(c, mk).salaire;
        if (sal > 0.004) { cumul += sal; mois += 1; }
      });
      const semaines = this.semainesTravaillees(c.id, monthKeys);
      const jours = this.joursAcquis(semaines);
      const dixieme = cumul * 0.10;
      const maintien = this.maintienSalaire(c, jours);
      const indemn = Math.max(dixieme, maintien);
      tCumul += cumul; tIndemn += indemn; tJours += jours; tMois += mois;
      return {
        id: c.id, enfant: c,
        cumul, mois, semaines, jours,
        dixieme, maintien, indemn,
        // Laquelle des deux l'emporte, et de combien.
        methode: maintien > dixieme + 0.005 ? 'maintien' : 'dixieme',
        ecart: Math.abs(maintien - dixieme),
        plafonne: jours >= PLAFOND_JOURS,
      };
    });
    return { startYear: endYear - 1, endYear, monthKeys, rows, tCumul, tIndemn, tJours, tMois };
  },
};
