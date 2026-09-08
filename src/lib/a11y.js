/**
 * Rendre atteignable ce qui est cliquable.
 *
 * L'application était bâtie en `<div onClick>` : un seul `<button>` existait
 * dans tout le projet, et il vivait dans le garde-fou de rendu. Conséquences
 * concrètes, mesurées sur 370 cibles cliquables réparties sur 22 écrans :
 *
 *  - **VoiceOver ne les annonçait pas comme des boutons.** Elles étaient lues
 *    comme du texte ordinaire, sans dire qu'on pouvait agir dessus, et
 *    trente-sept d'entre elles — les cibles à pictogramme seul, chevrons,
 *    flèches de retour, croix de fermeture — n'étaient pas lues du tout ;
 *  - **rien n'était atteignable au clavier** : aucun élément ne prenait le
 *    focus, ni la barre d'espace ni Entrée ne déclenchaient quoi que ce soit.
 *
 * C'est le pendant du travail sur le contraste (§5.8), qui s'était arrêté aux
 * couleurs. Une application qui affiche des montants à déclarer doit être
 * utilisable par une professionnelle malvoyante.
 *
 * ⚠️ **`clic()` ne change AUCUN style.** Il ne pose que des attributs
 * (`role`, `tabIndex`, `aria-label`) et un gestionnaire de clavier. C'est ce
 * qui permet d'en équiper toute l'application sans déplacer un pixel, et donc
 * sans toucher aux suites 9 et 24.
 */

/**
 * Les props d'une cible cliquable : le clic d'origine, plus ce qu'il faut pour
 * qu'elle existe au clavier et pour un lecteur d'écran.
 *
 * ⚠️ **Un `onClick` absent ne donne pas de bouton.** Plusieurs cibles ne sont
 * cliquables que sous condition (un rappel n'a pas toujours d'écran où aller,
 * §5.2 septdecies) : leur donner un rôle et un arrêt de tabulation
 * annoncerait une action qui n'existe pas.
 *
 * ⚠️ **`nom` n'est à donner que si la cible n'a pas de texte visible.** Un
 * `aria-label` sur un élément qui porte déjà son libellé le REMPLACE : on
 * dirait alors autre chose que ce qui est écrit à l'écran. On ne le pose donc
 * que sur les cibles à pictogramme seul.
 */
export function clic(onClick, nom) {
  if (typeof onClick !== 'function') return { onClick };
  const props = {
    onClick,
    role: 'button',
    tabIndex: 0,
    // Entrée et Espace sont ce qu'un vrai <button> accepte. `preventDefault`
    // empêche l'espace de faire défiler la page sous le doigt.
    onKeyDown: (evt) => {
      if (evt.key !== 'Enter' && evt.key !== ' ' && evt.key !== 'Spacebar') return;
      evt.preventDefault();
      onClick(evt);
    },
  };
  if (nom) props['aria-label'] = nom;
  return props;
}

/**
 * Le fond assombri d'une surcouche : on peut appuyer à côté pour fermer, mais
 * ce n'est pas un bouton.
 *
 * ⚠️ Il ne doit être ni annoncé, ni atteignable au clavier : ce serait un
 * arrêt de tabulation muet, et un lecteur d'écran annoncerait un « bouton »
 * qui n'est qu'une zone vide. La fermeture au clavier passe par la croix de
 * la feuille, qui est un vrai bouton, elle.
 */
export function fondSurcouche(onClick) {
  return { onClick, 'aria-hidden': 'true' };
}
