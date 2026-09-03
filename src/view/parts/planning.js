/**
 * Écran « Mes congés » : poser ses semaines, noter celles des familles.
 *
 * Voir `src/logic/planning.js` pour la règle du 1ᵉʳ mars et la fenêtre du
 * 1ᵉʳ mai au 31 octobre.
 */

import { fmtJours, JOURS_ABBR, MONTHS_SHORT } from '../../lib/format.js';

/** « 2026-07-06 » → « lun. 6 juil. ». */
function jourCourt(iso) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso);
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return JOURS_ABBR[(d.getDay() + 6) % 7].toLowerCase() + '. ' + (+m[3])
    + ' ' + MONTHS_SHORT[(+m[2]) - 1].toLowerCase();
}

export function planningVals(app, base) {
  const { st, screen } = base;
  const b = app.planningConges();

  const ligne = (p) => {
    const en = p.idEnfant ? (st.enfants || []).find((e) => e.id === p.idEnfant) : null;
    const jours = app.joursOuvrablesPeriode(p);
    const valide = jours > 0;
    return {
      id: p.id,
      type: p.type,
      estMienne: p.type === 'am',
      debut: p.debut,
      fin: p.fin,
      onDebut: (e) => app.setPeriode(p.id, 'debut', e.target.value),
      onFin: (e) => app.setPeriode(p.id, 'fin', e.target.value),
      resume: valide ? jourCourt(p.debut) + ' → ' + jourCourt(p.fin) : 'dates à corriger',
      joursLabel: valide ? fmtJours(jours) + ' ouvrables' : '',
      // Une période dont la fin précède le début ne compte pas, et le dit.
      invalide: !valide,
      invalideTexte: 'La fin doit venir après le début.',
      ete: app.dansFenetreEte(p),
      eteLabel: app.dansFenetreEte(p) ? 'été' : 'hors été',
      eteStyle: app.dansFenetreEte(p)
        ? 'flex:none;background:#FCF1D8;color:#6B4405;border-radius:7px;padding:2px 8px;font-size:10.5px;font-weight:800;'
        : 'flex:none;background:#E2EAFB;color:#3F4C8C;border-radius:7px;padding:2px 8px;font-size:10.5px;font-weight:800;',
      libelle: p.libelle ?? '',
      onLibelle: (e) => app.setPeriode(p.id, 'libelle', e.target.value),
      libellePlaceholder: p.type === 'am' ? 'Congés d’été, Noël…' : 'Vacances de la famille…',
      enfantLabel: en ? en.prenom : '',
      communique: !!p.communique,
      communiqueCheck: 'width:22px;height:22px;flex:none;border-radius:7px;'
        + (p.communique
          ? 'background:#5FA98C;border:1.8px solid #5FA98C;'
          : 'background:#fff;border:1.8px solid #D8D3E6;')
        + 'display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:900;cursor:pointer;',
      communiqueCoche: p.communique ? '✓' : '',
      onCommunique: () => app.basculerCommunique(p.id),
      onRetirer: () => app.retirerPeriode(p.id),
    };
  };

  return {
    isPlanning: screen === 'planning',
    navPlanning: () => app.setState({ screen: 'planning' }),

    // --- l'année ---
    planAnnee: String(b.annee),
    planPrec: () => app.decalerAnneeConges(-1),
    planSuiv: () => app.decalerAnneeConges(1),

    // --- l'échéance du 1ᵉʳ mars ---
    planEcheanceLabel: b.echeancePassee
      ? 'L’échéance du 1ᵉʳ mars ' + b.annee + ' est passée.'
      : 'Il reste ' + b.joursAvantEcheance + ' jour' + (b.joursAvantEcheance > 1 ? 's' : '')
        + ' avant le 1ᵉʳ mars ' + b.annee + '.',
    planEcheanceTexte: 'Les dates sont fixées d’un commun accord, au plus tard le 1ᵉʳ mars.'
      + (b.plusieursEmployeurs
        ? ' À défaut d’accord, avec plusieurs employeurs, vous fixez vous-même vos dates :'
          + ' quatre semaines entre le 1ᵉʳ mai et le 31 octobre, et une semaine en hiver,'
          + ' communiquées par écrit.'
        : ''),
    planEcheanceStyle: (b.echeancePassee && !b.toutCommunique && b.miennes.length)
      ? 'background:#FDE7E1;color:#8C2F1C;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:800;line-height:1.45;'
      : 'background:#EFEDF9;color:#5A5280;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:700;line-height:1.45;',

    // --- mes congés ---
    planMiennes: b.miennes.map(ligne),
    planAucuneMienne: b.miennes.length === 0,
    planAjouterMienne: () => app.ajouterPeriode('am'),
    planOuvrables: fmtJours(b.ouvrables) + ' ouvrables posés',
    planOuvrablesEte: b.ouvrablesEte > 0
      ? fmtJours(b.ouvrablesEte) + ' entre le 1ᵉʳ mai et le 31 octobre'
      : 'rien entre le 1ᵉʳ mai et le 31 octobre',
    // Quatre semaines = 24 jours ouvrables.
    planQuatreSemaines: b.quatreSemainesEte,
    planQuatreSemainesLabel: b.quatreSemainesEte
      ? 'Les quatre semaines d’été sont posées.'
      : 'Il manque des jours pour atteindre quatre semaines d’été (24 jours ouvrables).',
    // Les droits acquis viennent de la période de référence close au 31 mai.
    planAcquisShow: b.acquisMax > 0,
    planAcquisLabel: b.acquisMax > 0
      ? 'Droits estimés : ' + fmtJours(b.acquisMax) + ' ouvrables acquis'
        + (b.reste != null ? ', ' + fmtJours(b.reste) + ' encore à poser' : '')
      : '',
    planDepasse: b.depasse,
    planDepasseLabel: 'Vous posez plus de jours que vos droits estimés. Les congés au-delà'
      + ' ne sont pas rémunérés — à vérifier avec vos bulletins.',

    // --- les absences des familles ---
    planFamilles: b.familles.map(ligne),
    planAucuneFamille: b.familles.length === 0,
    planEnfantsPourAjout: (st.enfants || []).map((en) => ({
      prenom: en.prenom,
      initial: app.childGlyph(en),
      style: `display:flex;align-items:center;gap:7px;background:#FBFAFE;border:1.5px dashed #C8C3D6;border-radius:11px;padding:9px 11px;font-size:12.5px;font-weight:800;color:#7C77A0;cursor:pointer;`,
      onAjouter: () => app.ajouterPeriode('famille', en.id),
    })),

    // --- la note écrite ---
    planImprimer: () => app.imprimerNoteConges(),
    planCommuniqueLabel: b.miennes.length === 0 ? ''
      : b.toutCommunique
        ? 'Toutes vos périodes sont marquées comme communiquées par écrit.'
        : b.nbCommunique + ' période' + (b.nbCommunique > 1 ? 's' : '') + ' sur '
          + b.miennes.length + ' marquée' + (b.nbCommunique > 1 ? 's' : '')
          + ' comme communiquée' + (b.nbCommunique > 1 ? 's' : '') + '.',
    planNoteAide: 'La note reprend vos dates et rappelle la règle. C’est l’écrit que la'
      + ' convention demande : imprimez-en un exemplaire par famille.',
    planRienEcrit: 'La planification n’écrit rien dans la saisie des heures : elle informe,'
      + ' elle ne calcule pas. Reportez les journées en « Congé AM » dans la saisie le moment venu.',
  };
}
