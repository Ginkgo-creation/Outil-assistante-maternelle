/**
 * Catégories, statuts et tranches d'âge du suivi du développement.
 * Les `key` sont stockés dans les données enregistrées.
 */

// ---- observations : repères de développement (repères indicatifs, non normatifs) ----
export const OBS_CATS = [
  { key:'autonomie', label:'Autonomie', bg:'#E1F5EE', text:'#085041' },
  { key:'dev', label:'Développement', bg:'#EEEDFE', text:'#3C3489' },
  { key:'langage', label:'Langage', bg:'#FAECE7', text:'#712B13' },
];

export const OBS_STATUSES = [
  { key:'acquis', label:'Acquis', bg:'#EAF3DE', text:'#27500A', border:'#639922' },
  { key:'encours', label:'En cours', bg:'#FAEEDA', text:'#633806', border:'#EF9F27' },
  { key:'nonobs', label:'Non observé', bg:'#F1EFE8', text:'#444441', border:'#B4B2A9' },
];

export const OBS_RANGES = ['0-3','3-6','6-9','9-12','12-18','18-24','24-30','30-36'];
