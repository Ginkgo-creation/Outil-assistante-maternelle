/**
 * Écran Récap Pajemploi : ce qu'il faut reporter sur pajemploi.urssaf.fr pour
 * un mois donné, enfant par enfant.
 *
 * Distinction essentielle : le SALAIRE NET se déclare, les INDEMNITÉS
 * (entretien, repas, kilomètres) ne se déclarent pas comme du salaire.
 */

import { fmtEur, fmtH, fmtProrata } from '../../lib/format.js';

export function pajeVals(app, base) {
  const { st, screen } = base;
  // ---- récap Pajemploi (mois sélectionné) ----
  const pajeMk = st.pajeMonth || st.selMonth;
  let pajeTotSal=0, pajeTotInd=0, pajeTotTot=0, pajeTotHr=0, pajeTotJp=0;
  const pajeRows = [];
  st.enfants.forEach(c => {
    if (!app.monthHasData(c.id, pajeMk)) return;
    const b = app.monthBreakdown(c, pajeMk);
    pajeTotSal+=b.salaire; pajeTotInd+=b.indemn; pajeTotTot+=b.total; pajeTotHr+=b.hr; pajeTotJp+=b.jp;
    const cnt = b.counts || { pres:0,absE:0,congeAM:0,ferieC:0,ferieT:0 };
    const natChips = [
      { code:'', n: cnt.pres }, { code:'absE', n: cnt.absE }, { code:'congeAM', n: cnt.congeAM },
      { code:'ferieC', n: cnt.ferieC }, { code:'ferieT', n: cnt.ferieT },
    ].filter(x => x.n > 0).map(x => { const ni = app.natureInfo(x.code); return {
      emoji: ni.emoji, count: x.n,
      chipStyle: `display:inline-flex;align-items:center;gap:5px;background:${ni.bg};color:${ni.color};border-radius:8px;padding:4px 8px;font-size:11.5px;font-weight:800;` };
    });
    // Mois incomplet : le montant déclaré diffère du salaire mensualisé
    // habituel. C'est ici que ça compte le plus, puisque c'est ce chiffre
    // qui est reporté sur Pajemploi.
    const pro = fmtProrata(b.prorata);
    const pajeDedShow = b.dedActive && b.deductionAbs > 0.004;
    const pajeMajoShow = b.majoFerie > 0.004;
    pajeRows.push({
      initial: app.childGlyph(c), inits: app.childInits(c),
      avatarStyle: `width:44px;height:44px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`,
      prenom: c.prenom,
      heuresLabel: fmtH(b.hr) + ' · ' + b.jp + ' jour' + (b.jp>1?'s':''),
      salaireLabel: fmtEur(b.salaire),
      proShow: !!pro,
      proCourt: pro ? pro.court : '',
      proLong: pro ? pro.long : '',
      proStyle: pro && pro.alerte
        ? 'margin-top:9px;background:#FDE7E1;border-radius:10px;padding:9px 11px;font-size:11.5px;font-weight:700;color:#8C2F1C;line-height:1.45;'
        : 'margin-top:9px;background:#FCF1D8;border-radius:10px;padding:9px 11px;font-size:11.5px;font-weight:700;color:#6B4405;line-height:1.45;',
      salaireSub: (b.montExtra > 0.004 ? ('Mensualisé ' + fmtEur(b.salaireFixe) + ' + ' + fmtH(b.exTotal) + ' en plus') : ('Mensualisé fixe · ' + fmtH(b.hr) + ' réelles')),
      entretienLabel: fmtEur(b.entretien),
      repasLabel: fmtEur(b.repas),
      kmLabel: fmtEur(b.km),
      indemnLabel: fmtEur(b.indemn),
      totalLabel: fmtEur(b.total),
      natChips, natShow: natChips.length > 0,
      pajeDedShow, pajeMajoShow, pajeAdjShow: pajeDedShow || pajeMajoShow,
      pajeDedLabel: 'Déduction absences (' + cnt.absE + ' j)',
      pajeDedAmount: '− ' + fmtEur(b.deductionAbs),
      pajeMajoLabel: 'Majoration fériés travaillés',
      pajeMajoAmount: '+ ' + fmtEur(b.majoFerie),
    });
  });

  return {
    // récap Pajemploi (mois)
    isPaje: screen === 'pajemploi',
    navPaje: () => app.setState({ screen: 'pajemploi' }),
    pajeMonthLabel: app.monthFull(pajeMk),
    pajePrevMonth: () => app.setState({ pajeMonth: app.shiftMonth(pajeMk,-1) }),
    pajeNextMonth: () => app.setState({ pajeMonth: app.shiftMonth(pajeMk,1) }),
    pajeRows,
    pajeHasRows: pajeRows.length > 0,
    pajeAdjAny: pajeRows.some(r => r.pajeAdjShow),
    pajeProAny: pajeRows.some(r => r.proShow),
    pajeNoRows: pajeRows.length === 0,
    pajeTotalSalaire: fmtEur(pajeTotSal),
    pajeTotalIndemn: fmtEur(pajeTotInd),
    pajeTotalDue: fmtEur(pajeTotTot),
    pajeTotalMeta: fmtH(pajeTotHr) + ' au total · ' + pajeTotJp + " jours d'activité",
    pajePrint: () => app.printPaje(),

  };
}
