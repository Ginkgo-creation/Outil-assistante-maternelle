/**
 * Écran Déduction fiscale : ce qu'il faut reporter sur la déclaration de
 * revenus de l'assistante maternelle.
 *
 * Voir `src/logic/impots.js` pour la règle (art. 80 sexies du CGI) et ses
 * trois pièges.
 */

import { fmtEur } from '../../lib/format.js';

/** `2026-05-31` -> `31/05`. */
const jjmm = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7);

/** Les SMIC de l'année, en clair : « 12,02 € du 01/01 au 31/05, puis … ». */
function smicsEnMots(smics, facteur = 1) {
  if (smics.length === 1) return fmtEur(facteur * smics[0].valeur);
  return smics.map((p) => fmtEur(facteur * p.valeur) + ' du ' + jjmm(p.du) + ' au ' + jjmm(p.au)).join(', puis ');
}

export function impotsVals(app, base) {
  const { st, screen } = base;
  const annee = st.impotsAnnee != null ? st.impotsAnnee : new Date().getFullYear() - 1;
  const d = app.impotsData(annee);

  const rows = d.rows.map((r) => {
    const en = r.enfant;
    return {
      prenom: en.prenom,
      initial: app.childGlyph(en),
      inits: app.childInits(en),
      avatarStyle: `width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;background:linear-gradient(135deg,${en.colors[0]},${en.colors[1]});`,
      hasData: r.mois > 0,
      joursLabel: r.jours + ' journée' + (r.jours > 1 ? 's' : '') + ' de garde',
      moisLabel: r.mois + ' mois saisi' + (r.mois > 1 ? 's' : ''),
      recuLabel: fmtEur(r.recu),
      salaireLabel: fmtEur(r.salaire),
      entretienLabel: fmtEur(r.entretien + r.repas),
      kmLabel: fmtEur(r.km),
      kmShow: r.km > 0.004,
      deductionLabel: fmtEur(r.deduction),
      calculLabel: r.jours + ' journée' + (r.jours > 1 ? 's' : '') + ' × ' + r.part + ' × SMIC horaire de leur date'
        + (r.joursCourts > 0 ? ' · dont ' + r.joursCourts + ' de moins de 8 h, réduite' + (r.joursCourts > 1 ? 's' : '') + ' au prorata' : ''),
      aDeclarerLabel: fmtEur(r.aDeclarer),
      majoree: r.majoree,
      majoreeLabel: r.majoree ? 'Déduction majorée · 4 × SMIC' : '',
      plafonnee: r.plafonnee,
      plafonneeLabel: 'Déduction plafonnée aux sommes reçues : rien à déclarer pour cet enfant.',
      rienLabel: 'Aucune heure saisie sur cette année.',
    };
  });

  return {
    isImpots: screen === 'impots',
    navImpots: () => app.setState({ screen: 'impots' }),
    impotsAnneeLabel: String(annee),
    impotsPrev: () => app.setState({ impotsAnnee: annee - 1 }),
    impotsNext: () => app.setState({ impotsAnnee: annee + 1 }),
    impotsRows: rows,
    impotsHasRows: d.avecData.length > 0,
    impotsNoRows: d.avecData.length === 0,

    // --- le SMIC retenu, corrigeable ---
    impotsSmic: app.nfVal('imp.smic', app.smicImpotsCorrige(annee) ? (st.smicImpots || {})[annee] : ''),
    impotsSmicPlaceholder: d.smic.toFixed(2),
    onImpotsSmic: (e) => app.nfChange('imp.smic', e.target.value, (v) => app.setSmicImpots(annee, v)),
    impotsSmicLabel: 'SMIC horaire retenu pour ' + annee,
    impotsSmicAide: app.smicImpotsCorrige(annee)
      ? 'Valeur que vous avez saisie : elle s’applique à toutes les journées de ' + annee
        + ', à la place des SMIC successifs. Effacez-la pour revenir à ceux-ci.'
      : 'Laissé vide, chaque journée compte au SMIC de sa date : ' + smicsEnMots(d.smics) + '.'
        + ' Ne saisissez une valeur que si le site des impôts en indique une autre.',
    impotsParJour: 'Par journée d’au moins 8 h et par enfant : ' + smicsEnMots(d.smics, 3)
      + ' (' + smicsEnMots(d.smics, 4) + ' pour un enfant ouvrant droit à la majoration).'
      + ' Une journée plus courte est réduite au prorata des heures.',

    // --- totaux ---
    impotsTotalRecu: fmtEur(d.totalRecu),
    impotsTotalDeduction: fmtEur(d.totalDeduction),
    impotsTotalADeclarer: fmtEur(d.totalADeclarer),
    impotsTotalJours: d.totalJours + ' journée' + (d.totalJours > 1 ? 's' : '') + ' de garde',
    impotsShowTotal: d.avecData.length > 1,
    impotsKmExclus: d.totalKm > 0.004
      ? fmtEur(d.totalKm) + ' d’indemnités kilométriques ne sont pas comptées dans les'
        + ' sommes reçues : elles remboursent un déplacement, pas de l’entretien. À vérifier'
        + ' selon votre situation.'
      : '',

    // --- explications ---
    impotsMethode: 'Vous ne déclarez pas ce que vous avez perçu, mais la différence entre les'
      + ' sommes reçues — salaire et indemnités d’entretien et de repas — et une déduction'
      + ' forfaitaire de 3 fois le SMIC horaire par journée de garde et par enfant'
      + ' (article 80 sexies du code général des impôts). Chaque journée compte au SMIC en'
      + ' vigueur ce jour-là, et une journée de moins de 8 h est réduite au prorata des heures.',
    impotsPlafond: 'La déduction ne peut pas dépasser les sommes reçues : le montant à déclarer'
      + ' ne devient jamais négatif.',
    impotsAvertissement: 'Estimation destinée à préparer votre déclaration, pas à la remplacer.'
      + ' Les journées de garde sont celles où des heures ont été saisies. À vérifier avec vos'
      + ' bulletins Pajemploi et le site des impôts.',
  };
}
