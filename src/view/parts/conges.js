/**
 * Écran Congés payés : estimation par la méthode du 1/10e.
 *
 * Période de référence : 1er juin (N-1) → 31 mai (N). L'indemnité vaut 10 % du
 * salaire cumulé (indemnités exclues) et les jours acquis 2,5 par mois travaillé,
 * plafonnés à 30. Estimation indicative : la convention collective peut prévoir
 * la règle du maintien de salaire si elle est plus favorable.
 */

import { fmtEur, fmtJours } from '../../lib/format.js';

export function congesVals(app, base) {
  const { st, screen } = base;
  // ---- estimation congés payés (méthode du 1/10e) ----
  const cg = app.congesData(st.congesYear);
  const congesPeriodLabel = '1ᵉʳ juin ' + cg.startYear + ' → 31 mai ' + cg.endYear;
  const congesRows = cg.rows.map(r => ({
    prenom: r.enfant.prenom,
    initial: app.childGlyph(r.enfant), inits: app.childInits(r.enfant),
    avatarStyle: `width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;background:linear-gradient(135deg,${r.enfant.colors[0]},${r.enfant.colors[1]});`,
    hasData: r.mois > 0,
    moisLabel: r.mois + ' mois avec salaire',
    cumulLabel: fmtEur(r.cumul),
    indemnLabel: fmtEur(r.indemn),
    joursLabel: fmtJours(r.jours),
  }));
  const congesHasRows = cg.rows.some(r => r.mois > 0);

  return {
    // estimation congés payés (1/10e)
    isConges: screen === 'conges',
    navConges: () => app.setState({ screen: 'conges' }),
    congesPeriodLabel,
    congesPrevYear: () => app.setState({ congesYear: st.congesYear - 1 }),
    congesNextYear: () => app.setState({ congesYear: st.congesYear + 1 }),
    congesRows,
    congesHasRows,
    congesNoRows: !congesHasRows,
    congesTotalCumul: fmtEur(cg.tCumul),
    congesTotalIndemn: fmtEur(cg.tIndemn),
    congesTotalJours: fmtJours(cg.tJours),
    congesShowTotal: cg.rows.filter(r => r.mois > 0).length > 1,
  };
}
