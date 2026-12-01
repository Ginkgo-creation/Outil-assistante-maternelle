/**
 * Sections repliables de la fiche enfant.
 *
 * La fiche fait onze blocs et plus de 4 000 px de défilement sur un téléphone :
 * atteindre « Santé & suivi » demandait plusieurs coups de pouce dans le vide.
 * Chaque bloc se replie donc, en laissant visible un résumé d'une ligne — sans
 * ce résumé, replier ne ferait pas gagner de la place, ça cacherait
 * l'information.
 *
 * Deux blocs sont ouverts au départ : « Contexte familial » (noms des parents,
 * téléphone, email) et « Santé & suivi » (allergies, PAI). En cas de souci avec
 * un enfant, ces deux-là doivent être là sans manipulation.
 *
 * L'état civil s'ouvre tant que la date de naissance manque : sur une fiche qui
 * vient d'être créée, c'est le premier bloc à remplir, et il serait invisible.
 *
 * L'état est enregistré (`state.ficheSections`), et il est commun à tous les
 * enfants : Nadia arrange sa fiche une fois, elle la retrouve arrangée.
 */

export const SECTIONS_FICHE = [
  { cle: 'civil',        titre: 'État civil & âge' },
  { cle: 'famille',      titre: 'Contexte familial & langues', parDefaut: true },
  { cle: 'sante',        titre: 'Santé & suivi',              parDefaut: true },
  { cle: 'rythmes',      titre: 'Rythmes & habitudes' },
  { cle: 'contrat',      titre: 'Contrat' },
  { cle: 'remuneration', titre: 'Rémunération' },
  { cle: 'paie',         titre: 'Paramètres de paie' },
  { cle: 'heures',       titre: 'Suivi des heures' },
  { cle: 'paiement',     titre: 'Suivi du paiement' },
];

const PAR_DEFAUT = SECTIONS_FICHE.reduce((o, s) => { o[s.cle] = !!s.parDefaut; return o; }, {});

/**
 * Sections repliables des Réglages — même motif que la fiche (§5.2 decies).
 *
 * L'écran faisait 5 684 px de défilement : le thème de saison commençait à
 * 4 626 px, au sixième écran. Chaque bloc se replie désormais derrière un
 * résumé d'une ligne.
 *
 * ⚠️ **« Sauvegarde de mes données » est ouverte au départ** : c'est la seule
 * protection des données (§5.2 bis), le geste ne doit pas demander de chercher.
 *
 * ⚠️ **Un rappel qui mène ici ouvre SA section** (`ancre` = `reglages-<clé>`) :
 * sans cela, « Agrément bientôt échu » tomberait sur un bloc replié. Même
 * mécanisme que la fiche et « Suivi du paiement ».
 *
 * L'état est enregistré (`state.reglagesSections`) : l'écran reste arrangé.
 * Les clés sont enregistrées — ne pas les renommer, ajouter en fin de liste.
 */
export const SECTIONS_REGLAGES = [
  { cle: 'autorisation', titre: "Texte de l'autorisation photo" },
  { cle: 'affichage',    titre: 'Affichage' },
  { cle: 'remuneration', titre: 'Rémunération' },
  { cle: 'indemnites',   titre: 'Indemnités' },
  { cle: 'absences',     titre: 'Absences & jours fériés' },
  { cle: 'identite',     titre: 'Mon identité professionnelle' },
  { cle: 'sauvegarde',   titre: 'Sauvegarde de mes données', parDefaut: true },
  { cle: 'code',         titre: "Code d'accès" },
  { cle: 'zero',         titre: 'Repartir de zéro' },
  { cle: 'theme',        titre: 'Thème de saison' },
];

const PAR_DEFAUT_REGLAGES = SECTIONS_REGLAGES.reduce((o, s) => { o[s.cle] = !!s.parDefaut; return o; }, {});

export default {
  /**
   * Une section est-elle dépliée ? Un choix de l'utilisatrice prime ; sinon on
   * applique le réglage par défaut.
   *
   * ⚠️ Deux renvois visent un bloc précis et doivent donc l'ouvrir de force,
   * sans quoi le lien tomberait sur une section repliée :
   *
   *  - le cahier de vie (« Ouvrir la fiche de l'enfant ») vise l'autorisation
   *    photo, qui vit dans « Santé & suivi » — le bloc de consentement fait
   *    déjà la même chose à son niveau ;
   *  - un rappel de mois non soldé (§5.2 septdecies bis) vise le champ
   *    « payé » du bloc « Suivi du paiement ».
   */
  sectionOuverte(cle) {
    if (cle === 'sante' && this.state.ancre === 'autorisationPhoto') return true;
    if (cle === 'paiement' && this.state.ancre === 'suiviPaiement') return true;
    const s = this.state.ficheSections || {};
    if (Object.prototype.hasOwnProperty.call(s, cle)) return !!s[cle];
    // Fiche à peine créée : l'état civil est le premier bloc à remplir.
    if (cle === 'civil' && !(this.getEn(this.state.selChild) || {}).dateNaissance) return true;
    return !!PAR_DEFAUT[cle];
  },

  basculerSection(cle) {
    const s = { ...(this.state.ficheSections || {}) };
    s[cle] = !this.sectionOuverte(cle);
    // On oublie l'ancre en même temps : sans cela, refermer « Santé & suivi »
    // juste après avoir suivi le lien serait sans effet.
    // Ouvrir : on amène la section sous les yeux (§5.6 quinquies). Replier :
    // rien à montrer, on ne bouge pas.
    this.setState({ ficheSections: s, ancre: null },
      () => { if (s[cle]) this.montrerSection(cle); });
  },

  /** Une section des Réglages est-elle dépliée ? */
  reglageOuvert(cle) {
    if (this.state.ancre === 'reglages-' + cle) return true;
    const s = this.state.reglagesSections || {};
    if (Object.prototype.hasOwnProperty.call(s, cle)) return !!s[cle];
    return !!PAR_DEFAUT_REGLAGES[cle];
  },

  basculerReglage(cle) {
    const s = { ...(this.state.reglagesSections || {}) };
    s[cle] = !this.reglageOuvert(cle);
    this.setState({ reglagesSections: s, ancre: null },
      () => { if (s[cle]) this.montrerSection('reglages-' + cle); });
  },
};
