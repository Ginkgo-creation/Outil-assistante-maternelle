/**
 * Les deux formes de l'application — téléphone et ordinateur — et les seuils
 * qui les départagent.
 *
 * L'application a été dessinée pour un téléphone tenu à la main : une colonne
 * de 560 px et une barre de navigation sous le pouce (§5.6). Sur un écran
 * d'ordinateur, cette barre est un réflexe de téléphone — la main n'est pas
 * en bas de l'écran, elle est sur une souris — et la colonne laisse les trois
 * quarts de la surface vides. La forme « ordinateur » déplace donc la
 * navigation sur le côté et élargit la colonne.
 *
 * ⚠️ **Aucun écran n'est réécrit.** Seuls la coquille et la navigation
 * changent : c'est ce qui permet d'ajouter cette forme sans toucher à un seul
 * montant ni à un seul libellé (§5.15).
 */

/** Le réglage suit la fenêtre. C'est le défaut. */
export const AFFICHAGE_AUTO = 'auto';
/** Forme téléphone imposée, quelle que soit la fenêtre. */
export const AFFICHAGE_TELEPHONE = 'telephone';
/** Forme ordinateur imposée, quelle que soit la fenêtre. */
export const AFFICHAGE_PC = 'pc';

/**
 * Ce que la détection automatique regarde.
 *
 * ⚠️ **La largeur ne suffit pas.** Un iPhone couché fait 932 px de large : il
 * passerait le seuil et recevrait une barre latérale sur un écran de six
 * pouces. `pointer: fine` distingue une souris d'un doigt, et c'est ce qui
 * fait la différence entre un ordinateur et une tablette ou un téléphone
 * posé à l'horizontale.
 *
 * Une fenêtre de navigateur réduite à moins de 900 px repasse en forme
 * téléphone. C'est voulu — c'est la même colonne qui redevient lisible — et
 * c'est précisément pour cela que le réglage explicite existe.
 */
export const REQUETE_PC = '(min-width: 900px) and (pointer: fine)';

/**
 * En deçà, la barre latérale n'affiche plus que ses pictogrammes.
 *
 * Sert surtout quand la forme ordinateur est IMPOSÉE sur une fenêtre étroite :
 * 216 px de barre sur 400 px de fenêtre ne laisseraient rien au contenu. La
 * navigation est ce qu'on préserve en dernier (§5.6 bis), pas ce qu'on
 * sacrifie.
 */
export const REQUETE_RAIL_LARGE = '(min-width: 760px)';

/** Largeur de la barre latérale, libellés affichés puis pictogrammes seuls. */
export const RAIL_LARGE = 216;
export const RAIL_COMPACT = 66;

/**
 * Largeur maximale de l'ensemble barre + contenu.
 *
 * 1080 − 216 laisse une colonne de contenu de 864 px, soit 820 px une fois les
 * marges de 22 px retirées. C'est le double de la colonne téléphone, sans
 * atteindre les longueurs de ligne qui rendent un texte pénible à suivre.
 */
export const LARGEUR_PC = 1080;

/** La colonne téléphone, telle qu'elle a toujours été (§5.6). */
export const LARGEUR_TELEPHONE = 560;

/** Les trois choix des Réglages, dans l'ordre où ils s'y affichent. */
export const MODES = [
  { code: AFFICHAGE_AUTO, nom: 'Automatique', emoji: '🪄' },
  { code: AFFICHAGE_TELEPHONE, nom: 'Téléphone', emoji: '📱' },
  { code: AFFICHAGE_PC, nom: 'Ordinateur', emoji: '💻' },
];
