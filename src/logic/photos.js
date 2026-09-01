/**
 * Photos des activités : import, affichage, suppression.
 *
 * ⚠️ Point d'architecture. IndexedDB est asynchrone, or `buildVals` et le rendu
 * sont synchrones. On ne peut donc pas « aller chercher » une image pendant le
 * rendu. Le mécanisme est le même que le tampon de saisie numérique
 * (logic/numeric.js) : un cache HORS de l'état React.
 *
 *   `urlVignette(id)` renvoie l'URL si elle est déjà en cache, sinon `null` et
 *   lance le chargement ; à l'arrivée du blob, un `forceUpdate()` provoque un
 *   nouveau rendu, cette fois avec l'URL. L'écran affiche donc un cadre vide
 *   pendant quelques dizaines de millisecondes, puis l'image.
 *
 * Les URL d'objet sont libérées au démontage : sans cela, chaque photo affichée
 * resterait en mémoire jusqu'au rechargement de la page.
 */

import { preparerImage } from '../lib/image.js';
import {
  nouvelId, enregistrerPhoto, lirePhoto, supprimerPhoto as supprimerDuMagasin,
  statsPhotos, nettoyerOrphelines,
} from '../lib/photostore.js';

export default {
  // ---------- cache d'URL ----------
  _urlPhoto(id, champ) {
    if (!id) return null;
    const cle = champ + ':' + id;
    this._photoUrls = this._photoUrls || {};
    this._photoEnCours = this._photoEnCours || {};
    if (this._photoUrls[cle] !== undefined) return this._photoUrls[cle];
    if (this._photoEnCours[cle]) return null;      // déjà demandé, on attend
    this._photoEnCours[cle] = true;
    lirePhoto(id)
      .then((p) => {
        const blob = p && p[champ];
        this._photoUrls[cle] = blob ? URL.createObjectURL(blob) : null;
      })
      .catch(() => { this._photoUrls[cle] = null; })
      .finally(() => {
        delete this._photoEnCours[cle];
        this.forceUpdate();
      });
    return null;
  },

  urlVignette(id) { return this._urlPhoto(id, 'vignette'); },
  urlPhoto(id) { return this._urlPhoto(id, 'blob'); },

  teardownPhotos() {
    Object.values(this._photoUrls || {}).forEach((u) => { if (u) URL.revokeObjectURL(u); });
    this._photoUrls = {};
  },

  _oublierPhoto(id) {
    ['vignette:' + id, 'blob:' + id].forEach((cle) => {
      const u = (this._photoUrls || {})[cle];
      if (u) URL.revokeObjectURL(u);
      if (this._photoUrls) delete this._photoUrls[cle];
    });
  },

  // ---------- import ----------
  // Les fichiers sont traités un par un : redimensionner plusieurs photos de
  // 4000 px en parallèle fait saturer la mémoire d'un téléphone.
  async ajouterPhotos(fileList) {
    const fichiers = [...(fileList || [])].filter((f) => /^image\//.test(f.type));
    if (!fichiers.length) return;
    const cur = this.curAct();
    if (!cur) return;
    const idAct = cur.id, idEnfant = this.state.selChild;
    this.setState({ photoImport: fichiers.length });
    const ajoutes = [];
    let erreur = null;
    for (const f of fichiers) {
      try {
        const { blob, vignette, w, h } = await preparerImage(f);
        const id = nouvelId();
        await enregistrerPhoto({ id, blob, vignette, w, h });
        ajoutes.push(id);
      } catch (e) {
        erreur = e;
        break;   // quota atteint ou fichier illisible : inutile d'insister
      }
      this.setState({ photoImport: fichiers.length - ajoutes.length });
    }
    if (ajoutes.length) {
      const all = JSON.parse(JSON.stringify(this.state.activites || {}));
      const a = (all[idEnfant] || []).find((x) => x.id === idAct);
      if (a) {
        a.photos = [...(a.photos || []), ...ajoutes];
        this.setState({ activites: all });
      }
    }
    this.setState({ photoImport: 0 });
    this.rafraichirStatsPhotos();
    if (erreur) {
      window.alert(
        ajoutes.length
          ? "Une partie des photos n'a pas pu être ajoutée. L'espace de stockage du téléphone est peut-être plein."
          : "Impossible d'ajouter cette photo. L'espace de stockage du téléphone est peut-être plein, ou le fichier est illisible.",
      );
    }
  },

  declencherAjoutPhoto() { if (this._photoInput) this._photoInput.click(); },

  onPhotoFile(e) {
    const files = e.target.files;
    this.ajouterPhotos(files).finally(() => { e.target.value = ''; });
  },

  // ---------- suppression ----------
  // La visionneuse sert aussi aux photos de présentation de l'enfant : on
  // regarde donc d'où vient l'image avant de la retirer, sinon supprimer un
  // portrait depuis la visionneuse ne ferait rien.
  retirerPhoto(idPhoto) {
    const en = (this.state.enfants || []).find((e) => e.id === this.state.selChild);
    const iProfil = this.photosProfilDe(en).indexOf(idPhoto);
    if (iProfil >= 0) { this.retirerPhotoProfil(iProfil); return; }
    if (!window.confirm('Supprimer cette photo ? Cette action est définitive.')) return;
    const cur = this.curAct(); if (!cur) return;
    const all = JSON.parse(JSON.stringify(this.state.activites || {}));
    const a = (all[this.state.selChild] || []).find((x) => x.id === cur.id);
    if (a) a.photos = (a.photos || []).filter((p) => p !== idPhoto);
    this.setState({ activites: all, photoViewer: null });
    this._oublierPhoto(idPhoto);
    supprimerDuMagasin(idPhoto).catch(() => {}).then(() => this.rafraichirStatsPhotos());
  },

  // ---------- visionneuse ----------
  ouvrirPhoto(id) { this.setState({ photoViewer: id }); },
  fermerPhoto() { this.setState({ photoViewer: null }); },

  // ---------- inventaire ----------
  rafraichirStatsPhotos() {
    statsPhotos().then((s) => {
      this._photoStats = s;
      this.forceUpdate();
    });
  },

  statsPhotosLocales() { return this._photoStats || { nb: 0, octets: 0 }; },

  /** Tous les identifiants d'image encore utilisés : photos des activités ET
   *  signatures des autorisations. Une signature oubliée ici serait effacée
   *  par le ménage des orphelines et absente de la sauvegarde. */
  photosReferencees() {
    const out = this.signaturesReferencees ? this.signaturesReferencees() : [];
    if (this.photosProfilReferencees) out.push(...this.photosProfilReferencees());
    Object.values(this.state.activites || {}).forEach((liste) => {
      (liste || []).forEach((a) => (a.photos || []).forEach((p) => out.push(p)));
    });
    return out;
  },

  /** Supprime du magasin les images qu'aucune activité ne référence plus
   *  (activité ou enfant effacé). */
  nettoyerPhotosOrphelines() {
    nettoyerOrphelines(this.photosReferencees()).then((n) => {
      if (n) this.rafraichirStatsPhotos();
    });
  },

  /**
   * Programme le ménage au démarrage.
   *
   * ⚠️ Ne JAMAIS appeler `nettoyerPhotosOrphelines()` directement depuis
   * `componentDidMount` : `loadFromStorage()` applique les données relues par
   * `setState`, qui est asynchrone. Le ménage lirait alors `this.state.activites`
   * encore vide et supprimerait TOUTES les photos à chaque ouverture.
   * Passer par la file d'attente de setState garantit de lire l'état définitif.
   */
  planifierNettoyagePhotos() {
    this.setState({}, () => this.nettoyerPhotosOrphelines());
  },
};
