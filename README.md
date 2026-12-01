# Doudou — Outil assistante maternelle

Application mobile (web) de gestion pour assistante maternelle : suivi des heures
de garde, calcul du salaire et des indemnités, préparation de la déclaration
Pajemploi, estimation des congés payés et suivi du développement des enfants.

**En ligne : <https://ginkgo-creation.github.io/Outil-assistante-maternelle/>** —
à ajouter à l'écran d'accueil du téléphone (Safari : Partager → « Sur l'écran
d'accueil » ; Chrome : menu ⋮ → « Installer l'application »).

**Tout reste sur l'appareil de l'utilisatrice.** Il n'y a aucun serveur, aucun
compte, aucun envoi de données : les informations sont enregistrées dans le
navigateur (`localStorage` pour les données, IndexedDB pour les photos), et la
sauvegarde se fait par téléchargement d'une archive `.zip` qui contient les
deux.

---

## Installation

Il faut [Node.js](https://nodejs.org) version 20.19+ ou 22.12+ (`node -v` pour
vérifier). La publication automatique utilise Node 24.

```bash
npm install
```

## Lancer en développement

```bash
npm run dev
```

Ouvrez l'adresse affichée (par défaut <http://localhost:5173>). Les
modifications de code s'appliquent immédiatement, sans recharger la page.

> Pour voir l'application comme sur un téléphone : dans Chrome, `F12` puis
> l'icône « Toggle device toolbar » (Ctrl+Shift+M) et choisissez un iPhone.

## Construire la version de production

```bash
npm run build      # génère le dossier dist/
npm run preview    # sert dist/ en local pour vérifier avant mise en ligne
npm run illustrations  # convertit en WebP les images de l’écran d’ouverture
```

## Vérifier une modification

```bash
npm test              # quarante-trois suites, environ 2 240 contrôles, ~25 min
npm test -- 07        # une seule suite
```

Les suites construisent l'application, la servent sur un port libre et
vérifient dans un vrai navigateur : calculs de salaire et d'impôt, barèmes et
leurs sources, photos, autorisations signées, contraste, accessibilité, et
comparaison écran par écran avec l'export d'origine. Le détail est dans
[tests/README.md](tests/README.md).

Elles tournent aussi sur GitHub avant chaque mise en ligne : voir
« Mise en ligne » ci-dessous.

`playwright` est une dépendance de développement ; l'application, elle, ne
dépend que de React. Sur une machine neuve, si le navigateur manque :
`npx playwright install chromium`.

## Prévisualiser dans VS Code (extension Live Preview)

Live Preview sert des fichiers statiques : il ne sait pas transformer le JSX de
`src/`. Il faut donc le faire pointer sur le dossier construit `dist/`, et garder
ce dossier à jour automatiquement.

**Une fois par session de travail**, lancer la reconstruction automatique :

```bash
npm run watch
```

(ou `Ctrl+Maj+P` → *Tasks: Run Task* → **Reconstruire pour Live Preview**)

**Puis**, dans l'explorateur de fichiers, clic droit sur **`dist/index.html`** →
*Show Preview*. Le panneau s'ouvre à côté du code.

Ensuite : on modifie un fichier de `src/`, on enregistre, `dist/` est reconstruit
en moins d'une seconde et la prévisualisation se rafraîchit. Si elle ne se
rafraîchit pas d'elle-même, le bouton de rechargement du panneau suffit.

> Le réglage `livePreview.defaultPreviewPath` de `.vscode/settings.json` fait déjà
> pointer le bouton de prévisualisation sur `/dist/index.html` : inutile de
> chercher le bon fichier à chaque fois.

Différences avec `npm run dev` (à connaître) :

| | `npm run watch` + Live Preview | `npm run dev` |
| --- | --- | --- |
| Aperçu intégré à VS Code | oui | oui, via *Simple Browser* sur `localhost:5173` |
| Délai après enregistrement | ~0,5 s (reconstruction complète) | instantané |
| Conserve l'état de l'écran | non, la page se recharge | oui (remplacement à chaud) |
| Messages d'erreur | dans le terminal | superposés sur la page, plus lisibles |

Pour du confort maximal, `npm run dev` + *Simple Browser* (`Ctrl+Maj+P` →
*Simple Browser: Show* → `http://localhost:5173`) donne le même panneau intégré
avec le rechargement à chaud.

> ⚠️ **Ne jamais ouvrir un `index.html` directement.**
> Ouvrir un `index.html` par double-clic donne une **page blanche** :
> - `index.html` (racine) référence `/src/main.jsx`, qui doit être transformé par
>   Vite — il n'existe pas tel quel pour le navigateur ;
> - `dist/index.html` charge ses fichiers en modules ES, que Chrome refuse
>   depuis une adresse `file://` (règle CORS).
>
> Servi par un serveur web (Live Preview, `npm run preview`, GitHub Pages),
> `dist/index.html` fonctionne parfaitement — c'est uniquement le protocole
> `file://` qui pose problème. Voir la section « Prévisualiser dans VS Code »
> ci-dessus.

## Mise en ligne

L'application est publiée sur **GitHub Pages**, à chaque envoi sur `main`, par
[`.github/workflows/pages.yml`](.github/workflows/pages.yml) :

1. **vérifier** — les quarante-trois suites tournent sur GitHub (Linux, à l'heure
   de Paris) ;
2. **construire** — `npm run build` ;
3. **publier** — le dossier `dist/` est mis en ligne.

⚠️ **Rien n'est publié si une seule suite échoue** : l'ancienne version reste en
ligne, et les captures d'écran des suites sont jointes au passage pour
comprendre. Comptez une vingtaine de minutes entre l'envoi et la mise en ligne.

**Pour essayer une modification sans la publier**, l'envoyer sur une autre
branche : seules les vérifications y tournent.

Chaque mois, **Dependabot** propose en une demande de fusion les nouvelles
versions des actions GitHub ; les suites y tournent avant qu'on la fusionne.

Les chemins produits sont relatifs (`base: './'`), donc `dist/` peut être servi
depuis la racine d'un domaine comme depuis un sous-dossier — c'est le cas sur
GitHub Pages. En revanche il doit être **servi par un serveur web** : le simple
double-clic sur `dist/index.html` ne fonctionne pas.

L'ouverture **sans réseau** repose sur un service worker, que les navigateurs
n'activent qu'en contexte sécurisé : **HTTPS**, ou `localhost`. GitHub Pages
sert en HTTPS, donc rien à faire. Servie en HTTP simple, l'application marche
exactement pareil, mais il faudra du réseau pour l'ouvrir.

> ⚠️ **Changer d'adresse ne déplace pas les données.** Elles vivent dans le
> navigateur, et chaque adresse a les siennes. Une utilisatrice qui change
> d'adresse doit **sauvegarder** sur l'ancienne (Réglages → Sauvegarde) puis
> **restaurer** sur la nouvelle.
>
> [`netlify.toml`](netlify.toml) est l'ancienne configuration Netlify. Il est
> gardé tant que l'ancien site n'est pas arrêté ; il n'est plus nécessaire à la
> publication.

### Tenir les barèmes à jour

L'application ne se connecte à aucun site : les montants légaux (SMIC, minimum
garanti, minimum conventionnel…) sont écrits dans
[`src/data/baremes.js`](src/data/baremes.js), chacun avec ses liens officiels,
et l'écran **Barèmes et sources** les montre à l'utilisatrice.

Chaque **1ᵉʳ décembre** et chaque **1ᵉʳ juin**, une tâche étiquetée
« barèmes » s'ouvre dans le dépôt
([`rappel-baremes.yml`](.github/workflows/rappel-baremes.yml)) avec la liste à
vérifier et la marche à suivre. Si une revalorisation n'est pas reportée,
l'application prévient d'elle-même ses utilisatrices que les minimums datent.

---

## Fonctionnalités

| Écran | Rôle |
| --- | --- |
| **Ouverture** | Écran de bienvenue (~1,8 s, ou un appui pour passer) : illustration tirée au sort parmi trois, salutation selon l'heure, prénom de l'assistante maternelle et message positif |
| **Accueil** | Total à verser sur la semaine, le mois, ou depuis janvier (somme des mois réellement saisis), répartition par enfant, suivi des encaissements |
| **Saisie** | Heures jour par jour, repas, goûters, kilomètres, nature des jours (absence, congé, férié) |
| **Enfants** | Liste des enfants accueillis |
| **Fiche enfant** | Photos de présentation (portrait, en pied, doudou), identité, famille, santé, rythmes, contrat, horaires (avec cycle sur plusieurs semaines), paramètres de paie, paiement du mois, autorisation photo signée par les parents |
| **Observations & activités** | Trois sous-onglets : le suivi du développement par repères d'âge (export Word), le cahier de vie — les activités faites avec l'enfant, avec photos, imprimable pour les parents — et les transmissions du soir (siestes, repas, propreté, humeur, mot du soir) |
| **Journée** | Tous les enfants d'une même journée sur une frise, simultanéité et limite de l'agrément |
| **Mes congés** | Poser ses semaines à l'avance, noter les absences annoncées par les familles, note écrite à remettre avant le 1ᵉʳ mars |
| **À vérifier** | Échéances de l'agrément, de l'assurance et des formations, fins de contrat, sauvegarde, anniversaires |
| **Récap** | Récapitulatif Pajemploi mensuel (+ version imprimable), récap annuel (+ export Excel), estimation des congés payés, régularisation annuelle, déduction fiscale |
| **Documents** | Projet de contrat de travail, cinq autorisations parentales signées à l'écran, registre des médicaments administrés |
| **Réglages** | Identité professionnelle et agrément, prénom, tarifs par défaut, options absences / fériés, affichage téléphone ou ordinateur, code d'accès, thème de saison, sauvegarde et restauration, remise à zéro — en sections repliables |
| **Barèmes et sources** | Les montants légaux utilisés (SMIC, minimum garanti, minimums de rémunération et d'entretien), leur date, l'historique, et le lien vers chaque texte officiel |
| **Guide** | Seize sections expliquant simplement les calculs, les minimums légaux, les congés, les impôts, les papiers obligatoires et le sort des données — les montants y suivent le barème, ils ne sont pas recopiés |

Les exports Excel (`.xlsx`) et Word (`.docx`) sont fabriqués sans aucune
bibliothèque externe (voir `src/lib/zip.js` et `src/lib/ooxml.js`).

---

## Structure du projet

```
index.html              page hôte (métadonnées, icône, point de montage)
.github/workflows/      vérification + publication GitHub Pages, rappel des barèmes
netlify.toml            ancienne configuration Netlify (voir « Mise en ligne »)
LICENSE                 tous droits réservés
public/icon.png         icône de l'application (écran d'accueil iOS / Android)
public/manifest.webmanifest  ajout à l'écran d'accueil en mode autonome
public/sw.js            service worker : l'application s'ouvre sans réseau

src/
  main.jsx              montage de React
  App.jsx               état de l'application + logique greffée
  Shell.jsx             cadre commun et aiguillage entre écrans

  screens/              26 composants d'affichage, un par écran ou surcouche
  view/                 modèle de vue : état -> valeurs prêtes à afficher
    vals.js               assembleur
    parts/                une partie par écran
  logic/                logique métier, par domaine (32 modules)
  lib/                  utilitaires purs (formatage, CSS, ZIP, OOXML, images,
                        rangement des photos dans IndexedDB)
  data/                 constantes et données d'exemple
  styles/               polices embarquées + styles globaux
  assets/fonts/         Figtree, Nunito, Quicksand (aucun appel réseau)
  assets/accueil/       illustrations de l'écran d'ouverture

tests/                  quarante-trois suites de vérification (npm test)
  run.mjs               lanceur : construit, sert, enchaîne les suites
  lib/env.mjs           tout ce qui dépend de la machine
```

Le détail de l'architecture, des conventions et des points sensibles est dans
[CLAUDE.md](CLAUDE.md).

---

## Origine du code

Ce projet est la conversion d'un fichier HTML unique exporté depuis Claude
Design (`Outil assistante maternelle - v8.html`, conservé à la racine comme
référence). Cet export contenait un moteur de gabarits maison et n'était pas
modifiable confortablement.

La conversion a été vérifiée automatiquement contre l'export d'origine :

- **modèle de vue** : 22 situations comparées, 318 valeurs chacune — identiques ;
- **rendu** : 22 écrans et surcouches comparés au pixel — 0 écart ;
- **comportements** : navigation, saisie, sauvegarde `.json`, export `.xlsx`,
  export `.docx` (identiques octet pour octet) et récapitulatif imprimable.

Aucune fonctionnalité n'a été retirée ni modifiée.

---

© 2026 Ginkgo création. Tous droits réservés — voir [LICENSE](LICENSE).

La mention affichée dans l'application vient d'un seul endroit,
[`src/data/editeur.js`](src/data/editeur.js) : c'est là qu'il faut la reprendre,
et nulle part ailleurs.
