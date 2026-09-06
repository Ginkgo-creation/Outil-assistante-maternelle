/**
 * Les petits messages de l'écran d'ouverture.
 *
 * ⚠️ **Ils vivent à part des illustrations, et ce n'est pas cosmétique.**
 * `data/accueil.js` importe les images du dossier `assets/accueil/` : tout
 * module qui le charge devient inutilisable hors navigateur, Node ne sachant
 * pas lire un WebP. Or l'assortiment de messages dépend du thème (§5.12), et
 * le calendrier des thèmes est justement ce qu'on veut vérifier sans écran.
 *
 * Les mots d'un côté, les images de l'autre : `logic/themes.js` peut alors
 * composer l'assortiment et la suite 27 le mesurer directement.
 *
 * En ajouter ou en retirer librement — l'index tiré au sort porte sur la
 * longueur de la liste au moment du tirage (voir `logic/splash.js`).
 */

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
