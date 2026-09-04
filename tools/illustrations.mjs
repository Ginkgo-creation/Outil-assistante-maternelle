/**
 * Convertit en WebP les illustrations déposées dans `src/assets/accueil/`.
 *
 *   npm run illustrations
 *
 * Pourquoi cet outil : une image engendrée fait couramment 1 à 2 Mo en PNG,
 * pour 70 Ko en WebP à 1024 px — et l'application est faite pour être ouverte
 * sur un téléphone, parfois en 4G, parfois hors réseau (§5.10). Convertir à la
 * main cinq fichiers à chaque ajout serait une corvée qu'on finirait par
 * sauter.
 *
 * ⚠️ **Aucune dépendance nouvelle.** La conversion se fait dans le navigateur
 * que Playwright installe déjà pour les suites de vérification : on charge
 * l'image, on la redessine à la bonne taille dans un canvas, on demande du
 * WebP. C'est exactement ce que fait `src/lib/image.js` pour les photos des
 * enfants (§5.2 quinquies), avec le même raisonnement.
 *
 * L'original n'est PAS supprimé : il est déplacé dans `originaux/`, à côté.
 * Une conversion se juge à l'œil, et on aime pouvoir la refaire.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER = path.join(RACINE, 'src', 'assets', 'accueil');
const ORIGINAUX = path.join(DOSSIER, 'originaux');

/** Côté maximum de l'image produite, en pixels. */
const TAILLE = 1024;
/** Qualité WebP. 0,82 est le point où l'aquarelle ne montre pas d'artefact. */
const QUALITE = 0.82;

const ko = (n) => Math.round(n / 1024) + ' Ko';

const aConvertir = fs.readdirSync(DOSSIER, { withFileTypes: true })
  .filter((e) => e.isFile() && /\.(png|jpe?g)$/i.test(e.name))
  .map((e) => e.name)
  .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));

if (!aConvertir.length) {
  console.log('Rien à convertir : aucun PNG ni JPEG dans src/assets/accueil/.');
  console.log('Les illustrations déjà en WebP sont utilisées telles quelles.');
  process.exit(0);
}

console.log(aConvertir.length + ' fichier(s) à convertir.\n');

const navigateur = await chromium.launch();
const page = await navigateur.newPage();
fs.mkdirSync(ORIGINAUX, { recursive: true });

let total = 0, totalAvant = 0;
for (const nom of aConvertir) {
  const source = path.join(DOSSIER, nom);
  const cible = path.join(DOSSIER, nom.replace(/\.(png|jpe?g)$/i, '.webp'));
  const avant = fs.statSync(source).size;

  const dataURL = 'data:image/' + (/\.png$/i.test(nom) ? 'png' : 'jpeg') + ';base64,'
    + fs.readFileSync(source).toString('base64');

  const resultat = await page.evaluate(async ([src, taille, qualite]) => {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('image illisible'));
      i.src = src;
    });
    const facteur = Math.min(1, taille / Math.max(img.width, img.height));
    const l = Math.round(img.width * facteur);
    const h = Math.round(img.height * facteur);
    const cv = document.createElement('canvas');
    cv.width = l;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, l, h);
    const url = cv.toDataURL('image/webp', qualite);
    if (!url.startsWith('data:image/webp')) throw new Error('ce navigateur ne produit pas de WebP');
    return { base64: url.split(',')[1], l, h, source: [img.width, img.height] };
  }, [dataURL, TAILLE, QUALITE]);

  const octets = Buffer.from(resultat.base64, 'base64');
  fs.writeFileSync(cible, octets);
  fs.renameSync(source, path.join(ORIGINAUX, nom));

  totalAvant += avant;
  total += octets.length;
  const carre = resultat.source[0] === resultat.source[1];
  console.log('  ' + nom + '  ' + resultat.source.join('×') + ' ' + ko(avant)
    + '  ->  ' + path.basename(cible) + '  ' + resultat.l + '×' + resultat.h + ' ' + ko(octets.length)
    + (carre ? '' : '   ⚠️ image NON carrée : l’écran d’accueil attend un carré'));
}

await navigateur.close();

console.log('\n' + ko(totalAvant) + ' -> ' + ko(total)
  + '  (' + Math.round(100 - (total / totalAvant) * 100) + ' % de moins)');
console.log('Les originaux sont dans src/assets/accueil/originaux/, ignorés par la construction.');
console.log('\nRien d’autre à faire : le dossier est lu automatiquement (src/data/accueil.js).');
