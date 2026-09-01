/**
 * Noms des parents de l'enfant.
 *
 * Deux champs distincts (`nomPapa`, `nomMaman`) ont remplacé l'ancien champ
 * libre « Parent(s) référent(s) » (`enfant.parents`) : ils alimentent
 * automatiquement la lettre d'autorisation photo et les emplacements de
 * signature, ce qu'un texte libre ne permettait pas.
 *
 * ⚠️ L'ancien champ n'est PAS supprimé des données : on ne peut pas deviner qui
 * est le papa et qui est la maman dans « Camille & Thomas Moreau ». Il continue
 * d'alimenter le sous-titre et l'export Excel tant que les nouveaux champs sont
 * vides, et la fiche le rappelle pour que l'utilisatrice le recopie une fois.
 *
 * Toutes les familles n'ont pas un papa et une maman. Les deux champs étant
 * facultatifs, une famille monoparentale n'en remplit qu'un, et le texte de
 * l'autorisation s'accorde au singulier. Les documents officiels, eux, parlent
 * de « titulaire(s) de l'autorité parentale », formule qui convient à toutes
 * les situations.
 */

export default {
  /** Les noms saisis, dans l'ordre du formulaire, sans les cases vides. */
  nomsParents(en) {
    return [(en && en.nomPapa) || '', (en && en.nomMaman) || '']
      .map((n) => String(n).trim())
      .filter(Boolean);
  },

  /** A-t-on au moins un nom de parent renseigné ? */
  aNomsParents(en) { return this.nomsParents(en).length > 0; },

  /**
   * Ce qu'on affiche pour désigner les parents : les nouveaux champs s'ils sont
   * remplis, sinon l'ancien champ libre, sinon rien.
   */
  libelleParents(en) {
    const noms = this.nomsParents(en);
    if (noms.length) return noms.join(' & ');
    return String((en && en.parents) || '').trim();
  },

  /** Intitulé de l'emplacement 0 (papa) ou 1 (maman). */
  rangParent(index) { return index === 0 ? 'Papa' : 'Maman'; },

  /** Le nom saisi pour l'emplacement 0 ou 1, éventuellement vide. */
  nomParent(en, index) {
    return String((index === 0 ? (en && en.nomPapa) : (en && en.nomMaman)) || '').trim();
  },

  /** L'ancienne saisie reste-t-elle à reprendre ? */
  ancienneSaisieParents(en) {
    const reste = String((en && en.parents) || '').trim();
    return reste && !this.aNomsParents(en) ? reste : '';
  },
};
