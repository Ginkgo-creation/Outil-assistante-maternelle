/**
 * Régularisation annuelle — année incomplète surtout.
 *
 * La mensualisation lisse le salaire sur douze mois à partir d'un nombre de
 * semaines d'accueil programmé. Quand l'enfant est finalement venu davantage,
 * l'écart n'est jamais rattrapé : la convention prévoit donc une comparaison à
 * la date anniversaire du contrat, et à sa fin.
 *
 *     régularisation = (heures réelles − heures déjà payées en plus
 *                       − heures mensualisées) × taux horaire
 *
 * ⚠️ **Les heures en plus déjà réglées ne comptent pas.** L'application paie
 * chaque mois les heures au-delà du contrat hebdomadaire (`weekExtra`). Les
 * recompter ici les paierait deux fois. C'est le piège de ce calcul.
 *
 * ⚠️ **Un écart négatif ne se rembourse pas.** La mensualisation garantit le
 * salaire : si l'enfant est venu moins que prévu, l'assistante maternelle garde
 * ce qui lui a été versé. Seul un écart positif donne lieu à un complément.
 *
 * **Période en mois entiers.** Elle part du mois anniversaire du contrat et
 * couvre douze mois. Les deux termes de la comparaison — heures faites et
 * heures payées — sont pris sur la même fenêtre, donc la comparaison reste
 * exacte ; c'est seulement le bord de la fenêtre qui tombe au 1ᵉʳ du mois
 * plutôt qu'au jour anniversaire. L'écran le dit.
 *
 * Le résultat est une **estimation** : l'écran le rappelle, et renvoie au
 * contrat comme partout ailleurs dans l'application.
 */

export default {
  /**
   * Le mois anniversaire du contrat (1 à 12). Sans date de début exploitable,
   * on retombe sur janvier et l'écran signale que la période est arbitraire.
   */
  moisAnniversaire(en) {
    const d = this.parseDateFR(en && en.debutContrat);
    return d ? d.getMonth() + 1 : 1;
  },

  /** Les douze clés de mois d'une période, à partir de son année de départ. */
  moisDePeriode(en, anneeDepart) {
    const m0 = this.moisAnniversaire(en);
    const keys = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(anneeDepart, m0 - 1 + i, 1);
      keys.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
    }
    return keys;
  },

  /**
   * L'année de départ de la dernière période échue, c'est-à-dire la plus
   * récente dont les douze mois sont derrière nous.
   */
  dernierePeriodeEchue(en, aujourdhui = new Date()) {
    const m0 = this.moisAnniversaire(en);
    // La période démarrée en `a` se termine douze mois plus tard. On recule
    // jusqu'à en trouver une dont le terme est passé — il faut parfois reculer
    // de deux ans : au 15 août, la période de l'an dernier court encore.
    let a = aujourdhui.getFullYear();
    for (let garde = 0; garde < 3 && new Date(a, m0 - 1 + 12, 1) > aujourdhui; garde++) a -= 1;
    return a;
  },

  /**
   * Décompte d'une période. Ne retient que les mois réellement saisis : les
   * deux termes de la comparaison sont alors pris sur les mêmes mois, ce qui
   * garde le résultat cohérent même sur une année partiellement remplie.
   */
  regularisationEnfant(en, anneeDepart) {
    const keys = this.moisDePeriode(en, anneeDepart);
    let reelles = 0, dejaPayees = 0, mensualisees = 0, moisSaisis = 0;
    keys.forEach((mk) => {
      if (!this.monthHasData(en.id, mk)) return;
      const b = this.payBreakdown(en, mk);
      reelles += b.hr;
      dejaPayees += b.exTotal;
      mensualisees += b.heuresPrevues;
      moisSaisis += 1;
    });
    const aRattraper = reelles - dejaPayees - mensualisees;
    const taux = this.taux(en);
    return {
      enfant: en,
      keys,
      moisSaisis,
      complet: moisSaisis === 12,
      reelles,
      dejaPayees,
      mensualisees,
      // Écart brut, signe compris : c'est lui qu'on affiche.
      ecart: aRattraper,
      // Seul un écart positif se paie. La mensualisation garantit le reste.
      heuresDues: Math.max(0, aRattraper),
      taux,
      montant: Math.max(0, aRattraper) * taux,
      incomplete: en.typeAnnee !== 'Complète',
      sansDateContrat: !this.parseDateFR(en && en.debutContrat),
    };
  },

  /** La régularisation de tous les enfants pour une période. */
  regularisationData(anneeDepart) {
    const rows = (this.state.enfants || []).map((en) => this.regularisationEnfant(en, anneeDepart));
    return {
      anneeDepart,
      rows,
      total: rows.reduce((a, r) => a + r.montant, 0),
      concernes: rows.filter((r) => r.moisSaisis > 0),
    };
  },
};
