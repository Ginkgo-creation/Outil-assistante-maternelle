/**
 * La journée, tous enfants confondus.
 *
 * La saisie est organisée par enfant : il n'existait aucune vue montrant un
 * mardi avec les trois enfants côte à côte — ce qui est pourtant la façon dont
 * une journée se vit, et le seul moyen de voir d'un coup d'œil si la capacité
 * de l'agrément est respectée.
 *
 * ⚠️ **Deux horloges, à ne pas confondre.**
 *
 *  - Les **horaires du contrat** donnent un début et une fin : c'est ce qui
 *    permet de placer les enfants sur une frise et de repérer les
 *    chevauchements. Ils sont **prévus**.
 *  - Les **heures saisies** ne donnent qu'une durée, pas des bornes. Elles
 *    sont **réelles**, et servent à dire si la journée a été plus courte ou
 *    plus longue que prévu.
 *
 * La frise repose donc sur le prévu, et la durée réelle est affichée à côté.
 * Prétendre placer sur une frise des heures dont on ignore le début serait
 * inventer une information.
 *
 * ⚠️ **Le cycle pluri-hebdomadaire est respecté** : `cycleIndexFor` dit quelle
 * semaine du cycle tombe sur la date demandée. Prendre la grille affichée
 * (`joursActifs`) donnerait la semaine que l'utilisatrice consulte, pas celle
 * du jour — un contresens invisible et permanent.
 *
 * Ce module ne modifie rien lui-même : c'est un module de lecture. L'écran,
 * lui, permet de saisir les heures — l'écriture passe par `setHeuresLe` dans
 * `logic/saisie.js`, où vivent toutes les mutations de `state.saisie`, et se
 * sert du repérage fourni ici (§5.2 quindecies bis).
 */

/** Bornes de la frise, en heures. Les mêmes que le sélecteur d'heure. */
export const FRISE_DEBUT = 6;
export const FRISE_FIN = 20;

export default {
  /** Le jour affiché par la vue journée. Aujourd'hui par défaut. */
  jourVue() { return this.state.jourVue || this.aujourdhuiISO(); },

  decalerJourVue(n) {
    const [y, m, j] = this.jourVue().split('-').map(Number);
    const d = new Date(y, m - 1, j + n);
    this.setState({
      jourVue: d.getFullYear()
        + '-' + String(d.getMonth() + 1).padStart(2, '0')
        + '-' + String(d.getDate()).padStart(2, '0'),
    });
  },

  revenirJourVue() { this.setState({ jourVue: this.aujourdhuiISO() }); },

  /**
   * Où se situe une date dans les données de saisie : clé de mois, index de
   * semaine, index de jour (lundi = 0).
   *
   * ⚠️ Les semaines pavent les mois à partir du premier lundi et sans
   * recouvrement (voir `genWeeks`) : une date appartient donc à une seule
   * cellule, et c'est ce qui rend ce repérage possible.
   */
  repereDuJour(dateISO) {
    const [y, m, j] = String(dateISO).split('-').map(Number);
    if (!y || !m || !j) return null;
    const d = new Date(y, m - 1, j);
    const jourIdx = (d.getDay() + 6) % 7;
    const lundi = new Date(y, m - 1, j - jourIdx);
    // La semaine est rangée sous le mois de son LUNDI : une semaine à cheval
    // sur deux mois appartient au premier.
    const monthKey = lundi.getFullYear() + '-' + String(lundi.getMonth() + 1).padStart(2, '0');
    const premier = this.firstMondayOfMonth(monthKey);
    const semaineIdx = Math.round((lundi - premier) / (7 * 86400000));
    return { monthKey, semaineIdx, jourIdx, lundi };
  },

  /** Les heures réellement saisies pour un enfant à une date. */
  heuresSaisiesLe(idEnfant, dateISO) {
    const r = this.repereDuJour(dateISO);
    if (!r || r.semaineIdx < 0) return 0;
    const semaines = this.getWeeks(idEnfant, r.monthKey);
    const w = semaines[r.semaineIdx];
    if (!w || !w.days) return 0;
    return +w.days[r.jourIdx] || 0;
  },

  /** La nature du jour (absence, congé, férié) pour un enfant à une date. */
  natureDuJour(idEnfant, dateISO) {
    const r = this.repereDuJour(dateISO);
    if (!r || r.semaineIdx < 0) return '';
    const semaines = this.getWeeks(idEnfant, r.monthKey);
    return this.dayNatureCode(semaines[r.semaineIdx], r.jourIdx);
  },

  /**
   * Le créneau prévu au contrat pour un enfant à une date, cycle compris.
   * `null` si l'enfant n'est pas accueilli ce jour-là.
   *
   * ⚠️ **Rien sans horaires RÉELLEMENT saisis** (`horairesRenseignes`,
   * §5.1 bis). `horairesJours()` rend une grille par défaut — cinq jours de
   * 8h30 à 17h00 — quand l'enfant n'en a pas : la frise annonçait donc
   * « 08:30 → 17:00 » à un enfant dont le contrat dit tout autre chose, et ce
   * créneau inventé ne restait pas décoratif. Il alimentait l'ÉCART affiché à
   * côté des heures réelles, et surtout le contrôle de la capacité
   * d'agrément — une alerte, ou pire un « dans la limite de votre agrément »
   * rassurant, fondés sur des horaires que personne n'a saisis.
   *
   * Même règle que le résumé de la fiche (§5.1 bis) et que le pré-remplissage
   * (§5.13) : on se tait plutôt que d'inventer.
   */
  creneauPrevu(en, dateISO) {
    const r = this.repereDuJour(dateISO);
    if (!r) return null;
    if (!this.horairesRenseignes(en)) return null;
    // La semaine du cycle qui tombe réellement sur cette date, et non celle
    // que l'utilisatrice a sous les yeux dans la fiche.
    const grille = this.cycleOn(en)
      ? this.cycleWeeks(en)[this.cycleIndexFor(en, r.monthKey, Math.max(0, r.semaineIdx))]
      : this.horairesJours(en);
    const d = (grille || [])[r.jourIdx];
    if (!d || !d.on) return null;
    const debut = this.hMinutes(d.debut);
    const fin = this.hMinutes(d.fin);
    if (fin <= debut) return null;
    return { debut: d.debut, fin: d.fin, debutMin: debut, finMin: fin, duree: this.hDuree(d) };
  },

  /** Le contrat de cet enfant court-il à cette date ? */
  contratCourt(en, dateISO) {
    const [y, m, j] = String(dateISO).split('-').map(Number);
    const d = new Date(y, m - 1, j);
    const debut = this.parseDateFR(en.debutContrat);
    const fin = this.parseDateFR(en.finContrat);
    if (debut && debut > d) return false;
    if (fin && fin < d) return false;
    return true;
  },

  /**
   * La journée : un enregistrement par enfant concerné.
   *
   * Sont retenus les enfants dont le contrat court à cette date ET qui ont soit
   * un créneau prévu, soit des heures saisies, soit une nature de jour posée.
   * Un enfant qui n'a rien à voir avec ce mardi n'a pas à encombrer la vue.
   */
  journeeData(dateISO) {
    const jour = dateISO || this.jourVue();
    const lignes = [];
    // Les enfants dont le contrat court mais dont les horaires ne sont pas
    // saisis : on ne peut rien placer sur la frise pour eux, et il faut le dire
    // plutôt que d'inventer un créneau (voir `creneauPrevu`).
    const sansHoraires = [];
    (this.state.enfants || []).forEach((en) => {
      if (!this.contratCourt(en, jour)) return;
      if (!this.horairesRenseignes(en)) sansHoraires.push(en);
      const prevu = this.creneauPrevu(en, jour);
      const saisi = this.heuresSaisiesLe(en.id, jour);
      const nature = this.natureDuJour(en.id, jour);
      if (!prevu && !saisi && !nature) return;
      lignes.push({
        enfant: en,
        prevu,
        saisi,
        nature,
        // Présent = un créneau prévu qu'aucune absence ne contredit.
        present: !!prevu && !this.isNatureSansTravail(nature),
        ecart: prevu ? saisi - prevu.duree : saisi,
      });
    });

    const presents = lignes.filter((l) => l.present);
    // Simultanéité : le plus grand nombre d'enfants présents en même temps.
    // On balaie les bornes de créneaux, seuls instants où le compte change.
    let simultaneMax = 0;
    let heureMax = null;
    const bornes = [...new Set(presents.map((l) => l.prevu.debutMin))].sort((a, b) => a - b);
    bornes.forEach((t) => {
      const n = presents.filter((l) => l.prevu.debutMin <= t && l.prevu.finMin > t).length;
      if (n > simultaneMax) { simultaneMax = n; heureMax = t; }
    });

    const cap = +this.agrement().capacite || 0;
    // ⚠️ Un enfant sans horaires n'apparaît pas sur la frise : le compte des
    // présents est alors INCOMPLET. On ne dit donc ni « dépassement » ni,
    // surtout, « dans la limite de votre agrément » — se taire vaut mieux
    // qu'un faux apaisement (même règle qu'en §5.2 quaterdecies).
    const complet = sansHoraires.length === 0;
    return {
      jour,
      lignes,
      presents,
      sansHoraires,
      complet,
      total: presents.reduce((a, l) => a + (l.prevu ? l.prevu.duree : 0), 0),
      totalSaisi: lignes.reduce((a, l) => a + l.saisi, 0),
      simultaneMax,
      heureMax,
      capacite: cap,
      capaciteConnue: cap > 0 && complet,
      // On ne parle de dépassement que si la capacité est renseignée :
      // l'agrément fixe un nombre propre à chaque professionnelle.
      depassement: complet && cap > 0 && simultaneMax > cap,
      amplitudeDebut: presents.length ? Math.min(...presents.map((l) => l.prevu.debutMin)) : null,
      amplitudeFin: presents.length ? Math.max(...presents.map((l) => l.prevu.finMin)) : null,
    };
  },
};
