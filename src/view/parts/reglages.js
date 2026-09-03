/**
 * Écran Réglages : tarifs par défaut, options absences/fériés, sauvegarde.
 *
 * Les tarifs saisis ici servent de valeur par défaut pour tous les enfants ;
 * une valeur renseignée sur la fiche d'un enfant a la priorité (voir `p()`
 * dans logic/paie.js).
 */

import { fmtEur } from '../../lib/format.js';
import { fmtOctets } from '../../lib/image.js';

/** Le style d'une case à cocher, cochée ou non. */
const caseACocher = (on) => 'width:24px;height:24px;flex:none;border-radius:8px;'
  + (on ? 'background:#5FA98C;border:1.8px solid #5FA98C;' : 'background:#fff;border:1.8px solid #D8D3E6;')
  + 'display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:900;cursor:pointer;';

export function reglagesVals(app, base) {
  const { st } = base;
  // ---- indemnité d'entretien : minimum conventionnel ----
  // L'avertissement ne change aucun montant : il compare le tarif saisi au
  // minimum du moment (voir logic/entretien.js et data/baremes.js).
  const bar = app.bareme();
  const miniRef = app.entretienMiniJourneeReference();
  const sousMini = app.enfantsEntretienSousMini();
  const globalSous = (+st.reglages.entretien || 0) < miniRef - 0.005;

  // ---- minimum de rémunération ----
  // L'application saisit en NET, les minimums sont publiés en BRUT :
  // la conversion est indicative (voir logic/remuneration.js).
  const miniNet = app.minimumNetHoraire();
  const tauxSous = miniNet != null && (+st.reglages.taux || 0) < miniNet - 0.005;
  const tauxSousEnfants = app.enfantsTauxSousMini();
  const brutSaisi = app.netVersBrut(+st.reglages.taux || 0);

  return {
    // reglages
    rTaux: app.nfVal('r.taux', st.reglages.taux), rMajor: app.nfVal('r.major', st.reglages.major), rEntretien: app.nfVal('r.entretien', st.reglages.entretien),
    rMidi: app.nfVal('r.midi', st.reglages.midi), rGouter: app.nfVal('r.gouter', st.reglages.gouter), rKm: app.nfVal('r.km', st.reglages.km),
    onRTaux: (e) => app.nfChange('r.taux', e.target.value, v => app.setReglage('taux', v)),
    onRMajor: (e) => app.nfChange('r.major', e.target.value, v => app.setReglage('major', v)),
    // --- veille sur les données ---
    rDerniereSauvegarde: app.libelleDerniereSauvegarde(),
    rSauvegardeAncienne: app.rappelerSauvegarde(),
    rSauvegardeStyle: app.rappelerSauvegarde()
      ? 'font-size:12px;font-weight:800;color:#6B4405;background:#FCF1D8;border-radius:9px;padding:8px 11px;line-height:1.45;'
      : 'font-size:12px;font-weight:700;color:#2E7D63;background:#E6F0E7;border-radius:9px;padding:8px 11px;line-height:1.45;',
    // --- minimum de rémunération ---
    rTauxMiniNet: miniNet == null ? '—' : fmtEur(miniNet),
    rTauxMiniBrut: fmtEur(app.minimumBrutHoraire()),
    rTauxBaremeLigne: 'Minimum ' + (app.minimumRetenu() === 'conventionnel' ? 'conventionnel' : 'légal')
      + ' depuis le ' + bar.libelle + ' : ' + fmtEur(app.minimumBrutHoraire()) + ' brut de l’heure'
      + (miniNet == null ? '' : ', soit environ ' + fmtEur(miniNet) + ' net.'),
    rTauxConversion: brutSaisi == null ? ''
      : 'Votre taux de ' + fmtEur(+st.reglages.taux || 0) + ' net correspond à environ '
        + fmtEur(brutSaisi) + ' brut.',
    rTauxIndicatif: 'Conversion indicative : elle suit le rapport publié par la branche entre le'
      + ' minimum brut et son équivalent net. Le bulletin de paie de Pajemploi fait seul foi.',
    rTauxSous: tauxSous,
    rTauxAligner: () => app.alignerTaux(null),
    rTauxAlignerLabel: miniNet == null ? '' : 'Mettre à ' + fmtEur(miniNet),
    rTauxEnfantsSous: tauxSousEnfants.length > 0,
    rTauxEnfantsLabel: tauxSousEnfants.map((e) => e.prenom).join(', '),
    rTauxEnfantsTexte: tauxSousEnfants.length === 0 ? ''
      : (tauxSousEnfants.length > 1 ? 'Ces enfants ont' : 'Cet enfant a')
        + ' un taux horaire sous le minimum : ',
    // Titre professionnel : + 4 % sur le minimum.
    rTitre: app.aLeTitre(),
    rTitreCheck: caseACocher(app.aLeTitre()),
    rTitreCoche: app.aLeTitre() ? '✓' : '',
    rTitreBascule: () => app.basculerTitre(),
    // Alsace-Moselle : une cotisation salariale de plus, donc un net plus bas.
    rAlsace: app.estAlsaceMoselle(),
    rAlsaceCheck: caseACocher(app.estAlsaceMoselle()),
    rAlsaceCoche: app.estAlsaceMoselle() ? '✓' : '',
    rAlsaceBascule: () => app.basculerAlsaceMoselle(),
    // --- indemnité d'entretien ---
    rEntretienMini: fmtEur(miniRef),
    rEntretienBareme: 'Minimum conventionnel depuis le ' + bar.libelle
      + ' : ' + fmtEur(miniRef) + " pour une journée de 9 h, à proratiser sur la durée réelle.",
    rEntretienSous: globalSous,
    rEntretienAligner: () => app.alignerEntretien(null),
    rEntretienAlignerLabel: 'Mettre à ' + fmtEur(miniRef),
    // Le minimum dépend de la durée des journées : c'est enfant par enfant
    // qu'il se juge vraiment.
    rEntretienEnfantsSous: sousMini.length > 0,
    rEntretienEnfantsLabel: sousMini.length === 0 ? ''
      : sousMini.map((e) => e.prenom + ' (' + fmtEur(app.bilanEntretien(e).mini) + ')').join(', '),
    rEntretienEnfantsTexte: sousMini.length === 0 ? ''
      : (sousMini.length > 1 ? 'Ces enfants ont' : 'Cet enfant a')
        + ' un tarif sous le minimum, compte tenu de la durée de ses journées : ',
    // Mode horaire : désactivé par défaut, il CHANGE les montants.
    rEntretienHoraire: app.entretienHoraireActif(),
    rEntretienHoraireCheck: caseACocher(app.entretienHoraireActif()),
    rEntretienHoraireCoche: app.entretienHoraireActif() ? '✓' : '',
    rEntretienHoraireBascule: () => app.basculerEntretienHoraire(),
    onREntretien: (e) => app.nfChange('r.entretien', e.target.value, v => app.setReglage('entretien', v)),
    onRMidi: (e) => app.nfChange('r.midi', e.target.value, v => app.setReglage('midi', v)),
    onRGouter: (e) => app.nfChange('r.gouter', e.target.value, v => app.setReglage('gouter', v)),
    onRKm: (e) => app.nfChange('r.km', e.target.value, v => app.setReglage('km', v)),
    // options absences / fériés
    deduireOn: !!(st.optionsJours && st.optionsJours.deduireAbsences),
    toggleDeduire: () => app.setOptionJour('deduireAbsences', !(st.optionsJours && st.optionsJours.deduireAbsences)),
    deduireTrackStyle: 'width:48px;height:28px;border-radius:999px;flex:none;cursor:pointer;position:relative;transition:background .15s;background:' + ((st.optionsJours && st.optionsJours.deduireAbsences) ? '#3FA37B' : '#D8D2E6') + ';',
    deduireKnobStyle: 'position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s;transform:translateX(' + ((st.optionsJours && st.optionsJours.deduireAbsences) ? '20px' : '0px') + ');',
    deduireExplain: (st.optionsJours && st.optionsJours.deduireAbsences)
      ? "Activé : chaque jour marqué « absence de l'enfant » est déduit, valorisé à salaire mensualisé ÷ jours d'accueil prévus par mois. Désactivez pour revenir au salaire fixe intact."
      : "Désactivé (sûr) : le salaire fixe mensualisé n'est jamais réduit par une absence. Le congé de l'assistante maternelle n'est pas concerné (voir Congés payés).",
    majoFerieValue: app.nfVal('o.majoferie', (st.optionsJours && st.optionsJours.majoFerieTrav) || 0),
    onMajoFerie: (e) => app.nfChange('o.majoferie', e.target.value, v => app.setOptionJour('majoFerieTrav', (v === '' ? 0 : parseFloat(v)) || 0)),
    resetData: () => app.reset(),
    doBackup: () => app.doBackup(),
    triggerRestore: () => app.triggerRestore(),
    onRestoreFile: (e) => app.onRestoreFile(e),
    restoreInputRef: (el) => { app._restoreInput = el; },

    // Modèle du texte d'autorisation photo. Modifier ce modèle ne change RIEN
    // aux autorisations déjà signées : le texte signé est figé sur l'enfant.
    rConsentement: app.modeleConsentement(),
    onRConsentement: (e) => app.setState({ consentementTexte: e.target.value }),
    rConsentementDefaut: () => app.setState({ consentementTexte: '' }),
    rConsentementModifie: !!(st.consentementTexte || '').trim(),

    // identité de l'assistante maternelle (utilisée par l'écran d'accueil)
    rNom: st.amNom ?? '',
    onRNom: (e) => app.setState({ amNom: e.target.value }),

    // Espace occupé par les photos du cahier de vie. Le chiffre vient
    // d'IndexedDB, donc d'une lecture asynchrone rafraîchie à l'ouverture de
    // l'application et après chaque ajout ou suppression (voir logic/photos.js).
    photosResume: (() => {
      const s = app.statsPhotosLocales();
      if (!s.nb) return 'Aucune photo enregistrée pour l’instant. La sauvegarde est une archive .zip qui contiendra vos données et vos photos.';
      return s.nb + ' photo' + (s.nb > 1 ? 's' : '') + ' · ' + fmtOctets(s.octets)
        + ' — incluses dans la sauvegarde .zip.';
    })(),
  };
}
