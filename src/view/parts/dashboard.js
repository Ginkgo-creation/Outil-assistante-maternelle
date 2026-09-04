/**
 * Écran Accueil : total à verser sur la période (semaine / mois / année),
 * répartition par enfant, statistiques et suivi des encaissements.
 *
 * Le sélecteur de période ne change pas le mois sélectionné. « Année » est la
 * somme des mois RÉELLEMENT saisis — plus une projection du mois courant × 12
 * (constat 20 de l'audit, voir `aggAnnee` dans logic/paie.js et §5.9).
 */

import { fmtEur0, fmtH } from '../../lib/format.js';

export function dashboardVals(app, base) {
  const { st, en, wk, monthLabel, pm } = base;
  // ---- dashboard / récap ----
  const period = st.period;
  const periodNoun = period === 'semaine' ? 'la semaine' : period === 'mois' ? 'le mois' : "l'année";
  const annee = st.selMonth.split('-')[0];
  // Combien de mois de l'année sont saisis : sans ce nombre, le total de
  // l'année n'est pas interprétable — on ne sait pas s'il en couvre deux ou dix.
  const moisSaisis = app.moisSaisisAnnee(annee);
  const periodScope = period === 'semaine' ? (wk.label || 'Semaine en cours')
    : period === 'mois' ? monthLabel
    : annee + ' · ' + moisSaisis + (moisSaisis > 1 ? ' mois saisis' : ' mois saisi');
  let dashTotal = 0, totHr = 0, totJp = 0, totRepas = 0, totKm = 0, totIndemn = 0, totSal = 0;
  let totAbsE = 0, totCongeAM = 0, totFerieC = 0, totFerieT = 0;
  const dashChildren = st.enfants.map(c => {
    const a = app.aggPeriod(c, period);
    dashTotal += a.total; totHr += a.hr; totJp += a.jp; totRepas += a.repasNb; totKm += a.km; totIndemn += a.indemn; totSal += a.salaire;
    const nc = app.periodNatureCounts(c, period);
    totAbsE += nc.absE; totCongeAM += nc.congeAM; totFerieC += nc.ferieC; totFerieT += nc.ferieT;
    return {
      initial: app.childGlyph(c), inits: app.childInits(c),
      prenom: c.prenom,
      avatarStyle: `width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:17px;font-weight:700;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`,
      hoursLabel: fmtH(a.hr) + ' · ' + a.jp + ' jours',
      totalLabel: fmtEur0(a.total),
    };
  });
  const segP = (val) => (period === val
    ? "flex:1;text-align:center;padding:9px 0;border-radius:11px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.25);"
    : "flex:1;text-align:center;padding:9px 0;border-radius:11px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:transparent;color:#6B6580;");
  const recapStats = [
    { icon:'⏱️', tint:'#E2EAFB', label:'Heures', value:fmtH(totHr), hint:'' },
    { icon:'📅', tint:'#F3E5FB', label:'Jours de présence', value:String(totJp), hint:'' },
    { icon:'🍽️', tint:'#FCF1D8', label:'Repas & goûters', value:String(totRepas), hint:'' },
    { icon:'🚗', tint:'#FDE7E1', label:'Kilomètres', value:totKm + ' km', hint:'' },
    { icon:'🧸', tint:'#DEF1E9', label:'Indemnités', value:fmtEur0(totIndemn), hint:'entretien + repas + km' },
    { icon:'💶', tint:'#E2EAFB', label:'Salaires', value:fmtEur0(totSal), hint:'heures × taux horaire' },
    { icon:'🚫', tint:'#FCF1D8', label:"Absences enfant", value:String(totAbsE), hint:'tous enfants' },
    { icon:'🌴', tint:'#F3E5FB', label:'Congés / absences', value:String(totCongeAM), hint:'assistante maternelle' },
    { icon:'🎌', tint:'#E2EAFB', label:'Fériés chômés', value:String(totFerieC), hint:'non travaillés' },
    { icon:'⭐', tint:'#FDE7E1', label:'Fériés travaillés', value:String(totFerieT), hint:'travaillés' },
  ].map(s => ({ ...s, tileStyle:`width:38px;height:38px;border-radius:12px;background:${s.tint};display:flex;align-items:center;justify-content:center;font-size:17px;flex:none;` }));

  // ---- payments summary (selected pay month, all children) ----
  let payDue = 0, payPaid = 0;
  const payRemaining = [];
  st.enfants.forEach(c => {
    const due = app.monthTotal(c, pm);
    const paid = app.paidAmount(c.id, pm);
    payDue += due; payPaid += paid;
    const reste = Math.max(0, due - paid);
    payRemaining.push({
      initial: app.childGlyph(c), inits: app.childInits(c), prenom: c.prenom,
      avatarStyle: `width:34px;height:34px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:14px;font-weight:700;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`,
      resteLabel: reste <= 0.5 ? 'À jour' : fmtEur0(reste) + ' dû',
      resteColor: reste <= 0.5 ? '#2C7558' : '#A74E3B',
    });
  });
  const payReste = Math.max(0, payDue - payPaid);
  const payPct = payDue > 0 ? Math.min(100, Math.round(payPaid/payDue*100)) : 0;

  return {
    dashEmpty: st.enfants.length === 0,
    dashNoHours: st.enfants.length > 0 && totHr === 0,
    // dashboard / récap
    dashTotalLabel: fmtEur0(dashTotal),
    // « Depuis le début de l'année » et non « cette année » : le total ne
    // couvre que les mois saisis, et le dire dans le titre évite de le
    // présenter comme le montant de l'année entière.
    dashHeroLabel: period === 'semaine' ? 'Total à verser cette semaine' : period === 'mois' ? 'Total à verser ce mois-ci' : 'Total à verser depuis janvier',
    dashSubLabel: periodScope + ' · ' + st.enfants.length + ' enfants',
    dashChildren,
    recapStats,
    periodScope,
    isAnnee: period === 'annee',
    dashAnneeMois: moisSaisis,
    dashAnneeNote: moisSaisis === 0
      ? 'Aucun mois saisi pour ' + annee + '. Renseignez des heures dans Saisie : le total de l’année les reprendra.'
      : 'Somme des ' + moisSaisis + (moisSaisis > 1 ? ' mois saisis' : ' mois saisi') + ' de ' + annee
        + ', montants réels — les mois à venir ne sont pas projetés.'
        + ' Le détail mois par mois est dans Récap.',
    dashAnneeVide: moisSaisis === 0,
    // payments summary
    payMonthLabel: app.monthFull(pm),
    payPrevMonth: () => app.setState({ payMonth: app.shiftMonth(pm,-1) }),
    payNextMonth: () => app.setState({ payMonth: app.shiftMonth(pm,1) }),
    payDueLabel: fmtEur0(payDue),
    payPaidLabel: fmtEur0(payPaid),
    payResteLabel: fmtEur0(payReste),
    payResteColor: payReste <= 0.5 ? '#2C7558' : '#A74E3B',
    payPctLabel: payPct + '% encaissé',
    payProgressWidth: payPct + '%',
    payProgressColor: payReste <= 0.5 ? '#3FA37B' : 'linear-gradient(90deg,#5FA98C,#7FB6CC)',
    payRemaining,

    setPeriodWeek: () => app.setState({ period: 'semaine' }),
    setPeriodMonth: () => app.setState({ period: 'mois' }),
    setPeriodYear: () => app.setState({ period: 'annee' }),
    segWeekStyle: segP('semaine'),
    segMonthStyle: segP('mois'),
    segYearStyle: segP('annee'),
  };
}
