/**
 * Transmissions quotidiennes : les choix proposés.
 *
 * ⚠️ Les `code` sont enregistrés dans les données — ne jamais les renommer sans
 * migration. Ajouter une option en fin de liste.
 *
 * Le geste visé est celui du soir, debout, un enfant dans les bras : tout se
 * choisit d'un appui, rien n'oblige à taper. Le mot libre reste en dernier,
 * pour celles qui veulent en dire plus.
 */

/** Comment le repas s'est passé. Sert au midi comme au goûter. */
export const APPETITS = [
  { code: 'tout', label: 'Tout mangé', court: 'Tout', emoji: '😋', color: '#2B745C', bg: '#DEF1E9' },
  { code: 'partie', label: 'Une bonne partie', court: 'Bonne partie', emoji: '🙂', color: '#3C7A5A', bg: '#E6F0E7' },
  { code: 'peu', label: 'Peu mangé', court: 'Peu', emoji: '😐', color: '#8A5A0B', bg: '#FCF1D8' },
  { code: 'rien', label: 'N’a pas mangé', court: 'Rien', emoji: '😕', color: '#A8362A', bg: '#FBE9E5' },
  { code: 'napas', label: 'Pas concerné', court: '—', emoji: '·', color: '#6B6580', bg: '#F1EFF7' },
];

/** Humeur générale de la journée. */
export const HUMEURS = [
  { code: 'super', label: 'Journée joyeuse', court: 'Joyeuse', emoji: '🌟', color: '#2B745C', bg: '#DEF1E9' },
  { code: 'bien', label: 'Bonne journée', court: 'Bonne', emoji: '🙂', color: '#3C7A5A', bg: '#E6F0E7' },
  { code: 'calme', label: 'Journée calme', court: 'Calme', emoji: '😌', color: '#4A3F8A', bg: '#EFEDF9' },
  { code: 'grognon', label: 'Un peu grognon', court: 'Grognon', emoji: '😤', color: '#8A5A0B', bg: '#FCF1D8' },
  { code: 'difficile', label: 'Journée difficile', court: 'Difficile', emoji: '😢', color: '#A8362A', bg: '#FBE9E5' },
];

/** Propreté : ce qu'on note pour un enfant en couches, puis au pot. */
export const PROPRETE = [
  { code: 'couches', label: 'En couches', court: 'Couches' },
  { code: 'pot', label: 'Au pot / propre', court: 'Pot' },
];

/** Retrouve une option par son code, en tolérant l'absence. */
export function optionInfo(liste, code) {
  return liste.find((o) => o.code === (code || '')) || null;
}
