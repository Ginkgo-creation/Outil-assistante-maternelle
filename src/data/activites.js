/**
 * Catégories d'activité du cahier de vie.
 *
 * ⚠️ Les `key` sont enregistrées dans les données (`activite.categorie`) :
 * ne jamais les renommer sans migration. Les libellés, emoji et couleurs, eux,
 * peuvent changer librement. Pour ajouter une catégorie, l'ajouter en fin de
 * liste — l'ordre n'est pas enregistré, mais c'est celui du sélecteur.
 *
 * Les couleurs reprennent la palette de l'application (voir data/natures.js).
 */
export const ACT_CATEGORIES = [
  { key: 'dessin',    label: 'Dessin & peinture',   court: 'Dessin',    emoji: '🎨', color: '#9F5617', bg: '#FAEEDA' },
  { key: 'motricite', label: 'Motricité',           court: 'Motricité', emoji: '🤸', color: '#2C7558', bg: '#DEF1E9' },
  { key: 'jeuLibre',  label: 'Jeu libre',           court: 'Jeu',       emoji: '🧩', color: '#5361BD', bg: '#E2EAFB' },
  { key: 'lecture',   label: 'Lecture & comptines', court: 'Lecture',   emoji: '📚', color: '#874DB9', bg: '#F3E5FB' },
  { key: 'musique',   label: 'Musique & danse',     court: 'Musique',   emoji: '🎵', color: '#3C3489', bg: '#EEEDFE' },
  { key: 'sortie',    label: 'Sortie & extérieur',  court: 'Sortie',    emoji: '🌳', color: '#27500A', bg: '#EAF3DE' },
  { key: 'cuisine',   label: 'Cuisine & goûter',    court: 'Cuisine',   emoji: '🍪', color: '#876317', bg: '#FCF1D8' },
  { key: 'eveil',     label: 'Éveil sensoriel',     court: 'Éveil',     emoji: '🖐️', color: '#712B13', bg: '#FAECE7' },
  { key: 'autre',     label: 'Autre moment',        court: 'Autre',     emoji: '✨', color: '#5C5685', bg: '#EEEDF2' },
];

/** Catégorie par défaut d'une nouvelle activité. */
export const ACT_CATEGORIE_DEFAUT = 'jeuLibre';

export function categorieInfo(key) {
  return ACT_CATEGORIES.find((c) => c.key === key) || ACT_CATEGORIES[ACT_CATEGORIES.length - 1];
}
