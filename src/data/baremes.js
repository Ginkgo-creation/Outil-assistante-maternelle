/**
 * Barèmes légaux et conventionnels.
 *
 * ⚠️ Ces montants sont revalorisés PLUSIEURS FOIS PAR AN. C'est le seul endroit
 * du projet où ils sont écrits : une revalorisation ne doit demander qu'une
 * entrée de plus en tête de `BAREMES`, jamais une recherche dans le code.
 *
 * Chaque entrée porte sa date d'entrée en vigueur et sa source. Ne pas
 * modifier une entrée passée — en ajouter une nouvelle : c'est ce qui permet
 * de savoir plus tard quel montant s'appliquait à quel moment.
 *
 * Ce qu'ils servent à faire : l'application NE CALCULE RIEN à partir d'eux
 * sans choix explicite de l'utilisatrice. Ils servent à AVERTIR quand un tarif
 * saisi passe sous un minimum. La convention collective peut prévoir mieux, et
 * un contrat peut prévoir davantage : les montants affichés restent à vérifier.
 */

export const BAREMES = [
  {
    depuis: '2026-06-01',
    libelle: '1ᵉʳ juin 2026',
    /** Minimum garanti (MG). Sert de base à l'indemnité d'entretien. */
    minimumGaranti: 4.35,
    source: 'lassmat.fr, assistantes-maternelles.net (juin 2026)',
  },
  {
    depuis: '2026-01-01',
    libelle: '1ᵉʳ janvier 2026',
    minimumGaranti: 4.25,
    source: 'assistantes-maternelles.net (janvier 2026)',
  },
];

/**
 * Part du minimum garanti retenue pour une journée d'accueil de 9 heures.
 * La convention fixe l'indemnité d'entretien à au moins 90 % du MG pour 9 h.
 */
export const PART_MG_ENTRETIEN = 0.90;

/** Durée de la journée d'accueil de référence, en heures. */
export const HEURES_JOURNEE_REFERENCE = 9;

/**
 * Plancher conventionnel par journée d'accueil, quelle que soit sa durée.
 * En dessous d'environ six heures, c'est lui qui s'applique et non le prorata.
 */
export const PLANCHER_ENTRETIEN_JOUR = 2.65;

/** Le barème en vigueur (le plus récent dont la date est passée). */
export function baremeCourant(aujourdhui = new Date()) {
  const iso = aujourdhui.toISOString().slice(0, 10);
  return BAREMES.find((b) => b.depuis <= iso) || BAREMES[0];
}
