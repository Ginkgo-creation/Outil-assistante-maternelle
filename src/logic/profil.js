/**
 * Photos de présentation de l'enfant, en haut de sa fiche.
 *
 * Trois emplacements, dans un ordre volontaire :
 *   0 — le portrait. Il remplace les initiales dans la pastille ronde, ici et
 *       sur le cahier de vie imprimé. C'est lui qui fait reconnaître l'enfant.
 *   1 — une photo en pied, qui montre la croissance au fil de l'année.
 *   2 — une photo libre (le doudou, un moment).
 *
 * Les suggestions ne sont que des suggestions : n'importe quelle photo peut
 * aller dans n'importe quel emplacement.
 *
 * ⚠️ Éviter les photos où figure un parent : l'autorisation signée porte sur
 * « photographier mon enfant » et ne couvre pas l'image des adultes. Le libellé
 * de l'écran le rappelle.
 *
 * Les images passent par le même chemin que celles des activités (IndexedDB via
 * lib/photostore.js) : jamais dans `state`, qui n'accepterait pas leur poids.
 */

import { preparerImage } from '../lib/image.js';
import { nouvelId, enregistrerPhoto, supprimerPhoto } from '../lib/photostore.js';

export const EMPLACEMENTS_PROFIL = [
  { titre: 'Portrait', aide: 'Sert de pastille' },
  { titre: 'En pied', aide: 'Montre sa taille' },
  { titre: 'Son doudou', aide: 'Ou un moment' },
];

export default {
  /** Toujours trois cases, `null` quand elles sont vides. */
  photosProfilDe(en) {
    const p = (en && Array.isArray(en.photosProfil)) ? en.photosProfil : [];
    return [p[0] || null, p[1] || null, p[2] || null];
  },

  /** Identifiant du portrait, s'il existe. */
  portraitDe(en) { return this.photosProfilDe(en)[0]; },

  /** Ids référencés : sans cela le ménage des orphelines les effacerait. */
  photosProfilReferencees() {
    const out = [];
    (this.state.enfants || []).forEach((e) => {
      this.photosProfilDe(e).forEach((id) => { if (id) out.push(id); });
    });
    return out;
  },

  declencherPhotoProfil(index) {
    this.setState({ photoProfilCible: index }, () => {
      if (this._profilInput) this._profilInput.click();
    });
  },

  onPhotoProfilFile(e) {
    const f = (e.target.files || [])[0];
    this.ajouterPhotoProfil(f).finally(() => { e.target.value = ''; });
  },

  async ajouterPhotoProfil(fichier) {
    const index = this.state.photoProfilCible || 0;
    const idEnfant = this.state.selChild;
    if (!fichier || !/^image\//.test(fichier.type) || !idEnfant) return;
    this.setState({ photoProfilEnCours: true });
    let id = null;
    try {
      const { blob, vignette, w, h } = await preparerImage(fichier);
      id = nouvelId();
      await enregistrerPhoto({ id, blob, vignette, w, h });
    } catch (err) {
      this.setState({ photoProfilEnCours: false });
      window.alert("Impossible d'ajouter cette photo. L'espace de stockage du téléphone est peut-être plein, ou le fichier est illisible.");
      return;
    }
    const en = (this.state.enfants || []).find((x) => x.id === idEnfant);
    const cases = this.photosProfilDe(en);
    const ancienne = cases[index];
    cases[index] = id;
    this.setEnfant(idEnfant, { photosProfil: cases });
    this.setState({ photoProfilEnCours: false });
    if (ancienne) {
      this._oublierPhoto(ancienne);
      supprimerPhoto(ancienne).catch(() => {});
    }
    this.rafraichirStatsPhotos();
  },

  retirerPhotoProfil(index) {
    if (!window.confirm('Retirer cette photo ? Cette action est définitive.')) return;
    const idEnfant = this.state.selChild;
    const en = (this.state.enfants || []).find((x) => x.id === idEnfant); if (!en) return;
    const cases = this.photosProfilDe(en);
    const id = cases[index];
    cases[index] = null;
    this.setEnfant(idEnfant, { photosProfil: cases, });
    this.setState({ photoViewer: null });
    if (id) {
      this._oublierPhoto(id);
      supprimerPhoto(id).catch(() => {}).then(() => this.rafraichirStatsPhotos());
    }
  },
};
