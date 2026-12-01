/**
 * Données d'exemple (« mode démo »).
 *
 * Reprises telles quelles de l'export d'origine. Elles servent à deux choses :
 *  1. peupler l'écran de découverte (« Découvrir avec des exemples ») ;
 *  2. de gabarit de migration : au chargement, les champs d'identité ajoutés
 *     depuis la dernière version sont fusionnés sur les enfants enregistrés
 *     (voir logic/storage.js).
 *
 * ⚠️ Ne pas modifier les `id` (« lea », « tom », « jade ») : ils servent de clé
 * dans les données enregistrées des utilisateurs déjà passés par le mode démo.
 */

export const seedEnfants = [
  { id:'lea', prenom:'Léa', nom:'Moreau', animal:'🦊', colors:['#F2856D','#EBB84D'], dateNaissance:'12/02/2024', premature:false, semainesAmenorrhee:'', langues:'Français', structureFamiliale:'Parents ensemble', personnesAutorisees:'Camille & Thomas Moreau, grand-mère (Annie)', parents:'Camille & Thomas Moreau', nomPapa:'Thomas Moreau', nomMaman:'Camille Moreau', tel:'06 12 34 56 78', email:'famille.moreau@mail.fr', allergies:'Arachides, œuf', traitements:'—', particularites:'—', suivis:'—', sommeil:'1 sieste (13h–15h), doudou lapin + tototte', repas:'Mange seule à la cuillère, aime peu les légumes verts', proprete:'En cours, couches', doudou:'Lapin gris « Pino »', rituels:'Câlin + histoire courte au coucher', infosMedicales:"PAI en place — trousse d'urgence", horaires:'Lun–Ven · 8h30–17h00', debutContrat:'02/09/2024', finContrat:'', horairesJours:[{on:true,debut:'08:30',fin:'17:00'},{on:true,debut:'08:30',fin:'17:00'},{on:true,debut:'08:30',fin:'17:00'},{on:true,debut:'08:30',fin:'17:00'},{on:true,debut:'08:30',fin:'17:00'},{on:false,debut:'08:30',fin:'17:00'},{on:false,debut:'08:30',fin:'17:00'}], typeAnnee:'Complète', semaines:52, heuresSem:42.5, joursSem:5, paie:{ taux:4.2 } },
  { id:'tom', prenom:'Tom', nom:'Bernard', animal:'🐻', colors:['#7C83DB','#9D7CDB'], dateNaissance:'05/12/2024', premature:true, semainesAmenorrhee:'34', langues:'Français, espagnol', structureFamiliale:'Parents ensemble', personnesAutorisees:'Julie & Marc Bernard', parents:'Julie & Marc Bernard', nomPapa:'Marc Bernard', nomMaman:'Julie Bernard', tel:'06 98 76 54 32', email:'julie.bernard@mail.fr', allergies:'—', traitements:'—', particularites:'Né prématuré (34 SA), suivi de croissance', suivis:'Suivi néonatal (consultations régulières)', sommeil:'2 siestes courtes', repas:'Biberon + début diversification', proprete:'Couches', doudou:'Petit ours beige', rituels:'Berceuse, lumière tamisée', infosMedicales:'—', horaires:'Lun–Ven · 8h00–15h00', debutContrat:'06/01/2025', finContrat:'', horairesJours:[{on:true,debut:'08:00',fin:'15:00'},{on:true,debut:'08:00',fin:'15:00'},{on:true,debut:'08:00',fin:'15:00'},{on:true,debut:'08:00',fin:'15:00'},{on:true,debut:'08:00',fin:'15:00'},{on:false,debut:'08:00',fin:'15:00'},{on:false,debut:'08:00',fin:'15:00'}], typeAnnee:'Complète', semaines:52, heuresSem:35, joursSem:5, paie:{ taux:null } },
  { id:'jade', prenom:'Jade', nom:'Petit', animal:'🐨', colors:['#3FA37B','#6BB7D8'], dateNaissance:'20/06/2023', premature:false, semainesAmenorrhee:'', langues:'Français, arabe', structureFamiliale:'Garde alternée', personnesAutorisees:'Sarah Petit, Yanis Petit, tante (Leïla)', parents:'Sarah & Yanis Petit', nomPapa:'Yanis Petit', nomMaman:'Sarah Petit', tel:'07 11 22 33 44', email:'petit.famille@mail.fr', allergies:'Lactose', traitements:'—', particularites:'—', suivis:'Orthophonie (1×/sem.)', sommeil:'1 sieste (12h30–14h)', repas:'Autonome, mange de tout (sans lactose)', proprete:'Acquise le jour', doudou:'Foulard de maman', rituels:'Comptine + veilleuse', infosMedicales:'Intolérance au lactose', horaires:'Lun, Mer–Ven · 8h30–16h00', debutContrat:'01/09/2024', finContrat:'', horairesJours:[{on:true,debut:'08:30',fin:'16:00'},{on:false,debut:'08:30',fin:'16:00'},{on:true,debut:'08:30',fin:'16:00'},{on:true,debut:'08:30',fin:'16:00'},{on:true,debut:'08:30',fin:'16:00'},{on:false,debut:'08:30',fin:'16:00'},{on:false,debut:'08:30',fin:'16:00'}], typeAnnee:'Incomplète', semaines:46, heuresSem:30, joursSem:4, paie:{ taux:null } },
];


export const seedPaye = {
  lea: { '2026-04': 773.5, '2026-05': 994.22, '2026-06': 520 },
  tom: { '2026-04': 606.67, '2026-05': 796.67, '2026-06': 600 },
  jade: { '2026-04': 460, '2026-05': 556, '2026-06': 0 },
};

/** État initial de l’application (mode démo par défaut). */
export const initialState = {
  onboarded: false,
  isDemo: true,
  // Nom de l'assistante maternelle qui utilise l'application (écran Réglages).
  // Sert à l'accueil affiché au lancement.
  amNom: 'Nadia',
  // Écran d'accueil du lancement : transitoire, remis à true à chaque ouverture
  // (voir logic/storage.js) et jamais restauré depuis la sauvegarde.
  splash: true,
  splashLeaving: false,
  splashMsg: 0,
  splashImg: 0,
  cycleSel: 0,
  screen: 'saisie',
  selChild: 'lea',
  selWeek: 2,
  selMonth: '2026-06',
  payMonth: '2026-06',
  recapYear: 2026,
  congesYear: 2026,
  pajeMonth: '2026-06',
  period: 'mois',
  pickerOpen: false,
  pickerMonth: '2026-06',
  selObs: null,
  obsOpen: { autonomie: true, dev: true, langage: true },
  observations: {},
  // Cahier de vie : activites par enfant (voir logic/activites.js)
  activites: {},
  // Sous-onglet de l'ecran Observations : 'reperes' ou 'activites'
  obsTab: 'reperes',
  selAct: null,
  // Filtre de periode du cahier de vie : 'tout', 'annee' ou 'mois'.
  // actMois porte le mois ET l'annee de reference.
  actPeriode: 'tout',
  actMois: '2026-06',
  // Transitoires : visionneuse ouverte, nombre de photos en cours d'import
  // Ancre : element vers lequel on vient de naviguer, surligne un instant
  ancre: null,
  // Feuille de signature ouverte : { idEnfant, index } ou null
  signature: null,
  signatureNom: '',
  signatureVide: true,
  // Modèle de texte d'autorisation photo, modifiable dans les Réglages
  consentementTexte: '',
  // Bloc « consentement » de la fiche enfant : replié par défaut
  consentOuvert: false,
  // Emplacement de photo de présentation en cours de remplissage
  photoProfilCible: 0,
  photoProfilEnCours: false,
  photoViewer: null,
  photoImport: 0,
  animalPickerOpen: false,
  colorPickerOpen: false,
  // `entretien` part du minimum conventionnel en vigueur (90 % du minimum
  // garanti pour 9 h, voir data/baremes.js). Les utilisatrices déjà
  // installées gardent leur valeur : seule une base neuve prend celle-ci.
  reglages: { taux: 4.0, major: 25, entretien: 3.96, midi: 4.5, gouter: 1.5, km: 0.32 },
  optionsJours: { deduireAbsences: false, majoFerieTrav: 0, entretienHoraire: false },
  // Propriétés de l'assistante maternelle, pas des tarifs : elles décalent
  // le minimum de rémunération (voir logic/remuneration.js).
  // Identité professionnelle de l'assistante maternelle : le contrat de
  // travail les exige toutes (voir logic/agrement.js).
  amNomFamille: '',
  amAdresse: '',
  amTelephone: '',
  amEmail: '',
  amAgrement: { numero: '', delivrePar: '', obtenu: '', validiteFin: '', capacite: '' },
  amAssurance: { compagnie: '', police: '', validiteFin: '' },
  amTitre: false,
  amAlsaceMoselle: false,
  // Veille sur les données (voir logic/veille.js). `stockageKo` est
  // transitoire : il n'est pas enregistré, il se reconstate à chaque
  // écriture.
  // Transmissions quotidiennes (voir logic/transmissions.js). `transJour`
  // vaut la date affichée dans l'onglet Journée ; vide = aujourd'hui.
  // Le document d'autorisation ouvert dans la fiche ; transitoire.
  autorisationOuverte: null,
  // SMIC horaire retenu pour la déduction fiscale, par année, quand
  // l'utilisatrice corrige la valeur proposée (voir logic/impots.js).
  // Registre des médicaments : un tableau plat, tous enfants confondus
  // (obligation du décret 2021-1131, voir logic/registre.js).
  registreSoins: [],
  soinBrouillon: null,
  smicImpots: {},
  impotsAnnee: null,
  transmissions: {},
  transJour: null,
  // Jour affiché par la vue journée (logic/journee.js) ; transitoire.
  jourVue: null,
  // Planification des congés (logic/planning.js). `congesAnnee` est
  // transitoire : l'année consultée n'a pas à être figée.
  // Échéances libres : formation, secourisme, visite médicale…
  // (voir logic/rappels.js).
  echeances: [],
  guideSections: {},
  // Sections repliables des Réglages (logic/sections.js) : enregistrées.
  reglagesSections: {},
  theme: 'auto',
  // Forme de l'application : 'auto' (suit la fenêtre), 'telephone' ou 'pc'.
  affichage: 'auto',
  conges: [],
  congesAnnee: null,
  derniereSauvegarde: null,
  accueilExplique: false,
  stockageKo: false,
  natureSheetOpen: false,
  natureSheetDay: 0,
  timeSheet: null,
  enfants: seedEnfants,
  paye: seedPaye,
  saisie: {
    lea: {
      '2026-06': [
        { label:'Sem. du 1 juin', days:[8.5,9,7.75,8.5,8,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 8 juin', days:[8.5,8.5,8,8.5,8,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 15 juin', days:[8,9,8,8.5,8.5,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 22 juin', days:[8.5,8,7.5,8,8,0,0], midi:4, gouter:4, km:18 },
      ],
      '2026-05': [
        { label:'Sem. du 4 mai', days:[8.5,8.5,8,8.5,8,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 11 mai', days:[8.5,9,8,8.5,8,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 18 mai', days:[8,8.5,7.75,8.5,8,0,0], midi:5, gouter:5, km:24 },
        { label:'Sem. du 25 mai', days:[8.5,8.5,8,8,8.5,0,0], midi:5, gouter:5, km:24 },
      ],
    },
    tom: {
      '2026-06': [
        { label:'Sem. du 1 juin', days:[7,7,7,7,7,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 8 juin', days:[7,7,6.5,7,7,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 15 juin', days:[7,7,7,7,6.5,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 22 juin', days:[7,6.5,7,7,7,0,0], midi:4, gouter:4, km:0 },
      ],
      '2026-05': [
        { label:'Sem. du 4 mai', days:[7,7,7,7,7,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 11 mai', days:[7,7,7,6.5,7,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 18 mai', days:[7,7,7,7,7,0,0], midi:5, gouter:5, km:0 },
        { label:'Sem. du 25 mai', days:[7,6.5,7,7,7,0,0], midi:5, gouter:5, km:0 },
      ],
    },
    jade: {
      '2026-06': [
        { label:'Sem. du 1 juin', days:[7.5,0,7.5,7.5,7.5,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 8 juin', days:[7.5,0,7.5,7.5,7.5,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 15 juin', days:[7.5,0,7.5,7,7.5,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 22 juin', days:[7.5,0,7,7.5,7.5,0,0], midi:0, gouter:3, km:0 },
      ],
      '2026-05': [
        { label:'Sem. du 4 mai', days:[7.5,0,7.5,7.5,7.5,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 11 mai', days:[7.5,0,7.5,7.5,7,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 18 mai', days:[7.5,0,7.5,7.5,7.5,0,0], midi:0, gouter:4, km:0 },
        { label:'Sem. du 25 mai', days:[7.5,0,7,7.5,7.5,0,0], midi:0, gouter:4, km:0 },
      ],
    },
  },
};

