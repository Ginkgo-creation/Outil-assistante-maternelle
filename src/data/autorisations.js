/**
 * Les autorisations parentales, en cinq documents.
 *
 * ⚠️ **Portée juridique** — lire `data/consentement.js` avant de toucher aux
 * textes : la signature à l'écran est une signature électronique *simple*,
 * l'exemplaire papier reste obligatoire, et les libellés le disent. Cela vaut
 * pour les cinq documents.
 *
 * ⚠️ Les `code` sont enregistrés dans les données (`enfant.autorisations[code]`)
 * — ne jamais les renommer sans migration. Ajouter un document en fin de liste.
 *
 * ⚠️ **`photo` doit rester en tête et garder son code.** L'autorisation photo
 * existait seule, sous `enfant.consentement` ; la migration la range sous ce
 * code (§5.2 duodecies).
 *
 * Chaque texte emploie les mêmes repères que `remplirTexte` :
 * `{soussigne} {parent} {enfant} {naissance} {am}`.
 */

export const AUTORISATIONS = [
  {
    code: 'photo',
    titre: 'Photographier l’enfant',
    court: 'Photos',
    emoji: '📷',
    resume: 'Pour le cahier de vie, sans diffusion',
    texte: `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à photographier mon enfant pendant les temps d'accueil.

Ces photographies sont utilisées dans un seul cadre : le cahier de vie de mon enfant, remis à sa famille, sur écran ou imprimé.

Je suis informé(e) que :
— les photographies sont conservées uniquement sur le téléphone de l'assistante maternelle, sans envoi ni stockage sur internet ;
— elles ne sont ni publiées, ni diffusées sur les réseaux sociaux, ni transmises à des tiers ;
— elles ne font l'objet d'aucun usage commercial ;
— elles sont supprimées à la fin du contrat d'accueil, ou avant sur simple demande de ma part ;
— je peux retirer cette autorisation à tout moment, sans avoir à me justifier.

Cette autorisation est donnée à titre gratuit, pour la durée du contrat d'accueil.

Lu et approuvé.`,
  },
  {
    code: 'sortie',
    titre: 'Sorties hors du domicile',
    court: 'Sorties',
    emoji: '🧺',
    resume: 'Promenades, parc, relais petite enfance',
    texte: `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à sortir avec mon enfant hors de son domicile pendant les temps d'accueil.

Ces sorties se font à pied ou en poussette, dans le voisinage : promenades, square et aires de jeux, marché, bibliothèque, relais petite enfance, activités d'éveil organisées pour les jeunes enfants.

Je suis informé(e) que :
— l'assistante maternelle reste responsable de mon enfant pendant toute la sortie ;
— elle accueille éventuellement d'autres enfants au même moment, dans la limite de son agrément ;
— toute sortie plus lointaine ou exceptionnelle me sera signalée à l'avance ;
— le transport en véhicule fait l'objet d'une autorisation distincte.

Je peux retirer cette autorisation à tout moment.

Lu et approuvé.`,
  },
  {
    code: 'transport',
    titre: 'Transport en véhicule',
    court: 'Véhicule',
    emoji: '🚗',
    resume: 'Siège homologué, assurance à jour',
    texte: `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à transporter mon enfant dans son véhicule pendant les temps d'accueil.

L'assistante maternelle déclare :
— disposer d'un permis de conduire en cours de validité ;
— avoir informé son assureur du transport d'enfants qui lui sont confiés dans le cadre de son activité professionnelle, et disposer d'une garantie adaptée ;
— installer mon enfant dans un dispositif de retenue homologué, adapté à son âge, à sa taille et à son poids, correctement fixé ;
— maintenir son véhicule en bon état et à jour de son contrôle technique.

Je suis informé(e) que :
— aucun enfant n'est jamais laissé seul dans le véhicule ;
— tout déplacement inhabituel me sera signalé à l'avance.

Je peux retirer cette autorisation à tout moment.

Lu et approuvé.`,
  },
  {
    code: 'soins',
    titre: 'Soins et médicaments',
    court: 'Soins',
    emoji: '🩹',
    resume: 'Sur ordonnance, produit fourni par les parents',
    /**
     * ⚠️ Ce texte suit les conditions du décret n° 2021-1131 du 30 août 2021.
     * L'assistante maternelle ne peut administrer un médicament que si :
     *  - le médecin n'a pas prescrit l'intervention d'un auxiliaire médical ;
     *  - les parents l'ont expressément autorisé PAR ÉCRIT ;
     *  - le médicament a été FOURNI par les parents ;
     *  - l'acte ne présente pas de difficulté particulière d'exécution.
     * L'autorisation doit préciser le médicament, le dosage et la durée, et
     * chaque administration doit être inscrite dans un registre.
     * Ne pas alléger ces mentions : elles sont la condition de la légalité.
     */
    texte: `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à administrer à mon enfant les soins et médicaments prescrits par un médecin, dans les conditions fixées par le décret du 30 août 2021.

Cette autorisation ne vaut que si, pour chaque traitement :
— une ordonnance médicale au nom de mon enfant est remise à l'assistante maternelle, en cours de validité ;
— le médecin n'a pas prescrit l'intervention d'un infirmier ou d'un autre auxiliaire médical ;
— le médicament est fourni par nous, dans son emballage d'origine, accompagné de sa notice ;
— l'acte ne présente pas de difficulté particulière d'exécution.

Nous précisons ci-dessous, ou par écrit à chaque traitement, le nom du médicament, le dosage et la durée du traitement.

Je suis informé(e) que :
— chaque administration est inscrite dans un registre indiquant la date, l'heure, le médicament et son dosage ;
— l'assistante maternelle nous prévient sans délai en cas de fièvre, de malaise ou de doute, et appelle les secours si l'état de mon enfant le justifie ;
— aucun médicament ne sera donné sans ordonnance.

Traitement autorisé (médicament, dosage, durée) :
.......................................................................
.......................................................................

Je peux retirer cette autorisation à tout moment.

Lu et approuvé.`,
  },
  {
    code: 'baignade',
    titre: 'Jeux d’eau et baignade',
    court: 'Jeux d’eau',
    emoji: '💧',
    resume: 'Sous réserve de l’accord de la PMI',
    /**
     * ⚠️ Le risque de noyade chez le jeune enfant est immédiat et silencieux.
     * Le texte reste volontairement restrictif, et rappelle que l'agrément
     * peut interdire cette activité : c'est le service de PMI qui tranche, pas
     * les parents. Ne pas l'assouplir.
     */
    texte: `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à proposer à mon enfant des jeux d'eau pendant les temps d'accueil.

Cette autorisation porte uniquement sur :
— les jeux d'eau à faible profondeur, quelques centimètres, dans une structure gonflable ou une bassine ;
— sous la surveillance constante et rapprochée de l'assistante maternelle, présente au bord et sans s'éloigner.

Sont expressément exclus : les piscines enterrées ou hors-sol, les plans d'eau, les rivières, la mer, et toute baignade à hauteur permettant l'immersion de la tête.

Je suis informé(e) que :
— l'eau est vidée immédiatement après l'activité ;
— l'activité n'a lieu que si le règlement de l'agrément de l'assistante maternelle et le service départemental de PMI l'autorisent — leur décision prime sur la présente autorisation ;
— l'activité est annulée à la moindre réserve de l'assistante maternelle.

Je peux retirer cette autorisation à tout moment.

Lu et approuvé.`,
  },
];

/** Le document par défaut : celui qui existait seul. */
export const AUTORISATION_DEFAUT = 'photo';

/** Retrouve un document par son code, en tolérant l'absence. */
export function autorisationInfo(code) {
  return AUTORISATIONS.find((a) => a.code === code) || AUTORISATIONS[0];
}
