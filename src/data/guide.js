/**
 * Le guide : tout ce qu'il faut savoir, expliqué simplement.
 *
 * ⚠️ **Aucun chiffre n'est écrit ici.** Les montants légaux apparaissent sous
 * forme de repères entre accolades — `{smicBrut}`, `{entretien9h}` — que
 * `view/parts/guide.js` remplace par les valeurs que l'application utilise
 * réellement pour calculer. Un guide qui recopierait les chiffres deviendrait
 * faux à la première revalorisation, et il vaudrait alors moins que rien : il
 * ferait croire à un montant périmé. Même principe que les repères
 * `{enfant}` / `{parent}` des autorisations (§5.2 duodecies).
 *
 * Pour mettre à jour un montant : `src/data/baremes.js`, une entrée de plus en
 * tête. Le guide suit.
 *
 * Règles d'écriture, à tenir si on ajoute une section :
 *
 *  · **On s'adresse à l'utilisatrice**, « vous », jamais « l'assistante
 *    maternelle » à la troisième personne.
 *  · **Une idée par phrase.** Le chiffre d'abord, l'explication ensuite.
 *  · **Aucun mot de métier sans sa traduction** dans la même phrase.
 *  · **Rien n'est présenté comme certain quand c'est une estimation.** C'est la
 *    règle de toute l'application, et un guide est l'endroit où on serait le
 *    plus tenté d'y déroger.
 *
 * Types de blocs : `p` (paragraphe), `liste`, `chiffres`, `alerte`, `source`.
 */

export const SECTIONS_GUIDE = [
  // ------------------------------------------------------------------
  {
    cle: 'apropos',
    titre: 'À quoi sert cette application',
    resume: 'Une aide au calcul, pas une autorité',
    ouvertParDefaut: true,
    blocs: [
      { t: 'p', texte: 'Elle fait pour vous les calculs qui reviennent chaque mois : les heures gardées, le salaire, les indemnités, ce qu’il faut déclarer sur Pajemploi. Elle tient aussi les fiches des enfants, le cahier de vie et les papiers obligatoires.' },
      { t: 'p', texte: 'Elle vous fait gagner du temps et vous évite des oublis. Mais elle ne décide rien à votre place.' },
      {
        t: 'alerte',
        texte: 'Les montants affichés sont des estimations, à vérifier avec votre contrat. Le document qui fait foi, c’est le bulletin de paie établi par Pajemploi — pas cet écran.',
      },
      { t: 'p', texte: 'Elle ne remplace pas non plus votre contrat de travail, la convention collective, ni les conseils du relais petite enfance ou de la PMI.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'brutnet',
    titre: 'Brut, net : la différence en deux phrases',
    resume: 'L’application parle en net, comme Pajemploi',
    blocs: [
      { t: 'p', texte: 'Le brut, c’est le salaire avant les cotisations sociales. Le net, c’est ce qui arrive sur votre compte.' },
      { t: 'p', texte: 'Pajemploi vous demande des montants nets. C’est donc en net que l’application parle partout.' },
      {
        t: 'alerte',
        texte: 'Les minimums légaux, eux, sont publiés en brut. Quand l’application vous montre les deux côte à côte, la conversion est indicative : elle reprend l’équivalence publiée par la branche, pas un calcul de cotisations. Seul votre bulletin Pajemploi donne le chiffre exact.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'salaire',
    titre: 'Comment votre salaire est calculé',
    resume: 'Le même montant chaque mois, plus les heures en plus',
    blocs: [
      { t: 'p', texte: 'Votre salaire est « mensualisé » : vous touchez le même montant tous les mois, y compris les mois où l’enfant vient moins. C’est ce qui vous garantit un revenu régulier.' },
      { t: 'p', texte: 'Ce montant se calcule à partir de trois choses : votre taux horaire net, le nombre d’heures prévues par semaine, et le nombre de semaines d’accueil prévues dans l’année.' },
      { t: 'p', texte: 'Une année complète compte 52 semaines. Une année incomplète compte le nombre de semaines écrit dans le contrat.' },
      { t: 'p', texte: 'Quand l’enfant vient plus longtemps que prévu, ces heures s’ajoutent : ce sont les « heures complémentaires ». Elles se paient à votre taux normal.' },
      { t: 'p', texte: 'Au-delà de {seuilMajoration} heures dans la semaine, elles se paient plus cher : c’est la majoration que vous avez fixée dans les Réglages ou sur la fiche de l’enfant.' },
      {
        t: 'alerte',
        texte: 'Le premier et le dernier mois d’un contrat ne sont pas des mois entiers. L’application réduit alors le salaire mensualisé au prorata des jours couverts, et vous le dit à l’écran. Votre contrat peut prévoir autrement, notamment pendant la période d’adaptation : vérifiez.',
      },
      { t: 'source', texte: 'Convention collective de la branche du secteur des particuliers employeurs et de l’emploi à domicile (IDCC 3239).' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'indemnites',
    titre: 'Les indemnités ne sont pas du salaire',
    resume: 'Entretien, repas, kilomètres : à part',
    blocs: [
      { t: 'p', texte: 'Trois sommes s’ajoutent à votre salaire sans en être :' },
      {
        t: 'liste',
        items: [
          'l’indemnité d’entretien, pour chaque journée d’accueil : elle couvre l’eau, l’électricité, le chauffage, les jeux, l’usure de votre logement ;',
          'les repas et les goûters que vous fournissez ;',
          'les kilomètres que vous faites pour l’enfant.',
        ],
      },
      { t: 'p', texte: 'Ces sommes ne sont pas soumises à cotisations, et elles ne se déclarent pas comme du salaire sur Pajemploi. L’application les affiche toujours séparément, pour cette raison.' },
      {
        t: 'alerte',
        texte: 'Ne les confondez pas avec votre rémunération : une indemnité ne compte pas pour votre retraite, ni pour vos droits au chômage, ni dans le calcul de vos congés payés.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'minimum',
    titre: 'Le minimum que vous devez toucher',
    resume: 'Par heure et par enfant',
    blocs: [
      { t: 'p', texte: 'Votre taux horaire se négocie avec les parents, mais il ne peut pas descendre sous un minimum. Deux minimums existent, et c’est le plus favorable qui s’applique.' },
      {
        t: 'chiffres',
        lignes: [
          { label: 'SMIC horaire', valeur: '{smicBrut}', detail: 'brut' },
          { label: 'Plancher légal, par enfant et par heure', valeur: '{plancherLegalBrut}', detail: 'brut · {partSmicMini} × le SMIC horaire' },
          { label: 'Minimum de la convention collective', valeur: '{miniConvBrut}', detail: 'brut, soit environ {miniConvNet} net' },
        ],
      },
      { t: 'p', texte: 'Aujourd’hui, c’est le minimum de la convention collective qui l’emporte : {miniRetenu}.' },
      { t: 'p', texte: 'Si vous avez le titre professionnel de la branche, ce minimum est majoré de {majoTitre}. Cochez-le dans les Réglages pour que l’application en tienne compte dans ses avertissements.' },
      { t: 'p', texte: 'En Alsace-Moselle, une cotisation salariale supplémentaire s’applique : le brut est le même, le net est un peu plus bas. Il y a aussi une case pour cela dans les Réglages.' },
      {
        t: 'alerte',
        texte: 'L’application vous prévient si un taux saisi passe sous le minimum, et vous propose de l’aligner en un geste. Elle ne le corrige jamais d’elle-même : c’est une clause de votre contrat, elle vous appartient.',
      },
      { t: 'source', texte: 'Code de l’action sociale et des familles, article D. 423-9 pour le plancher légal ; convention collective IDCC 3239 pour le minimum conventionnel.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'entretien',
    titre: 'L’indemnité d’entretien minimale',
    resume: 'Au moins {entretien9h} pour une journée de {heuresRef} heures',
    blocs: [
      { t: 'p', texte: 'La convention fixe un minimum pour l’indemnité d’entretien. Il se calcule à partir du « minimum garanti », un montant de référence publié par l’État.' },
      {
        t: 'chiffres',
        lignes: [
          { label: 'Minimum garanti', valeur: '{mg}', detail: 'la référence de départ' },
          { label: 'Minimum par heure d’accueil', valeur: '{tauxEntretien}', detail: '{partMg} du minimum garanti ÷ {heuresRef} heures' },
          { label: 'Minimum pour une journée de {heuresRef} heures', valeur: '{entretien9h}', detail: '' },
          { label: 'Plancher par journée', valeur: '{plancherEntretien}', detail: 'quelle que soit la durée' },
        ],
      },
      { t: 'p', texte: 'Autrement dit : pour une journée courte, on multiplie les heures d’accueil par le taux horaire — mais on ne descend jamais sous le plancher.' },
      { t: 'p', texte: 'L’application compare votre tarif à ce minimum, enfant par enfant, puisqu’il dépend de la durée de leurs journées. Elle vous signale ceux à revoir.' },
      {
        t: 'alerte',
        texte: 'Par défaut, l’indemnité reste un forfait par journée, comme dans la plupart des contrats. Vous pouvez demander dans les Réglages qu’elle suive la durée réelle de chaque journée — mais cela change les montants, donc rien ne s’active sans votre accord.',
      },
      { t: 'source', texte: 'Convention collective IDCC 3239 : au moins {partMg} du minimum garanti pour une journée de {heuresRef} heures, à proratiser, sans descendre sous le plancher.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'conges',
    titre: 'Vos congés payés',
    resume: 'Deux façons de les calculer, la meilleure gagne',
    blocs: [
      { t: 'p', texte: 'Vous acquérez 2,5 jours ouvrables de congés par période de quatre semaines de travail, arrondis au jour entier supérieur. Le maximum est de {plafondConges} jours ouvrables, soit cinq semaines.' },
      { t: 'p', texte: 'Les jours « ouvrables » comptent du lundi au samedi. Une semaine de congés vaut donc six jours, pas cinq.' },
      { t: 'p', texte: 'La période de référence court du 1ᵉʳ juin au 31 mai de l’année suivante.' },
      { t: 'p', texte: 'L’indemnité se calcule de deux façons, et la loi impose de retenir la plus avantageuse pour vous :' },
      {
        t: 'liste',
        items: [
          'la règle du dixième : un dixième de ce que vous avez gagné sur la période ;',
          'le maintien de salaire : ce que vous auriez gagné en travaillant.',
        ],
      },
      { t: 'p', texte: 'L’application calcule les deux, les affiche côte à côte, et met en avant celle qui vous rapporte le plus. Sur une année pleine c’est souvent le dixième ; sur une période partielle, souvent le maintien.' },
      {
        t: 'alerte',
        texte: 'C’est une estimation, en net, et sans les indemnités d’entretien, de repas et de kilomètres — qui ne sont pas du salaire. Le montant exact figure sur votre bulletin Pajemploi.',
      },
      { t: 'source', texte: 'Code du travail, articles L. 3141-3 et suivants ; convention collective IDCC 3239.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'poserConges',
    titre: 'Poser vos dates de congés',
    resume: 'À communiquer avant le 1ᵉʳ mars',
    blocs: [
      { t: 'p', texte: 'Les dates de vos congés se fixent d’un commun accord avec les parents, à partir du 1ᵉʳ janvier et au plus tard le 1ᵉʳ mars de chaque année.' },
      { t: 'p', texte: 'Si vous n’arrivez pas à vous entendre et que vous avez plusieurs employeurs, c’est vous qui fixez vos dates :' },
      {
        t: 'liste',
        items: [
          'quatre semaines entre le 1ᵉʳ mai et le 31 octobre — soit 24 jours ouvrables ;',
          'une semaine en hiver.',
        ],
      },
      { t: 'p', texte: 'Vous devez alors les communiquer par écrit, au plus tard le 1ᵉʳ mars. L’écran « Mes congés » compte vos semaines, vérifie ces deux fenêtres et produit la note écrite à remettre, avec sa date d’édition — c’est elle qui fait la preuve.' },
      {
        t: 'alerte',
        texte: 'Poser un congé à l’avance ne touche pas à vos calculs de paie : c’est un projet. Le jour venu, notez la journée en « Congé AM » dans la Saisie.',
      },
      { t: 'source', texte: 'Convention collective IDCC 3239.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'regularisation',
    titre: 'La régularisation de fin d’année',
    resume: 'Si l’enfant est venu plus que prévu',
    blocs: [
      { t: 'p', texte: 'La mensualisation lisse votre salaire sur douze mois à partir d’un nombre de semaines prévu. Si l’enfant est finalement venu davantage, il vous reste de l’argent à percevoir.' },
      { t: 'p', texte: 'Cette comparaison se fait une fois par an, à la date anniversaire du contrat — pas au 1ᵉʳ janvier.' },
      { t: 'p', texte: 'L’application compte les heures réellement faites, retire celles qui vous ont déjà été payées en heures complémentaires, et compare au total mensualisé.' },
      {
        t: 'alerte',
        texte: 'Si l’enfant est venu moins que prévu, vous ne devez rien : la mensualisation garantit votre salaire. L’écart ne joue que dans un sens, en votre faveur.',
      },
      { t: 'p', texte: 'En année incomplète, cette régularisation est obligatoire. En année complète, elle est simplement informative.' },
      { t: 'source', texte: 'Convention collective IDCC 3239.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'impots',
    titre: 'Votre déclaration d’impôts',
    resume: 'Vous ne déclarez pas tout ce que vous avez reçu',
    blocs: [
      { t: 'p', texte: 'C’est la particularité de votre métier : vous ne déclarez pas les sommes reçues, mais ce qu’il en reste après une déduction forfaitaire.' },
      { t: 'p', texte: 'Cette déduction vaut {partSmic} fois le SMIC horaire par journée de garde et par enfant, pour une journée d’au moins 8 heures.' },
      { t: 'p', texte: 'Une journée plus courte compte au prorata des heures : 6 heures de garde donnent les six huitièmes de la déduction.' },
      { t: 'p', texte: 'Elle passe à {partSmicMaj} fois pour un enfant qui ouvre droit à la majoration de salaire prévue pour le handicap, la maladie ou l’inaptitude. Cette situation se coche dans la section Santé de la fiche de l’enfant.' },
      {
        t: 'chiffres',
        lignes: [
          { label: 'SMIC horaire en vigueur aujourd’hui', valeur: '{smicFiscal}', detail: 'chaque journée compte au SMIC de sa date' },
          { label: 'Déduction par journée de 8 h et par enfant', valeur: '{deductionJour}', detail: '{partSmic} × le SMIC horaire' },
        ],
      },
      { t: 'p', texte: 'La déduction porte sur votre rémunération et sur les indemnités d’entretien et de repas. Les indemnités kilométriques en sont exclues : elles remboursent un déplacement.' },
      {
        t: 'alerte',
        texte: 'La déduction ne peut jamais dépasser les sommes reçues : le montant à déclarer ne devient pas négatif. Et quand le SMIC change en cours d’année, chaque journée compte au SMIC en vigueur ce jour-là.',
      },
      { t: 'p', texte: 'L’écran « Impôts » prépare ce calcul. Il ne remplace pas votre déclaration : reportez-vous à vos bulletins Pajemploi.' },
      { t: 'source', texte: 'Code général des impôts, article 80 sexies ; BOFiP BOI-RSA-CHAMP-10-20-10, § 480 et 490. Les textes sont liés depuis l’écran « Barèmes et sources ».' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'papiers',
    titre: 'Les papiers obligatoires',
    resume: 'Contrat, autorisations, registre',
    blocs: [
      { t: 'p', texte: 'Un contrat écrit est obligatoire pour chaque enfant. Il doit mentionner, entre autres : votre identité et votre adresse, celles des parents, votre numéro d’agrément, l’identité et la date de naissance de l’enfant, le numéro Pajemploi de l’employeur, les dates du contrat, les horaires, la rémunération et sa mensualisation, les indemnités, les congés et leurs modalités de paiement, les jours fériés, la période d’essai si vous en appliquez une.' },
      { t: 'p', texte: 'Deux pièces doivent y être annexées : une copie de votre agrément et une copie de votre assurance responsabilité civile professionnelle.' },
      { t: 'p', texte: 'L’application peut engendrer un projet de contrat depuis la fiche de l’enfant, et vous dire à l’avance ce qui manque et où le renseigner.' },
      {
        t: 'alerte',
        texte: 'C’est un projet, pas un contrat prêt à signer. L’application assemble ce qu’elle sait ; elle ne peut pas garantir qu’il est complet et adapté à votre situation. Faites-le relire par le relais petite enfance.',
      },
      { t: 'p', texte: 'Cinq autorisations parentales sont prévues : photos, sorties, transport en véhicule, soins et médicaments, jeux d’eau. Chacune est datée et signée, et vous en gardez un exemplaire papier.' },
      { t: 'p', texte: 'Enfin, si vous donnez un médicament, vous devez l’inscrire immédiatement dans un registre : l’identité de l’enfant, la date et l’heure, le médicament et son dosage, et votre identité. L’application tient ce registre, et il s’imprime.' },
      {
        t: 'alerte',
        texte: 'Vous ne pouvez donner un médicament que sous conditions : une ordonnance au nom de l’enfant, un acte qui ne demande pas l’intervention d’un infirmier, un médicament fourni par les parents, et un geste sans difficulté particulière.',
      },
      { t: 'source', texte: 'Décret n° 2021-1131 du 30 août 2021 ; convention collective IDCC 3239 ; code de l’action sociale et des familles.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'signatures',
    titre: 'Les signatures tracées à l’écran',
    resume: 'Un complément, jamais un remplacement',
    blocs: [
      { t: 'p', texte: 'Les parents peuvent signer les autorisations avec le doigt, directement sur votre téléphone. C’est pratique, et cela a une valeur juridique.' },
      {
        t: 'alerte',
        texte: 'Mais c’est une signature électronique « simple ». Rien ici ne prouve l’identité du signataire, ni ne date la signature de façon incontestable. Gardez toujours l’exemplaire papier signé : c’est lui qui vous protège.',
      },
      { t: 'p', texte: 'Le texte accepté est figé sur l’enfant dès la première signature. Si vous modifiez ensuite le modèle dans les Réglages, cela ne change rien à ce qui a déjà été signé — c’est la seule façon de savoir plus tard ce qui a été accepté.' },
      { t: 'source', texte: 'Règlement européen eIDAS, article 25 ; code civil, article 1367.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'donnees',
    titre: 'Vos données, et comment ne pas les perdre',
    resume: 'Tout reste sur votre appareil',
    blocs: [
      { t: 'p', texte: 'Il n’y a aucun serveur. Tout ce que vous saisissez reste dans la mémoire de ce navigateur, sur cet appareil. Rien n’est envoyé nulle part, à personne. Il n’y a ni compte, ni mouchard, ni publicité, et l’application ne fait aucun appel à un service extérieur — les polices de caractères elles-mêmes sont embarquées.' },
      {
        t: 'alerte',
        texte: 'La contrepartie est entière : si vous perdez ou effacez cet appareil, tout est perdu. Personne ne peut vous restituer vos données, pas même l’auteur de l’application. Téléchargez régulièrement une sauvegarde et rangez-la ailleurs.',
      },
      { t: 'p', texte: 'La sauvegarde est un fichier unique qui contient tout, photos comprises. Vous le restaurez depuis les Réglages, sur cet appareil ou sur un autre.' },
      { t: 'p', texte: 'Sur iPhone, ajoutez l’application à votre écran d’accueil. Sans cela, Safari efface les données d’un site après environ sept jours sans visite — exactement le rythme d’une saisie en fin de mois.' },
      { t: 'p', texte: 'Vous détenez des informations sur des enfants : santé, allergies, coordonnées des familles, photos. Vous en êtes responsable. Ne les partagez qu’avec les parents concernés, et n’enregistrez que ce qui vous est utile.' },
      { t: 'p', texte: 'Les photos ne se prennent qu’avec l’autorisation écrite des parents. Évitez celles où figure un adulte : l’autorisation porte sur l’enfant, pas sur l’image des parents.' },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'limites',
    titre: 'Ce que l’application ne fait pas',
    resume: 'Dit franchement, pour éviter les surprises',
    blocs: [
      {
        t: 'liste',
        items: [
          'Elle n’établit pas de bulletin de paie : c’est Pajemploi qui le fait, et lui seul fait foi.',
          'Elle ne calcule pas les cotisations sociales, ni le passage du brut au net. Les conversions qu’elle montre sont indicatives.',
          'Elle ne déclare rien à votre place : vous recopiez les montants sur Pajemploi.',
          'Elle ne remplit pas votre déclaration d’impôts ; elle prépare le calcul.',
          'Elle ne vérifie pas que votre contrat est complet et conforme.',
          'Elle ne connaît pas les accords particuliers de votre contrat : si celui-ci prévoit mieux que la convention, c’est le contrat qui s’applique, et l’application ne le sait pas.',
          'Elle ne traite pas l’accueil permanent des assistants familiaux, mais l’accueil de jour.',
          'Elle ne vous rappelle que ce que vous y avez renseigné : une date non saisie ne produit aucun rappel.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'aide',
    titre: 'Qui peut vous aider',
    resume: 'Relais petite enfance, PMI, Pajemploi',
    blocs: [
      {
        t: 'liste',
        items: [
          'Le relais petite enfance (l’ancien « RAM ») de votre commune : gratuit, il relit un contrat, explique un calcul, arbitre un désaccord.',
          'Le service de PMI de votre département : c’est lui qui délivre et renouvelle votre agrément, et qui répond sur les questions de santé et de sécurité.',
          'Pajemploi (urssaf) : les bulletins de paie, les déclarations, les cotisations.',
          'La convention collective de la branche (IDCC 3239) : c’est le texte de référence, consultable gratuitement sur legifrance.gouv.fr.',
          'Un syndicat ou une association d’assistantes maternelles, si un litige s’installe.',
        ],
      },
      {
        t: 'alerte',
        texte: 'En cas de doute sur un montant, demandez avant de déclarer. Une erreur de déclaration se rattrape, mais elle prend du temps et peut inquiéter les parents.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    cle: 'sources',
    titre: 'D’où viennent les chiffres',
    resume: 'Barème en vigueur depuis le {dateBareme}',
    blocs: [
      { t: 'p', texte: 'Les montants légaux de l’application sont réunis en un seul endroit, chacun avec sa date d’entrée en vigueur et sa source. C’est ce qui permet de savoir quel montant s’appliquait à quel moment.' },
      { t: 'p', texte: 'Le barème utilisé aujourd’hui est celui du {dateBareme}.' },
      { t: 'source', texte: '{sourceBareme}' },
      {
        t: 'alerte',
        texte: 'Ces montants sont revalorisés plusieurs fois par an. Si la date ci-dessus vous paraît ancienne, les chiffres affichés ne sont peut-être plus les bons : vérifiez auprès du relais petite enfance ou sur urssaf.fr.',
      },
      { t: 'p', texte: 'Ce guide se met à jour tout seul quand le barème change : il ne recopie aucun chiffre, il lit ceux que l’application utilise pour calculer.' },
    ],
  },
];
