/**
 * Écran Enfants : liste des fiches avec âge et volume mensualisé.
 */

import { fmtH } from '../../lib/format.js';

export function enfantsVals(app, base) {
  const { st } = base;
  // ---- enfants ----
  const enfantsList = st.enfants.map(c => ({
    initial: app.childGlyph(c), inits: app.childInits(c),
    fullName: (c.prenom + ' ' + c.nom).trim() || 'Nouvel enfant',
    subLabel: (app.ageFromDOB(c.dateNaissance) || 'âge ?') + ' · ' + fmtH(app.heuresMensu(c)) + ' / mois',
    avatarStyle: `width:50px;height:50px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:20px;font-weight:700;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`,
    onClick: () => app.setState({ selChild: c.id, screen: 'fiche' }),
    onDelete: () => app.deleteChild(c.id),
    // Nommés un par un : « Ouvrir la fiche » trois fois de suite ne dirait
    // pas laquelle (lib/a11y.js).
    ouvrirLabel: 'Ouvrir la fiche de ' + ((c.prenom + ' ' + c.nom).trim() || 'cet enfant'),
    supprimerLabel: 'Supprimer ' + ((c.prenom + ' ' + c.nom).trim() || 'cet enfant'),
  }));

  return {
    enfantsEmpty: st.enfants.length === 0,
    // enfants
    enfantsList,
    addChild: () => app.addChild(),

  };
}
