/**
 * Natures de jour d'un jour de garde.
 *
 * `code` est stocké dans les données (`semaine.nature[i]`) — ne jamais le
 * renommer sans migration. La chaîne vide = présence normale.
 *  - `congeAM` / `ferieC` : portée GLOBALE (tous les enfants ce jour-là) ;
 *  - `absE` : seulement l'enfant concerné ;
 *  - `congeAM`, `ferieC`, `absE` forcent les heures à 0 et verrouillent le champ.
 */

// ---- nature des jours (absences / fériés) — additif, non destructif ----
export const JOUR_NATURES = [
  { code:'',        label:'Présence',                short:'Présence',  emoji:'🧒', color:'#36906D', bg:'#DEF1E9' },
  { code:'absE',    label:"Absence de l'enfant",      short:'Absence',   emoji:'🚫', color:'#C99423', bg:'#FCF1D8' },
  { code:'congeAM', label:'Congé / absence (AM)',     short:'Congé AM',  emoji:'🌴', color:'#9354C9', bg:'#F3E5FB' },
  { code:'ferieC',  label:'Jour férié chômé',         short:'Férié chômé', emoji:'🎌', color:'#5867C9', bg:'#E2EAFB' },
  { code:'ferieT',  label:'Jour férié travaillé',     short:'Férié travaillé', emoji:'⭐', color:'#E26A50', bg:'#FDE7E1' },
];
