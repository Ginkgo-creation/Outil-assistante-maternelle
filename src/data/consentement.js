/**
 * Autorisation parentale de prise et d'utilisation de photographies.
 *
 * ⚠️ Portée juridique, à connaître avant de toucher à ce fichier.
 *
 * La signature tracée au doigt est une « signature électronique simple ». Le
 * règlement eIDAS (art. 25) interdit de lui refuser tout effet juridique au
 * seul motif qu'elle est électronique, et l'article 1367 du Code civil l'admet.
 * MAIS cet article ne présume la fiabilité que d'une signature *qualifiée*
 * (certificat, tiers de confiance) : pour tout le reste, c'est à celui qui s'en
 * prévaut de prouver la fiabilité du procédé. Ici rien n'identifie le
 * signataire ni n'horodate de façon opposable, et le fichier vit sur le
 * téléphone.
 *
 * D'où le parti pris de l'application : la signature à l'écran est un
 * COMPLÉMENT, et l'exemplaire papier reste obligatoire. Les libellés affichés
 * le disent — ne pas les adoucir, ce serait donner à l'utilisatrice une fausse
 * sécurité.
 *
 * Deux règles de fond, également reflétées dans l'interface :
 *  - l'autorisation relève des DEUX titulaires de l'autorité parentale ;
 *  - le consentement doit être libre, spécifique, éclairé et univoque, et
 *    retirable à tout moment (RGPD).
 *
 * `VERSION_TEXTE` : à incrémenter si le texte par défaut change de fond. Le
 * texte réellement signé est recopié dans les données de l'enfant au moment de
 * la signature — c'est lui qui fait foi, pas celui affiché aujourd'hui.
 */

export const VERSION_TEXTE = 1;

export const TEXTE_CONSENTEMENT_DEFAUT = `{soussigne} {parent}, titulaire(s) de l'autorité parentale sur l'enfant {enfant}{naissance}, autorise(nt) {am}, assistante maternelle agréée, à photographier mon enfant pendant les temps d'accueil.

Ces photographies sont utilisées dans un seul cadre : le cahier de vie de mon enfant, remis à sa famille, sur écran ou imprimé.

Je suis informé(e) que :
— les photographies sont conservées uniquement sur le téléphone de l'assistante maternelle, sans envoi ni stockage sur internet ;
— elles ne sont ni publiées, ni diffusées sur les réseaux sociaux, ni transmises à des tiers ;
— elles ne font l'objet d'aucun usage commercial ;
— elles sont supprimées à la fin du contrat d'accueil, ou avant sur simple demande de ma part ;
— je peux retirer cette autorisation à tout moment, sans avoir à me justifier.

Cette autorisation est donnée à titre gratuit, pour la durée du contrat d'accueil.

Lu et approuvé.`;

/** Mention rappelant que le papier reste la pièce qui fait foi. */
export const MENTION_PAPIER =
  "Un exemplaire papier de cette autorisation est signé par le ou les titulaires "
  + "de l'autorité parentale et conservé par l'assistante maternelle. La signature "
  + "recueillie sur le téléphone en est un complément, pas un remplacement.";

/**
 * Remplace les repères du texte par les données réelles.
 * Un repère sans valeur devient un blanc à compléter à la main sur le papier —
 * l'exemplaire imprimé reste utilisable même si rien n'est saisi.
 *
 * `parents` est la liste des titulaires de l'autorité parentale saisis dans la
 * fiche. `{soussigne}` s'accorde avec leur nombre ; le reste du texte est écrit
 * au singulier et convient aux deux cas, chaque parent signant pour lui-même.
 */
export function remplirTexte(texte, { parents, enfant, naissance, am }) {
  const ouBlanc = (v, largeur = 24) => (String(v || '').trim() || '.'.repeat(largeur));
  const noms = (Array.isArray(parents) ? parents : [parents])
    .map((n) => String(n || '').trim())
    .filter(Boolean);
  return String(texte || '')
    .replace(/\{soussigne\}/g, noms.length > 1 ? 'Nous soussigné(e)s' : 'Je soussigné(e)')
    .replace(/\{parent\}/g, noms.length ? noms.join(' et ') : '.'.repeat(28))
    .replace(/\{enfant\}/g, ouBlanc(enfant, 24))
    .replace(/\{naissance\}/g, naissance ? ', né(e) le ' + naissance : '')
    .replace(/\{am\}/g, ouBlanc(am, 22));
}
