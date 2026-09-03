/**
 * Recueil d'une signature tracée au doigt.
 *
 * Le tracé est fait sur un `<canvas>` piloté par les événements « pointer »,
 * qui couvrent le doigt, le stylet et la souris d'un seul jeu de gestionnaires.
 *
 * Le canevas n'est PAS un élément contrôlé par React : le dessin se fait
 * directement dans son contexte 2D, hors du cycle de rendu. On garde donc sa
 * référence hors de l'état (`this._sigCanvas`), comme le tampon de saisie
 * numérique. Sans cela, chaque point tracé provoquerait un rendu complet.
 *
 * Résolution : le canevas est dimensionné en pixels physiques
 * (`devicePixelRatio`) pour que le trait ne soit pas crénelé sur un téléphone.
 */

import { nouvelId, enregistrerPhoto } from '../lib/photostore.js';

const COULEUR_TRAIT = '#2A2540';
const EPAISSEUR = 2.6;

export default {
  // ---------- ouverture / fermeture ----------
  /**
   * Ouvre la feuille de signature.
   *
   * `code` est le document signé (§5.2 duodecies) : il est retenu dans l'état
   * de la feuille, sans quoi valider écrirait la signature sur l'autorisation
   * photo quel que soit le document ouvert.
   */
  ouvrirSignature(idEnfant, index, code) {
    this.setState({
      signature: { idEnfant, index, code: code || this.codeAutorisation() },
      signatureNom: this.nomSignataireSuggere(idEnfant, index),
      signatureVide: true,
    });
  },

  fermerSignature() {
    this._sigCanvas = null;
    this.setState({ signature: null, signatureNom: '', signatureVide: true });
  },

  /**
   * Pré-remplit le nom du signataire : le nom du papa pour l'emplacement 0,
   * celui de la maman pour l'emplacement 1 — ceux-là mêmes qui figurent dans
   * le texte signé. À défaut, on tente de découper l'ancien champ libre
   * « Parent(s) référent(s) » d'une fiche pas encore mise à jour.
   */
  nomSignataireSuggere(idEnfant, index) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant);
    const saisi = index === 0 ? (en && en.nomPapa) : (en && en.nomMaman);
    if (saisi && saisi.trim()) return saisi.trim();
    const anciens = String((en && en.parents) || '').split(/\s*(?:&|et|,)\s*/i).filter(Boolean);
    return anciens[index] ? anciens[index].trim() : '';
  },

  onSignatureNom(e) { this.setState({ signatureNom: e.target.value }); },

  // ---------- canevas ----------
  signatureCanvasRef(el) {
    this._sigCanvas = el;
    if (!el) return;
    // Le canevas vient d'apparaître : on l'ajuste à sa taille réelle à l'écran.
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const r = el.getBoundingClientRect();
    el.width = Math.round(r.width * dpr);
    el.height = Math.round(r.height * dpr);
    const c = el.getContext('2d');
    c.scale(dpr, dpr);
    c.lineWidth = EPAISSEUR;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = COULEUR_TRAIT;
  },

  _pointSignature(e) {
    const el = this._sigCanvas;
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  },

  onSignatureDown(e) {
    const el = this._sigCanvas; if (!el) return;
    e.preventDefault();
    el.setPointerCapture && el.setPointerCapture(e.pointerId);
    this._sigTrace = true;
    const p = this._pointSignature(e);
    const c = el.getContext('2d');
    c.beginPath();
    c.moveTo(p.x, p.y);
    // Un simple appui doit laisser un point, pas rien.
    c.lineTo(p.x + 0.1, p.y);
    c.stroke();
    if (this.state.signatureVide) this.setState({ signatureVide: false });
  },

  onSignatureMove(e) {
    if (!this._sigTrace || !this._sigCanvas) return;
    e.preventDefault();
    const p = this._pointSignature(e);
    const c = this._sigCanvas.getContext('2d');
    c.lineTo(p.x, p.y);
    c.stroke();
  },

  onSignatureUp() { this._sigTrace = false; },

  effacerSignature() {
    const el = this._sigCanvas; if (!el) return;
    const c = el.getContext('2d');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, el.width, el.height);
    c.restore();
    this.setState({ signatureVide: true });
  },

  // ---------- enregistrement ----------
  async validerSignature() {
    const el = this._sigCanvas;
    const sig = this.state.signature;
    if (!el || !sig) return;
    const nom = (this.state.signatureNom || '').trim();
    if (!nom) { window.alert('Indiquez le nom du parent qui signe.'); return; }
    if (this.state.signatureVide) { window.alert('La signature est vide.'); return; }

    // Fond blanc : le tracé est transparent, et il doit rester lisible une fois
    // imprimé ou relu dans une sauvegarde.
    const plat = document.createElement('canvas');
    plat.width = el.width; plat.height = el.height;
    const pc = plat.getContext('2d');
    pc.fillStyle = '#ffffff';
    pc.fillRect(0, 0, plat.width, plat.height);
    pc.drawImage(el, 0, 0);
    const blob = await new Promise((r) => plat.toBlob(r, 'image/jpeg', 0.9));
    if (!blob) { window.alert("La signature n'a pas pu être enregistrée."); return; }

    const id = nouvelId();
    try {
      await enregistrerPhoto({ id, blob, vignette: blob, w: plat.width, h: plat.height });
    } catch (err) {
      window.alert("La signature n'a pas pu être enregistrée (espace de stockage insuffisant).");
      return;
    }
    this.enregistrerConsentement(sig.idEnfant, sig.index, { nom, photoId: id }, sig.code);
    this.fermerSignature();
    this.rafraichirStatsPhotos();
  },
};
