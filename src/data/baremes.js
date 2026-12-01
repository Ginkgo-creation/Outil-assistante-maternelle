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
 *
 * ⚠️ **Chaque entrée porte ses `liens`** — les textes officiels d'où viennent
 * ses montants, affichés dans l'écran « Barèmes et sources ». Une valeur dont
 * l'utilisatrice ne peut pas retrouver l'origine ne vaut pas plus qu'une
 * rumeur : ajouter une entrée sans lien fait échouer la suite 42. Ajouter un
 * lien à une entrée passée est permis — ce n'est pas un montant.
 */

/** Liens officiels réutilisés par plusieurs entrées. */
export const LIENS = {
  urssafSmic: { libelle: 'Urssaf — montant du SMIC', url: 'https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/montant-smic.html' },
  ministereSmic: { libelle: 'Ministère du Travail — le SMIC', url: 'https://travail-emploi.gouv.fr/le-smic-salaire-minimum-de-croissance' },
  pajemploi: { libelle: 'Pajemploi — Urssaf', url: 'https://www.pajemploi.urssaf.fr/' },
  bofip80sexies: { libelle: 'BOFiP BOI-RSA-CHAMP-10-20-10 (art. 80 sexies du CGI)', url: 'https://bofip.impots.gouv.fr/bofip/6377-PGP.html' },
};

export const BAREMES = [
  {
    depuis: '2026-12-01',
    libelle: '1ᵉʳ décembre 2026',
    // Revalorisation anticipée : elle tient lieu de celle du 1ᵉʳ janvier 2027
    // (décret du 25 novembre 2026), coup de pouce compris.
    minimumGaranti: 4.39,
    smicHoraireBrut: 12.51,
    // Le minimum conventionnel est fixé par la branche, pas par le décret : il
    // reste de 4,20 € brut tant qu'un avenant ne le change pas, et le plancher
    // légal (0,281 × 12,51 = 3,52 €) reste en dessous.
    conventionnelBrut: 4.20,
    conventionnelNet: 3.28,
    conventionnelNetAlsaceMoselle: 3.23,
    source: 'décret n° 2026-1082 du 25 novembre 2026 (JO du 26 novembre 2026)',
    liens: [
      { libelle: 'Décret n° 2026-1082 du 25 novembre 2026', url: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055143987' },
      { libelle: 'Communiqué du Conseil des ministres', url: 'https://travail-emploi.gouv.fr/communique-du-conseil-des-ministres-sur-le-projet-de-decret-portant-relevement-du-salaire-minimum-de-croissance' },
      LIENS.urssafSmic,
    ],
  },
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
    liens: [LIENS.ministereSmic, LIENS.urssafSmic, LIENS.pajemploi],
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
    liens: [
      { libelle: 'Décret n° 2025-1228 du 17 décembre 2025', url: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053042520' },
      LIENS.pajemploi,
    ],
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

/** Une date en `AAAA-MM-JJ`, en heure LOCALE (jamais `toISOString`, §5.2 undecies). */
function isoLocal(d) {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

/**
 * Le barème en vigueur (le plus récent dont la date est passée).
 *
 * La date est lue en heure locale : `toISOString()` donnait la veille entre
 * minuit et une ou deux heures du matin, si bien que le 1ᵉʳ janvier à 0 h 30
 * on restait sur le barème de l'année précédente.
 */
export function baremeCourant(aujourdhui = new Date()) {
  const iso = isoLocal(aujourdhui);
  return BAREMES.find((b) => b.depuis <= iso) || BAREMES[0];
}

/**
 * Les barèmes sont-ils probablement dépassés ?
 *
 * ⚠️ Le SMIC et le minimum garanti sont revalorisés CHAQUE 1ᵉʳ JANVIER — c'est
 * la loi, pas une estimation. Si le barème le plus récent connu de
 * l'application est antérieur au 1ᵉʳ janvier de l'année en cours, une
 * revalorisation a donc eu lieu depuis et n'a pas été reportée ici : les
 * minimums comparés au taux et à l'entretien sont périmés, et les
 * avertissements qui en découlent peuvent se taire à tort.
 *
 * La règle n'invente aucune date (§5.2 septdecies) : elle ne s'appuie que sur
 * l'échéance légale du 1ᵉʳ janvier. Une revalorisation en cours d'année (le
 * SMIC l'est aussi quand l'inflation dépasse 2 %) ne se prévoit pas, et n'est
 * donc pas annoncée.
 *
 * ⚠️ **Une revalorisation ANTICIPÉE en novembre ou décembre tient lieu de
 * celle du 1ᵉʳ janvier.** C'est arrivé le 1ᵉʳ novembre 2024 (rien au
 * 1ᵉʳ janvier 2025) et le 1ᵉʳ décembre 2026, dont le décret dit anticiper la
 * revalorisation de janvier. Sans cette tolérance, l'avertissement se serait
 * allumé en janvier 2027 sur des barèmes à jour — et un avertissement qui crie
 * pour rien apprend à ne plus le lire.
 *
 * @param {string} iso aujourd'hui, `AAAA-MM-JJ`
 */
export const ANTICIPATION_DEPUIS = '-11-01';

export function etatBaremes(iso = isoLocal(new Date())) {
  const dernier = BAREMES.reduce((a, b) => (b.depuis > a.depuis ? b : a), BAREMES[0]);
  const annee = +String(iso).slice(0, 4);
  return {
    perime: dernier.depuis < (annee - 1) + ANTICIPATION_DEPUIS,
    libelle: dernier.libelle,
    depuis: dernier.depuis,
  };
}

/**
 * Historique du SMIC horaire brut, daté — pour la déduction forfaitaire de
 * l'impôt sur le revenu (art. 80 sexies du CGI).
 *
 * ⚠️ **Le SMIC à retenir est celui EN VIGUEUR AU COURS DE LA PÉRIODE DE GARDE**
 * (BOFiP BOI-RSA-CHAMP-10-20-10, § 490, remarque 1). Quand il change en cours
 * d'année, chaque journée se compte au SMIC de sa date. Un SMIC unique par
 * année était faux : en 2026, il a valu 12,02 €, puis 12,31 €, puis 12,51 €.
 *
 * Le plus récent en tête. Ne jamais modifier une entrée passée : en ajouter
 * une. Chaque entrée porte ses liens (suite 42).
 */
export const SMIC_HORAIRE = [
  { depuis: '2026-12-01', valeur: 12.51, liens: [
    { libelle: 'Décret n° 2026-1082 du 25 novembre 2026', url: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055143987' }] },
  { depuis: '2026-06-01', valeur: 12.31, liens: [LIENS.ministereSmic] },
  { depuis: '2026-01-01', valeur: 12.02, liens: [
    { libelle: 'Décret n° 2025-1228 du 17 décembre 2025', url: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053042520' }] },
  { depuis: '2024-11-01', valeur: 11.88, liens: [
    { libelle: 'Décret n° 2024-951 du 23 octobre 2024', url: 'https://www.legifrance.gouv.fr/loda/id/JORFTEXT000050392683/' }] },
  { depuis: '2024-01-01', valeur: 11.65, liens: [
    { libelle: 'Décret n° 2023-1216 du 20 décembre 2023', url: 'https://www.legifrance.gouv.fr/loda/id/JORFTEXT000048604676' }] },
];

/** Part du SMIC horaire déduite par jour et par enfant. */
export const PART_SMIC_DEDUCTION = 3;

/**
 * Part majorée, pour un enfant ouvrant droit à la majoration de salaire
 * prévue par le code de l'action sociale (handicap, maladie, inaptitude).
 */
export const PART_SMIC_DEDUCTION_MAJOREE = 4;

/**
 * Durée de garde pour laquelle la déduction est prévue. En dessous, elle se
 * réduit « à due concurrence » : part × SMIC × heures ÷ 8 (BOFiP, § 480).
 */
export const HEURES_DEDUCTION_PLEINE = 8;

/** Le SMIC horaire brut en vigueur à une date `AAAA-MM-JJ`. */
export function smicAuJour(iso) {
  const e = SMIC_HORAIRE.find((s) => s.depuis <= iso);
  return (e || SMIC_HORAIRE[SMIC_HORAIRE.length - 1]).valeur;
}

/**
 * Les SMIC successifs d'une année civile : `[{ du, au, valeur }]`, dans
 * l'ordre. Sert à l'écran, qui doit dire quel SMIC a compté quand.
 */
export function smicsDeLAnnee(annee) {
  const debut = annee + '-01-01', fin = annee + '-12-31';
  const bornes = [debut, ...SMIC_HORAIRE.map((s) => s.depuis).filter((d) => d > debut && d <= fin)].sort();
  return bornes.map((du, i) => {
    const suivant = bornes[i + 1];
    let au = fin;
    if (suivant) { const [y, m, j] = suivant.split('-').map(Number); au = isoLocal(new Date(y, m - 1, j - 1)); }
    return { du, au, valeur: smicAuJour(du) };
  });
}
