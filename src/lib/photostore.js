/**
 * Rangement des photos dans IndexedDB.
 *
 * Pourquoi pas localStorage, comme le reste des données : localStorage ne
 * stocke que du texte (une image devrait être encodée en base64, +37 %) et son
 * quota tourne autour de 5 Mo — une seule photo de téléphone le saturerait. Or
 * l'écriture y échoue **en silence** (voir logic/storage.js) : les heures de
 * garde cesseraient d'être enregistrées sans que rien ne le signale.
 *
 * IndexedDB stocke les Blob tels quels, avec un quota de plusieurs centaines de
 * Mo. Le reste de l'application ne connaît que l'identifiant d'une photo ; les
 * images vivent ici.
 *
 * Toutes les fonctions échouent proprement si IndexedDB est indisponible
 * (navigation privée de certains navigateurs) : l'appelant reçoit une erreur ou
 * une valeur vide, jamais une exception non gérée.
 */

const BASE = 'am_photos_v1';
const MAGASIN = 'photos';

let promesseBase = null;

function ouvrir() {
  if (promesseBase) return promesseBase;
  promesseBase = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') { rej(new Error('IndexedDB indisponible')); return; }
    const req = indexedDB.open(BASE, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MAGASIN)) db.createObjectStore(MAGASIN, { keyPath: 'id' });
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error || new Error('ouverture impossible'));
  });
  // une base non ouverte ne doit pas rester en cache : on retentera au prochain appel
  promesseBase.catch(() => { promesseBase = null; });
  return promesseBase;
}

function transaction(mode, action) {
  return ouvrir().then((db) => new Promise((res, rej) => {
    const tx = db.transaction(MAGASIN, mode);
    const store = tx.objectStore(MAGASIN);
    let resultat;
    try { resultat = action(store); } catch (e) { rej(e); return; }
    tx.oncomplete = () => res(resultat && resultat.__req ? resultat.__req.result : resultat);
    tx.onerror = () => rej(tx.error || new Error('transaction échouée'));
    tx.onabort = () => rej(tx.error || new Error('transaction interrompue'));
  }));
}
const attendre = (req) => ({ __req: req });

/** Identifiant unique d'une photo. */
export function nouvelId() {
  return 'ph' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * @param {{ id: string, blob: Blob, vignette: Blob, w: number, h: number }} photo
 */
export function enregistrerPhoto(photo) {
  const enr = {
    id: photo.id,
    blob: photo.blob,
    vignette: photo.vignette,
    w: photo.w,
    h: photo.h,
    taille: (photo.blob.size || 0) + (photo.vignette.size || 0),
    date: new Date().toISOString(),
  };
  return transaction('readwrite', (s) => attendre(s.put(enr))).then(() => enr);
}

export function lirePhoto(id) {
  return transaction('readonly', (s) => attendre(s.get(id)));
}

export function supprimerPhoto(id) {
  return transaction('readwrite', (s) => attendre(s.delete(id)));
}

/** Toutes les photos, sans les blobs : pour l'inventaire et la sauvegarde. */
export function listerPhotos() {
  return transaction('readonly', (s) => attendre(s.getAll())).then((tout) => tout || []);
}

/** @returns {Promise<{ nb: number, octets: number }>} */
export function statsPhotos() {
  return listerPhotos()
    .then((tout) => ({ nb: tout.length, octets: tout.reduce((n, p) => n + (p.taille || 0), 0) }))
    .catch(() => ({ nb: 0, octets: 0 }));
}

/** Supprime les photos qui ne sont plus référencées par aucune activité. */
export function nettoyerOrphelines(idsUtilises) {
  const utilises = new Set(idsUtilises);
  return listerPhotos()
    .then((tout) => Promise.all(tout.filter((p) => !utilises.has(p.id)).map((p) => supprimerPhoto(p.id))))
    .then((sup) => sup.length)
    .catch(() => 0);
}

/** Vide entièrement le magasin (remise à zéro, restauration d'une sauvegarde). */
export function viderPhotos() {
  return transaction('readwrite', (s) => attendre(s.clear())).catch(() => {});
}
