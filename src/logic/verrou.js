/**
 * Le rideau : un code à quatre chiffres à l'ouverture.
 *
 * L'application détient des allergies, des projets d'accueil individualisé, des
 * photos d'enfants et des signatures de parents — sur un téléphone qui se
 * prête, se pose sur une table et se donne à un enfant pour regarder une vidéo.
 * Rien n'en interdisait la lecture.
 *
 * ⚠️ **CE N'EST PAS DU CHIFFREMENT, et les libellés le disent.**
 *
 * Les données restent en clair dans le `localStorage` (§5.2) : qui sait ouvrir
 * les outils de développement d'un navigateur les lit sans le code. Ce rideau
 * arrête un regard, pas quelqu'un qui cherche. Le présenter autrement donnerait
 * une fausse sécurité — même parti pris que la signature à l'écran, qui reste
 * un complément de l'exemplaire papier (§5.2 septies). **Ne pas adoucir ces
 * mentions.**
 *
 * ⚠️ **Le code ne doit JAMAIS enfermer l'utilisatrice dehors.** Un code oublié
 * qui rendrait les données inaccessibles ferait de ce rideau une machine à
 * perdre un mois de saisie — l'exact contraire de ce que §5.2 bis protège.
 * « Code oublié » le retire donc, sans toucher à une seule donnée, et l'écran
 * l'annonce d'avance. Cela ne retire aucune sécurité : qui peut appuyer sur ce
 * bouton pouvait déjà lire le `localStorage`.
 *
 * ⚠️ **Désactivé par défaut.** Une base neuve ne demande rien : personne ne
 * doit se retrouver devant un code qu'elle n'a pas choisi.
 */

/** Longueur du code. Quatre chiffres : c'est un rideau, pas un coffre. */
export const LONGUEUR_CODE = 4;

/**
 * Empreinte du code.
 *
 * ⚠️ **Ce n'est PAS une fonction de hachage cryptographique**, et elle ne
 * prétend pas l'être : elle évite seulement que le code s'affiche en clair à
 * qui ouvre le `localStorage` par curiosité. Quatre chiffres se retrouvent de
 * toute façon en dix mille essais — c'est assumé, c'est la nature d'un rideau.
 *
 * On n'emploie pas `crypto.subtle` : il exige un contexte sécurisé, absent en
 * HTTP local, et il est asynchrone. Une empreinte qui échouerait à s'établir
 * selon l'adresse serait pire que pas d'empreinte du tout.
 */
export function empreinteCode(code) {
  const s = 'doudou:' + String(code == null ? '' : code);
  let a = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    a ^= s.charCodeAt(i);
    a = Math.imul(a, 0x01000193) >>> 0;
  }
  return a.toString(36);
}

export default {
  /** Un code est-il en place ? */
  codeActif() { return !!this.state.codeAcces; },

  /** L'application doit-elle présenter le rideau maintenant ? */
  verrouille() { return this.codeActif() && !this.state.deverrouille; },

  /** Le code en cours de frappe, jamais enregistré. */
  saisieCode() { return this.state.codeSaisi || ''; },

  /**
   * Un chiffre de plus. Au quatrième, on vérifie.
   *
   * ⚠️ Aucun compteur d'échecs, aucun blocage temporaire : ce serait feindre
   * une sécurité que ce rideau n'a pas, et cela finirait par enfermer
   * l'utilisatrice dehors pour rien.
   */
  frapperCode(chiffre) {
    const code = (this.saisieCode() + String(chiffre)).slice(0, LONGUEUR_CODE);
    if (code.length < LONGUEUR_CODE) {
      this.setState({ codeSaisi: code, codeErreur: false });
      return;
    }
    if (empreinteCode(code) === this.state.codeAcces) {
      this.setState({ deverrouille: true, codeSaisi: '', codeErreur: false });
    } else {
      this.setState({ codeSaisi: '', codeErreur: true });
    }
  },

  effacerChiffre() {
    this.setState({ codeSaisi: this.saisieCode().slice(0, -1), codeErreur: false });
  },

  // ---------- réglage ----------
  /** Le code en cours de définition dans les Réglages. */
  nouveauCode() { return this.state.codeNouveau || ''; },

  frapperNouveauCode(chiffre) {
    const code = (this.nouveauCode() + String(chiffre)).slice(0, LONGUEUR_CODE);
    if (code.length < LONGUEUR_CODE) { this.setState({ codeNouveau: code }); return; }
    // Posé et déverrouillé du même geste : on vient de le choisir, il serait
    // absurde de le redemander dans la foulée.
    this.setState({
      codeAcces: empreinteCode(code),
      codeNouveau: '',
      codeReglage: false,
      deverrouille: true,
    });
  },

  effacerNouveauChiffre() { this.setState({ codeNouveau: this.nouveauCode().slice(0, -1) }); },

  ouvrirReglageCode() { this.setState({ codeReglage: true, codeNouveau: '' }); },
  fermerReglageCode() { this.setState({ codeReglage: false, codeNouveau: '' }); },

  /**
   * Retire le code. **Aucune donnée n'est touchée** — c'est la garantie qui
   * rend ce rideau acceptable.
   */
  retirerCode() {
    this.setState({ codeAcces: null, codeSaisi: '', codeErreur: false, deverrouille: true });
  },

  /** Depuis l'écran de verrouillage : on prévient, puis on retire. */
  codeOublie() {
    if (!window.confirm(
      'Retirer le code d’accès ?\n\nVos données ne sont pas chiffrées : ce code'
      + ' masque l’écran, il ne protège pas le contenu. Le retirer ne supprime'
      + ' rien — vous retrouverez tout, et pourrez en choisir un nouveau.')) return;
    this.retirerCode();
  },
};
