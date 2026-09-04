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
 * ⚠️ **Pour en ajouter une : la déposer dans `src/assets/accueil/`. C'est
 * tout.** Le dossier est lu au moment de la construction (`import.meta.glob`
 * de Vite, qui produit des imports statiques : aucune dépendance à
 * l'exécution, aucun appel réseau). Il n'y a plus d'import ni de tableau à
 * tenir à jour — c'était deux endroits de plus à ne pas oublier.
 *
 * Les noms sont triés, donc l'ordre est stable d'une construction à l'autre.
 * `state.splashImg` ne garde qu'un index, et il est transitoire (§5.2 ter) :
 * ajouter ou retirer une illustration ne peut pas laisser un index invalide
 * dans une sauvegarde.
 *
 * **Ce que doit respecter une illustration :**
 *
 *  · elle est **carrée**, et ancrée en BAS de l'écran ;
 *  · ce qui compte — enfants, animaux — est dans sa **moitié basse** : sur un
 *    écran court, c'est le haut qui est rogné ;
 *  · son **bord supérieur** est clair, un fondu court le raccorde au fond de
 *    l'écran (`FOND_ACCUEIL`). Le texte, lui, ne recouvre jamais l'image : il
 *    occupe l'espace laissé libre au-dessus.
 *
 * Format conseillé : **WebP, 1024 px** (66 à 82 Ko pièce, contre 156 à 177 Ko
 * pour les JPEG d'origine en 1264 px). `npm run illustrations` convertit les
 * PNG et JPEG déposés dans le dossier. Les autres formats fonctionnent aussi,
 * ils pèsent seulement plus lourd.
 */
const fichiers = import.meta.glob('../assets/accueil/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  import: 'default',
});

export const ILLUSTRATIONS_ACCUEIL = Object.keys(fichiers)
  // Tri « naturel » : illustration-2 avant illustration-10.
  .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }))
  .map((chemin) => fichiers[chemin]);

/** Fond de l'écran d'accueil : la teinte du haut des illustrations, pour que
 *  le raccord entre l'image et le reste de l'écran ne se voie pas. */
export const FOND_ACCUEIL = '#FDF6E3';
