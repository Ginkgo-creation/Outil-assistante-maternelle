/**
 * Veille sur les données : ce qui les met en danger, et comment le dire.
 *
 * Tout vit dans le `localStorage` d'un seul navigateur. C'est un choix assumé
 * (§5.2), mais il n'est tenable qu'accompagné. Ce module réunit les quatre
 * garde-fous, parce qu'ils traitent le même risque et se lisent ensemble.
 *
 * ⚠️ **1. L'écriture peut échouer en silence.** `saveToStorage` écrivait sous
 * `try { } catch (e) {}`. Quota atteint, navigation privée, réglages Safari
 * restrictifs : l'utilisatrice saisissait ses heures tout le mois et ne perdait
 * tout qu'au rechargement, sans avoir rien vu. C'est le pire scénario possible
 * pour cet outil, et il était silencieux par construction. On relit donc la clé
 * après écriture, et un échec lève un bandeau qui ne part pas.
 *
 * ⚠️ **2. Safari purge le stockage après une semaine sans visite.** Sur iOS, le
 * stockage d'un site non ajouté à l'écran d'accueil est effacé après environ
 * sept jours d'inactivité. Une assistante maternelle qui saisit ses heures en
 * fin de mois est exactement le profil à risque. On détecte donc l'ouverture
 * dans un onglet plutôt qu'en plein écran, et on explique la marche à suivre.
 *
 * **3. Personne ne savait quand remontait la dernière sauvegarde.** La date est
 * retenue à chaque téléchargement, et rappelée passé trois semaines.
 *
 * **4. Les données n'avaient pas de numéro de version.** Les migrations se
 * devinaient à la forme du contenu. `VERSION_DONNEES` est écrit à chaque
 * enregistrement : les prochaines migrations pourront s'y fier.
 *
 * Rien ici ne change un montant. Ce sont des avertissements — au pire ils
 * dérangent, au mieux ils évitent de perdre un mois de travail.
 */

/**
 * Version du format des données enregistrées.
 *
 * ⚠️ À incrémenter quand la FORME change d'une façon qui demande une migration,
 * pas à chaque nouveau champ. Les données antérieures à ce numéro n'en portent
 * pas : `loadFromStorage` continue donc de reconnaître les anciens formats à
 * leur contenu (§5.2) — ne pas retirer ces étapes.
 */
export const VERSION_DONNEES = 1;

/** Au-delà de ce délai, on rappelle de télécharger une sauvegarde. */
export const JOURS_AVANT_RAPPEL = 21;

const CLE_TEST = 'am_test_ecriture';

export default {
  // ---------- 1. l'écriture a-t-elle abouti ? ----------
  /**
   * Écrit et relit pour vérifier. Renvoie `true` si la donnée est bien là.
   *
   * Relire coûte une lecture de plus à chaque frappe, ce qui est négligeable
   * devant le fait de perdre un mois de saisie. Certains navigateurs acceptent
   * l'écriture sans rien conserver : seule la relecture le révèle.
   */
  ecrireEtVerifier(cle, valeur) {
    try {
      localStorage.setItem(cle, valeur);
      return localStorage.getItem(cle) === valeur;
    } catch (e) {
      return false;
    }
  },

  /** Le stockage a-t-il refusé la dernière écriture ? */
  stockageEnPanne() { return !!this.state.stockageKo; },

  /**
   * Signale la panne, une seule fois : repasser par `setState` à chaque
   * écriture ratée relancerait une écriture, donc une panne, donc une boucle.
   */
  signalerStockage(ok) {
    if (ok === !this.state.stockageKo) return;
    this._stockageKo = !ok;
    this.setState({ stockageKo: !ok });
  },

  /** Le stockage répond-il, indépendamment de toute donnée métier ? */
  testerStockage() {
    const ok = this.ecrireEtVerifier(CLE_TEST, String(Date.now()));
    try { localStorage.removeItem(CLE_TEST); } catch (e) { /* sans importance */ }
    return ok;
  },

  // ---------- 2. onglet ou écran d'accueil ? ----------
  /** L'application tourne-t-elle en plein écran, depuis l'écran d'accueil ? */
  enPleinEcran() {
    try {
      if (window.navigator && window.navigator.standalone) return true;
      return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    } catch (e) {
      return false;
    }
  },

  /** Sommes-nous sur un appareil où la purge de Safari s'applique ? */
  surIOS() {
    try {
      const ua = navigator.userAgent || '';
      // iPadOS se présente comme un Mac : le point tactile le distingue.
      return /iPad|iPhone|iPod/.test(ua)
        || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    } catch (e) {
      return false;
    }
  },

  /**
   * Faut-il expliquer l'ajout à l'écran d'accueil ? Seulement sur iOS, hors
   * plein écran, et tant que l'utilisatrice n'a pas écarté le message : sur un
   * ordinateur ce conseil n'aurait aucun sens.
   */
  conseillerEcranAccueil() {
    return this.surIOS() && !this.enPleinEcran() && !this.state.accueilExplique;
  },

  masquerConseilAccueil() { this.setState({ accueilExplique: true }); },

  // ---------- 3. la dernière sauvegarde ----------
  noterSauvegarde() { this.setState({ derniereSauvegarde: new Date().toISOString() }); },

  /** Jours écoulés depuis la dernière sauvegarde, `null` s'il n'y en a jamais eu. */
  joursDepuisSauvegarde() {
    const d = this.state.derniereSauvegarde ? new Date(this.state.derniereSauvegarde) : null;
    if (!d || isNaN(d.getTime())) return null;
    return Math.floor((Date.now() - d.getTime()) / 86400000);
  },

  /**
   * Faut-il rappeler de sauvegarder ?
   *
   * ⚠️ Trois conditions avant de déranger, et elles comptent : un bandeau qui
   * apparaît quand il n'y a rien à perdre apprend à l'ignorer, et il ne sera
   * plus lu le jour où il compte. On ne rappelle donc rien tant que le mode
   * démo est actif, tant qu'aucun enfant n'est enregistré, et tant qu'aucune
   * heure n'a été saisie.
   */
  rappelerSauvegarde() {
    if (this.state.isDemo) return false;
    if (!(this.state.enfants || []).length) return false;
    const aDesHeures = Object.values(this.state.saisie || {})
      .some((mois) => Object.keys(mois || {}).length > 0);
    if (!aDesHeures) return false;
    const j = this.joursDepuisSauvegarde();
    return j === null || j >= JOURS_AVANT_RAPPEL;
  },

  /** Ce qu'on affiche à propos de la dernière sauvegarde. */
  libelleDerniereSauvegarde() {
    const j = this.joursDepuisSauvegarde();
    if (j === null) return 'Aucune sauvegarde téléchargée depuis cet appareil.';
    if (j === 0) return 'Dernière sauvegarde : aujourd’hui.';
    if (j === 1) return 'Dernière sauvegarde : hier.';
    return 'Dernière sauvegarde : il y a ' + j + ' jours.';
  },
};
