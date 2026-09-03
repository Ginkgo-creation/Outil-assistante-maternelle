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
    /** SMIC horaire brut, dont dépend le plancher légal de rémunération. */
    smicHoraireBrut: 12.31,
    /**
     * Minimum conventionnel de rémunération, en brut ET en net.
     *
     * Les deux sont publiés ensemble par la branche : on les recopie tels
     * quels plutôt que de calculer le net à partir d'un taux de cotisations,
     * qui bouge lui aussi. Le rapport entre les deux sert ensuite à convertir
     * les autres montants, à titre indicatif.
     */
    conventionnelBrut: 4.20,
    conventionnelNet: 3.28,
    /** Alsace-Moselle : une cotisation salariale de plus, donc un net plus bas. */
    conventionnelNetAlsaceMoselle: 3.23,
    source: 'urssaf.fr, lassmat.fr, assistantes-maternelles.net (juin 2026)',
  },
  {
    depuis: '2026-01-01',
    libelle: '1ᵉʳ janvier 2026',
    minimumGaranti: 4.25,
    // Le minimum conventionnel valait alors 3,64 € brut. Le SMIC et les
    // équivalences nettes de cette période n'ont pas été relevés : cette
    // entrée ne sert qu'à dater le minimum garanti.
    conventionnelBrut: 3.64,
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

/**
 * Part du SMIC horaire brut sous laquelle la rémunération ne peut pas
 * descendre, par enfant et par heure. C'est un plancher légal ; le minimum
 * conventionnel lui est supérieur et c'est donc lui qui s'applique en
 * pratique. On garde les deux : rien ne dit que ce sera toujours le cas.
 */
export const PART_SMIC_MINIMUM = 0.281;

/** Majoration pour le titre professionnel de la branche. */
export const MAJORATION_TITRE = 0.04;

/** Le barème en vigueur (le plus récent dont la date est passée). */
export function baremeCourant(aujourdhui = new Date()) {
  const iso = aujourdhui.toISOString().slice(0, 10);
  return BAREMES.find((b) => b.depuis <= iso) || BAREMES[0];
}

/**
 * SMIC horaire brut retenu pour la déduction forfaitaire de l'impôt sur le
 * revenu (art. 80 sexies du CGI), par année de perception.
 *
 * ⚠️ La déduction se calcule sur le SMIC horaire de l'année déclarée, pas sur
 * celui du moment. Une année passée garde donc sa valeur : ne pas modifier une
 * entrée, en ajouter une.
 *
 * ⚠️ Ces valeurs sont **indicatives** : l'écran laisse l'utilisatrice corriger
 * le montant retenu, parce que c'est lui qui commande tout le calcul et que la
 * référence exacte peut se discuter selon l'année.
 */
export const SMIC_FISCAL = {
  2025: 11.88,
  2026: 12.31,
};

/** Part du SMIC horaire déduite par jour et par enfant. */
export const PART_SMIC_DEDUCTION = 3;

/**
 * Part majorée, pour un enfant ouvrant droit à la majoration de salaire
 * prévue par le code de l'action sociale (handicap, maladie, inaptitude).
 */
export const PART_SMIC_DEDUCTION_MAJOREE = 4;

/** Le SMIC fiscal d'une année, à défaut le plus récent connu. */
export function smicFiscal(annee) {
  if (SMIC_FISCAL[annee] != null) return SMIC_FISCAL[annee];
  const annees = Object.keys(SMIC_FISCAL).map(Number).sort((a, b) => b - a);
  return SMIC_FISCAL[annees[0]];
}
