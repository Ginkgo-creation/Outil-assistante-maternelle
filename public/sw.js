/**
 * Service worker — ce qui rend l'application consultable sans réseau.
 *
 * Constat 19 de l'audit. L'application ne fait aucun appel réseau une fois
 * chargée, mais il fallait tout de même du réseau pour l'ouvrir : sans signal,
 * l'assistante maternelle ne pouvait pas consulter ses heures. La promesse
 * « tout est local » n'était donc pas tenue jusqu'au bout.
 *
 * ⚠️ **Un service worker mal conçu est un piège, et ici il serait grave.**
 * Servir indéfiniment une ancienne version d'une application qui calcule des
 * rémunérations, c'est laisser déclarer avec un barème périmé. Deux règles
 * évitent cela, et elles ne doivent pas être inversées :
 *
 *  1. **`index.html` : le RÉSEAU d'abord.** C'est lui qui nomme les fichiers de
 *     l'application. Tant qu'il y a du réseau, on prend le plus récent, donc on
 *     charge toujours la dernière version publiée. Le cache ne sert qu'en cas
 *     d'échec.
 *  2. **`/assets/…` : le CACHE d'abord.** Ces fichiers portent une empreinte
 *     dans leur nom (`index-C9ggxypL.js`) : à nom égal, contenu égal. Les
 *     servir depuis le cache est donc sans risque, et c'est ce qui rend
 *     l'ouverture immédiate.
 *
 * Autrement dit : le cache accélère et dépanne, il ne décide jamais de la
 * version. Une nouvelle mise en ligne est prise dès le premier chargement avec
 * du réseau, sans rien demander à l'utilisatrice.
 *
 * ⚠️ Rien de ce que l'application enregistre ne passe par ici. Les heures, les
 * contrats et les photos vivent dans `localStorage` et IndexedDB (§5.2,
 * §5.2 quinquies) ; ce fichier ne met en cache que les fichiers du programme.
 * Vider ce cache ne perd aucune donnée.
 */

/** Changer ce numéro met au rebut tous les caches précédents. */
const VERSION = 'doudou-v2';
const CACHE = VERSION + '-programme';

self.addEventListener('install', () => {
  // Prendre la main sans attendre la fermeture des onglets : combiné au
  // « réseau d'abord » sur index.html, cela fait qu'une version corrigée
  // s'installe à la première ouverture.
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  evt.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

/** N'est mis en cache qu'une réponse complète, venant de notre propre origine. */
function conservable(rep) {
  return rep && rep.ok && rep.type === 'basic';
}

async function cacheDAbord(req) {
  const cache = await caches.open(CACHE);
  const enCache = await cache.match(req);
  if (enCache) return enCache;
  const rep = await fetch(req);
  if (conservable(rep)) cache.put(req, rep.clone());
  return rep;
}

async function reseauDAbord(req) {
  const cache = await caches.open(CACHE);
  try {
    // ⚠️ `cache: 'no-cache'` force la revalidation auprès du serveur.
    //
    // Sans cela, `fetch(req)` consulte d'abord le cache HTTP du navigateur :
    // « réseau d'abord » pouvait donc rendre un `index.html` périmé, qui
    // nomme d'anciens fichiers `/assets/…`, eux-mêmes servis par le cache du
    // service worker puisqu'ils sont en « cache d'abord ». Les deux règles se
    // combinaient alors pour faire tourner un ANCIEN programme, en silence et
    // sans limite de temps — exactement ce que ce fichier dit vouloir éviter.
    // Le défaut s'est manifesté sur une prévisualisation d'éditeur, qui ne
    // pose aucun en-tête de cache et laisse donc le navigateur décider.
    //
    // On reconstruit la requête plutôt que de passer `req` : une requête de
    // navigation ne se rejoue pas telle quelle avec d'autres options.
    const rep = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
    if (conservable(rep)) cache.put(req, rep.clone());
    return rep;
  } catch (err) {
    const enCache = await cache.match(req);
    if (enCache) return enCache;
    // Une navigation hors réseau dont l'adresse exacte n'est pas en cache :
    // l'application est une page unique, la page d'accueil fait l'affaire.
    if (req.mode === 'navigate') {
      const accueil = await cache.match('./index.html') || await cache.match('./');
      if (accueil) return accueil;
    }
    throw err;
  }
}

self.addEventListener('fetch', (evt) => {
  const req = evt.request;
  // Jamais autre chose qu'une lecture, jamais rien qui vienne d'ailleurs.
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const immuable = url.pathname.includes('/assets/');
  evt.respondWith(immuable ? cacheDAbord(req) : reseauDAbord(req));
});
