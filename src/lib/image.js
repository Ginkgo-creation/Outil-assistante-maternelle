/**
 * Préparation des photos avant enregistrement.
 *
 * Une photo de téléphone pèse 2 à 5 Mo pour 4000 px de large : inutile pour un
 * cahier de vie consulté sur un écran de téléphone, et coûteux à stocker. On en
 * produit donc deux versions JPEG :
 *  - l'image consultable, 1600 px au plus (~200 à 400 Ko) ;
 *  - une vignette de 320 px (~25 Ko) affichée dans les listes, pour que le
 *    défilement reste fluide sans charger les grandes images.
 *
 * ⚠️ Orientation EXIF : les photos prises en portrait contiennent une consigne
 * de rotation que le décodage doit appliquer, sinon elles s'affichent couchées.
 * `createImageBitmap(..., { imageOrientation: 'from-image' })` s'en charge ; le
 * repli par <img> hérite du comportement du navigateur, qui applique aussi
 * l'orientation depuis Chrome 81 / Safari 13.4.
 */

export const TAILLE_MAX = 1600;
export const TAILLE_VIGNETTE = 320;
const QUALITE = 0.75;
const QUALITE_VIGNETTE = 0.7;

/** Décode un fichier image en respectant son orientation EXIF. */
async function decoder(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      // certains navigateurs refusent l'option : on retombe sur <img>
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('image illisible'));
      img.src = url;
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

function dessiner(source, largeurSource, hauteurSource, cote) {
  const ratio = Math.min(1, cote / Math.max(largeurSource, hauteurSource));
  const w = Math.max(1, Math.round(largeurSource * ratio));
  const h = Math.max(1, Math.round(hauteurSource * ratio));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  return { cv, w, h };
}

const versBlob = (cv, qualite) => new Promise((res) => cv.toBlob(res, 'image/jpeg', qualite));

/**
 * @param {File|Blob} file
 * @returns {Promise<{ blob: Blob, vignette: Blob, w: number, h: number }>}
 */
export async function preparerImage(file) {
  const src = await decoder(file);
  const sw = src.width || src.naturalWidth;
  const sh = src.height || src.naturalHeight;
  if (!sw || !sh) throw new Error('image illisible');

  const grande = dessiner(src, sw, sh, TAILLE_MAX);
  const petite = dessiner(src, sw, sh, TAILLE_VIGNETTE);
  const [blob, vignette] = await Promise.all([
    versBlob(grande.cv, QUALITE),
    versBlob(petite.cv, QUALITE_VIGNETTE),
  ]);
  if (src.close) src.close();   // libère l'ImageBitmap
  if (!blob || !vignette) throw new Error('conversion impossible');
  return { blob, vignette, w: grande.w, h: grande.h };
}

/** « 348 Ko », « 2,4 Mo » */
export function fmtOctets(n) {
  const o = +n || 0;
  if (o < 1024) return o + ' o';
  if (o < 1024 * 1024) return Math.round(o / 1024) + ' Ko';
  return (o / 1024 / 1024).toFixed(1).replace('.', ',') + ' Mo';
}
