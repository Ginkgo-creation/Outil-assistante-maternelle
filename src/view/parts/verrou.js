/**
 * Le rideau et son réglage.
 *
 * Voir `src/logic/verrou.js` pour ce que ce code protège — et surtout ce qu'il
 * ne protège pas. Les mentions écrites ici sont ce qui empêche l'utilisatrice
 * de le prendre pour un chiffrement.
 */

import { LONGUEUR_CODE } from '../../logic/verrou.js';

/** La mention d'honnêteté, écrite une fois et reprise aux deux endroits. */
export const MENTION_RIDEAU = 'Ce code masque l’écran. Il ne chiffre rien :'
  + ' vos données restent lisibles par qui sait ouvrir le stockage du navigateur.'
  + ' C’est un rideau, pas un coffre.';

/** Le pavé numérique : 1-9, puis « oublié », 0, effacer. */
function touches(app) {
  const t = [];
  for (let n = 1; n <= 9; n++) {
    t.push({ libelle: String(n), nom: 'Chiffre ' + n, onClick: () => app.frapperCode(n) });
  }
  t.push({ vide: true });
  t.push({ libelle: '0', nom: 'Chiffre 0', onClick: () => app.frapperCode(0) });
  t.push({ libelle: '⌫', nom: 'Effacer le dernier chiffre', onClick: () => app.effacerChiffre() });
  return t;
}

function touchesReglage(app) {
  const t = [];
  for (let n = 1; n <= 9; n++) {
    t.push({ libelle: String(n), nom: 'Chiffre ' + n, onClick: () => app.frapperNouveauCode(n) });
  }
  t.push({ vide: true });
  t.push({ libelle: '0', nom: 'Chiffre 0', onClick: () => app.frapperNouveauCode(0) });
  t.push({ libelle: '⌫', nom: 'Effacer le dernier chiffre', onClick: () => app.effacerNouveauChiffre() });
  return t;
}

/** Les pastilles qui montrent combien de chiffres sont frappés. */
function pastilles(saisi) {
  const out = [];
  for (let i = 0; i < LONGUEUR_CODE; i++) {
    out.push({
      style: 'width:16px;height:16px;border-radius:50%;'
        + (i < saisi.length ? 'background:#48806A;' : 'background:#D8D2E6;'),
    });
  }
  return out;
}

export function verrouVals(app, base) {
  const { st } = base;
  const saisi = app.saisieCode();
  const nouveau = app.nouveauCode();
  return {
    verrouOuvert: app.verrouille(),
    verrouEmoji: '🔒',
    verrouTitre: 'Votre code',
    verrouPastilles: pastilles(saisi),
    // Un lecteur d'écran doit savoir où en est la frappe sans voir les pastilles.
    verrouEtatLabel: saisi.length + ' chiffre' + (saisi.length > 1 ? 's' : '')
      + ' sur ' + LONGUEUR_CODE,
    verrouTouches: touches(app),
    verrouErreur: !!st.codeErreur,
    verrouErreurTexte: 'Code incorrect. Essayez encore.',
    verrouOublieTexte: 'Code oublié ?',
    verrouOublieLabel: 'Code oublié : retirer le code',
    verrouOublie: () => app.codeOublie(),
    verrouMention: MENTION_RIDEAU,

    // ---- réglage, dans les Réglages ----
    rCodeActif: app.codeActif(),
    rCodeEtat: app.codeActif()
      ? 'Un code à ' + LONGUEUR_CODE + ' chiffres est demandé à l’ouverture.'
      : 'Aucun code n’est demandé à l’ouverture.',
    rCodeMention: MENTION_RIDEAU,
    rCodeOuvrir: () => app.ouvrirReglageCode(),
    rCodeOuvrirTexte: app.codeActif() ? 'Changer le code' : 'Choisir un code',
    rCodeRetirer: () => app.retirerCode(),
    rCodeReglageOuvert: !!st.codeReglage,
    rCodeFermer: () => app.fermerReglageCode(),
    rCodeTitre: app.codeActif() ? 'Nouveau code' : 'Choisissez un code',
    rCodePastilles: pastilles(nouveau),
    rCodeEtatLabel: nouveau.length + ' chiffre' + (nouveau.length > 1 ? 's' : '')
      + ' sur ' + LONGUEUR_CODE,
    rCodeTouches: touchesReglage(app),
    // ⚠️ Dit d'avance ce qui se passe en cas d'oubli : sans cela, l'utilisatrice
    // choisirait un code en croyant risquer de perdre ses données.
    rCodeOubliMention: 'Si vous l’oubliez, « Code oublié ? » le retire sans rien'
      + ' supprimer : vous ne pouvez pas perdre vos données à cause de ce code.',
  };
}
