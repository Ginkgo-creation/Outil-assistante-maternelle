/**
 * Formatage d'affichage (euros, heures, dates). Fonctions pures : aucune
 * dépendance à l'état de l'application, donc testables et réutilisables.
 *
 * ⚠️ Ne pas « améliorer » les formats sans vérifier les écrans : ces chaînes
 * apparaissent telles quelles dans l'interface, les exports Excel/Word et le
 * récapitulatif Pajemploi imprimable.
 */

export const MONTHS_FULL = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export const MONTHS_SHORT = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

export const JOURS_ABBR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
export const JOURS_FULL = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

/** 1234.5 -> « 1 234,50 € » */
export function fmtEur(n) {
  return (n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

/** 1234.5 -> « 1 235 € » (arrondi, sans centimes) */
export function fmtEur0(n) {
  return Math.round(n || 0).toLocaleString('fr-FR') + ' €';
}

/** 8.5 -> « 8h30 » (heures décimales vers heures/minutes) */
export function fmtH(dec) {
  const v = +dec || 0;
  const h = Math.floor(v);
  const m = Math.round((v - h) * 60);
  return h + 'h' + String(m).padStart(2, '0');
}

/** 2.5 -> « 2,5 j » ; 3 -> « 3 j » (jours de congés) */
export function fmtJours(j) {
  return (Number.isInteger(j) ? String(j) : j.toFixed(1).replace('.', ',')) + ' j';
}

/** Écart d'heures signé : -1.5 -> « −1h30 », 2 -> « +2h00 » */
export function fmtEcartH(v) {
  return (v < -0.004 ? '−' : '+') + fmtH(Math.abs(v));
}

/**
 * Met en mots un mois incomplet (voir `prorataMois` dans logic/paie.js).
 *
 * Renvoie `null` quand le mois est entier — l'affichage ne montre alors rien
 * de plus, ce qui est le cas de très loin le plus fréquent.
 *
 * `alerte` distingue les deux situations : un début ou une fin de contrat en
 * cours de mois est normal et se contente d'être expliqué ; un mois
 * entièrement hors contrat révèle une date mal saisie et doit inquiéter.
 */
export function fmtProrata(pr) {
  if (!pr) return null;
  if (pr.avant) {
    return {
      court: 'Hors contrat',
      long: "Ce mois précède le début du contrat : aucun salaire mensualisé n'est dû."
        + ' Vérifiez la date de début dans la fiche de l’enfant.',
      alerte: true,
    };
  }
  if (pr.apres) {
    return {
      court: 'Hors contrat',
      long: 'Ce mois suit la fin du contrat : aucun salaire mensualisé n’est dû.'
        + ' Vérifiez la date de fin dans la fiche de l’enfant.',
      alerte: true,
    };
  }
  const fraction = pr.jours + ' des ' + pr.joursMois + ' jours du mois';
  const cause = (pr.commence && pr.termine) ? 'Contrat commencé et terminé dans le mois'
    : pr.commence ? 'Début de contrat en cours de mois'
      : 'Fin de contrat en cours de mois';
  return {
    court: 'Proratisé ' + pr.jours + '/' + pr.joursMois + ' jours',
    long: cause + " : le salaire mensualisé est proratisé sur " + fraction
      + '. Les heures en plus et les indemnités restent comptées en entier.'
      + ' À vérifier avec le contrat.',
    alerte: false,
  };
}
