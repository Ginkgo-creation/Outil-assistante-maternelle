/**
 * À qui appartient l'application.
 *
 * ⚠️ **Un seul endroit.** La mention apparaît dans les Réglages, dans le
 * manifeste et dans `package.json` : la garder ici évite d'avoir à la
 * retrouver à trois endroits le jour où elle change. Même raison que
 * `data/baremes.js` pour les montants légaux (§5.1 quater).
 *
 * ⚠️ **L'année est fixe et se met à jour à la main.** Un `new Date()` la ferait
 * avancer toute seule et daterait le programme du jour où il tourne, pas de
 * celui où il a été écrit — ce qui n'est pas ce qu'une mention de droits dit.
 */

export const EDITEUR = 'Ginkgo création';

/** Année de la mention. À reprendre lors d'une évolution notable. */
export const ANNEE = 2026;

export const MENTION_COPYRIGHT = '© ' + ANNEE + ' ' + EDITEUR;
