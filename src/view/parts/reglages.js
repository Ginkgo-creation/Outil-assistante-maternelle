/**
 * Écran Réglages : tarifs par défaut, options absences/fériés, sauvegarde.
 *
 * Les tarifs saisis ici servent de valeur par défaut pour tous les enfants ;
 * une valeur renseignée sur la fiche d'un enfant a la priorité (voir `p()`
 * dans logic/paie.js).
 */

import { fmtEur } from '../../lib/format.js';
import { fmtOctets } from '../../lib/image.js';
import { MENTION_COPYRIGHT } from '../../data/editeur.js';

/** Le style d'une case à cocher, cochée ou non. */
const caseACocher = (on) => 'width:24px;height:24px;flex:none;border-radius:8px;'
  + (on ? 'background:#48806A;border:1.8px solid #5FA98C;' : 'background:#fff;border:1.8px solid #D8D3E6;')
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

  // ---- identité professionnelle (logic/agrement.js) ----
  // Le contrat de travail exige toutes ces données ; l'agrément et
  // l'assurance servent en plus aux rappels d'échéance.
  const ag = app.agrement();
  const asr = app.assurance();
  const cap = app.bilanCapacite();

  return {
    // reglages
    rTaux: app.nfVal('r.taux', st.reglages.taux), rMajor: app.nfVal('r.major', st.reglages.major), rEntretien: app.nfVal('r.entretien', st.reglages.entretien),
    rMidi: app.nfVal('r.midi', st.reglages.midi), rGouter: app.nfVal('r.gouter', st.reglages.gouter), rKm: app.nfVal('r.km', st.reglages.km),
    onRTaux: (e) => app.nfChange('r.taux', e.target.value, v => app.setReglage('taux', v)),
    onRMajor: (e) => app.nfChange('r.major', e.target.value, v => app.setReglage('major', v)),
    // --- mon identité professionnelle ---
    rAmPrenom: st.amNom ?? '',
    onRAmPrenom: (e) => app.setState({ amNom: e.target.value }),
    rAmNomFamille: st.amNomFamille ?? '',
    onRAmNomFamille: (e) => app.setState({ amNomFamille: e.target.value }),
    rAmAdresse: st.amAdresse ?? '',
    onRAmAdresse: (e) => app.setState({ amAdresse: e.target.value }),
    rAmTelephone: st.amTelephone ?? '',
    onRAmTelephone: (e) => app.setState({ amTelephone: e.target.value }),
    rAmEmail: st.amEmail ?? '',
    onRAmEmail: (e) => app.setState({ amEmail: e.target.value }),
    rAmNomComplet: app.amNomComplet() || '—',
    // --- agrément ---
    rAgNumero: ag.numero,
    onRAgNumero: (e) => app.setAgrement('numero', e.target.value),
    rAgDelivrePar: ag.delivrePar,
    onRAgDelivrePar: (e) => app.setAgrement('delivrePar', e.target.value),
    rAgValidite: ag.validiteFin,
    onRAgValidite: (e) => app.setAgrement('validiteFin', e.target.value),
    rAgCapacite: ag.capacite,
    onRAgCapacite: (e) => app.setAgrement('capacite', e.target.value),
    // La capacité n'est pas devinée : sans elle, on ne dit rien.
    rCapaciteShow: cap.connue,
    rCapaciteLabel: cap.connue
      ? cap.enCours + ' enfant' + (cap.enCours > 1 ? 's' : '') + ' en cours d’accueil sur '
        + cap.capacite + ' autorisé' + (cap.capacite > 1 ? 's' : '')
        + (cap.depassee ? ' — capacité dépassée.' : cap.reste === 0 ? ' — complet.' : '')
      : '',
    rCapaciteStyle: cap.depassee
      ? 'font-size:12px;font-weight:800;color:#8C2F1C;background:#FDE7E1;border-radius:9px;padding:8px 11px;line-height:1.45;'
      : 'font-size:12px;font-weight:700;color:#2B745C;background:#E6F0E7;border-radius:9px;padding:8px 11px;line-height:1.45;',
    // --- assurance responsabilité civile professionnelle ---
    rAsCompagnie: asr.compagnie,
    onRAsCompagnie: (e) => app.setAssurance('compagnie', e.target.value),
    rAsPolice: asr.police,
    onRAsPolice: (e) => app.setAssurance('police', e.target.value),
    rAsValidite: asr.validiteFin,
    onRAsValidite: (e) => app.setAssurance('validiteFin', e.target.value),
    rIdentiteAide: 'Ces informations figurent sur le contrat de travail et n’entrent dans'
      + ' aucun calcul. Les dates sont au format JJ/MM/AAAA.',
    // --- veille sur les données ---
    rDerniereSauvegarde: app.libelleDerniereSauvegarde(),
    rSauvegardeAncienne: app.rappelerSauvegarde(),
    rSauvegardeStyle: app.rappelerSauvegarde()
      ? 'font-size:12px;font-weight:800;color:#6B4405;background:#FCF1D8;border-radius:9px;padding:8px 11px;line-height:1.45;'
      : 'font-size:12px;font-weight:700;color:#2B745C;background:#E6F0E7;border-radius:9px;padding:8px 11px;line-height:1.45;',
    // --- barèmes : ont-ils manqué la revalorisation du 1ᵉʳ janvier ? ---
    // Affiché sous les deux minimums, puisque les deux en dépendent.
    rBaremesPerime: app.avertissementBaremes(),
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
    // Une bascule n'est pas un bouton : `role="switch"` et `aria-checked`
    // disent aussi dans quel état elle se trouve (lib/a11y.js).
    deduireActif: !!(st.optionsJours && st.optionsJours.deduireAbsences),
    toggleDeduire: () => app.setOptionJour('deduireAbsences', !(st.optionsJours && st.optionsJours.deduireAbsences)),
    deduireTrackStyle: 'width:48px;height:28px;border-radius:999px;flex:none;cursor:pointer;position:relative;transition:background .15s;background:' + ((st.optionsJours && st.optionsJours.deduireAbsences) ? '#3FA37B' : '#D8D2E6') + ';',
    deduireKnobStyle: 'position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s;transform:translateX(' + ((st.optionsJours && st.optionsJours.deduireAbsences) ? '20px' : '0px') + ');',
    deduireExplain: (st.optionsJours && st.optionsJours.deduireAbsences)
      ? "Activé : chaque jour marqué « absence de l'enfant » est déduit, valorisé à salaire mensualisé ÷ jours d'accueil prévus par mois. Désactivez pour revenir au salaire fixe intact."
      : "Désactivé (sûr) : le salaire fixe mensualisé n'est jamais réduit par une absence. Le congé de l'assistante maternelle n'est pas concerné (voir Congés payés).",
    majoFerieValue: app.nfVal('o.majoferie', (st.optionsJours && st.optionsJours.majoFerieTrav) || 0),
    onMajoFerie: (e) => app.nfChange('o.majoferie', e.target.value, v => app.setOptionJour('majoFerieTrav', (v === '' ? 0 : parseFloat(v)) || 0)),
    // Mention de droits, en pied des Réglages : discrète, et à un seul
    // endroit dans le code (data/editeur.js).
    reglagesCopyright: MENTION_COPYRIGHT,
    resetData: () => app.reset(),
    doBackup: () => app.doBackup(),
    // Le partage natif : AirDrop, iCloud, Mail. Le bouton n'apparaît que là où
    // il existe — sur un ordinateur, la feuille de partage n'accepte souvent
    // pas les fichiers, et un bouton sans effet vaut moins que pas de bouton.
    partageShow: app.partageDisponible(),
    partagerSauvegarde: () => app.partagerSauvegarde(),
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
    // La convention de nommage des sauvegardes, expliquée une fois : c'est ce
    // qui la rend utile. Sans cette phrase, personne ne sait que le tri par
    // nom donne l'ordre chronologique.
    reglagesNomSauvegarde: 'Chaque sauvegarde porte sa date et son heure —'
      + ' « sauvegarde-assistante-maternelle-2026-09-04-1830.zip ». Rangées dans le même'
      + ' dossier et triées par nom, elles se suivent dans l’ordre : la plus récente arrive'
      + ' en dernier. Renommer un fichier ne l’empêche pas d’être restauré.',

  };
}
