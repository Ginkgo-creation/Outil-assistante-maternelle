/**
 * Écran Congés payés : estimation par la méthode du 1/10e.
 *
 * Période de référence : 1ᵉʳ juin (N-1) → 31 mai (N). Les jours s'acquièrent par
 * période de quatre semaines travaillées, et l'indemnité est la plus favorable
 * entre le dixième de la rémunération et le maintien de salaire. Voir
 * `src/logic/conges.js` pour la règle. Estimation indicative.
 */

import { fmtEur, fmtJours } from '../../lib/format.js';

export function congesVals(app, base) {
  const { st, screen } = base;
  // ---- estimation congés payés (méthode du 1/10e) ----
  const cg = app.congesData(st.congesYear);
  const congesPeriodLabel = '1ᵉʳ juin ' + cg.startYear + ' → 31 mai ' + cg.endYear;
  const congesRows = cg.rows.map(r => {
    const gagne = r.methode === 'maintien';
    // La méthode retenue est mise en avant, l'autre reste lisible : c'est la
    // comparaison elle-même qui manquait, pas seulement son résultat.
    const ligne = (retenue) => (retenue
      ? 'display:flex;justify-content:space-between;align-items:baseline;background:#E6F0E7;border-radius:10px;padding:9px 11px;font-size:13px;'
      : 'display:flex;justify-content:space-between;align-items:baseline;padding:9px 11px;font-size:13px;');
    return {
      prenom: r.enfant.prenom,
      initial: app.childGlyph(r.enfant), inits: app.childInits(r.enfant),
      avatarStyle: `width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;background:linear-gradient(135deg,${r.enfant.colors[0]},${r.enfant.colors[1]});`,
      hasData: r.mois > 0 || r.semaines > 0,
      moisLabel: r.semaines + ' semaine' + (r.semaines > 1 ? 's' : '') + ' travaillée'
        + (r.semaines > 1 ? 's' : '') + ' sur la période',
      cumulLabel: fmtEur(r.cumul),
      indemnLabel: fmtEur(r.indemn),
      joursLabel: fmtJours(r.jours),
      // --- la comparaison des deux méthodes ---
      methodeLabel: gagne ? 'Maintien de salaire' : 'Dixième de la rémunération',
      methodeSousTitre: gagne
        ? 'Ce qu’elle aurait gagné en travaillant'
        : '10 % du salaire net cumulé',
      dixiemeLabel: fmtEur(r.dixieme),
      maintienLabel: fmtEur(r.maintien),
      dixiemeStyle: ligne(!gagne),
      maintienStyle: ligne(gagne),
      dixiemeRetenu: !gagne,
      maintienRetenu: gagne,
      ecartLabel: r.ecart < 0.005 ? 'Les deux méthodes donnent le même montant.'
        : 'Écart entre les deux méthodes : ' + fmtEur(r.ecart) + ' en faveur du '
          + (gagne ? 'maintien de salaire.' : 'dixième.'),
      plafonne: r.plafonne,
      joursDetail: r.plafonne
        ? 'Plafond légal de 30 jours ouvrables atteint'
        : '2,5 jours ouvrables par période de 4 semaines travaillées',
    };
  });
  const congesHasRows = cg.rows.some(r => r.mois > 0 || r.semaines > 0);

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
    congesShowTotal: cg.rows.filter(r => r.mois > 0 || r.semaines > 0).length > 1,
    // Le bandeau de méthode, réécrit : les deux calculs sont faits, plus
    // besoin d'annoncer une comparaison que personne ne faisait.
    congesMethodeTexte: 'Les deux méthodes sont calculées et la plus favorable est retenue,'
      + ' comme la loi l’impose. Le dixième porte sur le salaire net cumulé de la période'
      + ' — mensualisation et heures en plus ; les indemnités d’entretien, de repas et de'
      + ' kilomètres en sont exclues, elles ne sont pas du salaire.',
    congesAcquisTexte: 'Les jours s’acquièrent par période de quatre semaines travaillées,'
      + ' à raison de 2,5 jours ouvrables, arrondis au jour entier supérieur et plafonnés'
      + ' à 30 jours — cinq semaines.',
  };
}
