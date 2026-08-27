/**
 * Saisie numérique robuste sur mobile.
 *
 * Problème résolu : un `<input type=number>` contrôlé par React réécrit la
 * valeur à chaque frappe, ce qui empêche de taper « 0,5 » (l'état ne contient
 * pas encore de décimale) et provoque des artefacts (« 01 »). On garde donc le
 * texte brut en cours de frappe dans un tampon HORS de l'état React
 * (`this._numEdit`, donc non persisté), et on ne reformate qu'une fois le focus
 * sorti de tous les champs.
 *
 * ⚠️ Ne pas remplacer par un `useState` / un état contrôlé classique : le
 * re-render synchrone pendant le focusout annule l'ouverture du clavier iOS
 * (symptôme signalé : « la saisie ne marche pas »).
 */

export default {
  _ensureNumBlur() {
    if (this._clearNum) return;
    // On diffère le nettoyage du tampon : sur mobile, un re-render synchrone
    // pendant le focusout annule le focus du champ suivant (le clavier ne
    // s'ouvre pas → « la saisie ne marche pas »). On attend que le focus soit
    // stabilisé, et on ne reformate que si plus aucun champ n'est en édition.
    this._clearNum = (e) => {
      if (!e || !e.target || e.target.tagName !== 'INPUT') return;
      clearTimeout(this._clearNumT);
      this._clearNumT = setTimeout(() => {
        const ae = document.activeElement;
        if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT' || ae.tagName === 'TEXTAREA')) return;
        if (Object.keys(this._numEdit).length) { this._numEdit = {}; this.forceUpdate(); }
      }, 60);
    };
    document.addEventListener('focusout', this._clearNum, true);
  },

  // Valeur affichée : tampon si en cours d'édition, sinon la valeur formatée du modèle.
  nfVal(key, display) {
    return Object.prototype.hasOwnProperty.call(this._numEdit, key) ? this._numEdit[key] : display;
  },

  // onChange : nettoie la saisie (virgule -> point, un seul séparateur, pas de lettres),
  // mémorise le texte brut, puis transmet au setter existant.
  nfChange(key, raw, commit) {
    this._ensureNumBlur();
    let r = String(raw == null ? '' : raw).replace(',', '.').replace(/[^0-9.]/g, '');
    const dot = r.indexOf('.');
    if (dot !== -1) r = r.slice(0, dot + 1) + r.slice(dot + 1).replace(/\./g, '');
    this._numEdit[key] = r;
    commit(r);
  },

  teardownNumEdit() { clearTimeout(this._clearNumT); if (this._clearNum) document.removeEventListener('focusout', this._clearNum, true); },
};
