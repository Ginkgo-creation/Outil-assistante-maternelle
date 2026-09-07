/**
 * Thèmes saisonniers.
 *
 * L'application prend l'air de la saison : Noël, les vacances d'hiver, le
 * carnaval, Pâques, l'été, la rentrée, Halloween. Le réglage par défaut est
 * `auto` — le thème suit la date — et les Réglages permettent d'en fixer un si
 * la saison ne convient pas.
 *
 * ⚠️ **Ce qu'un thème change, et ce qu'il ne change JAMAIS.**
 *
 * Il change des FONDS et du DÉCOR : la teinte de l'écran d'ouverture, celle du
 * fond de l'application, un petit motif, quelques messages de saison.
 *
 * Il ne touche pas :
 *
 *  · aux **encres** (§5.8) — un texte reste lisible en décembre comme en juin ;
 *  · aux **couleurs de sens** — rouge = alerte, vert = à jour, orange = à
 *    vérifier. Un thème qui repeindrait une alerte en vert serait dangereux ;
 *  · aux **pastilles des enfants**, qui sont des données (§5.2 quinquies) ;
 *  · à **aucun montant**.
 *
 * ⚠️ **Les teintes de fond sont contraintes par le contraste.** Toutes les
 * encres de l'application ont été validées à 4,5:1 sur une liste de fonds dont
 * `#EEF3EC` (§5.8). Un fond de thème plus sombre ferait passer un texte sous le
 * seuil. Les huit teintes ci-dessous ont été mesurées : la pire vaut 4,88:1
 * (`#6B6580` sur le carnaval). **La suite 27 refait cette mesure sur chaque
 * thème** — en ajouter un qui assombrirait le fond fait échouer les tests.
 *
 * ⚠️ **Les fenêtres des vacances sont APPROXIMATIVES, et c'est un choix.** Les
 * vacances scolaires françaises dépendent de la zone (A, B, C) et changent
 * chaque année. Les inscrire exactement demanderait un réglage de zone et un
 * tableau à compléter chaque année, comme les barèmes (§5.1 quater) — pour de
 * la décoration. Un thème qui se trompe de trois jours ne gêne personne ; un
 * tableau périmé, si : plus aucun thème ne sortirait, sans que rien ne le
 * signale. C'est une ambiance, pas un calendrier.
 */

/**
 * Dimanche de Pâques, algorithme de Meeus / Jones / Butcher (calendrier
 * grégorien). Vérifié sur 2024 à 2030 par la suite 27 : Pâques et le Mardi
 * gras commandent trois thèmes, une erreur d'un jour les décalerait tous.
 */
export function paques(annee) {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(annee, mois - 1, jour);
}

/** Mardi gras : 47 jours avant le dimanche de Pâques. */
export function mardiGras(annee) {
  const p = paques(annee);
  return new Date(p.getFullYear(), p.getMonth(), p.getDate() - 47);
}

/** Une date de l'année donnée, à minuit, en heure locale. */
const jour = (annee, mois, j) => new Date(annee, mois - 1, j);
/** Une date décalée de N jours. */
const decale = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * Les thèmes, du plus spécifique au plus large.
 *
 * ⚠️ **L'ordre EST la priorité.** Deux fenêtres peuvent se recouvrir — le
 * carnaval tombe en pleines vacances d'hiver — et c'est le premier de la liste
 * qui gagne. La règle : un événement daté prime sur une saison.
 *
 * `fenetre(annee)` rend `[début, fin]`, bornes incluses. Une fenêtre ne
 * traverse jamais le 31 décembre, ce qui évite d'avoir à raisonner sur deux
 * années à la fois.
 */
// **Les quatre teintes d’un thème, et ce qui les limite.**
//
//  · `fondAppli`   le fond de toutes les pages ;
//  · `fondCreux`   les pistes en creux (le sélecteur Semaine/Mois/Année),
//                  soit le fond assombri de 1 % ;
//  · `fondAccueil` l’écran d’ouverture, un mélange de la teinte et du crème
//                  d’origine ;
//  · `fondBandeau` le bandeau de l’accueil, **franchement** coloré.
//
// ⚠️ **Le fond des pages ne peut pas être très coloré, et le bandeau si.**
// C’est la même contrainte vue de deux côtés : sur le fond des pages se pose
// le gris `#6B6580`, qui ne vaut que 5,53:1 sur du blanc — il ne reste donc
// presque pas de marge avant 4,5:1. Le bandeau, lui, porte l’encre foncée
// `#3A3550` (10,9:1 sur blanc) : il peut être trois à quatre fois plus teinté.
//
// C’est pourquoi le bandeau est le signal principal d’un thème. Une première
// version ne teintait que les fonds, avec un écart de 5 à 11 sur 255 : le
// thème était invisible, et c’est exactement ce que l’usage a montré.
export const THEMES = [
  {
    code: 'carnaval',
    nom: 'Carnaval',
    emoji: '🎭',
    // Mardi gras est mobile. Dix jours avant, deux après : de quoi couvrir le
    // défilé de l'école et les déguisements qui traînent.
    fenetre: (a) => [decale(mardiGras(a), -10), decale(mardiGras(a), 2)],
    fondAppli: '#F2E7FA',
    fondCreux: '#F0E5F8',
    fondAccueil: '#F6ECF2',
    fondBandeau: '#D7BCF0',
    motif: ['🎭', '🎊', '🤡', '🎉'],
    messages: [
      'Confettis partout, souvenirs pour longtemps.',
      'Bon carnaval à vos petits déguisés.',
    ],
    bandeau: 'C’est le carnaval : déguisements, confettis et fous rires.',
  },
  {
    code: 'paques',
    nom: 'Pâques',
    emoji: '🐣',
    // Mobile aussi. Trois semaines et demie avant, jusqu'au lundi de Pâques.
    fenetre: (a) => [decale(paques(a), -24), decale(paques(a), 1)],
    fondAppli: '#E8F4D0',
    fondCreux: '#E6F2CE',
    fondAccueil: '#EFF5D7',
    fondBandeau: '#DDEFBE',
    motif: ['🐣', '🌸', '🥚', '🐰'],
    messages: [
      'Joyeuses Pâques à vous et aux enfants.',
      'Le printemps arrive, les chocolats aussi.',
    ],
    bandeau: 'Bientôt Pâques : la chasse aux œufs se prépare.',
  },
  {
    code: 'rentree',
    nom: 'Rentrée des classes',
    emoji: '🎒',
    // ⚠️ Commence le 1ᵉʳ septembre, jamais avant : les vacances d'été
    // s'arrêtent le 31 août, et une rentrée pendant les vacances n'aurait
    // aucun sens. Une semaine, la date exacte variant d'une année à l'autre.
    fenetre: (a) => [jour(a, 9, 1), jour(a, 9, 7)],
    fondAppli: '#E7EEF9',
    fondCreux: '#E5ECF7',
    fondAccueil: '#EFF1F1',
    fondBandeau: '#BFD2F0',
    motif: ['🎒', '✏️', '📚', '🍎'],
    messages: [
      'Bonne rentrée à vos petits.',
      'Nouvelle année, nouveaux rythmes.',
    ],
    bandeau: 'C’est la rentrée : de nouveaux horaires à caler.',
  },
  {
    code: 'halloween',
    nom: 'Halloween',
    emoji: '🎃',
    fenetre: (a) => [jour(a, 10, 15), jour(a, 11, 1)],
    fondAppli: '#FDECD5',
    fondCreux: '#FAEAD3',
    fondAccueil: '#FDF0DA',
    fondBandeau: '#FADFB6',
    motif: ['🎃', '🦇', '👻', '🕸️'],
    messages: [
      'Des bonbons ou un sort !',
      'Un peu de citrouille, beaucoup de rires.',
    ],
    bandeau: 'Halloween approche : citrouilles et déguisements.',
  },
  {
    code: 'noel',
    nom: 'Noël',
    emoji: '🎄',
    // Trois semaines et demie : tout décembre jusqu'au lendemain de Noël.
    fenetre: (a) => [jour(a, 12, 1), jour(a, 12, 26)],
    fondAppli: '#FBEAE2',
    fondCreux: '#F8E8E0',
    fondAccueil: '#FCEEE2',
    fondBandeau: '#F3C6B6',
    motif: ['🎄', '⭐', '🎁', '❄️'],
    messages: [
      'Joyeux Noël à vous et à vos petits.',
      'Belles fêtes, et un peu de repos aussi.',
      'Les yeux qui brillent, ça n’a pas de prix.',
    ],
    bandeau: 'Noël approche : les yeux des enfants brillent déjà.',
  },
  {
    code: 'hiver',
    nom: 'Vacances d’hiver',
    emoji: '❄️',
    // Fenêtre volontairement large : les trois zones s'étalent du début
    // février au début mars. Le carnaval, qui tombe dedans, passe devant.
    fenetre: (a) => [jour(a, 2, 1), jour(a, 3, 8)],
    fondAppli: '#E6F0FA',
    fondCreux: '#E4EEF8',
    fondAccueil: '#EEF2F2',
    fondBandeau: '#BCD6EE',
    motif: ['❄️', '⛄', '🧣', '☕'],
    messages: [
      'Au chaud, bien couverts, tout va bien.',
      'L’hiver, on ralentit un peu.',
    ],
    bandeau: 'Vacances d’hiver : des semaines plus calmes en vue.',
  },
  {
    code: 'ete',
    nom: 'Vacances d’été',
    emoji: '🏖️',
    // S'arrête le 31 août pour laisser la rentrée commencer le 1ᵉʳ septembre.
    fenetre: (a) => [jour(a, 7, 5), jour(a, 8, 31)],
    fondAppli: '#FCEECB',
    fondCreux: '#F9ECC9',
    fondAccueil: '#FCF1D3',
    fondBandeau: '#FBE3A8',
    motif: ['🏖️', '☀️', '🍉', '🐚'],
    messages: [
      'Bel été à vous et aux enfants.',
      'Chapeau, eau fraîche, ombre : l’été se gère.',
      'Un été tranquille, ça se prépare aussi.',
    ],
    bandeau: 'Vacances d’été : pensez à l’ombre et à l’eau fraîche.',
  },
];

/**
 * L'aspect habituel, hors saison — la moitié de l'année environ. Ce n'est pas
 * un manque : c'est l'application telle qu'elle a toujours été.
 */
export const THEME_NEUTRE = {
  code: 'neutre',
  nom: 'Aspect habituel',
  emoji: '🌿',
  fenetre: null,
  fondAppli: '#EEF3EC',
  fondCreux: '#ECF1EA',
  fondAccueil: '#FDF6E3',
  fondBandeau: null,
  motif: [],
  messages: [],
  bandeau: '',
};

/** Le réglage par défaut : le thème suit la date. */
export const THEME_AUTO = 'auto';
