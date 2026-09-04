/**
 * Calculs de salaire, d'indemnités et d'agrégats.
 *
 * ⚠️ CŒUR MÉTIER — toute modification ici change les montants affichés à
 * l'utilisatrice et ce qu'elle déclare sur Pajemploi. Règles en place :
 *
 *  - Rémunération MENSUALISÉE : le salaire de base est fixe chaque mois
 *    (`salaireFixe`), calculé depuis les heures/semaine du contrat, ou saisi
 *    directement si `remunMode === 'fixe'`.
 *  - Heures « en plus » : au-delà du contrat, payées au taux normal jusqu'à
 *    45 h/semaine, puis majorées (`major`, en %) au-delà de 45 h.
 *  - Indemnités (entretien, repas, km) : NON salariales — elles s'ajoutent au
 *    montant versé mais ne se déclarent pas comme du salaire.
 *  - Natures de jours (absences, fériés) : les ajustements sont DÉSACTIVÉS par
 *    défaut (`optionsJours`). Aucune déduction ni majoration n'est appliquée
 *    sans choix explicite dans les Réglages.
 *  - `p(en, clé)` : valeur personnalisée de l'enfant si renseignée, sinon
 *    valeur par défaut des Réglages. Ne pas court-circuiter cette cascade.
 */

import { JOUR_NATURES } from '../data/natures.js';

export default {
  p(en, key) { const v = en.paie ? en.paie[key] : null; return (v != null && v !== '') ? +v : +this.state.reglages[key]; },

  taux(en) { return this.p(en, 'taux'); },

  heuresMensu(en) { const h = this.heuresSemRef(en); return en.typeAnnee === 'Complète' ? h*52/12 : h*(+en.semaines||0)/12; },

  salaireMensu(en) { return this.heuresMensu(en) * this.taux(en); },

  weekTotal(w) { return (w.days||[]).reduce((a,b)=>a+(+b||0),0); },

  natureInfo(code) { return JOUR_NATURES.find(n => n.code === (code||'')) || JOUR_NATURES[0]; },

  dayNatureCode(w, i) { return (w && Array.isArray(w.nature) && w.nature[i]) ? w.nature[i] : ''; },

  // jours d'accueil prévus par mois (pour valoriser une journée d'absence)
  joursMensualises(en) {
    const js = +en.joursSem || 0; if (!js) return 0;
    const sem = en.typeAnnee === 'Complète' ? 52 : (+en.semaines || 0);
    return sem > 0 ? js * sem / 12 : 0;
  },

  valeurJour(en) { const jm = this.joursMensualises(en); return jm > 0 ? this.salaireFixe(en) / jm : 0; },

  // comptage des natures sur un mois (par cellule de jour)
  monthNatureCounts(en, monthKey) {
    const weeks = this.getWeeks(en.id, monthKey);
    const c = { pres:0, absE:0, congeAM:0, ferieC:0, ferieT:0, ferieTravHeures:0 };
    (weeks||[]).forEach(w => {
      for (let i=0;i<7;i++) {
        const nat = this.dayNatureCode(w, i);
        const h = +(w.days && w.days[i]) || 0;
        if (nat === 'absE') c.absE++;
        else if (nat === 'congeAM') c.congeAM++;
        else if (nat === 'ferieC') c.ferieC++;
        else if (nat === 'ferieT') { c.ferieT++; c.ferieTravHeures += h; }
        else if (h > 0) c.pres++;
      }
    });
    return c;
  },

  // ---- rémunération mensualisée (salaire fixe) ----
  remunMode(en) { return (en && en.remunMode === 'fixe') ? 'fixe' : 'calculee'; },

  heuresPrevuesMois(en) {
    if (this.remunMode(en) === 'fixe' && en.heuresMensuPrevues != null && en.heuresMensuPrevues !== '') return +en.heuresMensuPrevues;
    return this.heuresMensu(en);
  },

  salaireFixe(en) {
    if (this.remunMode(en) === 'fixe' && en.salaireFixe != null && en.salaireFixe !== '') return +en.salaireFixe;
    return this.salaireMensu(en);
  },

  heuresPrevuesAnnee(en) {
    if (en.heuresAnneePrevues != null && en.heuresAnneePrevues !== '') return +en.heuresAnneePrevues;
    return this.heuresPrevuesMois(en) * 12;
  },

  // ---- mois incomplet : début ou fin de contrat en cours de mois ----
  /**
   * Fraction du mois réellement couverte par le contrat.
   *
   * La mensualisation suppose un mois entier. Quand le contrat démarre ou
   * s'arrête en cours de mois, la convention collective proratise le salaire
   * mensualisé sur les JOURS CALENDAIRES :
   *
   *     salaire du mois = salaire mensualisé × jours couverts / jours du mois
   *
   * Jours calendaires, pas jours de garde : le dénominateur est le mois
   * entier, donc le numérateur doit l'être aussi. Un contrat démarrant le
   * 15 juin donne 16/30 — un peu plus de la moitié du mois — là où compter
   * les seules journées de garde donnerait 11/30 et sous-paierait.
   *
   * ⚠️ Renvoie `null` dès que le mois est entièrement couvert, et c'est le cas
   * de très loin le plus fréquent. Dans ce cas AUCUN calcul ne change : les
   * montants déjà déclarés pour les mois ordinaires restent identiques au
   * centime. Sans date de contrat renseignée, rien ne change non plus.
   */
  prorataMois(en, monthKey) {
    const [y, m] = String(monthKey || '').split('-').map(Number);
    if (!y || !m) return null;
    const joursMois = new Date(y, m, 0).getDate();      // jour 0 du mois suivant
    const premierDuMois = new Date(y, m - 1, 1);
    const dernierDuMois = new Date(y, m - 1, joursMois);
    const debut = this.parseDateFR(en && en.debutContrat);
    const fin = this.parseDateFR(en && en.finContrat);

    // Le mois est entièrement hors contrat. On le signale plutôt que d'afficher
    // un mois plein : une date mal saisie se voit alors tout de suite, alors
    // qu'un salaire complet passerait inaperçu.
    if (debut && debut > dernierDuMois) {
      return { jours: 0, joursMois, facteur: 0, avant: true, apres: false, entame: false };
    }
    if (fin && fin < premierDuMois) {
      return { jours: 0, joursMois, facteur: 0, avant: false, apres: true, entame: false };
    }

    const premier = (debut && debut > premierDuMois) ? debut.getDate() : 1;
    const dernier = (fin && fin < dernierDuMois) ? fin.getDate() : joursMois;
    if (premier === 1 && dernier === joursMois) return null;   // mois entier

    const jours = Math.max(0, dernier - premier + 1);
    return {
      jours, joursMois, facteur: jours / joursMois,
      premier, dernier,
      commence: premier > 1,           // le contrat démarre dans ce mois
      termine: dernier < joursMois,    // le contrat s'arrête dans ce mois
      avant: false, apres: false, entame: true,
    };
  },

  /** Salaire mensualisé du mois, proratisé s'il est incomplet. */
  salaireFixeMois(en, monthKey) {
    const pr = this.prorataMois(en, monthKey);
    return pr ? this.salaireFixe(en) * pr.facteur : this.salaireFixe(en);
  },

  /** Heures mensualisées du mois, proratisées s'il est incomplet. */
  heuresPrevuesMoisReel(en, monthKey) {
    const pr = this.prorataMois(en, monthKey);
    return pr ? this.heuresPrevuesMois(en) * pr.facteur : this.heuresPrevuesMois(en);
  },

  // heures réelles d'une semaine au-delà du contrat : normales (≤45h) et majorées (>45h)
  weekExtra(en, w, cwOverride) {
    const wt = this.weekTotal(w); const cw = (cwOverride != null ? +cwOverride : (+en.heuresSem || 0));
    const normal = Math.max(0, Math.min(wt, 45) - cw);
    const maj = Math.max(0, wt - Math.max(45, cw));
    return { normal, maj };
  },

  // décomposition complète d'un mois (salaire fixe + heures en plus + indemnités)
  payBreakdown(en, monthKey) {
    const weeks = this.getWeeks(en.id, monthKey);
    const raw = this.rawAgg(weeks);
    const t = this.p(en, 'taux');
    let exNormal = 0, exMaj = 0;
    weeks.forEach((w, i) => { const e = this.weekExtra(en, w, this.cycleOn(en) ? this.heuresPrevuesSemaine(en, monthKey, i) : null); exNormal += e.normal; exMaj += e.maj; });
    const majRate = this.p(en, 'major') / 100;
    const montExtra = exNormal * t + exMaj * t * (1 + majRate);
    // Mois incomplet (début ou fin de contrat) : la mensualisation est
    // proratisée. Les heures en plus, elles, sont réellement faites et se
    // paient en entier ; les indemnités sont déjà calculées sur le réel.
    const prorata = this.prorataMois(en, monthKey);
    const salaireFixe = prorata ? this.salaireFixe(en) * prorata.facteur : this.salaireFixe(en);
    const entretien = this.entretienMois(en, weeks);
    const repas = raw.midi * this.p(en,'midi') + raw.gout * this.p(en,'gouter');
    const km = raw.km * this.p(en,'km');
    const indemn = entretien + repas + km;
    const salaireTotal = salaireFixe + montExtra;
    const prevues = prorata ? this.heuresPrevuesMois(en) * prorata.facteur : this.heuresPrevuesMois(en);
    // ---- ajustements liés aux natures de jours (OFF par défaut → aucun effet) ----
    const opts = this.state.optionsJours || {};
    const counts = this.monthNatureCounts(en, monthKey);
    const vJour = this.valeurJour(en);
    const dedActive = !!opts.deduireAbsences;
    const deductionAbs = (dedActive && vJour > 0) ? counts.absE * vJour : 0;
    const majoPct = (+opts.majoFerieTrav || 0) / 100;
    const majoFerie = (majoPct > 0) ? counts.ferieTravHeures * t * majoPct : 0;
    return {
      hr: raw.hr, jp: raw.jp, midi: raw.midi, gout: raw.gout, kmCount: raw.km, taux: t,
      heuresPrevues: prevues, ecart: raw.hr - prevues,
      exNormal, exMaj, exTotal: exNormal + exMaj, montExtra,
      salaireFixe, salaireTotal, prorata,
      entretien, repas, km, indemn,
      counts, vJour, deductionAbs, majoFerie, majoPct, dedActive,
      total: salaireTotal + indemn - deductionAbs + majoFerie,
    };
  },

  agg(en) {
    const b = this.payBreakdown(en, this.state.selMonth);
    return { hr: b.hr, jp: b.jp, midi: b.midi, gout: b.gout, km: b.kmCount, maj: b.exMaj, compl: b.exNormal, montCompl: b.exNormal*b.taux, montMaj: b.montExtra - b.exNormal*b.taux, entret: b.entretien, repas: b.repas, kmInd: b.km, indemn: b.indemn, salMensu: b.salaireFixe, salDecl: b.salaireTotal, total: b.total };
  },

  rawAgg(weeks) {
    let hr=0, jp=0, midi=0, gout=0, km=0, maj=0;
    (weeks||[]).forEach(w => { const wt=this.weekTotal(w); hr+=wt; (w.days||[]).forEach(h=>{ if((+h||0)>0) jp++; }); if(wt>45) maj+=wt-45; midi+=+w.midi||0; gout+=+w.gouter||0; km+=+w.km||0; });
    return { hr, jp, midi, gout, km, maj };
  },

  aggPeriod(en, period) {
    const ws = this.getWeeks(en.id, this.state.selMonth);
    let weeks;
    if (period === 'semaine') { const i = this.curWeek(); weeks = ws[i] ? [ws[i]] : []; }
    else weeks = ws;
    if (period === 'annee') return this.aggAnnee(en, this.state.selMonth.split('-')[0]);
    if (period === 'mois') {
      const b = this.payBreakdown(en, this.state.selMonth);
      return { hr: b.hr, jp: b.jp, midi: b.midi, gout: b.gout, km: b.kmCount, repasNb: b.midi+b.gout, salaire: b.salaireTotal, indemn: b.indemn, total: b.total, mois: 1, moisSaisis: 1 };
    }
    const raw = this.rawAgg(weeks);
    const t = this.p(en,'taux');
    const entret = this.entretienMois(en, weeks);
    const repas = raw.midi*this.p(en,'midi') + raw.gout*this.p(en,'gouter');
    const kmInd = raw.km * this.p(en,'km');
    const indemn = entret + repas + kmInd;
    const salaire = raw.hr*t + raw.maj*t*(this.p(en,'major')/100);
    return { hr: raw.hr, jp: raw.jp, midi: raw.midi, gout: raw.gout, km: raw.km, repasNb: raw.midi+raw.gout, salaire, indemn, total: salaire + indemn };
  },

  /**
   * L'année RÉELLE d'un enfant : la somme des mois effectivement saisis.
   *
   * ⚠️ **Ceci remplace une projection du mois courant × 12** (constat 20 de
   * l'audit), qui était fausse de plusieurs façons à la fois : elle ignorait
   * les données des autres mois — que l'application détient pourtant —,
   * multipliait par douze les heures en plus d'un mois inhabituel, et comptait
   * `salaireFixe` douze fois sans égard pour les dates du contrat, donc sans la
   * proratisation des mois incomplets (§5.1 ter). Un contrat démarré en juin
   * affichait une année pleine.
   *
   * ⚠️ **Un mois est « saisi » au même sens que dans `recapData`** : des heures
   * y figurent, ou un encaissement y a été noté. Une seule définition dans
   * toute l'application, sans quoi l'accueil et le récap annuel ne diraient pas
   * le même nombre.
   *
   * Passer par `payBreakdown` mois par mois fait hériter de tout le reste : la
   * proratisation, les natures de jours, les heures en plus, la majoration.
   *
   * `mois` dit combien de mois sont comptés — l'écran l'affiche, sans quoi le
   * total ne serait pas interprétable.
   */
  aggAnnee(en, year) {
    let hr = 0, jp = 0, midi = 0, gout = 0, km = 0, salaire = 0, indemn = 0, total = 0, mois = 0;
    for (let m = 1; m <= 12; m++) {
      const mk = year + '-' + String(m).padStart(2, '0');
      if (!this.monthHasData(en.id, mk) && !(this.paidAmount(en.id, mk) > 0)) continue;
      const b = this.payBreakdown(en, mk);
      hr += b.hr; jp += b.jp; midi += b.midi; gout += b.gout; km += b.kmCount;
      salaire += b.salaireTotal; indemn += b.indemn; total += b.total;
      mois++;
    }
    return { hr, jp, midi, gout, km, repasNb: midi + gout, salaire, indemn, total, mois };
  },

  /** Les mois de l'année où au moins un enfant a été saisi. */
  moisSaisisAnnee(year) {
    let n = 0;
    for (let m = 1; m <= 12; m++) {
      const mk = year + '-' + String(m).padStart(2, '0');
      if (this.state.enfants.some((c) => this.monthHasData(c.id, mk) || this.paidAmount(c.id, mk) > 0)) n++;
    }
    return n;
  },

  // Comptes de nature (absences / fériés) sur la portée de période du récap.
  //
  // La portée « année » balaie les douze mois saisis, comme `aggAnnee` : sans
  // cela l'accueil annoncerait les absences d'un seul mois à côté du salaire de
  // l'année entière.
  periodNatureCounts(en, period) {
    if (period === 'annee') {
      const year = this.state.selMonth.split('-')[0];
      const c = { absE:0, congeAM:0, ferieC:0, ferieT:0 };
      for (let m = 1; m <= 12; m++) {
        const mk = year + '-' + String(m).padStart(2, '0');
        if (!this.monthHasData(en.id, mk)) continue;
        this._cumulNatures(this.getWeeks(en.id, mk) || [], c);
      }
      return c;
    }
    const ws = this.getWeeks(en.id, this.state.selMonth);
    let weeks;
    if (period === 'semaine') { const i = this.curWeek(); weeks = ws[i] ? [ws[i]] : []; }
    else weeks = ws || [];
    const c = { absE:0, congeAM:0, ferieC:0, ferieT:0 };
    this._cumulNatures(weeks, c);
    return c;
  },

  /** Ajoute à `c` les natures de jours d'une liste de semaines. */
  _cumulNatures(weeks, c) {
    weeks.forEach(w => {
      for (let i=0;i<7;i++) {
        const nat = this.dayNatureCode(w, i);
        if (nat === 'absE') c.absE++;
        else if (nat === 'congeAM') c.congeAM++;
        else if (nat === 'ferieC') c.ferieC++;
        else if (nat === 'ferieT') c.ferieT++;
      }
    });
  },

  paidAmount(childId, monthKey) { const p = this.state.paye && this.state.paye[childId]; return (p && p[monthKey] != null) ? +p[monthKey] : 0; },

  monthDue(en) { return this.aggPeriod(en, 'mois').total; },

  monthTotal(en, monthKey) { return this.payBreakdown(en, monthKey).total; },

  monthBreakdown(en, monthKey) {
    const b = this.payBreakdown(en, monthKey);
    return { hr: b.hr, jp: b.jp, midi: b.midi, gout: b.gout, kmCount: b.kmCount, taux: b.taux, entretien: b.entretien, repas: b.repas, km: b.km, indemn: b.indemn, salaire: b.salaireTotal, salaireFixe: b.salaireFixe, montExtra: b.montExtra, exTotal: b.exTotal, exNormal: b.exNormal, exMaj: b.exMaj, heuresPrevues: b.heuresPrevues, ecart: b.ecart, counts: b.counts, vJour: b.vJour, deductionAbs: b.deductionAbs, majoFerie: b.majoFerie, majoPct: b.majoPct, dedActive: b.dedActive, prorata: b.prorata, total: b.total };
  },

  // ---- annual recap data (shared by screen + export) ----
  recapData(year) {
    const months = []; let tDue = 0, tPaid = 0; const perChildTotals = {};
    this.state.enfants.forEach(c => perChildTotals[c.id] = 0);
    for (let m = 1; m <= 12; m++) {
      const mk = year + '-' + String(m).padStart(2,'0');
      let due = 0, paid = 0, hasData = false; const per = {};
      this.state.enfants.forEach(c => {
        const cp = this.paidAmount(c.id, mk);
        const dataHere = this.monthHasData(c.id, mk) || cp > 0;
        const cd = dataHere ? this.monthTotal(c, mk) : 0;
        if (dataHere) hasData = true;
        per[c.id] = cd; due += cd; paid += cp; perChildTotals[c.id] += cd;
      });
      tDue += due; tPaid += paid;
      months.push({ m, mk, per, due, paid, reste: Math.max(0, due - paid), hasData });
    }
    return { months, tDue, tPaid, tReste: Math.max(0, tDue - tPaid), perChildTotals };
  },
};
