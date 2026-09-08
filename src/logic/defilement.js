/**
 * Le défilement, d'un écran à l'autre.
 *
 * ⚠️ **Le problème.** Tous les écrans partagent UNE zone défilante
 * (`.om-screen` dans `Shell.jsx`, §5.6). React garde ce nœud d'un écran à
 * l'autre, donc `scrollTop` survivait au changement d'écran et se faisait
 * simplement rogner par la hauteur du nouveau contenu. Mesuré :
 *
 *   · accueil descendu à 897 px → Saisie s'ouvrait à **723** px, au milieu ;
 *   · Réglages descendu à 2000 px → l'accueil s'ouvrait à **897** px, c'est-à-
 *     dire tout en bas, puisque c'est son maximum.
 *
 * On n'arrivait jamais en haut d'un écran qu'on ouvrait. L'application donnait
 * l'impression d'avoir perdu sa place.
 *
 * ⚠️ **Ce qui est remis à zéro, et ce qui ne l'est PAS.** Un changement d'écran
 * remet en haut : on ouvre autre chose, on le lit depuis le début. Mais
 * plusieurs gestes changent l'état SANS changer de page, et là garder la
 * position est ce qu'on attend — on compare deux états du même écran :
 *
 *   · changer d'enfant sur Saisie (`selChild`) : la même semaine, un autre
 *     enfant, on veut rester sur la même ligne de jours ;
 *   · changer de semaine ou de mois (`selWeek`, `selMonth`, `payMonth`) ;
 *   · déplier une section (`ficheSections`, `guideSections`, `obsOpen`).
 *
 * Ne pas « simplifier » en remettant à zéro à chaque mise à jour de l'état :
 * la saisie d'une heure ferait alors sauter la page à chaque frappe.
 */

/**
 * Les clés d'état dont le changement ouvre quelque chose de neuf.
 *
 * `obsTab` en fait partie : les trois sous-onglets d'Observations — repères,
 * activités, journée — sont des écrans à part entière (§5.2 quater, §5.2
 * undecies), pas des variantes du même contenu.
 */
export const CLES_NOUVELLE_PAGE = ['screen', 'obsTab'];

/** Ce qu'on laisse au-dessus d'une section qu'on vient d'ouvrir. */
export const MARGE_SECTION = 16;

/**
 * En deçà de quelle part de l'écran une section ouverte est laissée en place.
 *
 * ⚠️ Mesuré plutôt que choisi. Sur 844 px de haut, un en-tête à 461 px laisse
 * encore 383 px de contenu visible : le déplacer ne gagne rien et fait glisser
 * la page pour rien. À 691 px il n'en reste que 153 : là, on ne voit pas ce
 * qu'on vient d'ouvrir. Le seuil est donc aux trois cinquièmes de l'écran.
 */
export const SEUIL_SECTION = 0.6;

export default {
  /**
   * Après un rendu : si l'on vient d'ouvrir autre chose, on repart du haut.
   *
   * Appelé depuis `componentDidUpdate`. Le défilement est instantané et non
   * animé : un changement d'écran doit se comporter comme une nouvelle page,
   * pas comme un glissement.
   */
  ajusterDefilement(prevState) {
    if (!prevState) return;
    const change = CLES_NOUVELLE_PAGE.some((c) => prevState[c] !== this.state[c]);
    if (!change) return;
    this.remonterEnHaut();
  },

  /**
   * Après avoir OUVERT une section, l'amener sous les yeux.
   *
   * ⚠️ Le défaut mesuré : déplier « Suivi du paiement » ne faisait sauter la
   * page d'aucun pixel — c'est bien — mais l'en-tête restait à **691 px sur
   * 844**. Le contenu révélé naissait sous la ligne de flottaison, et il
   * fallait aller le chercher. On déplie pour voir, pas pour chercher.
   *
   * ⚠️ **On ne bouge que si c'est nécessaire** (`SEUIL_SECTION`). Une section
   * qui laisse déjà assez de place sous elle est laissée où elle est : faire
   * glisser la page à chaque bascule serait pire que le défaut qu'on corrige.
   *
   * ⚠️ **Appelé APRÈS le rendu** (rappel de `setState`) : avant, la section
   * est encore repliée et sa hauteur n'est pas celle qu'on veut cadrer.
   */
  montrerSection(cle) {
    if (typeof document === 'undefined') return;
    const zone = document.querySelector('.om-screen');
    const el = document.querySelector('[data-section="' + cle + '"]');
    if (!zone || !el) return;
    const y = el.getBoundingClientRect().top - zone.getBoundingClientRect().top;
    if (y < zone.clientHeight * SEUIL_SECTION) return;
    const doux = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    zone.scrollTo({ top: zone.scrollTop + y - MARGE_SECTION, behavior: doux ? 'smooth' : 'auto' });
  },

  remonterEnHaut() {
    if (typeof document === 'undefined') return;
    const zone = document.querySelector('.om-screen');
    if (zone) zone.scrollTop = 0;
  },
};
