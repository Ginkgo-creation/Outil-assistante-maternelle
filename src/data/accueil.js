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
 * Illustrations de l'écran d'accueil, tirées au sort à chaque ouverture.
 *
 * Elles sont composées pour cet usage : les enfants et les animaux occupent la
 * moitié basse, la moitié haute est un aplat crème (#FDF6E3) où vient se poser
 * le message. L'image est donc ancrée en bas de l'écran, et le texte au-dessus.
 *
 * Format : WebP 1024 px (66 à 82 Ko pièce, contre 156 à 177 Ko pour les JPEG
 * d'origine en 1264 px). Vite s'occupe de leur donner une URL finale.
 *
 * Pour en ajouter une : la déposer dans src/assets/accueil/, l'importer ici et
 * l'ajouter au tableau. Rien d'autre à modifier. Veiller à ce que la moitié
 * haute reste dégagée, sans quoi le texte deviendrait illisible.
 */
import illustration1 from '../assets/accueil/illustration-1.webp';
import illustration2 from '../assets/accueil/illustration-2.webp';
import illustration3 from '../assets/accueil/illustration-3.webp';

export const ILLUSTRATIONS_ACCUEIL = [illustration1, illustration2, illustration3];

/** Fond de l'écran d'accueil : la teinte du haut des illustrations, pour que
 *  le raccord entre l'image et le reste de l'écran ne se voie pas. */
export const FOND_ACCUEIL = '#FDF6E3';
