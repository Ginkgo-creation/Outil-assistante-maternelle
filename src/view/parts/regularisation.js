/**
 * Écran Régularisation annuelle.
 *
 * Compare, sur une année de contrat, les heures réellement faites aux heures
 * déjà payées — mensualisation plus heures en plus déjà réglées. Voir
 * `src/logic/regularisation.js` pour la règle et ses deux pièges.
 */

import { fmtEur, fmtH, fmtEcartH, MONTHS_FULL } from '../../lib/format.js';

/** « 2025-09 » → « septembre 2025 ». */
function moisLong(key) {
  const [y, m] = String(key).split('-').map(Number);
  return MONTHS_FULL[m - 1] + ' ' + y;
}

export function regularisationVals(app, base) {
  const { st, screen } = base;
  const enfants = st.enfants || [];
  // L'année de départ suit le premier enfant : les contrats démarrent rarement
  // le même mois, mais il faut bien un repère pour la navigation.
  const repere = enfants[0];
  const anneeDefaut = repere ? app.dernierePeriodeEchue(repere) : new Date().getFullYear() - 1;
  const annee = st.regulYear != null ? st.regulYear : anneeDefaut;
  const data = app.regularisationData(annee);

  const rows = data.rows.map((r) => {
    const en = r.enfant;
    const keys = r.keys;
    return {
      prenom: en.prenom,
      initial: app.childGlyph(en),
      inits: app.childInits(en),
      avatarStyle: `width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;background:linear-gradient(135deg,${en.colors[0]},${en.colors[1]});`,
      hasData: r.moisSaisis > 0,
      periodeLabel: moisLong(keys[0]) + ' → ' + moisLong(keys[11]),
      typeLabel: r.incomplete ? 'Année incomplète' : 'Année complète',
      typeStyle: r.incomplete
        ? 'background:#FCF1D8;color:#6B4405;border-radius:7px;padding:3px 9px;font-size:11px;font-weight:800;'
        : 'background:#EFEDF9;color:#4A3F8A;border-radius:7px;padding:3px 9px;font-size:11px;font-weight:800;',
      moisLabel: r.moisSaisis + ' mois saisi' + (r.moisSaisis > 1 ? 's' : '') + ' sur 12',
      complet: r.complet,
      reellesLabel: fmtH(r.reelles),
      dejaPayeesLabel: fmtH(r.dejaPayees),
      dejaPayeesShow: r.dejaPayees > 0.004,
      mensualiseesLabel: fmtH(r.mensualisees),
      ecartLabel: fmtEcartH(r.ecart),
      ecartStyle: r.heuresDues > 0.004
        ? 'font-family:\'Quicksand\',sans-serif;font-size:19px;font-weight:800;color:#9F5617;'
        : 'font-family:\'Quicksand\',sans-serif;font-size:19px;font-weight:800;color:#2B745C;',
      duShow: r.heuresDues > 0.004,
      montantLabel: fmtEur(r.montant),
      calculLabel: fmtH(r.heuresDues) + ' × ' + fmtEur(r.taux) + ' /h',
      // Rien à verser : le dire, et dire pourquoi.
      rienLabel: r.moisSaisis === 0
        ? 'Aucune heure saisie sur cette période.'
        : 'Rien à rattraper : les heures faites ne dépassent pas les heures déjà payées.'
          + ' La mensualisation garantit le salaire, un écart négatif ne se rembourse pas.',
      sansDateContrat: r.sansDateContrat,
    };
  });

  const avecData = rows.filter((r) => r.hasData);
  const aRegulariser = data.rows.filter((r) => r.heuresDues > 0.004);
  const incompletes = data.rows.filter((r) => r.moisSaisis > 0 && !r.complet);
  const sansDate = data.rows.filter((r) => r.sansDateContrat && r.moisSaisis > 0);

  return {
    isRegul: screen === 'regularisation',
    navRegul: () => app.setState({ screen: 'regularisation' }),
    regulPeriodeLabel: repere
      ? moisLong(app.moisDePeriode(repere, annee)[0]) + ' → ' + moisLong(app.moisDePeriode(repere, annee)[11])
      : String(annee),
    regulPrev: () => app.setState({ regulYear: annee - 1 }),
    regulNext: () => app.setState({ regulYear: annee + 1 }),
    regulRows: rows,
    regulHasRows: avecData.length > 0,
    regulNoRows: avecData.length === 0,
    regulTotal: fmtEur(data.total),
    regulShowTotal: aRegulariser.length > 1,
    regulRienADue: avecData.length > 0 && aRegulariser.length === 0,
    // Une période incomplète donne un résultat partiel : le dire sans détour.
    regulPartiel: incompletes.length > 0,
    regulPartielLabel: incompletes.length === 0 ? ''
      : 'Certains enfants n’ont pas douze mois saisis sur la période : le calcul'
        + ' ne porte que sur les mois renseignés. Il ne sera complet qu’une fois'
        + ' l’année entière saisie.',
    regulSansDate: sansDate.length > 0,
    regulSansDateLabel: sansDate.length === 0 ? ''
      : 'Sans date de début de contrat, la période part de janvier. Renseignez-la'
        + ' dans la fiche de l’enfant pour caler la régularisation sur la date'
        + ' anniversaire : ' + sansDate.map((r) => r.enfant.prenom).join(', ') + '.',
    regulMethode: 'Heures réellement faites, moins les heures en plus déjà réglées mois'
      + ' par mois, moins les heures mensualisées. Si le résultat est positif, un'
      + ' complément est dû au taux horaire. S’il est négatif, rien n’est à rembourser :'
      + ' la mensualisation garantit le salaire.',
    regulPeriodeNote: 'Période de douze mois à partir du mois anniversaire du contrat,'
      + ' en mois entiers. La régularisation se fait à la date anniversaire et à la fin'
      + ' du contrat — montant indicatif, à vérifier avec le contrat.',
  };
}
