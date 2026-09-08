/**
 * Écran Fiche enfant : identité, contexte familial, santé, rythmes, contrat,
 * horaires (avec cycle), paramètres de paie et suivi du paiement du mois.
 *
 * C'est le plus gros écran de l'application : il édite directement l'objet
 * enfant (chaque champ appelle `setEnfant`), donc chaque frappe est persistée.
 */

import { fmtEur, fmtH, fmtEcartH, fmtProrata, JOURS_ABBR, JOURS_FULL } from '../../lib/format.js';
import { MENTION_PAPIER } from '../../data/consentement.js';
import { AUTORISATIONS } from '../../data/autorisations.js';
import { EMPLACEMENTS_PROFIL } from '../../logic/profil.js';
import { SECTIONS_FICHE } from '../../logic/sections.js';

export function ficheVals(app, base) {
  const { st, en, pm } = base;
  // ---- fiche ----
  const ficheDue = app.monthTotal(en, st.payMonth);
  const fichePaid = app.paidAmount(en.id, st.payMonth);
  const isComplete = en.typeAnnee === 'Complète';
  const isModeFixe = app.remunMode(en) === 'fixe';
  const tImpl = (en.salaireFixe != null && en.salaireFixe !== '' && (+en.heuresMensuPrevues) > 0) ? (+en.salaireFixe / +en.heuresMensuPrevues) : null;
  const ficheTauxImpl = tImpl != null ? fmtEur(tImpl) + ' /h' : '— (renseigner montant et heures)';
  const fb = app.payBreakdown(en, st.payMonth);
  const ecMoisOrange = Math.abs(fb.ecart) >= 5;
  let cumPrev = 0, cumReel = 0;
  for (let m = 1; m <= 12; m++) { const mk = st.recapYear + '-' + String(m).padStart(2,'0'); if (app.monthHasData(en.id, mk)) { cumReel += app.payBreakdown(en, mk).hr; cumPrev += app.heuresPrevuesMois(en); } }
  const ecCumulOrange = Math.abs(cumReel - cumPrev) >= 10;
  // Concordance entre les horaires du contrat et les heures/jours par semaine.
  // Les horaires alimentent ces deux champs à chaque modification, mais ils
  // restent saisissables : on signale donc toute divergence volontaire.
  const contratHoraires = app.horairesRenseignes(en) ? app.contratDepuisHoraires(en) : null;
  const memeValeur = (a, b) => Math.abs((+a || 0) - (+b || 0)) < 0.01;
  const contratSuitHoraires = !!contratHoraires
    && memeValeur(en.heuresSem, contratHoraires.heuresSem)
    && memeValeur(en.joursSem, contratHoraires.joursSem);
  const contratEcart = !!contratHoraires && !contratSuitHoraires;
  const fmtJoursSem = (j) => (Number.isInteger(j) ? String(j) : String(j).replace('.', ','))
    + ' jour' + (j > 1 ? 's' : '');
  // Mois incomplet : le salaire mensualisé du mois affiché est proratisé.
  const proMois = fmtProrata(fb.prorata);
  // Cinq documents d'autorisation ; celui ouvert commande le bloc détaillé.
  const codeAuto = app.codeAutorisation();
  const consent = app.consentementDe(en, codeAuto);
  // Le renvoi depuis le cahier de vie doit OUVRIR la section, pas seulement y
  // faire défiler : sinon le lien conduirait à un bloc replié.
  const consentOuvert = !!st.consentOuvert || st.ancre === 'autorisationPhoto';
  const segOn = "padding:7px 13px;border-radius:9px;font-size:12.5px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.25);";
  const segOff = "padding:7px 13px;border-radius:9px;font-size:12.5px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:transparent;color:#6B6580;";
  const paieDefs = [
    { key:'taux', label:'Taux horaire net /h', step:'0.05', money:true },
    { key:'major', label:'Majoration > 45 h/sem', step:'1', money:false },
    { key:'entretien', label:'Entretien / jour', step:'0.05', money:true },
    { key:'midi', label:'Repas — midi', step:'0.05', money:true },
    { key:'gouter', label:'Repas — goûter', step:'0.05', money:true },
    { key:'km', label:'Indemnité / km', step:'0.01', money:true },
  ];
  // Indemnité d'entretien : le minimum se proratise sur la durée des
  // journées, donc il se juge enfant par enfant, pas dans les Réglages.
  const entr = app.bilanEntretien(en);
  // Taux horaire : saisi en net, comparé à un minimum publié en brut.
  const rem = app.bilanTaux(en);
  // Projet de contrat : ce qui manque est listé AVANT d'imprimer, sans quoi
  // l'utilisatrice découvrirait les pointillés sur le papier.
  const manqueContrat = app.contratManquants(en);
  const fichePaieRows = paieDefs.map(d => {
    const ov = (en.paie && en.paie[d.key] != null) ? en.paie[d.key] : '';
    const def = st.reglages[d.key];
    return {
      label: d.label,
      step: d.step,
      value: app.nfVal('paie.' + d.key, ov),
      placeholder: d.money ? Number(def).toFixed(2) : String(def),
      hint: ov === '' ? ('Défaut : ' + (d.money ? fmtEur(def) : def + ' %')) : 'Personnalisé',
      onChange: (e) => app.nfChange('paie.' + d.key, e.target.value, v => app.setPaieKey(en.id, d.key, v)),
      // Deux lignes portent un minimum : le taux horaire et l'entretien.
      alerte: (d.key === 'entretien' && entr.sous) || (d.key === 'taux' && rem.sous),
      alerteTexte: d.key === 'entretien' && entr.sous
        ? 'Minimum ' + fmtEur(entr.mini) + ' pour des journées de '
          + fmtH(entr.heuresJour) + (entr.plancherApplique ? ' (plancher conventionnel)' : '')
        : (d.key === 'taux' && rem.sous
          ? 'Minimum ' + fmtEur(rem.mini) + ' net, soit ' + fmtEur(rem.miniBrut) + ' brut'
            + (rem.titre ? ' (titre professionnel)' : '')
          : ''),
      alerteAction: d.key === 'entretien' ? (() => app.alignerEntretien(en.id))
        : d.key === 'taux' ? (() => app.alignerTaux(en.id)) : null,
      alerteActionLabel: d.key === 'entretien' ? ('Mettre à ' + fmtEur(entr.mini))
        : d.key === 'taux' && rem.mini != null ? ('Mettre à ' + fmtEur(rem.mini)) : '',
    };
  });

  return {
    // fiche
    ficheInitial: app.childGlyph(en), ficheInits: app.childInits(en),
    ficheFullName: en.prenom + ' ' + en.nom,
    ficheSub: [(app.ageFromDOB(en.dateNaissance) || 'âge à renseigner'), app.libelleParents(en)]
      .filter(Boolean).join(' · '),
    ficheAvatarStyle: `width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:32px;font-weight:700;background:linear-gradient(135deg,${en.colors[0]},${en.colors[1]});box-shadow:0 10px 22px -10px ${en.colors[0]};`,
    backToEnfants: () => app.setState({ screen: 'enfants' }),

    // --- sections repliables ---
    // Un résumé d'une ligne reste lisible quand la section est repliée : sans
    // lui, replier cacherait l'information au lieu de dégager de la place.
    ficheSecs: sectionsFiche(app, en, {
      civil: [app.ageFromDOB(en.dateNaissance) || 'âge à renseigner',
        (en.premature && (+en.semainesAmenorrhee) > 0) ? 'prématuré(e) à ' + en.semainesAmenorrhee + ' SA' : ''],
      famille: [en.langues, en.structureFamiliale],
      sante: [en.allergies ? 'Allergies : ' + en.allergies : 'Aucune allergie signalée',
        en.infosMedicales, en.autorisationPhoto ? 'photos autorisées' : ''],
      rythmes: [en.sommeil, en.doudou],
      contrat: [fmtH(app.heuresSemRef(en)) + '/sem.', fmtJoursSem(en.joursSem || 0),
        en.debutContrat ? 'depuis le ' + en.debutContrat : ''],
      remuneration: [fmtEur(app.salaireFixe(en)) + '/mois',
        isModeFixe ? 'montant fixe' : fmtEur(app.taux(en)) + '/h'],
      paie: [nbPersos(en) ? nbPersos(en) + ' valeur' + (nbPersos(en) > 1 ? 's' : '') + ' personnalisée'
        + (nbPersos(en) > 1 ? 's' : '') : 'Valeurs des Réglages'],
      heures: [fmtEcartH(fb.ecart) + ' ce mois', fmtH(fb.hr) + ' réelles'],
      paiement: [(ficheDue - fichePaid) <= 0.5 ? 'Solde réglé' : 'Reste ' + fmtEur(ficheDue - fichePaid),
        app.monthFull(pm)],
    }),

    // --- photos de présentation ---
    // Le portrait remplace les initiales dans la pastille : c'est lui qui fait
    // reconnaître l'enfant d'un coup d'œil.
    fichePortraitUrl: app.urlVignette(app.portraitDe(en)),
    ficheAPortrait: !!app.portraitDe(en) && !!app.urlVignette(app.portraitDe(en)),
    fichePhotosProfil: EMPLACEMENTS_PROFIL.map((e, i) => {
      const id = app.photosProfilDe(en)[i];
      const url = id ? app.urlVignette(id) : null;
      return {
        titre: e.titre,
        aide: e.aide,
        remplie: !!id,
        prete: !!url,
        url,
        onAjouter: () => app.declencherPhotoProfil(i),
        onVoir: () => (id ? app.ouvrirPhoto(id) : app.declencherPhotoProfil(i)),
        onRetirer: () => app.retirerPhotoProfil(i),
      };
    }),
    fichePhotoProfilInputRef: (el) => { app._profilInput = el; },
    onFichePhotoProfilFile: (e) => app.onPhotoProfilFile(e),
    fichePhotoProfilEnCours: !!st.photoProfilEnCours,
    // Rappel : l'autorisation signée ne couvre que l'image de l'enfant.
    fichePhotoProfilAide: "L'autorisation des parents porte sur l'enfant : évitez les photos où figure un adulte.",
    // identité
    fichePrenom: en.prenom ?? '',
    ficheNom: en.nom ?? '',
    ficheNaissance: en.dateNaissance ?? '',
    ficheAgeAuto: app.ageFromDOB(en.dateNaissance) || '—',
    // Papa / maman : saisis une seule fois ici, ils alimentent le texte de
    // l'autorisation photo et les deux emplacements de signature.
    ficheNomPapa: en.nomPapa ?? '',
    ficheNomMaman: en.nomMaman ?? '',
    // Ancien champ libre « Parent(s) référent(s) » : on ne peut pas deviner
    // qui est qui, donc on le rappelle jusqu'à ce qu'il soit recopié.
    ficheAncienParents: app.ancienneSaisieParents(en),
    ficheTel: en.tel ?? '',
    ficheEmail: en.email ?? '',
    ficheAllergies: en.allergies ?? '',
    ficheMedical: en.infosMedicales ?? '',
    onPrenom: (e) => app.setEnfant(en.id, { prenom: e.target.value }),
    onNom: (e) => app.setEnfant(en.id, { nom: e.target.value }),
    onNaissance: (e) => app.setEnfant(en.id, { dateNaissance: e.target.value }),
    onNomPapa: (e) => app.setEnfant(en.id, { nomPapa: e.target.value }),
    onNomMaman: (e) => app.setEnfant(en.id, { nomMaman: e.target.value }),
    onTel: (e) => app.setEnfant(en.id, { tel: e.target.value }),
    onEmail: (e) => app.setEnfant(en.id, { email: e.target.value }),
    onAllergies: (e) => app.setEnfant(en.id, { allergies: e.target.value }),
    onMedical: (e) => app.setEnfant(en.id, { infosMedicales: e.target.value }),
    // état civil & âge (prématurité)
    fichePremature: !!en.premature,
    ficheSA: app.nfVal('f.sa', en.semainesAmenorrhee ?? ''),
    ficheAgeReel: app.ageLabelMonths(app.chronoMonths(en.dateNaissance)),
    ficheAgeCorrige: app.ageLabelMonths(app.correctedMonths(en)),
    ficheShowCorrige: !!(en.premature && (+en.semainesAmenorrhee) > 0),
    premaBtnLabel: en.premature ? 'Oui' : 'Non',
    premaBtnStyle: en.premature
      ? "padding:7px 16px;border-radius:10px;font-size:13px;font-weight:800;font-family:'Quicksand',sans-serif;cursor:pointer;background:#EEEDFE;color:#3C3489;border:1.5px solid #B9B3F0;"
      : "padding:7px 16px;border-radius:10px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;",
    togglePremature: () => app.setEnfant(en.id, { premature: !en.premature }),
    // sélecteur d'animal repliable
    animalCurrent: en.animal || '🐾',
    animalPickerOpen: st.animalPickerOpen,
    toggleAnimalPicker: () => app.setState({ animalPickerOpen: !st.animalPickerOpen, colorPickerOpen: false }),
    animalOptions: ['🦊','🐻','🐨','🐰','🦉','🐥','🦔','🐢','🐱','🐧','🐮','🦁','🐭','🐸','🐶','🐷'].map(a => ({ emoji:a, onClick:()=>app.setState({ animalPickerOpen:false }, ()=>app.setEnfant(en.id,{animal:a})), style:'width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:21px;cursor:pointer;'+(en.animal===a?'background:#E6F0E7;border:2px solid #5FA98C;':'background:#FBFAFE;border:2px solid #ECE9F6;') })),
    // sélecteur de couleur de pastille repliable
    colorCurrentStyle: `width:42px;height:42px;border-radius:12px;flex:none;background:linear-gradient(135deg,${en.colors[0]},${en.colors[1]});box-shadow:inset 0 0 0 2px rgba(255,255,255,.4);`,
    colorPickerOpen: st.colorPickerOpen,
    toggleColorPicker: () => app.setState({ colorPickerOpen: !st.colorPickerOpen, animalPickerOpen: false }),
    colorOptions: [['#F2856D','#EBB84D'],['#5FA98C','#7FB6CC'],['#7C83DB','#9D7CDB'],['#3FA37B','#6BB7D8'],['#E2729C','#F2A1BE'],['#5BA8C9','#7CD0DB'],['#D98C5F','#EBC07D'],['#6FB07A','#A9D08A'],['#C97BB0','#E0A9D2'],['#E29A5B','#F2C078']].map(pair => {
      const sel = en.colors[0]===pair[0] && en.colors[1]===pair[1];
      return { onClick:()=>app.setState({ colorPickerOpen:false }, ()=>app.setEnfant(en.id,{colors:pair})), style:`width:42px;height:42px;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,${pair[0]},${pair[1]});`+(sel?'box-shadow:0 0 0 2px #fff,0 0 0 4px #5FA98C;':'box-shadow:inset 0 0 0 2px rgba(255,255,255,.4);') };
    }),
    onSA: (e) => app.nfChange('f.sa', e.target.value, v => app.setEnfant(en.id, { semainesAmenorrhee: v })),
    // contexte familial & langues
    ficheLangues: en.langues ?? '',
    ficheStructure: en.structureFamiliale ?? '',
    fichePersonnes: en.personnesAutorisees ?? '',
    onLangues: (e) => app.setEnfant(en.id, { langues: e.target.value }),
    onStructure: (e) => app.setEnfant(en.id, { structureFamiliale: e.target.value }),
    onPersonnes: (e) => app.setEnfant(en.id, { personnesAutorisees: e.target.value }),
    // santé & suivi
    ficheTraitements: en.traitements ?? '',
    ficheParticularites: en.particularites ?? '',
    ficheSuivis: en.suivis ?? '',
    // Majoration de la déduction fiscale : 4 fois le SMIC au lieu de 3
    // (voir logic/impots.js). Rien d'autre n'en dépend.
    ficheMajorationLabel: en.majorationHandicap ? 'Oui' : 'Non',
    ficheMajorationStyle: en.majorationHandicap
      ? "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:800;font-family:'Quicksand',sans-serif;cursor:pointer;background:#EFEDF9;color:#4A3F8A;border:1.5px solid #B9B3F0;"
      : "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;",
    ficheMajorationHint: en.majorationHandicap
      ? 'Déduction fiscale majorée : 4 × SMIC par journée au lieu de 3.'
      : 'À cocher si l’enfant ouvre droit à la majoration de salaire (handicap, maladie, inaptitude).',
    toggleMajoration: () => app.basculerMajorationHandicap(en.id),
    onTraitements: (e) => app.setEnfant(en.id, { traitements: e.target.value }),
    onParticularites: (e) => app.setEnfant(en.id, { particularites: e.target.value }),
    onSuivis: (e) => app.setEnfant(en.id, { suivis: e.target.value }),
    // Droit à l'image : conditionne le rappel affiché avant d'ajouter une photo
    // au cahier de vie (voir view/parts/activites.js).
    ficheAutorisationLabel: en.autorisationPhoto ? 'Oui' : 'Non',
    ficheAutorisationHint: en.autorisationPhoto
      ? 'Vous pouvez photographier l’enfant pour le cahier de vie.'
      : 'À recueillir par écrit avant de photographier l’enfant.',
    ficheAutorisationStyle: en.autorisationPhoto
      ? "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:800;font-family:'Quicksand',sans-serif;cursor:pointer;background:#E6F0E7;color:#2B745C;border:1.5px solid #9ACBB4;"
      : "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;",
    toggleAutorisationPhoto: () => app.setEnfant(en.id, { autorisationPhoto: !en.autorisationPhoto }),
    // Repère de destination pour le lien « Ouvrir la fiche de l'enfant » du
    // cahier de vie : la ligne défile jusqu'au centre et se surligne un instant.
    // --- consentement : texte signé, signatures, exemplaire papier ---
    // La signature à l'écran est un COMPLÉMENT : le papier reste obligatoire.
    // Les libellés le disent — ne pas les adoucir (voir data/consentement.js).
    // Replié par défaut : déplié, le bloc occupe la moitié de l'écran. Le renvoi
    // depuis le cahier de vie l'ouvre d'office, sinon le lien tomberait sur une
    // section fermée.
    ficheConsentOuvert: consentOuvert,
    ficheConsentChevron: consentOuvert ? '▾' : '▸',
    toggleConsent: () => app.setState({ consentOuvert: !consentOuvert, ancre: null }),
    ficheConsentResume: resumeConsentement(consent),
    // Résumé du document sélectionné, sous la liste.
    ficheDocResume: resumeConsentement(consent),
    // Seule l'autorisation photo a son modèle dans les Réglages.
    ficheDocModifiable: codeAuto === 'photo',
    ficheDocSourceTexte: codeAuto === 'photo'
      ? 'Modifiable dans les Réglages. Le texte réellement signé est conservé tel quel.'
      : 'Texte fourni par l’application. Celui réellement signé est conservé tel quel.',
    // --- les cinq documents d'autorisation ---
    // Une ligne par document, avec son état : la liste tient dans un écran,
    // là où cinq blocs dépliés en occuperaient cinq.
    ficheAutorisations: AUTORISATIONS.map((a) => {
      const c = app.consentementDe(en, a.code);
      const nb = (c.signatures || []).filter(Boolean).length;
      const papier = !!(c.papier && c.papier.signe);
      const complet = papier && nb >= 1;
      const ouvert = a.code === codeAuto && consentOuvert;
      return {
        code: a.code,
        titre: a.titre,
        court: a.court,
        emoji: a.emoji,
        etat: complet ? 'Complète' : nb ? 'Papier manquant' : papier ? 'Papier seul' : a.resume,
        etatStyle: complet
          ? 'flex:none;background:#E6F0E7;color:#2B745C;border-radius:7px;padding:3px 8px;font-size:10.5px;font-weight:800;'
          : (nb || papier)
            ? 'flex:none;background:#FCF1D8;color:#6B4405;border-radius:7px;padding:3px 8px;font-size:10.5px;font-weight:800;'
            : 'flex:none;background:#F1EFF7;color:#6B6580;border-radius:7px;padding:3px 8px;font-size:10.5px;font-weight:800;',
        ouvert,
        chevron: ouvert ? '▾' : '▸',
        ligneStyle: 'display:flex;align-items:center;gap:10px;padding:10px 11px;border-radius:12px;'
          + 'cursor:pointer;' + (ouvert ? 'background:#F4F1FB;' : 'background:#FBFAFE;'),
        onOuvrir: () => app.ouvrirAutorisation(a.code),
      };
    }),
    // Combien sont complètes : la ligne de résumé du bloc replié.
    ficheAutorisationsBilan: (() => {
      const n = AUTORISATIONS.filter((a) => {
        const c = app.consentementDe(en, a.code);
        return !!(c.papier && c.papier.signe) && (c.signatures || []).filter(Boolean).length >= 1;
      }).length;
      return n + ' sur ' + AUTORISATIONS.length + ' complète' + (n > 1 ? 's' : '');
    })(),
    ficheAutorisationTitre: (AUTORISATIONS.find((a) => a.code === codeAuto) || AUTORISATIONS[0]).titre,
    ficheConsentTexte: app.texteConsentement(en, codeAuto),
    ficheConsentMentionPapier: MENTION_PAPIER,
    // Les noms viennent de la fiche (bloc Identité) : les saisir deux fois
    // laisserait le texte signé et l'état civil diverger.
    ficheConsentSansNoms: !app.aNomsParents(en),
    ficheConsentNomsRappel: app.aNomsParents(en)
      ? 'Noms repris de la fiche : ' + app.libelleParents(en)
      : 'Renseignez le nom du papa et de la maman dans « Identité » : ils'
        + ' rempliront automatiquement le « Je soussigné(e) » du texte.',
    ficheConsentSignatures: [0, 1].map((i) => {
      const s = (consent.signatures || [])[i];
      return {
        rang: 'Parent ' + (i + 1),
        signe: !!s,
        nom: s ? s.nom : '',
        dateLabel: s ? 'Signé le ' + dateFr(s.date) : '',
        url: s && s.photoId ? app.urlVignette(s.photoId) : null,
        onSigner: () => app.ouvrirSignature(en.id, i, codeAuto),
        onRetirer: () => app.retirerSignature(en.id, i, codeAuto),
      };
    }),
    ficheConsentNbSignatures: (consent.signatures || []).filter(Boolean).length,
    fichePapierSigne: !!(consent.papier && consent.papier.signe),
    fichePapierLabel: (consent.papier && consent.papier.signe)
      ? 'Exemplaire papier signé et conservé' + (consent.papier.date ? ' — ' + dateFr(consent.papier.date) : '')
      : 'Exemplaire papier signé et conservé',
    fichePapierStyle: (consent.papier && consent.papier.signe)
      ? 'width:24px;height:24px;flex:none;border-radius:8px;background:#48806A;border:1.8px solid #5FA98C;'
        + 'display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:900;cursor:pointer;'
      : 'width:24px;height:24px;flex:none;border-radius:8px;background:#fff;border:1.8px solid #D8D3E6;'
        + 'display:flex;align-items:center;justify-content:center;cursor:pointer;',
    fichePapierCoche: (consent.papier && consent.papier.signe) ? '✓' : '',
    togglePapier: () => app.basculerPapier(en.id, codeAuto),
    ficheConsentImprimer: () => app.imprimerAutorisation(en.id, codeAuto),
    // Bilan affiché : tant que le papier manque, l'autorisation est incomplète.
    ficheConsentBilan: bilanConsentement(consent),
    ficheConsentBilanStyle: bilanConsentement(consent).complet
      ? 'margin-top:11px;background:#E6F0E7;border-radius:11px;padding:10px 12px;font-size:12px;'
        + 'font-weight:700;color:#2B745C;line-height:1.45;'
      : 'margin-top:11px;background:#FAEEDA;border-radius:11px;padding:10px 12px;font-size:12px;'
        + 'font-weight:700;color:#633806;line-height:1.45;',

    // --- feuille de signature ---
    signatureOuverte: !!st.signature,
    signatureTitre: st.signature ? 'Signature du parent ' + (st.signature.index + 1) : '',
    signatureSousTitre: 'Autorisation photo — ' + ((en.prenom || '') + ' ' + (en.nom || '')).trim(),
    signatureTexte: app.texteConsentement(en),
    signatureMentionPapier: MENTION_PAPIER,
    signatureNom: st.signatureNom ?? '',
    onSignatureNom: (e) => app.onSignatureNom(e),
    signatureCanvasRef: (el) => app.signatureCanvasRef(el),
    onSignatureDown: (e) => app.onSignatureDown(e),
    onSignatureMove: (e) => app.onSignatureMove(e),
    onSignatureUp: () => app.onSignatureUp(),
    signatureEffacer: () => app.effacerSignature(),
    signatureFermer: () => app.fermerSignature(),
    signatureValider: () => app.validerSignature(),
    signatureEtat: st.signatureVide ? 'Zone vide' : 'Signature tracée',
    signatureValiderStyle: (st.signatureVide || !(st.signatureNom || "").trim())
      ? "flex:2;text-align:center;border-radius:15px;padding:14px;cursor:not-allowed;font-family:'Quicksand',sans-serif;font-size:14.5px;font-weight:700;background:#DCE7DE;color:#9BB3A4;"
      : "flex:2;text-align:center;border-radius:15px;padding:14px;cursor:pointer;font-family:'Quicksand',sans-serif;font-size:14.5px;font-weight:700;background:#48806A;color:#fff;box-shadow:0 10px 20px -10px rgba(95,169,140,.8);",

    ficheAutorisationRef: (el) => app.signalerAncre(el, 'autorisationPhoto'),
    ficheAutorisationEncadre: st.ancre === 'autorisationPhoto'
      ? 'margin:6px -10px 0;padding:10px;border-radius:14px;background:#FFF6DF;'
        + 'box-shadow:0 0 0 2px #EBB84D;transition:background .4s,box-shadow .4s;'
      : 'margin:6px -10px 0;padding:10px;border-radius:14px;background:transparent;'
        + 'box-shadow:0 0 0 0 rgba(235,184,77,0);transition:background .6s,box-shadow .6s;',
    // rythmes & habitudes
    ficheSommeil: en.sommeil ?? '',
    ficheRepas: en.repas ?? '',
    ficheProprete: en.proprete ?? '',
    ficheDoudou: en.doudou ?? '',
    ficheRituels: en.rituels ?? '',
    onSommeil: (e) => app.setEnfant(en.id, { sommeil: e.target.value }),
    onRepas: (e) => app.setEnfant(en.id, { repas: e.target.value }),
    onProprete: (e) => app.setEnfant(en.id, { proprete: e.target.value }),
    onDoudou: (e) => app.setEnfant(en.id, { doudou: e.target.value }),
    onRituels: (e) => app.setEnfant(en.id, { rituels: e.target.value }),
    // contrat
    // ---- cycle d'horaires ----
    cycleMemes: !app.cycleOn(en),
    cycleActif: app.cycleOn(en),
    cycleCheckStyle: 'width:22px;height:22px;flex:none;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;'
      + (app.cycleOn(en) ? 'background:#fff;border:1.8px solid #D8D3E6;' : 'background:#48806A;border:1.8px solid #5FA98C;'),
    cycleCheckMark: app.cycleOn(en) ? '' : '✓',
    toggleCycleMemes: () => app.setCycleActif(en.id, app.cycleOn(en) ? false : true),
    cycleNbOptions: [2,3,4].map(n => ({
      label: String(n),
      onPick: () => app.setCycleNb(en.id, n),
      style: "min-width:34px;text-align:center;padding:7px 10px;border-radius:9px;font-family:'Quicksand',sans-serif;font-size:13px;font-weight:800;cursor:pointer;"
        + (app.cycleNb(en) === n ? 'background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.3);' : 'background:transparent;color:#8E9A92;'),
    })),
    cycleTabs: app.cycleWeeks(en).map((w, i) => ({
      label: 'S' + (i+1),
      hours: fmtH(app.heuresSemGrille(w)),
      onPick: () => app.setState({ cycleSel: i }),
      style: "flex:1;min-width:0;text-align:center;padding:7px 3px;border-radius:11px;font-family:'Quicksand',sans-serif;font-size:13px;font-weight:800;cursor:pointer;line-height:1.15;"
        + (app.cycleSelIdx(en) === i ? 'background:#48806A;color:#fff;box-shadow:0 4px 10px -5px rgba(47,125,99,.7);' : 'background:#fff;color:#6B6580;border:1.5px solid #ECE9F6;'),
      hoursStyle: 'display:block;font-size:10.5px;font-weight:800;margin-top:2px;white-space:nowrap;'
        + (app.cycleSelIdx(en) === i ? '' : 'color:#6B6580;'),
    })),
    cycleHint: 'Le cycle tourne en boucle (sem. 1 → ' + app.cycleNb(en) + ' → sem. 1), à partir du début de contrat'
      + (app.cycleAnchor(en).auto ? ' — début de contrat non renseigné : le repère part du 1ᵉʳ mois d\'utilisation' : '')
      + ' — à vérifier selon le contrat.',
    cycleMoyenne: 'Moyenne du cycle : ' + fmtH(app.heuresSemRef(en)) + '/sem. — utilisée pour la mensualisation',
    ficheHorairesJours: app.joursActifs(en).map((d, i) => ({
      dayLabel: JOURS_ABBR[i],
      // Noms accessibles : sept lignes identiques, il faut dire de quel jour
      // et de quelle borne il s'agit (lib/a11y.js).
      toggleLabel: 'Accueil le ' + JOURS_FULL[i].toLowerCase(),
      debutLabel: 'Heure d’arrivée, ' + JOURS_FULL[i].toLowerCase(),
      finLabel: 'Heure de départ, ' + JOURS_FULL[i].toLowerCase(),
      on: !!d.on,
      off: !d.on,
      debut: d.debut || '08:30',
      fin: d.fin || '17:00',
      duree: d.on ? fmtH(app.hDuree(d)) : '',
      options: app.timeOptions(),
      dayStyle: 'width:42px;flex:none;text-align:center;border-radius:9px;padding:8px 0;font-family:\'Quicksand\',sans-serif;font-size:12.5px;font-weight:800;cursor:pointer;' + (d.on ? 'background:#E6F0E7;color:#2B745C;' : 'background:#F1EFF7;color:#6B6580;'),
      onToggle: () => app.setHoraireJour(en.id, i, { on: !d.on }),
      onPickDebut: () => app.setState({ timeSheet: { day: i, field: 'debut' } }),
      onPickFin: () => app.setState({ timeSheet: { day: i, field: 'fin' } }),
    })),
    ficheHorairesResume: app.resumeHoraires(en),
    // --- l'employeur, pour le contrat de travail ---
    ficheAdresseParents: en.adresseParents ?? '',
    onAdresseParents: (e) => app.setEnfant(en.id, { adresseParents: e.target.value }),
    fichePajemploi: en.numeroPajemploi ?? '',
    onPajemploi: (e) => app.setEnfant(en.id, { numeroPajemploi: e.target.value }),
    fichePeriodeEssai: en.periodeEssai ?? '',
    onPeriodeEssai: (e) => app.setEnfant(en.id, { periodeEssai: e.target.value }),
    fichePeriodeEssaiAide: 'Deux mois au maximum. Laissé vide, aucune période d’essai'
      + ' ne s’applique.',
    ficheJourPaiement: en.jourPaiement ?? '',
    onJourPaiement: (e) => app.setEnfant(en.id, { jourPaiement: e.target.value }),
    // Modalité de paiement des congés : une mention obligatoire du contrat.
    ficheCongesMensuel: en.congesModalite !== 'prise',
    ficheCongesModaliteOptions: [
      { code: 'mensuel', label: 'Chaque mois' },
      { code: 'prise', label: 'À la prise' },
    ].map((o) => ({
      label: o.label,
      style: 'flex:1;text-align:center;border-radius:9px;padding:8px 6px;font-size:12.5px;'
        + "font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;"
        + ((o.code === 'prise' ? en.congesModalite === 'prise' : en.congesModalite !== 'prise')
          ? 'background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.3);'
          : 'background:transparent;color:#6B6580;'),
      onPick: () => app.setEnfant(en.id, { congesModalite: o.code }),
    })),
    ficheFeriesLabel: en.ferieTravailles ? 'Travaillés' : 'Non travaillés',
    ficheFeriesStyle: en.ferieTravailles
      ? "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:800;font-family:'Quicksand',sans-serif;cursor:pointer;background:#FDE7E1;color:#8C2F1C;border:1.5px solid #E9A392;"
      : "flex:none;padding:7px 16px;border-radius:10px;font-size:13px;font-weight:700;font-family:'Quicksand',sans-serif;cursor:pointer;background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;",
    toggleFeries: () => app.setEnfant(en.id, { ferieTravailles: !en.ferieTravailles }),
    // --- le projet de contrat ---
    ficheContratImprimer: () => app.imprimerContrat(en.id),
    ficheContratComplet: manqueContrat.length === 0,
    ficheContratManquants: manqueContrat,
    ficheContratManqueLabel: manqueContrat.length === 0 ? ''
      : manqueContrat.length + ' élément' + (manqueContrat.length > 1 ? 's' : '')
        + ' manque' + (manqueContrat.length > 1 ? 'nt' : '') + ' au contrat :',
    ficheContratAide: 'Un projet à relire, compléter et signer en deux exemplaires.'
      + ' L’application assemble ce qu’elle sait ; elle ne garantit pas qu’un contrat'
      + ' soit complet.',
    ficheDebut: en.debutContrat ?? '',
    ficheFin: en.finContrat ?? '',
    onDebut: (e) => app.setEnfant(en.id, { debutContrat: e.target.value }),
    onFin: (e) => app.setEnfant(en.id, { finContrat: e.target.value }),
    ficheHeuresSem: app.nfVal('f.hsem', en.heuresSem),
    ficheJoursSem: app.nfVal('f.jsem', en.joursSem),
    onHeuresSem: (e) => app.nfChange('f.hsem', e.target.value, v => app.setEnfant(en.id, { heuresSem: parseFloat(v)||0 })),
    onJoursSem: (e) => app.nfChange('f.jsem', e.target.value, v => app.setEnfant(en.id, { joursSem: parseFloat(v)||0 })),
    // Lien entre les horaires du contrat et les heures/jours par semaine :
    // renseigné et concordant -> simple rappel ; renseigné et divergent ->
    // avertissement + bouton de reprise ; non renseigné -> ni l'un ni l'autre.
    ficheContratSuitHoraires: contratSuitHoraires,
    ficheContratEcart: contratEcart,
    ficheContratEcartLabel: contratHoraires
      ? 'Les horaires totalisent ' + fmtH(contratHoraires.heuresSem) + ' sur '
        + fmtJoursSem(contratHoraires.joursSem)
      : '',
    ficheContratReprendre: () => app.reprendreHoraires(en.id),
    ficheIncomplete: !isComplete,
    ficheSemaines: app.nfVal('f.sem', en.semaines),
    onSemaines: (e) => app.nfChange('f.sem', e.target.value, v => app.setEnfant(en.id, { semaines: parseFloat(v)||0 })),
    setComplete: () => app.setEnfant(en.id, { typeAnnee: 'Complète' }),
    setIncomplete: () => app.setEnfant(en.id, { typeAnnee: 'Incomplète' }),
    btnCompleteStyle: isComplete ? segOn : segOff,
    btnIncompleteStyle: isComplete ? segOff : segOn,
    fichePaieRows,
    fichePaieTitle: 'Paramètres de paie de l\'enfant',
    // Rappel brut/net : la saisie est en net, les minimums sont publiés en brut.
    ficheTauxBrut: rem.brut == null ? ''
      : fmtEur(rem.net) + ' net de l’heure, soit environ ' + fmtEur(rem.brut) + ' brut.',
    fichePaieHint: isModeFixe ? 'Taux utilisé pour les heures en plus. Vide = valeur des Réglages.' : 'Laisser vide = valeur des Réglages par défaut',
    // mode de rémunération
    isModeFixe,
    setModeCalc: () => app.setEnfant(en.id, { remunMode: 'calculee' }),
    setModeFixe: () => app.setEnfant(en.id, { remunMode: 'fixe' }),
    modeCalcStyle: !isModeFixe ? segOn : segOff,
    modeFixeStyle: isModeFixe ? segOn : segOff,
    ficheSalaireFixe: app.nfVal('f.salfixe', en.salaireFixe ?? ''),
    ficheHeuresMensuPrev: app.nfVal('f.hmens', en.heuresMensuPrevues ?? ''),
    onSalaireFixe: (e) => app.nfChange('f.salfixe', e.target.value, v => app.setEnfant(en.id, { salaireFixe: v })),
    onHeuresMensuPrev: (e) => app.nfChange('f.hmens', e.target.value, v => app.setEnfant(en.id, { heuresMensuPrevues: v })),
    ficheTauxImplicite: ficheTauxImpl,
    ficheHeuresAnneePrev: app.nfVal('f.hannee', en.heuresAnneePrevues ?? ''),
    onHeuresAnneePrev: (e) => app.nfChange('f.hannee', e.target.value, v => app.setEnfant(en.id, { heuresAnneePrevues: v })),
    ficheHeuresAnneePlaceholder: fmtH(app.heuresPrevuesMois(en)*12) + ' (auto)',
    ficheSalaireTag: isModeFixe ? 'Montant mensuel fixe' : 'Calculé depuis le taux',
    ficheSalaireMensuLabel: fmtEur(app.salaireFixe(en)),
    ficheCalcDetail: isModeFixe ? 'Versé à l\'identique chaque mois (mensualisation)' : (fmtH(app.heuresMensu(en)) + ' mensualisées × ' + fmtEur(app.taux(en)) + ' — versé à l\'identique chaque mois'),
    // suivi heures réelles vs prévues
    ficheMonthLabel: app.monthFull(st.payMonth),
    ficheYearLabel: String(st.recapYear),
    ficheHPrevMois: fmtH(fb.heuresPrevues),
    ficheHReelMois: fmtH(fb.hr),
    ficheEcartMois: fmtEcartH(fb.ecart),
    ficheEcartMoisColor: ecMoisOrange ? '#9F5617' : '#2B745C',
    ficheEcartMoisBg: ecMoisOrange ? '#FAEEDA' : '#E6F0E7',
    ficheCumulDetail: fmtH(cumReel) + ' réelles / ' + fmtH(cumPrev) + ' prévues',
    ficheEcartCumul: fmtEcartH(cumReel - cumPrev),
    ficheEcartCumulColor: ecCumulOrange ? '#9F5617' : '#2B745C',
    ficheEcartCumulBg: ecCumulOrange ? '#FAEEDA' : '#E6F0E7',
    // paiement du mois (sélecteur de mois propre)
    fichePayMonth: app.monthFull(pm),
    fichePayPrev: () => app.setState({ payMonth: app.shiftMonth(pm,-1) }),
    fichePayNext: () => app.setState({ payMonth: app.shiftMonth(pm,1) }),
    ficheProShow: !!proMois,
    ficheProCourt: proMois ? proMois.court : '',
    ficheProLong: proMois ? proMois.long : '',
    ficheProStyle: proMois && proMois.alerte
      ? 'margin-top:10px;background:#FDE7E1;border-radius:11px;padding:10px 12px;font-size:11.5px;font-weight:700;color:#8C2F1C;line-height:1.45;'
      : 'margin-top:10px;background:#FCF1D8;border-radius:11px;padding:10px 12px;font-size:11.5px;font-weight:700;color:#6B4405;line-height:1.45;',
    ficheDueLabel: fmtEur(ficheDue),
    fichePaidValue: app.nfVal('f.paid', app.paidAmount(en.id, pm) || ''),
    onFichePaid: (e) => app.nfChange('f.paid', e.target.value, v => app.setPaid(en.id, pm, v)),
    ficheResteLabel: fmtEur(Math.max(0, ficheDue - fichePaid)),
    ficheResteColor: (ficheDue - fichePaid) <= 0.5 ? '#2C7558' : '#A74E3B',
    ficheResteCaption: (ficheDue - fichePaid) <= 0.5 ? 'Solde réglé · à jour' : 'Reste à payer',
    fichePayPctLabel: (ficheDue > 0 ? Math.min(100, Math.round(fichePaid/ficheDue*100)) : 0) + '% payé',
    ficheProgressWidth: (ficheDue > 0 ? Math.min(100, Math.round(fichePaid/ficheDue*100)) : 0) + '%',
    ficheProgressColor: (ficheDue - fichePaid) <= 0.5 ? '#3FA37B' : 'linear-gradient(90deg,#5FA98C,#7FB6CC)',

  };
}

/** « 01/09/2026 » à partir d'une date ISO. */
function dateFr(iso) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR');
}

/**
 * Où en est l'autorisation. Le papier est obligatoire : tant qu'il manque,
 * l'autorisation n'est jamais annoncée comme complète.
 */
function bilanConsentement(c) {
  const nb = ((c && c.signatures) || []).filter(Boolean).length;
  const papier = !!(c && c.papier && c.papier.signe);
  if (papier && nb >= 1) {
    return { complet: true, texte: 'Autorisation complète : ' + nb + ' signature'
      + (nb > 1 ? 's' : '') + ' recueillie' + (nb > 1 ? 's' : '') + ' et exemplaire papier conservé.' };
  }
  if (nb >= 1 && !papier) {
    return { complet: false, texte: 'Signature recueillie sur le téléphone. Il reste à faire signer '
      + "l'exemplaire papier, qui seul fait foi — imprimez-le ci-dessous." };
  }
  if (!nb && papier) {
    return { complet: false, texte: "L'exemplaire papier est conservé. Vous pouvez aussi recueillir "
      + 'la signature des parents sur le téléphone.' };
  }
  return { complet: false, texte: "Aucune signature enregistrée. Imprimez l'autorisation, faites-la "
    + 'signer sur papier, et recueillez si vous le souhaitez la signature sur le téléphone.' };
}

/** Une ligne de bilan, visible même quand le bloc est replié. */
function resumeConsentement(c) {
  const nb = ((c && c.signatures) || []).filter(Boolean).length;
  const papier = !!(c && c.papier && c.papier.signe);
  if (papier && nb) return nb + ' signature' + (nb > 1 ? 's' : '') + ' · papier conservé';
  if (nb) return nb + ' signature' + (nb > 1 ? 's' : '') + ' · papier manquant';
  if (papier) return "Papier conservé · aucune signature à l'écran";
  return 'Rien de signé';
}

/** Un résumé de section : les morceaux non vides, coupés à la bonne longueur. */
function resumeSection(morceaux) {
  const t = (morceaux || [])
    .map((m) => String(m == null ? '' : m).trim())
    .filter((m) => m && m !== '—')
    .join(' · ');
  return t.length > 58 ? t.slice(0, 57).replace(/[ ·]+$/, '') + '…' : t;
}

/** Combien de tarifs cet enfant a-t-il en propre (le reste vient des Réglages) ? */
function nbPersos(en) {
  return ['taux', 'major', 'entretien', 'midi', 'gouter', 'km']
    .filter((k) => en.paie && en.paie[k] != null && en.paie[k] !== '').length;
}

/**
 * L'en-tête de chaque section repliable : titre, résumé, chevron, bascule.
 * Le titre de « Paramètres de paie » est déjà calculé ailleurs (il change avec
 * le mode de rémunération), d'où la reprise de `fichePaieTitle`.
 */
function sectionsFiche(app, en, resumes) {
  const out = {};
  SECTIONS_FICHE.forEach((s) => {
    const ouvert = app.sectionOuverte(s.cle);
    out[s.cle] = {
      cle: s.cle,
      titre: s.cle === 'paie' ? "Paramètres de paie de l'enfant"
        : s.cle === 'heures' ? s.titre + ' · ' + app.monthFull(app.state.payMonth)
          : s.titre,
      resume: ouvert ? '' : resumeSection(resumes[s.cle]),
      ouvert,
      chevron: ouvert ? '▾' : '▸',
      // La géométrie de l'en-tête vit ici, comme tout style calculé (§3).
      entete: 'display:flex;align-items:center;gap:10px;cursor:pointer;margin-top:-2px;'
        + 'padding:2px 0;' + (ouvert ? 'margin-bottom:10px;' : ''),
      titreStyle: "font-family:'Quicksand',sans-serif;font-size:13px;font-weight:700;"
        + 'color:#6B6580;text-transform:uppercase;letter-spacing:.04em;',
      onToggle: () => app.basculerSection(s.cle),
    };
  });
  return out;
}
