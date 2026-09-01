/**
 * Contenu de l'écran d'accueil affiché au lancement.
 *
 * Le message positif est tiré au sort UNE fois au démarrage (l'index est rangé
 * dans `state.splashMsg`, voir logic/splash.js) : il ne faut pas appeler
 * `Math.random()` dans le modèle de vue, qui est recalculé à chaque rendu — le
 * message changerait sous les yeux de l'utilisatrice.
 */

/** Durée d'affichage, en millisecondes. Une seule valeur à changer. */
export const SPLASH_DUREE = 1800;

/** Durée du fondu de sortie. Doit rester inférieure à SPLASH_DUREE. */
export const SPLASH_FONDU = 350;

/** Petits messages positifs. En ajouter ou en retirer librement. */
export const MESSAGES_ACCUEIL = [
  'Votre travail compte, chaque jour.',
  'Les enfants ont de la chance de vous avoir.',
  'Encore une belle journée d\'accueil qui commence.',
  'Prenez soin de vous aussi, aujourd\'hui.',
  'Vous faites un métier essentiel.',
  'Un sourire d\'enfant, ça vaut tous les bilans.',
  'Votre patience fait grandir ces enfants.',
  'Ici, vos données restent chez vous. Tranquille.',
  'Doucement le matin, pas trop vite le soir.',
  'Merci pour tout ce que vous faites.',
];

/**
 * Petite scène animée : animaux, enfants et jouets.
 * `retard` décale le rebond de chacun pour éviter un mouvement synchrone.
 */
// Tailles calibrées pour tenir sans débordement sur un écran de 360 px de large
// (le plus étroit des téléphones courants) : la rangée est mesurée en test.
export const SCENE_ACCUEIL = [
  { emoji: '🎈', taille: 21, retard: 0.0, flotte: true },
  { emoji: '🦊', taille: 32, retard: 0.15 },
  { emoji: '🧒', taille: 36, retard: 0.4 },
  { emoji: '🧸', taille: 25, retard: 0.65 },
  { emoji: '👧', taille: 36, retard: 0.3 },
  { emoji: '🐻', taille: 32, retard: 0.55 },
  { emoji: '🎈', taille: 18, retard: 0.8, flotte: true },
];

/** Deuxième rangée, plus petite, en arrière-plan. */
export const SCENE_ACCUEIL_FOND = [
  { emoji: '🐨', taille: 21, retard: 0.2 },
  { emoji: '👶', taille: 23, retard: 0.5 },
  { emoji: '🐰', taille: 21, retard: 0.75 },
  { emoji: '🐥', taille: 19, retard: 0.35 },
  { emoji: '🐢', taille: 21, retard: 0.6 },
];
