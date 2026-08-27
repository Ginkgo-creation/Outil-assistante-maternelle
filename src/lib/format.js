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
