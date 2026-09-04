/**
 * Bloc « Médicaments » de l'onglet Journée, et registre imprimable.
 *
 * Le registre s'inscrit depuis la journée : l'enfant et la date y sont déjà,
 * et le décret demande une inscription immédiate (voir `logic/registre.js`).
 */

import { AUTORISATIONS } from '../../data/autorisations.js';

export function registreVals(app, base) {
  const { st, en } = base;
  const jour = app.jourTrans();
  const duJour = app.soinsDuJour(st.selChild, jour);
  const b = app.brouillonSoin();
  const autorise = app.soinsAutorises(en);
  const titreSoins = (AUTORISATIONS.find((a) => a.code === 'soins') || {}).titre || 'Soins';

  return {
    // --- ce qui a été donné ce jour-là ---
    soinsDuJour: duJour.map((s) => ({
      heure: s.heure,
      medicament: s.medicament,
      detail: [s.dosage, s.motif].filter(Boolean).join(' · '),
      par: s.par ? 'par ' + s.par : '',
      ordonnance: s.ordonnance,
      // L'absence d'ordonnance est signalée : c'est la condition légale.
      ordonnanceStyle: s.ordonnance
        ? 'flex:none;background:#E6F0E7;color:#2B745C;border-radius:7px;padding:2px 7px;font-size:10px;font-weight:800;'
        : 'flex:none;background:#FBE9E5;color:#A8362A;border-radius:7px;padding:2px 7px;font-size:10px;font-weight:800;',
      ordonnanceLabel: s.ordonnance ? 'ordonnance' : 'sans ordonnance',
      onRetirer: () => app.retirerSoin(s.id),
    })),
    soinsAucun: duJour.length === 0,
    soinsAucunTexte: 'Aucun médicament donné ce jour-là.',
    soinsNb: duJour.length,

    // --- l'autorisation, condition légale ---
    soinsAutorises: autorise,
    soinsAvertissement: autorise ? ''
      : 'L’autorisation « ' + titreSoins + ' » n’est pas encore recueillie pour cet enfant.'
        + ' Un médicament ne peut être donné que sur ordonnance et avec l’accord écrit des'
        + ' parents. Le registre reste saisissable — il doit refléter ce qui s’est passé.',

    // --- le formulaire ---
    soinFormOuvert: !!b,
    soinOuvrir: () => app.ouvrirSoin(),
    soinFermer: () => app.fermerSoin(),
    soinHeure: b ? b.heure : '',
    onSoinHeure: (e) => app.setSoinChamp('heure', e.target.value),
    soinMedicament: b ? b.medicament : '',
    onSoinMedicament: (e) => app.setSoinChamp('medicament', e.target.value),
    soinDosage: b ? b.dosage : '',
    onSoinDosage: (e) => app.setSoinChamp('dosage', e.target.value),
    soinMotif: b ? b.motif : '',
    onSoinMotif: (e) => app.setSoinChamp('motif', e.target.value),
    soinPar: b ? b.par : '',
    onSoinPar: (e) => app.setSoinChamp('par', e.target.value),
    soinOrdonnance: !!(b && b.ordonnance),
    soinOrdonnanceCheck: 'width:24px;height:24px;flex:none;border-radius:8px;'
      + ((b && b.ordonnance)
        ? 'background:#48806A;border:1.8px solid #5FA98C;'
        : 'background:#fff;border:1.8px solid #D8D3E6;')
      + 'display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:900;cursor:pointer;',
    soinOrdonnanceCoche: (b && b.ordonnance) ? '✓' : '',
    soinOrdonnanceBascule: () => app.basculerOrdonnanceSoin(),
    soinInscrire: () => app.inscrireSoin(),
    soinValide: app.soinValide(),
    soinInscrireStyle: app.soinValide()
      ? "flex:2;text-align:center;border-radius:13px;padding:13px;cursor:pointer;font-family:'Quicksand',sans-serif;font-size:14.5px;font-weight:700;background:#48806A;color:#fff;box-shadow:0 10px 20px -10px rgba(95,169,140,.8);"
      : "flex:2;text-align:center;border-radius:13px;padding:13px;cursor:not-allowed;font-family:'Quicksand',sans-serif;font-size:14.5px;font-weight:700;background:#DCE7DE;color:#9BB3A4;",
    soinFormAide: 'Le décret demande une inscription immédiate. L’heure est celle du moment,'
      + ' corrigez-la si besoin.',

    // --- le registre complet ---
    registreTotal: (st.registreSoins || []).length,
    registreLabel: (() => {
      const n = (st.registreSoins || []).length;
      if (!n) return 'Registre vide';
      return n + ' inscription' + (n > 1 ? 's' : '') + ' au registre, tous enfants';
    })(),
    registreImprimer: () => app.imprimerRegistre(),
    registreImprimerLabel: 'Imprimer le registre',
    registreAide: 'Registre tenu au titre du décret du 30 août 2021 : à conserver et à'
      + ' présenter sur demande. Il regroupe tous les enfants, dans l’ordre chronologique.',
  };
}
