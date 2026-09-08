/**
 * Annuler la dernière action.
 *
 * L'application n'avait aucun retour en arrière. Le cas qui fait mal :
 * `setDayNature` avec « Congé AM » ou « Férié chômé » écrit chez **tous les
 * enfants à la fois** et met leurs heures à zéro (`isNatureSansTravail`). Un
 * appui de travers dans la feuille des natures effaçait donc trois journées
 * saisies, et il fallait les retrouver et les retaper une par une.
 *
 * ⚠️ **Portée volontairement étroite : le domaine `state.saisie`.** Une
 * annulation restaure une PHOTO de l'état d'avant : si quelque chose d'autre a
 * écrit entre-temps, la restaurer effacerait ce travail-là. La garantie n'est
 * donc tenable que sur un domaine dont on peut énumérer tous les écrivains — et
 * `state.saisie` n'en a que huit, tous connus (`logic/saisie.js`, plus la
 * remise à zéro et la restauration d'une sauvegarde). Chacun **pousse** une
 * photo ou **oublie** la pile ; aucun ne fait ni l'un ni l'autre.
 *
 * ⚠️ **La suppression d'un enfant n'est PAS annulable ici**, et c'est un choix.
 * Sa photo devrait couvrir `enfants`, `saisie`, `paye` et `selChild`, dont les
 * écrivains sont dispersés dans tout le projet (`setEnfant` est appelé depuis
 * des dizaines d'endroits) : impossible de garantir qu'une photo reste valide.
 * La suppression demande déjà une confirmation qui dit « Cette action est
 * définitive ».
 *
 * ⚠️ **La pile vit HORS de l'état React** (`this._pileAnnuler`), comme le
 * tampon de saisie numérique (§5.4). Elle n'est donc ni enregistrée, ni
 * emportée par la sauvegarde, et disparaît au rechargement — ce qui est
 * exactement ce qu'on veut : on annule ce qu'on vient de faire, pas ce qu'on a
 * fait la semaine dernière.
 */

/** Profondeur de la pile. Deux ou trois maladresses d'affilée, pas un historique. */
export const PILE_MAX = 5;

export default {
  /**
   * Photographie l'état d'AVANT une action.
   *
   * `champs` liste les clés d'état à mémoriser ; `ecran` dit où la proposition
   * d'annuler doit apparaître — ce n'est pas toujours l'écran courant, une
   * action pouvant changer d'écran au passage.
   */
  memoriserPourAnnuler(libelle, champs, ecran) {
    if (!this._pileAnnuler) this._pileAnnuler = [];
    const etat = {};
    (champs || []).forEach((c) => {
      etat[c] = JSON.parse(JSON.stringify(this.state[c] === undefined ? null : this.state[c]));
    });
    this._pileAnnuler.push({ libelle, etat, ecran: ecran || this.state.screen });
    if (this._pileAnnuler.length > PILE_MAX) this._pileAnnuler.shift();
  },

  /**
   * Ce qui serait annulé si on appuyait maintenant, ou `null`.
   *
   * La proposition ne s'affiche que sur l'écran où l'action a eu lieu : une
   * annulation qu'on retrouverait trois écrans plus loin ne voudrait plus rien
   * dire, et on ne saurait plus ce qu'elle défait.
   */
  annulable() {
    const p = this._pileAnnuler || [];
    const d = p[p.length - 1];
    return (d && d.ecran === this.state.screen) ? d : null;
  },

  annuler() {
    const d = this.annulable();
    if (!d) return;
    this._pileAnnuler.pop();
    // Le tampon de saisie numérique prime sur l'état à l'affichage (§5.4) :
    // sans ce nettoyage, un champ garderait la valeur qu'on vient de défaire.
    this._numEdit = {};
    this.setState({ ...d.etat });
  },

  /**
   * Oublie tout ce qui pouvait être annulé.
   *
   * ⚠️ À appeler depuis **chaque** écrivain de `state.saisie` qui ne pousse pas
   * de photo. Sans cela, une annulation faite plus tard restaurerait un état
   * antérieur à ces écritures et les effacerait : c'est la seule façon dont
   * cette fonctionnalité pourrait faire perdre des données.
   */
  oublierAnnulation() {
    if (this._pileAnnuler && this._pileAnnuler.length) this._pileAnnuler = [];
  },
};
