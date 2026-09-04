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
 *
 * ⚠️ **Le liseré de papier blanc est détouré.** Les illustrations à l'aquarelle
 * arrivent souvent avec une marge blanche irrégulière sur les quatre côtés.
 * À l'écran d'accueil, l'image est posée sur un aplat crème (`FOND_ACCUEIL`) :
 * ce liseré ressort alors comme un cadre blanc et donne l'impression d'une
 * image collée là, au lieu du fond perdu des premières illustrations. On le
 * retire donc à la source — c'est une correction de la donnée, pas un artifice
 * de mise en page qui rognerait aussi celles qui n'en ont pas.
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

/**
 * Détourage du liseré blanc.
 *
 * `SEUIL` : écart au blanc pur, sur 255, au-delà duquel un pixel est considéré
 * comme du dessin. Mesuré sur les illustrations livrées : le papier a un
 * écart MOYEN de 14 à 16 et un MAXIMUM de 33 — ce n’est pas du blanc pur,
 * mais un crème grainé —, alors que la première ligne dessinée monte à 123.
 * Un seuil de 60 sépare les deux sans ambiguïté ; à 18, le grain du papier
 * passait pour du dessin et rien n’était détouré. `PART` : proportion de pixels dessinés qu'il faut sur une
 * ligne pour la garder — le bord d'une aquarelle est irrégulier, une seule
 * éclaboussure ne doit pas faire conserver toute la marge. `MAX` : on ne
 * détoure jamais plus que cette fraction d'un côté, garde-fou contre une
 * détection qui s'emballerait sur une image très claire.
 */
const LISERE = { SEUIL: 60, PART: 0.02, MAX: 0.12 };
/**
 * Qualité WebP.
 *
 * Mesuré sur illustration-6, une aquarelle très détaillée, en 1024 px :
 *   q=0,82 -> 278 Ko    q=0,72 -> 209 Ko    q=0,62 -> 185 Ko
 *
 * 0,72 retenu : un quart de moins que 0,82 sans perte visible sur de
 * l'aquarelle, dont les bords sont doux. En dessous, les dégradés de ciel
 * commencent à montrer des paliers.
 *
 * ⚠️ Ne pas descendre la TAILLE en dessous de 1024 px pour compenser : la
 * frise de l'écran d'accueil occupe toute la largeur, soit 1170 pixels
 * physiques sur un téléphone 3×. 1024 est déjà en dessous du natif.
 */
const QUALITE = 0.72;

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

  const resultat = await page.evaluate(async ([src, taille, qualite, lisere]) => {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('image illisible'));
      i.src = src;
    });
    // --- détourage du liseré blanc ---
    const mesure = document.createElement('canvas');
    mesure.width = img.width;
    mesure.height = img.height;
    const mctx = mesure.getContext('2d', { willReadFrequently: true });
    mctx.drawImage(img, 0, 0);
    const px = mctx.getImageData(0, 0, img.width, img.height).data;

    // Une ligne (ou colonne) porte-t-elle du dessin ?
    const dessinee = (fixe, horizontale) => {
      const n = horizontale ? img.width : img.height;
      let dessin = 0;
      for (let i = 0; i < n; i++) {
        const x = horizontale ? i : fixe;
        const y = horizontale ? fixe : i;
        const o = (y * img.width + x) * 4;
        const ecart = Math.max(255 - px[o], 255 - px[o + 1], 255 - px[o + 2]);
        if (ecart > lisere.SEUIL) dessin++;
      }
      return dessin / n >= lisere.PART;
    };
    const chercher = (depart, pas, limite, horizontale) => {
      let k = depart;
      let bouge = 0;
      while (bouge < limite && !dessinee(k, horizontale)) { k += pas; bouge++; }
      return bouge;
    };
    const maxV = Math.floor(img.height * lisere.MAX);
    const maxH = Math.floor(img.width * lisere.MAX);
    const haut = chercher(0, 1, maxV, true);
    const bas = chercher(img.height - 1, -1, maxV, true);
    const gauche = chercher(0, 1, maxH, false);
    const droite = chercher(img.width - 1, -1, maxH, false);

    const sx = gauche;
    const sy = haut;
    const sl = img.width - gauche - droite;
    const sh = img.height - haut - bas;

    // On garde un cadre CARRÉ : l'écran d'accueil en dépend. On prend donc le
    // plus petit détourage des quatre côtés, recentré sur la zone dessinée.
    const cote = Math.min(sl, sh);
    const cx = sx + Math.round((sl - cote) / 2);
    const cy = sy + Math.round((sh - cote) / 2);

    const sortie = Math.min(taille, cote);
    const cv = document.createElement('canvas');
    cv.width = sortie;
    cv.height = sortie;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, cx, cy, cote, cote, 0, 0, sortie, sortie);
    const url = cv.toDataURL('image/webp', qualite);
    if (!url.startsWith('data:image/webp')) throw new Error('ce navigateur ne produit pas de WebP');
    return {
      base64: url.split(',')[1],
      l: sortie,
      h: sortie,
      source: [img.width, img.height],
      lisere: [haut, droite, bas, gauche],
    };
  }, [dataURL, TAILLE, QUALITE, LISERE]);

  const octets = Buffer.from(resultat.base64, 'base64');
  fs.writeFileSync(cible, octets);
  fs.renameSync(source, path.join(ORIGINAUX, nom));

  totalAvant += avant;
  total += octets.length;
  const carre = resultat.source[0] === resultat.source[1];
  const [h, d, b, g] = resultat.lisere;
  const rogne = h + d + b + g > 0 ? '  liseré détouré : ' + h + '/' + d + '/' + b + '/' + g + ' px' : '';
  console.log('  ' + nom + '  ' + resultat.source.join('×') + ' ' + ko(avant)
    + '  ->  ' + path.basename(cible) + '  ' + resultat.l + '×' + resultat.h + ' ' + ko(octets.length)
    + rogne
    + (carre ? '' : '   ⚠️ image NON carrée : l’écran d’accueil attend un carré'));
}

await navigateur.close();

console.log('\n' + ko(totalAvant) + ' -> ' + ko(total)
  + '  (' + Math.round(100 - (total / totalAvant) * 100) + ' % de moins)');
console.log('Les originaux sont dans src/assets/accueil/originaux/, ignorés par la construction.');
console.log('\nRien d’autre à faire : le dossier est lu automatiquement (src/data/accueil.js).');
