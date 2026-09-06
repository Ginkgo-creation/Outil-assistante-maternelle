/**
 * Thème saisonnier : quel thème s'applique, et comment le choisir.
 *
 * Le contenu des thèmes est dans `src/data/themes.js` — dates, teintes,
 * motifs, messages. Ce module ne fait que répondre à deux questions : quel
 * thème pour aujourd'hui, et lequel l'utilisatrice a demandé.
 *
 * `state.theme` vaut `'auto'` (défaut) ou le code d'un thème. Il est
 * **enregistré** : un choix explicite doit survivre au rechargement.
 */

import { THEMES, THEME_NEUTRE, THEME_AUTO } from '../data/themes.js';
import { MESSAGES_ACCUEIL } from '../data/messages.js';

export default {
  /**
   * Le thème que la date impose, ou le thème neutre.
   *
   * ⚠️ **La comparaison se fait à minuit, en heure LOCALE.** Une fenêtre qui
   * commence le 1ᵉʳ décembre doit s'ouvrir le 1ᵉʳ décembre pour l'utilisatrice,
   * pas la veille au soir à cause d'UTC — le même piège que les transmissions
   * (§5.2 undecies) et le nom des sauvegardes (§5.2 quinquies).
   *
   * ⚠️ **Le premier thème dont la fenêtre contient la date gagne.** L'ordre de
   * `THEMES` est donc la priorité : le carnaval, daté, passe devant les
   * vacances d'hiver, qui ne sont qu'une saison.
   */
  themeAuto(aujourdhui = new Date()) {
    const d = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
    const annee = d.getFullYear();
    for (const t of THEMES) {
      const [debut, fin] = t.fenetre(annee);
      if (d >= debut && d <= fin) return t;
    }
    return THEME_NEUTRE;
  },

  /**
   * Le thème réellement appliqué : celui que l'utilisatrice a fixé, sinon
   * celui de la date. Un code inconnu — un thème retiré d'une version à
   * l'autre — retombe sur l'automatique plutôt que sur rien.
   */
  theme(aujourdhui = new Date()) {
    const choix = this.state.theme || THEME_AUTO;
    if (choix === THEME_AUTO) return this.themeAuto(aujourdhui);
    if (choix === THEME_NEUTRE.code) return THEME_NEUTRE;
    return THEMES.find((t) => t.code === choix) || this.themeAuto(aujourdhui);
  },

  /**
   * Les messages de l'écran d'ouverture : les généraux, plus ceux de la
   * saison. Une seule définition, utilisée par `startSplash` pour le tirage
   * ET par le modèle de vue pour l'affichage — sinon l'index désignerait deux
   * listes différentes.
   *
   * Les messages de saison s'AJOUTENT au lieu de remplacer : deux ou trois
   * messages de Noël contre dix messages généraux, on tombe sur un vœu environ
   * une ouverture sur quatre. Assez pour faire plaisir, pas assez pour lasser
   * au bout de trois semaines.
   */
  messagesAccueil() {
    const t = this.theme();
    return [...MESSAGES_ACCUEIL, ...(t.messages || [])];
  },

  /** Le réglage tel qu'il est enregistré, pas le thème qui en découle. */
  themeChoisi() {
    return this.state.theme || THEME_AUTO;
  },

  setTheme(code) {
    this.setState({ theme: code });
  },

  /**
   * Les prochaines fenêtres, pour montrer dans les Réglages quand chaque thème
   * revient. Une fenêtre déjà passée cette année est reportée à l'an prochain :
   * c'est bien la prochaine occurrence qu'on veut annoncer.
   */
  prochaineFenetre(theme, aujourdhui = new Date()) {
    if (!theme || !theme.fenetre) return null;
    const d = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate());
    for (const annee of [d.getFullYear(), d.getFullYear() + 1]) {
      const [debut, fin] = theme.fenetre(annee);
      if (d <= fin) return { debut, fin, encours: d >= debut };
    }
    return null;
  },
};
