/**
 * Écran Récap annuel : dû / payé / reste à payer mois par mois, et export Excel.
 */

import { fmtEur0, MONTHS_FULL } from '../../lib/format.js';

export function recapVals(app, base) {
  const { st } = base;
  // ---- annual recap (screen) ----
  const rd = app.recapData(st.recapYear);
  const recapRows = rd.months.map(mo => ({
    name: MONTHS_FULL[mo.m-1],
    hasData: mo.hasData,
    dueLabel: mo.hasData ? fmtEur0(mo.due) : '—',
    paidLabel: mo.hasData ? fmtEur0(mo.paid) : '—',
    resteLabel: mo.hasData ? (mo.reste <= 0.5 ? 'À jour' : fmtEur0(mo.reste)) : '—',
    resteColor: !mo.hasData ? '#C8C3D6' : (mo.reste <= 0.5 ? '#36906D' : '#E26A50'),
    rowStyle: 'display:grid;grid-template-columns:1.15fr 1fr 1fr 1fr;align-items:center;padding:11px 14px;border-top:1px solid #F4F2FA;' + (mo.hasData ? '' : 'opacity:.5;'),
    nameStyle: "font-family:'Quicksand',sans-serif;font-size:13.5px;font-weight:700;color:#3A3550;",
  }));

  return {
    // recap annuel
    recapYearLabel: String(st.recapYear),
    recapPrevYear: () => app.setState({ recapYear: st.recapYear - 1 }),
    recapNextYear: () => app.setState({ recapYear: st.recapYear + 1 }),
    recapRows,
    recapTotalDue: fmtEur0(rd.tDue),
    recapTotalPaid: fmtEur0(rd.tPaid),
    recapTotalReste: fmtEur0(rd.tReste),
    recapResteColor: rd.tReste <= 0.5 ? '#36906D' : '#E26A50',
    doExport: () => app.exportExcel(),

  };
}
