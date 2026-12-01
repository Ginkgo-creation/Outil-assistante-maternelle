# CLAUDE.md — contexte du projet

Ce fichier est le point d'entrée pour reprendre le projet sans tout relire.

## 1. But de l'application

Outil de gestion pour **assistante maternelle** (garde d'enfants à domicile, en
France). Elle permet de :

1. saisir les heures de garde jour par jour, par enfant ;
2. calculer le **salaire mensualisé**, les heures en plus et les **indemnités**
   (entretien, repas, kilomètres) ;
3. préparer la **déclaration Pajemploi** mensuelle (dont une version imprimable) ;
4. estimer les **congés payés** (méthode du 1/10e) ;
5. tenir une **fiche par enfant** (identité, santé, rythmes, contrat, horaires) ;
6. tenir un **suivi du développement** par repères d'âge, exportable en Word.

Public : une professionnelle, sur son téléphone, pas informaticienne. Les
montants affichés servent à déclarer de vraies rémunérations : **la justesse des
calculs passe avant tout le reste**.

Contrainte structurante : **aucun serveur**. Tout est local au navigateur.
L'application doit rester un lot de fichiers statiques, sans dépendance à
l'exécution (la seule dépendance est React).

## 2. Origine du code

Le projet est la conversion d'un export Claude Design mono-fichier
(`Outil assistante maternelle - v8.html`, gardé à la racine comme **référence**).
Cet export contenait :

- un « dépaquetage » qui reconstituait la page depuis un manifeste compressé ;
- un moteur de gabarits maison (balises `<sc-if>`, `<sc-for>`, `{{ valeur }}`) ;
- une classe `Component extends DCLogic` avec l'état et toute la logique ;
- une méthode `renderVals()` produisant les valeurs d'affichage.

La conversion a gardé **exactement** la même architecture logique, seulement
répartie en fichiers. Elle a été validée automatiquement (voir §7). En cas de
doute sur un comportement, le fichier d'origine fait foi.

## 3. Architecture

```
App (classe React, seul porteur d'état)         src/App.jsx
  │   state = { enfants, saisie, paye, observations, reglages, ... }
  │   méthodes métier greffées sur le prototype depuis src/logic/
  ▼
buildVals(app)  ->  objet plat de valeurs d'affichage      src/view/
  ▼
Shell v={vals}  ->  aiguillage + cadre                     src/Shell.jsx
  ▼
écrans v={vals}  ->  affichage pur                         src/screens/
```

### Les quatre couches

| Dossier | Rôle | Règle |
| --- | --- | --- |
| `src/logic/` | logique métier, par domaine | méthodes utilisant `this` (l'instance App), greffées via `Object.assign(App.prototype, …)` dans `App.jsx` |
| `src/view/` | état → valeurs prêtes à afficher (libellés formatés, styles calculés, gestionnaires) | fonctions `(app, base) => partiel`, assemblées par `vals.js` |
| `src/screens/` | affichage | **aucune logique** : tout vient de `props.v` |
| `src/lib/`, `src/data/` | utilitaires purs et constantes | aucune dépendance à l'état |

### Pourquoi une classe et pas des hooks

L'état est un seul gros objet et les méthodes s'appellent entre elles en
cascade (`payBreakdown` → `weekExtra` → `heuresPrevuesSemaine` → `cycleIndexFor`
→ …). La classe est le calque exact de l'original. Une réécriture en hooks
imposerait de redécouper l'état et ferait courir un risque sur les calculs de
salaire, sans bénéfice fonctionnel. **Ne pas convertir en hooks sans raison
forte.**

### Pourquoi les mixins

`Object.assign(App.prototype, storage, numeric, dates, …)` permet de découper la
logique en fichiers thématiques tout en gardant l'appel `this.xxx()` entre
domaines, comme dans l'original. Pour ajouter un domaine : créer
`src/logic/mondomaine.js` exportant un objet de méthodes, et l'ajouter à
l'`Object.assign` d'`App.jsx`.

## 4. Conventions de code

- **Français** pour les commentaires, les libellés et les noms métier
  (`enfants`, `saisie`, `heuresSem`, `congeAM`). Le code existant mélange
  quelques termes anglais : ne pas renommer, la cohérence avec les données
  enregistrées compte plus que l'esthétique.
- **Clé de mois** : chaîne `'2026-06'` (AAAA-MM). Une semaine commence le lundi.
- **Dates utilisatrice** : format français `JJ/MM/AAAA`.
- **Heures** : décimales en interne (`8.5`), affichées via `fmtH` (« 8h30 »).
- **Styles** : en ligne, dans le JSX (`style={{ … }}`) ou calculés en chaînes CSS
  converties par `css()` (`src/lib/css.js`). C'est **volontaire** : une bonne
  part des styles dépend de l'état (couleur d'un enfant, onglet actif, seuils),
  et ils sont produits dans `src/view/`. Ne pas les migrer vers des classes CSS
  ou Tailwind : le gain est nul et le risque de régression visuelle élevé. Seuls
  les styles vraiment globaux sont dans `src/styles/global.css`.
- **Composants d'écran** : `export default function Écran({ v })`, aucun état
  local, aucun `useEffect`.
- **Nouvelle valeur d'affichage** : l'ajouter dans le `parts/` de l'écran
  concerné, puis la lire via `v.maValeur` dans le JSX.
- **Formatage** : toujours passer par `src/lib/format.js` (`fmtEur`, `fmtEur0`,
  `fmtH`, `fmtJours`, `fmtEcartH`). Ces chaînes se retrouvent à l'identique dans
  les exports Excel / Word et le récapitulatif imprimable.

## 5. Points sensibles

### 5.1 Calculs de salaire — `src/logic/paie.js`

C'est le cœur métier. Règles en place, à ne pas modifier sans demande explicite :

- **Mensualisation** : le salaire de base est le même chaque mois
  (`salaireFixe`), calculé depuis les heures/semaine et le nombre de semaines du
  contrat (année complète = 52 semaines), ou saisi directement si
  `remunMode === 'fixe'`.
- **Heures en plus** : au-delà du contrat, taux normal jusqu'à **45 h/semaine**,
  puis majoration (`major`, en %) au-delà de 45 h. Voir `weekExtra`.
- **Indemnités** (entretien/jour, repas midi, goûter, km) : **non salariales**.
  Elles s'ajoutent au total versé mais ne se déclarent pas comme du salaire.
  Cette distinction est affichée à l'utilisatrice — ne pas la brouiller.
- **Cascade des tarifs** : `p(en, clé)` renvoie la valeur personnalisée de
  l'enfant si elle est renseignée, sinon celle des Réglages. Toujours passer par
  `p()`, jamais lire `state.reglages` directement dans un calcul.
- **Natures de jours** (absence enfant, congé AM, férié chômé/travaillé) :
  les ajustements de montant sont **désactivés par défaut** (`optionsJours`).
  Aucune déduction ni majoration ne doit s'appliquer sans choix explicite de
  l'utilisatrice dans les Réglages. C'est un choix de prudence assumé.
- **Congés payés** (`congesData`) : méthode du 1/10e sur la période 1er juin →
  31 mai, sur le salaire hors indemnités, jours plafonnés à 30. C'est une
  **estimation** ; l'écran le dit et rappelle la comparaison avec le maintien de
  salaire.

### 5.1 bis Horaires du contrat → heures/jours par semaine

`en.heuresSem` est **la** valeur qui commande la mensualisation (`heuresSemRef`
→ `heuresMensu` → `salaireFixe`) *et* le seuil au-delà duquel les heures
comptent en plus (`weekExtra`). `en.joursSem` ne sert qu'à valoriser une journée
d'absence (`joursMensualises`, désactivé par défaut).

La grille d'horaires (`horairesJours` / `horairesCycle`) et ces deux champs
faisaient doublon : la grille n'était utilisée pour le calcul qu'en mode cycle.
Règles en place depuis :

- **Sens unique, horaires → contrat.** `setHoraireJour` (et les changements de
  cycle) recalculent `heuresSem` et `joursSem` depuis la grille, dans le **même
  `setEnfant`** — deux appels consécutifs liraient un `this.state` pas encore
  rafraîchi et la première modification serait perdue.
- **Les champs restent saisissables.** Une valeur forcée à la main est respectée
  par le calcul jusqu'à la prochaine modification des horaires. L'écart est
  alors signalé (`ficheContratEcart`) avec un bouton `reprendreHoraires`.
- **Jamais de contrat à zéro** : `contratDepuisHoraires` renvoie `null` si la
  grille ne totalise aucune heure, donc rien n'est écrit.
- **`horairesRenseignes(en)`** distingue une grille réellement saisie de la
  grille **par défaut** renvoyée par `horairesJours()` (5 jours 8h30–17h00 =
  42h30). Sans cette distinction, l'écran affichait « 5 jours · 42h30/sem. » à un
  enfant dont le contrat est à 35 h. Tant que les horaires ne sont pas saisis, le
  résumé le dit et aucune synchronisation n'a lieu.
- **`heuresSemRef` n'a pas été touché** : en mode cycle, la moyenne du cycle
  continue de primer sur `heuresSem`. Comme la synchronisation écrit désormais
  cette même moyenne, les deux concordent, mais l'ordre de priorité reste celui
  de l'origine — ne pas le « simplifier », cela changerait les montants des
  contrats déjà enregistrés.

Conséquence à retenir : **aucun montant existant ne bouge tant que
l'utilisatrice ne touche pas aux horaires.** Toute évolution ici doit conserver
cette propriété.

Tout écran affichant un montant le présente comme indicatif, à vérifier avec le
contrat et la convention collective. Conserver ces mentions.

### 5.1 ter Mois incomplet — début ou fin de contrat en cours de mois

La mensualisation suppose un mois entier. Avant, `debutContrat` et `finContrat`
n'entraient dans **aucun** calcul (seulement le repère du cycle et l'export
Excel) : un contrat démarré le 15 affichait un mois plein, soit une
sur-déclaration de plusieurs centaines d'euros au premier et au dernier mois.

`prorataMois(en, monthKey)` dans `src/logic/paie.js` porte la règle :

```
salaire du mois = salaire mensualisé × jours couverts / jours du mois
```

- **Jours calendaires, pas jours de garde.** Le dénominateur est le mois
  entier, donc le numérateur doit l'être aussi. Un contrat démarrant le 15 juin
  donne 16/30 ; compter les seules journées de garde donnerait 11/30 et
  sous-paierait. Le nombre de jours du mois vient du calendrier
  (`new Date(y, m, 0).getDate()`), jamais d'une constante — février existe.
- ⚠️ **`prorataMois` renvoie `null` dès que le mois est entièrement couvert**,
  et c'est le cas de très loin le plus fréquent. Aucun calcul ne change alors,
  et **aucun montant déjà déclaré pour un mois ordinaire ne bouge** — vérifié
  au centime sur les données d'exemple par la suite 10, dont les valeurs de
  référence ont été relevées sur la version d'avant. Sans date de contrat
  renseignée, rien ne change non plus. Conserver cette propriété.
- Les bornes ne déclenchent rien à tort : un contrat démarrant le 1er du mois,
  ou finissant le dernier jour, est un mois entier.
- **Seule la mensualisation est proratisée.** Les heures en plus sont
  réellement faites et se paient en entier, majoration comprise ; les
  indemnités (entretien, repas, km) sont déjà calculées sur le réel.
- **Les heures mensualisées le sont aussi** (`heuresPrevues`), sans quoi l'écart
  du « Suivi des heures » afficherait une centaine d'heures manquantes sur un
  demi-mois normalement travaillé.
- **Un mois entièrement hors contrat donne 0 € de salaire mensualisé**, avec une
  mention en rouge qui renvoie aux dates de la fiche. C'est un choix : une date
  mal saisie se voit alors tout de suite, alors qu'un mois plein passerait
  inaperçu. La mention est le garde-fou, ne pas la retirer.
- `fmtProrata(prorata)` dans `src/lib/format.js` met la situation en mots, et
  distingue par `alerte` ce qui s'explique (une borne de contrat) de ce qui doit
  inquiéter (un mois hors contrat). La même mention apparaît sur l'écran de
  déclaration, sur la fiche sous le total dû, et **dans le récapitulatif
  imprimé** — sans quoi le montant réduit passerait, chez les parents, pour une
  erreur de l'assistante maternelle.

La méthode est celle documentée par la branche : proratisation du salaire
mensualisé sur les jours calendaires. Le contrat peut prévoir autre chose,
notamment pour la période d'adaptation — d'où le « À vérifier avec le contrat »
de la mention. Il n'y a **pas** d'interrupteur pour désactiver la
proratisation : l'alternative, un mois plein pour un demi-mois, n'est pas une
option défendable.

### 5.1 quater Indemnité d'entretien — `src/logic/entretien.js`, `src/data/baremes.js`

La valeur livrée par défaut (3,50 €/jour) était **sous le minimum
conventionnel** pour une journée de 8 h 30. La convention fixe l'indemnité à au
moins 90 % du minimum garanti pour une journée de neuf heures, à proratiser sur
la durée réelle, sans descendre sous un plancher par journée.

Au 1ᵉʳ juin 2026 : MG 4,35 € → **0,435 €/h**, **3,92 €** pour neuf heures,
**plancher 2,65 €** par journée.

```
minimum de la journée = max(plancher, heures d'accueil × taux horaire)
```

⚠️ **Deux choses distinctes**, à ne pas confondre en lisant le code :

1. **L'avertissement** est toujours actif. Il compare le tarif au minimum du
   moment et le signale. Il **ne change aucun montant** — c'est de
   l'information, elle ne peut pas nuire.
2. **Le mode horaire** (`optionsJours.entretienHoraire`) est **désactivé par
   défaut**. Il fait suivre l'indemnité à la durée réelle de chaque journée au
   lieu du forfait. Il **change les montants** : il ne s'active donc que sur
   choix explicite, comme les autres ajustements de §5.1.

Autres points en place :

- **`src/data/baremes.js` est le seul endroit où un montant légal est écrit.**
  Chaque entrée porte sa date d'entrée en vigueur et sa source. Une
  revalorisation ne doit demander **qu'une entrée de plus en tête**, jamais une
  recherche dans le code. Ne pas modifier une entrée passée : c'est ce qui
  permet de savoir quel montant s'appliquait quand. C'est aussi là que se
  rangeront le SMIC et le minimum de rémunération (constat 03 de l'audit).
- **Arrondi au centime supérieur** (`arrondiEntretien`) : 0,435 × 9 = 3,915 est
  publié comme 3,92 €. Arrondir vers le haut évite en plus d'annoncer conforme
  un tarif inférieur d'un centime.
- **Le minimum se juge enfant par enfant**, puisqu'il dépend de la durée des
  journées (`heuresJourContrat` = heures/semaine ÷ jours/semaine). Sans contrat
  exploitable on retombe sur neuf heures — la comparaison la plus exigeante.
  Les Réglages affichent le minimum de référence et listent les enfants à
  revoir ; la fiche porte l'avertissement précis et le bouton qui aligne.
- **Le tarif reste le dernier mot de l'utilisatrice.** C'est une clause du
  contrat, négociée avec les parents : l'application prévient et propose
  d'aligner en un geste, elle ne corrige jamais d'autorité.
- **La valeur par défaut d'une base neuve suit le minimum** : 3,92 € au
  1ᵉʳ juin 2026, **3,96 € au 1ᵉʳ décembre 2026** (MG 4,39 €). Les
  utilisatrices déjà installées gardent la leur — `loadFromStorage` ne
  réécrit pas `reglages` — et reçoivent l'avertissement.
- ⚠️ **`app.bareme()` lit la date par `aujourdhuiISO()`**, et toute la logique
  passe par lui (jamais `baremeCourant()` directement). C'est ce qui permet à
  une suite de FIXER la date : les suites 11 et 12 échouaient sinon le jour
  d'une revalorisation, sans que rien ne soit cassé. Leurs pages fixent aussi
  l'horloge de Playwright.

⚠️ **Des barèmes qui ont manqué un 1ᵉʳ janvier se signalent** (`etatBaremes`).
Le SMIC et le minimum garanti sont revalorisés chaque 1ᵉʳ janvier : si
l'entrée la plus récente de `BAREMES` est antérieure au 1ᵉʳ janvier de
l'année en cours, les minimums sont périmés, et les avertissements de taux et
d'entretien peuvent **se taire à tort** — le pire défaut ici, parce qu'il
rassure. Un rappel « Minimums légaux peut-être dépassés » s'affiche alors, et
un bandeau sous les deux minimums des Réglages.

- ⚠️ **Une revalorisation ANTICIPÉE en novembre ou décembre tient lieu de
  celle du 1ᵉʳ janvier** (`ANTICIPATION_DEPUIS`). C'est arrivé le
  1ᵉʳ novembre 2024 (rien au 1ᵉʳ janvier 2025) et le 1ᵉʳ décembre 2026, dont le
  décret dit anticiper janvier. Sans cette tolérance, l'avertissement aurait
  crié en janvier 2027 sur des barèmes à jour.
- **La règle ne s'appuie que sur l'échéance légale du 1ᵉʳ janvier.** Une
  revalorisation en cours d'année (inflation au-delà de 2 %) ne se prévoit
  pas, et n'est donc pas annoncée : on n'invente pas d'échéance (§5.2 septdecies).
- **Rien en mode démo** : aucun vrai tarif n'y est en jeu, et une base livrée
  ne produit aucun rappel (suite 23).
- **Le geste qui l'éteint est le bon** : ajouter l'entrée du 1ᵉʳ janvier en tête
  de `BAREMES`. Il n'y a pas de bouton « ignorer ».
- `baremeCourant` lit désormais la date en **heure locale** : `toISOString()`
  rendait l'ancien barème entre minuit et 1 ou 2 h le jour de son entrée en
  vigueur.

La suite 41 fixe la date des deux côtés du 1ᵉʳ janvier, en logique et à l'écran.

⚠️ **Chaque montant porte sa source, et l'utilisatrice la retrouve.** Les
entrées de `BAREMES` et de `SMIC_HORAIRE` ont des `liens` — décret sur
Légifrance, page de l'Urssaf, du ministère, du BOFiP — et l'écran **« Barèmes
et sources »** (`screens/Baremes.jsx`) les montre avec les montants en
vigueur, l'historique et l'état « à jour / périmé ». On y arrive depuis les
Réglages (sous le minimum de rémunération), la déclaration de revenus et le
rappel de barème périmé, et le retour ramène d'où l'on vient
(`baremesRetour`, transitoire).

- **La suite 42 refuse un montant sans lien**, ou avec un lien hors des sites
  officiels (`OFFICIELS`). Une valeur dont on ne retrouve pas l'origine ne
  vaut pas plus qu'une rumeur. Ajouter un lien à une entrée passée est permis :
  ce n'est pas un montant.
- **Les liens sont de vrais `<a target="_blank" rel="noopener noreferrer">`**
  : rien n'est contacté tant que l'utilisatrice n'appuie pas. La suite 42
  vérifie qu'afficher l'écran ne fait aucune requête hors de l'application.
- ⚠️ **« Toujours à jour » ne peut pas être automatique.** L'application ne se
  connecte à aucun site (§8) : elle ne télécharge pas les nouveaux barèmes.
  Ils s'ajoutent ici à chaque revalorisation — en général annoncée mi-décembre
  pour le 1ᵉʳ janvier —, et l'application prévient quand ils datent. L'écran le
  dit à l'utilisatrice.
- ⚠️ **La personne qui tient les barèmes est prévenue, elle aussi**
  (`.github/workflows/rappel-baremes.yml`). Chaque 1ᵉʳ décembre et chaque
  1ᵉʳ juin, une tâche s'ouvre dans le dépôt, étiquetée « barèmes », avec la
  liste à vérifier (SMIC, minimum garanti, minimum conventionnel, plancher
  d'entretien) et la marche à suivre. Une seule à la fois : si la précédente
  est restée ouverte, elle reçoit un commentaire de relance. Fermer la tâche
  une fois l'entrée ajoutée et publiée.

⚠️ **Conséquence pour les tests** : les montants de référence des suites 01, 10
et 11 ont été relevés avec l'ancien tarif de 3,50 €. Elles le reposent
explicitement (`TARIF_HISTORIQUE`) pour comparer ce qui est comparable. Un test
qui repartirait de `initialState` sans cela mesurerait le nouveau défaut.

### 5.1 quinquies Minimum de rémunération — `src/logic/remuneration.js`

⚠️ **Le problème que ce fichier résout.** L'application raisonne entièrement en
**net** — c'est ce que demande Pajemploi. Mais les minimums légaux et
conventionnels sont publiés en **brut**. Rien ne faisait le pont : on pouvait
saisir 2,00 € de l'heure sans le moindre avertissement.

Deux minimums coexistent, le plus favorable s'applique :

| Au 1ᵉʳ juin 2026 | Brut / heure |
| --- | --- |
| SMIC horaire | 12,31 € |
| Plancher légal (0,281 × SMIC), par enfant et par heure | 3,46 € |
| **Minimum conventionnel — celui qui s'applique** | **4,20 €** (3,28 € net) |
| Avec le titre professionnel de la branche (+ 4 %) | 4,37 € (3,42 € net) |
| Alsace-Moselle : même brut, net plus bas | 4,20 € (3,23 € net) |

- ⚠️ **La conversion brut ↔ net est INDICATIVE.** Elle suit le rapport publié
  par la branche entre le minimum brut et son équivalent net (4,20 → 3,28, ou
  3,23 en Alsace-Moselle), et non un taux de cotisations calculé — celui-ci
  bouge aussi. Le bulletin de paie de Pajemploi fait seul foi, et les libellés
  le disent. **Ne pas les adoucir.**
- **Les deux couples brut/net sont recopiés du barème**, pas déduits. C'est la
  branche qui publie l'équivalence : la recopier est plus juste que de la
  recalculer, et une revalorisation ne demande qu'une entrée de plus dans
  `data/baremes.js` (§5.1 quater).
- **On calcule les deux minimums** même si le conventionnel l'emporte
  aujourd'hui : rien ne dit que ce sera toujours le cas. `minimumRetenu()` dit
  lequel gagne, pour pouvoir l'écrire à l'écran.
- **`state.amTitre` et `state.amAlsaceMoselle`** sont des propriétés de
  l'assistante maternelle, pas des tarifs : ils vivent à la racine de l'état,
  à côté de `amNom`, et non dans `reglages`. Faux par défaut, ajoutés par
  migration.
- **Aucun montant déclaré ne change**, y compris en cochant le titre : ces
  réglages ne servent qu'à situer le taux saisi par rapport au minimum. Comme
  pour l'entretien, le taux horaire est une clause du contrat — l'application
  prévient et propose d'aligner, elle ne corrige jamais d'autorité.
- L'avertissement apparaît dans les Réglages (avec la liste des enfants
  concernés) et sur la fiche, ligne « Taux horaire », où le minimum est donné
  **en net et en brut** puisque c'est la confrontation des deux qui manquait.

### 5.1 sexies Régularisation annuelle — `src/logic/regularisation.js`

La mensualisation lisse le salaire sur douze mois à partir d'un nombre de
semaines d'accueil **programmé**. Quand l'enfant est finalement venu davantage,
l'écart n'était jamais rattrapé : l'application affichait bien un écart en
heures dans « Suivi des heures », sans jamais le convertir en euros.

```
régularisation = (heures réelles − heures déjà payées en plus
                  − heures mensualisées) × taux horaire
```

⚠️ **Deux pièges, tous deux couverts par la suite 13.**

1. **Les heures en plus déjà réglées ne comptent pas.** L'application paie
   chaque mois les heures au-delà du contrat hebdomadaire (`weekExtra`). Les
   recompter ici les paierait **deux fois** — sur l'exemple de la suite, 540 h
   au lieu de 60 h.
2. **Un écart négatif ne se rembourse pas.** La mensualisation garantit le
   salaire : si l'enfant est venu moins que prévu, rien n'est dû à personne.
   Seul un écart positif donne lieu à un complément.

Autres points en place :

- **La période court de date anniversaire à date anniversaire**, pas en année
  civile — c'est ce que prévoit la convention. `moisAnniversaire(en)` la tire de
  `debutContrat` ; sans date exploitable elle part de janvier, et l'écran le
  signale en invitant à renseigner la fiche.
- **Douze mois entiers.** Les deux termes de la comparaison sont pris sur la
  même fenêtre, donc la comparaison reste exacte ; seul le bord tombe au 1ᵉʳ du
  mois plutôt qu'au jour anniversaire. L'écran l'écrit. Cette simplification
  permet de réutiliser `payBreakdown` mois par mois — y compris sa
  proratisation des mois incomplets (§5.1 ter), qui se compose naturellement.
- **`dernierePeriodeEchue` recule jusqu'à trouver un terme passé.** Il faut
  parfois reculer de deux ans : au 15 août, la période ouverte l'an dernier
  court encore. Reculer d'un seul cran était le premier bug, un test le couvre.
- **Seuls les mois saisis sont comptés**, des deux côtés à la fois : le
  résultat reste cohérent sur une année à moitié remplie, et l'écran dit
  combien de mois sur douze il a pu prendre.
- Le calcul vaut aussi pour une **année complète**, où il est simplement
  informatif — la régularisation n'y est pas obligatoire.
- Écran `screens/Regularisation.jsx`, atteint depuis le sommaire Récap, sur le
  modèle de Congés payés. Montant **indicatif**, à vérifier avec le contrat,
  comme partout où l'application affiche un euro.

### 5.1 septies Congés payés — `src/logic/conges.js`

Déplacé depuis `paie.js`, où le calcul tenait en quinze lignes et portait deux
approximations. Les deux sont corrigées.

**Acquisition : 2,5 jours ouvrables par période de QUATRE SEMAINES** de travail
effectif, arrondis au jour entier supérieur, plafonnés à 30 jours ouvrables.
L'ancienne version accordait 2,5 jours à tout mois contenant au moins une
donnée : un mois où l'enfant était venu une seule journée comptait autant qu'un
mois plein. On compte désormais les semaines réellement travaillées
(`semainesTravaillees`), ce qui suppose que les semaines pavent les mois sans
trou ni recouvrement — c'est le cas, voir `genWeeks`.

**Indemnité : les DEUX méthodes sont calculées et la plus favorable retenue**,
comme la loi l'impose :

- le **dixième** de la rémunération de la période de référence ;
- le **maintien de salaire**, soit `(jours / 6) × heures de la semaine × taux` —
  une semaine de congé compte six jours ouvrables, une semaine de travail vaut
  ses heures habituelles.

L'ancienne version ne calculait que la première et se contentait de nommer la
seconde : l'écran mentionnait une comparaison que personne ne faisait. Les deux
montants sont maintenant affichés côte à côte, celui retenu mis en avant, avec
l'écart entre les deux.

- ⚠️ **Les montants sont en NET**, comme partout dans l'application, indemnités
  d'entretien, de repas et de kilomètres exclues — ce ne sont pas des salaires.
  La loi raisonne en brut ; le rapport entre les deux méthodes est le même dans
  les deux monnaies, donc la comparaison tient. Le montant reste une estimation
  et l'écran le dit.
- Laquelle gagne dépend du cas : sur une année pleine c'est le dixième, sur une
  période partielle c'est le maintien — les deux situations sont couvertes par
  la suite 14.
- Période de référence inchangée : 1ᵉʳ juin (N-1) → 31 mai (N).

### 5.1 octies Déduction fiscale — `src/logic/impots.js`

L'assistante maternelle ne déclare pas ce qu'elle a perçu : elle déclare la
différence entre les sommes reçues et une déduction forfaitaire assise sur le
SMIC horaire et le nombre de **journées de garde, enfant par enfant**
(art. 80 sexies du CGI). Le calcul est fastidieux à la main, et l'application
détenait déjà chacune de ces journées.

```
à déclarer = sommes reçues − (part × SMIC horaire × journées × par enfant)
```

⚠️ **Trois règles à ne pas perdre.**

1. **La part est de 3 fois le SMIC horaire**, portée à **4** pour un enfant
   ouvrant droit à la majoration de salaire du code de l'action sociale
   (handicap, maladie, inaptitude) — `enfant.majorationHandicap`, bascule dans
   la section Santé de la fiche. C'est le seul usage de ce champ.
2. **La déduction ne peut pas dépasser les sommes reçues.** L'article le dit
   explicitement : le montant déclaré ne devient jamais négatif. Le cas se
   présente dès qu'une année est peu remplie — il l'est sur les données
   d'exemple, et un test le couvre.
3. **L'assiette est la rémunération et les indemnités d'entretien et
   d'hébergement** : salaire, entretien, repas. Les **indemnités kilométriques
   sont exclues** — elles remboursent un déplacement, pas de l'entretien. Le
   montant écarté est affiché pour qu'on puisse en juger.

⚠️ **Deux règles du BOFiP (BOI-RSA-CHAMP-10-20-10), vérifiées le 30 novembre
2026 et longtemps manquées.** Les deux faisaient déclarer TROP PEU.

4. **Chaque journée compte au SMIC de SA date** (§ 490, remarque 1 : « celui
   (ou ceux) en vigueur au cours de la période de garde »). L'application
   retenait un SMIC par année (`SMIC_FISCAL`, 12,31 € pour 2026) ; or 2026 a
   connu 12,02 €, 12,31 € puis 12,51 €. L'historique daté est `SMIC_HORAIRE`
   dans `data/baremes.js`, chaque entrée sourcée.
5. **Sous huit heures de garde, la déduction se réduit au prorata** (§ 480) :
   part × SMIC × heures ÷ 8. Toute journée comptait comme pleine : pour Tom,
   gardé 7 h, la déduction de l'exemple passait de 1 477,20 € à 1 265,89 €, et
   le montant à déclarer de 110 € à 321 €. Au-delà de 8 h, la déduction ne
   grossit pas.

Le SMIC reste **corrigeable à l'écran** (`state.smicImpots`, par année) :
une valeur saisie remplace tout l'historique de l'année, un seul SMIC pour
tous les jours. Une valeur nulle ou vide revient à l'historique — sans quoi la
déduction tomberait à zéro sans le dire.

- **Les journées de garde sont celles où des heures ont été saisies**, la
  définition de `rawAgg().jp` et de l'indemnité d'entretien. Mais elles sont
  lues **une par une, avec leur date** (`journeesDeGarde`) : il faut la date
  pour le SMIC et les heures pour le prorata.
- ⚠️ **Une journée appartient à l'année de SA date**, pas à celle du mois où
  sa semaine est rangée : la semaine du lundi 29 décembre 2025 porte le
  1ᵉʳ janvier 2026, qui compte en 2026. D'où un passage par décembre de
  l'année précédente. Les sommes reçues, elles, restent comptées par mois.
- Écran `screens/Impots.jsx`, atteint depuis le sommaire Récap. **Estimation**
  destinée à préparer la déclaration, pas à la remplacer : l'écran le dit et
  renvoie aux bulletins Pajemploi.
- La déduction supplémentaire d'une fois le SMIC pour une garde de 24 heures
  consécutives n'est pas traitée : elle concerne les assistants **familiaux**
  (accueil permanent), pas l'accueil de jour.

### 5.2 Stockage des données — `src/logic/storage.js`

- Une seule clé : **`am_outil_v3`** dans `localStorage`. Pas de serveur, pas de
  sauvegarde automatique ailleurs. Si l'utilisatrice vide son navigateur, tout
  est perdu : d'où les boutons de sauvegarde / restauration `.json`.
- **Ne jamais renommer la clé** sans écrire la migration correspondante.
- `loadFromStorage()` contient les **migrations** des formats antérieurs
  (`saisie` en tableau → indexée par mois, champs `optionsJours` absents,
  fusion des nouveaux champs d'identité depuis `data/seed.js`). **Ne jamais
  supprimer une étape de migration** : des utilisatrices ont encore ces formats.
- Écriture à chaque mise à jour de l'état, sous `try/catch` (le stockage peut
  être indisponible : navigation privée, quota).
- Les identifiants d'exemple `lea`, `tom`, `jade` servent de clés dans les
  données déjà enregistrées : ne pas les changer.
- ⚠️ **Les mois des données d'exemple sont écrits en dur** (`'2026-06'`) : c'est
  voulu pour la démo, dont les heures sont saisies en juin 2026. Une base
  **neuve** (`startEmpty`, `repartirZero`) repart d'aujourd'hui par
  `reperesDAujourdhui()` — mois, semaine, années — sans quoi elle s'ouvrait sur
  juin 2026 quel que soit le jour. La semaine est rangée sous le mois de son
  lundi, comme partout (`repereDuJour`). Suite 40.

### 5.2 bis Veille sur les données — `src/logic/veille.js`, `src/screens/GardeFou.jsx`

Tout vit dans le `localStorage` d'un seul navigateur (§5.2). C'est un choix
assumé, mais il n'est tenable qu'accompagné. Quatre garde-fous, réunis ici
parce qu'ils traitent le même risque et se lisent ensemble.

⚠️ **1. L'écriture est RELUE.** `saveToStorage` écrivait sous
`try { } catch (e) {}`. Quota atteint, navigation privée, réglages Safari
restrictifs : l'utilisatrice saisissait ses heures tout le mois et ne perdait
tout qu'au rechargement, **sans avoir rien vu**. Certains navigateurs acceptent
même l'écriture sans rien conserver — seule la relecture le révèle, et c'est le
cas que simule la suite 15. Un échec lève un bandeau qui ne se ferme pas.

`signalerStockage` ne repasse par `setState` que si l'état change : sans cette
garde, chaque écriture ratée en déclencherait une autre, donc une boucle.

⚠️ **2. Un garde-fou de rendu entoure l'application** (`main.jsx`). Sans lui,
une donnée inattendue dans un calcul rendait l'écran blanc : plus d'accès aux
données, pas même pour les sauvegarder. `GardeFou.jsx` est volontairement
**autonome** — ni modèle de vue, ni méthodes d'`App`, ni `lib/zip.js` : quand
il s'affiche, c'est que quelque chose est cassé en amont, et s'appuyer dessus
serait le meilleur moyen de tomber aussi. Il télécharge le `localStorage` brut
en JSON. Les photos, qui vivent dans IndexedDB, n'y sont pas : c'est assumé et
écrit à l'écran, ce qui compte ici ce sont les heures et les contrats.

**3. La purge de Safari est expliquée.** Sur iOS, le stockage d'un site non
ajouté à l'écran d'accueil est effacé après environ sept jours d'inactivité —
exactement le profil d'une assistante maternelle qui saisit en fin de mois.
`conseillerEcranAccueil()` ne déclenche que sur iOS, hors plein écran, et une
seule fois : sur un ordinateur le conseil n'aurait aucun sens.

**5. La sauvegarde peut être ENVOYÉE, pas seulement téléchargée**
(`partagerSauvegarde`). Sur iPhone, un téléchargement n'est que le début du
parcours : il faut ensuite ouvrir Fichiers, retrouver l'archive et la
partager. Or **une sauvegarde restée sur l'appareil ne protège de rien** —
c'est justement la perte du téléphone dont il faut se prémunir. La feuille de
partage du système ouvre AirDrop, iCloud ou Mail en un geste.

⚠️ **Trois issues, à ne pas confondre.** Une **annulation** (`AbortError`)
ne note aucune date : compter une sauvegarde qui n'est jamais partie ferait
taire le rappel des 21 jours pour rien, ce qui serait le pire résultat
possible. Un **échec** retombe sur le téléchargement — mieux vaut une archive
dans les téléchargements qu'un bouton sans effet. Une **réussite** note la
date, comme un téléchargement.

⚠️ **L'archive est construite AVANT l'appel à `navigator.share`** : le
partage exige une activation par l'utilisatrice, qu'un `await` consomme sur
certains navigateurs — même piège que `window.open` pour le cahier imprimable
(§5.2 nonies). C'est précisément pour cela que l'échec retombe sur le
téléchargement au lieu de ne rien faire.

- **Une seule façon de construire l'archive** (`construireSauvegarde`) pour
  deux façons de la sortir : les deux chemins écrivent le même fichier.
- **Le bouton n'apparaît que là où le partage existe.** Sur un ordinateur,
  la feuille de partage n'accepte souvent pas les fichiers, et un bouton sans
  effet vaut moins que pas de bouton.
- **Le rappel des 21 jours passe par le partage**, c'est là que la friction
  compte. Le bandeau de PANNE de stockage garde le téléchargement : c'est le
  chemin le plus sûr quand l'appareil va déjà mal.
**4. La date de la dernière sauvegarde est retenue** à chaque téléchargement,
et rappelée passé `JOURS_AVANT_RAPPEL` (21 jours). `VERSION_DONNEES` est écrit
à chaque enregistrement — les prochaines migrations pourront s'y fier ; les
données antérieures n'en portent pas, donc **ne pas retirer** les étapes qui
reconnaissent les anciens formats au contenu (§5.2).

⚠️ **Trois conditions avant de déranger** (`rappelerSauvegarde`) : pas en mode
démo, pas sans enfant, pas sans heure saisie. Un bandeau qui apparaît quand il
n'y a rien à perdre apprend à l'ignorer, et il ne sera plus lu le jour où il
compte. Pour la même raison, seule la panne de stockage suit l'utilisatrice sur
tous les écrans ; les deux autres bandeaux attendent l'accueil.

Rien ici ne change un montant : ce sont des avertissements.

### 5.2 ter Écran d'accueil du lancement

`src/screens/Splash.jsx`, piloté par `src/logic/splash.js`, réglé dans
`src/data/accueil.js` (durée, messages, scène).

- **Durée** : `SPLASH_DUREE` (1800 ms) puis `SPLASH_FONDU` (350 ms) de fondu. Un
  appui n'importe où écourte l'affichage, en gardant le fondu.
- **Le message positif est tiré au sort dans `startSplash()`**, pas dans le
  modèle de vue : celui-ci est recalculé à chaque rendu, un `Math.random()` y
  ferait changer le message plusieurs fois par seconde. Seul l'index est rangé
  dans l'état (`splashMsg`).
- **État transitoire non enregistré** : `splash`, `splashLeaving` et `splashMsg`
  sont retirés par `saveToStorage` avant écriture, et supprimés des données
  relues par `loadFromStorage`. Sans cela ils encombreraient le fichier de
  sauvegarde `.json` et provoqueraient une écriture à chaque ouverture.
- **Illustrations** (`src/assets/accueil/`) : l'une d'elles est tirée au sort à
  chaque ouverture, en même temps que le message. L'image est ancrée en bas de
  l'écran, le texte occupe l'espace laissé libre au-dessus — **le texte ne
  recouvre donc jamais l'illustration**, la colonne flexible les sépare et le
  chevauchement est structurellement impossible.

  ⚠️ **Pour en ajouter une : la déposer dans le dossier. C'est tout.** La liste
  n'est plus écrite dans le code : `data/accueil.js` lit le dossier à la
  construction (`import.meta.glob`, qui produit des imports statiques — aucune
  dépendance à l'exécution). Il n'y a plus d'import ni de tableau à tenir à
  jour, c'étaient deux endroits de plus à ne pas oublier.

  Ce qu'une illustration doit respecter : être **carrée** ; porter dans sa
  **moitié basse** ce qui compte, puisque c'est le haut qui est rogné sur un
  écran court ; avoir un **bord supérieur clair**, qu'un fondu court raccorde au
  fond de l'écran.

  ⚠️ **Le fondu faisait 42 % de la hauteur de l'image** et en délavait donc
  presque la moitié. C'était invisible sur les trois premières, dont le haut est
  un aplat crème de la même couleur que le fond — mais très visible dès qu'une
  illustration porte un décor jusqu'en haut, un ciel ou une cime. Il fait
  désormais 16 % : il masque le bord, ce qui est son seul travail.

  `npm run illustrations` (`tools/illustrations.mjs`) convertit en WebP les PNG
  et JPEG déposés dans le dossier, et range les originaux dans `originaux/`
  (ignoré par Git). Une image engendrée fait couramment 1 à 2 Mo en PNG pour
  200 Ko en WebP, et l’application s’ouvre parfois en 4G. La conversion se fait
  dans le navigateur de Playwright, déjà installé pour les suites : **aucune
  dépendance nouvelle**, le même raisonnement que `lib/image.js` pour les
  photos des enfants.

  Il fait deux choses moins évidentes, mesurées sur les illustrations livrées :

  · **il détoure le liseré de papier** (16 à 21 px par côté). Une aquarelle
    arrive avec une marge blanche irrégulière ; posée sur l’aplat crème de
    l’écran, elle ressort comme un cadre blanc et fait « image collée » au lieu
    du fond perdu des trois premières. ⚠️ Le papier n’est PAS blanc pur : son
    écart au blanc vaut 14 à 16 en moyenne, 33 au maximum, quand la première
    ligne dessinée monte à 123. D’où le seuil de 60 ; à 18, le grain du papier
    passait pour du dessin et rien n’était détouré. Le cadre reste **carré**,
    l’écran d’accueil en dépend, d’où une taille de sortie de 985 à 997 px
    plutôt que 1024 pile ;
  · **la qualité est à 0,72** et non 0,82 : mesuré 209 Ko contre 278 Ko sur la
    plus détaillée, sans perte visible sur de l’aquarelle, dont les bords sont
    doux. En dessous de 0,62, les dégradés de ciel montrent des paliers.
    ⚠️ Ne pas compenser en réduisant la TAILLE : l’image occupe toute la
    largeur, soit 1170 pixels physiques sur un téléphone 3×.

  La suite 6 mesure chaque fichier du dossier — décodable, carré, au plus
  1024 px — et signale ceux qui pèsent plus de 200 Ko. Elle ne vérifie plus que
  *toutes* les illustrations sortent sur seize lancements : au-delà de quatre
  images, cela échouerait de temps en temps sans que rien ne soit cassé. Elle
  vérifie ce qui compte : que le tirage change, et qu'il ne sort jamais du
  dossier.
- **Cadre carré, colonne flexible.** Le cadre de l'image a le ratio de l'image :
  rien n'est rogné sur les côtés, où se trouvent des enfants. Sur un écran court,
  `max-height` l'aplatit et `object-fit: cover` rogne alors le HAUT — la partie
  vide. Le texte et l'image sont deux éléments d'une colonne flexible : le
  chevauchement est structurellement impossible. Vérifié de 320 à 430 px.
- Les `@keyframes` sont dans `src/styles/global.css` — c'est la seule raison pour
  laquelle ces styles ne sont pas en ligne comme le reste du projet.
- `state.amNom` (par défaut `'Nadia'`) est saisi dans les Réglages et sert à la
  salutation. Valeur par défaut appliquée aux sauvegardes antérieures.

### 5.2 quater Cahier de vie (activités) — `src/logic/activites.js`

L'onglet Observations contient **deux sous-onglets** (`state.obsTab`) :
« Repères » (suivi du développement, existant) et « Activités » (cahier de vie).
Ils partagent l'en-tête et les pastilles enfants, le reste est cloisonné :
`screens/Observations.jsx` délègue à `screens/Activites.jsx`.

- Données : `state.activites[idEnfant] = [{ id, date, categorie, titre,
  description, photos }]`, la plus récente en tête. **Volontairement séparé de
  `state.observations`** : les repères gardent leur structure et leur indexation.
- Les `key` de `data/activites.js` sont enregistrées : ne pas les renommer sans
  migration. Ajouter une catégorie en fin de liste.
- Les activités ne demandent **pas** de date de naissance, contrairement aux
  repères : l'avertissement correspondant est limité au sous-onglet « Repères ».
- **Filtre de période** : `state.actPeriode` vaut `'tout'`, `'annee'` ou
  `'mois'`, et `state.actMois` (`'2026-06'`) porte à la fois le mois et l'année
  de référence — d'où une seule clé à conserver. Le filtrage est un simple test
  de préfixe sur la date, qui est au format `AAAA-MM-JJ`.
  - **Un seul filtre pilote la liste ET le cahier imprimé.** Ce qui est affiché
    est exactement ce qui sort sur le papier ; ne pas introduire un second
    sélecteur côté impression.
  - `rendreActiviteVisible(iso)` déplace le filtre sur le mois d'une activité :
    appelé à la création, sans quoi une activité datée d'aujourd'hui créée
    pendant qu'un autre mois est affiché disparaîtrait aussitôt.
  - Quand le filtre masque tout alors que l'enfant a des activités, l'écran le
    dit et propose « Voir toutes les activités » — un écran vide laisserait
    croire à une perte de données.
- `activite.photos` ne contient que des **identifiants**. Voir §5.2 quinquies.

### 5.2 quinquies Photos — `src/logic/photos.js`, `src/lib/photostore.js`

⚠️ **Les images ne doivent jamais entrer dans `state`.** localStorage ne stocke
que du texte, avec un quota d'environ 5 Mo : une seule photo de téléphone le
saturerait — et même signalé (§5.2 bis), un stockage saturé reste un stockage
qui ne garde rien. Les images vivent donc dans
**IndexedDB** (`lib/photostore.js`, base `am_photos_v1`), et `state` ne connaît
que leur identifiant.

- **Deux tailles par photo** (`lib/image.js`) : l'image consultable (1600 px
  max, ~200 à 400 Ko) et une vignette de 320 px pour les listes. L'orientation
  EXIF est appliquée au décodage, sans quoi les photos prises en portrait
  s'afficheraient couchées.
- **Import séquentiel** : redimensionner plusieurs images de 4000 px en
  parallèle fait saturer la mémoire d'un téléphone.
- **Cache d'URL hors état.** IndexedDB est asynchrone, le rendu ne l'est pas :
  `urlVignette(id)` renvoie `null` au premier appel, lance la lecture, puis
  provoque un `forceUpdate()`. Même principe que le tampon de saisie numérique
  (§5.4). Les URL d'objet sont libérées au démontage.
- ⚠️ **`planifierNettoyagePhotos()`, jamais `nettoyerPhotosOrphelines()`
  directement au montage.** `loadFromStorage()` applique les données par
  `setState`, qui est asynchrone : un ménage immédiat lirait `state.activites`
  encore vide et **supprimerait toutes les photos à chaque ouverture**. Le bug a
  existé, il est couvert par un test de rechargement.
- **La sauvegarde est une archive `.zip`** (`donnees.json` + `photos/<id>.jpg`
  et `<id>-min.jpg`), écrite par `makeZip` et relue par `readZip`
  (`lib/zip.js`, méthode 0 sans compression uniquement). La restauration
  accepte encore les anciennes sauvegardes `.json`, reconnues **au contenu**
  (signature « PK ») et non à l'extension. Les photos sont écrites **avant** les
  données : si le stockage sature, l'appareil reste dans son état d'origine.
- ⚠️ **Le nom du fichier porte la date ET l'heure** :
  `sauvegarde-assistante-maternelle-2026-09-04-1830.zip`. L'ordre
  AAAA-MM-JJ-hhmm fait qu'un tri alphabétique du dossier Téléchargements donne
  l'ordre chronologique — la seule chose qui compte le jour où l'on cherche la
  dernière sauvegarde. **L'heure est là pour les sauvegardes du même jour** :
  sans elle, le navigateur ajoutait « (1) », « (2) » à un nom identique, et on
  ne savait plus laquelle était la plus récente — or c'est justement le jour où
  l'on sauvegarde plusieurs fois qu'on est en train de réparer quelque chose.
  Le préfixe reste en tête pour que les anciennes sauvegardes se regroupent avec
  les nouvelles. La convention est expliquée sous les boutons des Réglages :
  sans cette phrase, personne ne sait que le tri par nom suffit.
- `enfant.autorisationPhoto` conditionne le rappel du droit à l'image affiché
  dans l'éditeur d'activité. C'est une protection pour l'utilisatrice : ne pas
  la retirer. Voir §5.2 septies pour le consentement signé.

### 5.2 sexies Photos de présentation — `src/logic/profil.js`

Trois emplacements par enfant (`enfant.photosProfil`), le premier servant de
portrait : il remplace les initiales dans la pastille de la fiche et figure dans
l’en-tête du cahier de vie imprimé.

- Mêmes images que les activités (IndexedDB), et leurs identifiants entrent dans
  `photosReferencees()` — sans quoi le ménage des orphelines les effacerait.
- `retirerPhoto()` regarde d’abord si l’image est une photo de présentation :
  la visionneuse est partagée avec les activités, et sans cette vérification le
  bouton « Supprimer » n’aurait rien fait sur un portrait.
- Le libellé rappelle d’éviter les photos où figure un adulte : l’autorisation
  signée porte sur « photographier mon enfant » et ne couvre pas l’image des
  parents. Ne pas retirer ce rappel.

### 5.2 septies Autorisation photo signée — `src/logic/consentement.js`

⚠️ **Portée juridique.** La signature tracée au doigt est une signature
électronique *simple* : le règlement eIDAS (art. 25) lui reconnaît un effet
juridique, mais l'article 1367 du Code civil ne présume la fiabilité que d'une
signature *qualifiée*. Ici rien n'identifie le signataire ni n'horodate de façon
opposable, et le fichier vit sur le téléphone. D'où le parti pris : **la
signature à l'écran est un complément, l'exemplaire papier reste obligatoire**,
et les libellés le disent. Ne pas les adoucir — ce serait donner une fausse
sécurité à l'utilisatrice.

- **Le texte signé est figé** sur l'enfant (`consentement.texte`) dès la
  première signature. Modifier le modèle dans les Réglages ne change donc rien à
  ce qui a déjà été signé : c'est la seule façon de savoir plus tard ce qui a
  été accepté.
- **Deux emplacements fixes**, un par titulaire de l'autorité parentale, tenus
  dans un tableau de longueur 2 avec `null` pour les cases vides. Retirer une
  signature **vide** son emplacement : la retirer de la liste ferait remonter
  celle du parent 2 à la place du parent 1, donc l'attribuerait à la mauvaise
  personne. Le bug a existé, un test le couvre.
- Les images de signature sont rangées comme les photos (IndexedDB) et leurs
  identifiants entrent dans `photosReferencees()` : sans cela le ménage des
  orphelines les effacerait et la sauvegarde ne les emporterait pas.
- Le canevas de signature n'est pas piloté par React (voir logic/signature.js) :
  chaque point tracé provoquerait sinon un rendu complet.

### 5.2 octies Noms des parents — `src/logic/parents.js`

`enfant.nomPapa` et `enfant.nomMaman` ont remplacé le champ libre
« Parent(s) référent(s) » (`enfant.parents`). Deux champs distincts, parce
qu'ils alimentent automatiquement le texte de l'autorisation photo
(`{soussigne}` / `{parent}`), les deux emplacements de signature (0 = papa,
1 = maman) et le document imprimé — ce qu'un texte libre ne permettait pas.

- **`enfant.parents` n'est pas supprimé des données.** On ne peut pas deviner
  qui est le papa dans « Camille & Thomas Moreau ». L'ancienne valeur continue
  d'alimenter le sous-titre et l'export Excel tant que les nouveaux champs sont
  vides, et la fiche l'affiche en rappel jusqu'à ce qu'elle soit recopiée. Ne
  pas écrire de migration qui devine.
- Passer par `libelleParents(en)` / `nomsParents(en)` : jamais lire `en.parents`
  directement.
- Les deux champs sont **facultatifs** : une famille monoparentale n'en remplit
  qu'un et le texte reste au singulier. Les documents parlent de
  « titulaire(s) de l'autorité parentale », formule qui convient à toutes les
  situations familiales — ne pas la remplacer par « papa / maman ».
- Les noms saisis dans la fiche pré-remplissent la case du document imprimé même
  sans signature à l'écran : chaque parent retrouve la sienne sur le papier.

### 5.2 nonies Cahier de vie imprimable — `src/logic/cahier.js`

Page HTML complète écrite dans une nouvelle fenêtre, que l'utilisatrice imprime
ou enregistre en PDF. Même principe que `printPaje` : le navigateur fabrique le
PDF, l'application n'embarque aucune bibliothèque pour cela.

- ⚠️ **La fenêtre est ouverte AVANT le travail asynchrone.** `window.open` n'est
  autorisé que pendant le geste de l'utilisatrice ; après un `await`, le geste
  est consommé et le navigateur bloque la fenêtre. On ouvre donc d'abord une
  page « Préparation… », puis on la réécrit une fois les images lues.
- ⚠️ **Images en URL d'objet, jamais en base64.** La fenêtre ouverte par
  `window.open('')` hérite de l'origine de l'application et peut donc afficher
  les blobs créés par celle-ci. Un cahier de trente activités encodé en base64
  ferait plusieurs dizaines de Mo dans le document — de quoi faire tomber le
  navigateur d'un téléphone. Mesuré : 3 Ko de HTML pour deux photos.
- Tout texte saisi passe par `esc()` avant d'entrer dans le document (test
  d'échappement dédié).
- Les activités sont triées du plus ancien au plus récent : un cahier de vie se
  lit dans l'ordre, alors que la liste de l'écran est antichronologique.

### 5.2 decies Sections repliables de la fiche — `src/logic/sections.js`

La fiche enfant faisait **4 339 px** de défilement sur un téléphone (5,1 écrans,
onze blocs) : atteindre « Santé & suivi » demandait plusieurs coups de pouce
dans le vide. Chaque bloc se replie désormais — **2 493 px** au dernier relevé,
soit 43 % de moins. La suite 8 garde ce budget sous trois écrans, **décor de
saison exclu** : la frise (§5.12 bis) ajoute 80 px qui viennent après tout le
contenu, et le thème y est donc fixé à « neutre ».

- **Un résumé d'une ligne accompagne chaque section repliée** (« 42h30/sem. ·
  5 jours · depuis le 02/09/2024 »). Sans lui, replier ne dégagerait pas de la
  place, ça cacherait l'information. Les résumés sont construits dans
  `view/parts/fiche.js` (`sectionsFiche`), à partir des mêmes valeurs formatées
  que les champs.
- **Deux sections ouvertes au départ** : « Contexte familial » (noms des
  parents, téléphone, email) et « Santé & suivi » (allergies, PAI). En cas de
  souci avec un enfant, ces deux-là doivent être là sans manipulation — ne pas
  les replier par défaut sans y avoir réfléchi.
- **L'état civil s'ouvre tant que la date de naissance manque** : sur une fiche
  qui vient d'être créée, c'est le premier bloc à remplir, et il serait
  autrement invisible.
- **Le bloc « Salaire mensualisé » n'est pas repliable** : c'est le chiffre que
  l'utilisatrice vient vérifier.
- ⚠️ **Le renvoi depuis le cahier de vie force l'ouverture de « Santé & suivi »**
  (`sectionOuverte` teste `state.ancre`), sinon le lien « Ouvrir la fiche de
  l'enfant » tomberait sur une section fermée. Le bloc de consentement fait déjà
  la même chose à son niveau : les deux ouvertures sont nécessaires.
- L'état (`state.ficheSections`) est **enregistré et commun à tous les
  enfants** : la fiche est arrangée une fois, pas enfant par enfant.
- `SectionTitre` est un petit composant d'affichage local à `Fiche.jsx` — sans
  état ni logique, tout vient de `s`. Il évite de recopier quinze lignes dans
  les neuf sections.

### 5.2 undecies Transmissions quotidiennes — `src/logic/transmissions.js`

Le manque fonctionnel le plus visible de l'application : le cahier de vie
raconte les beaux moments, il ne remplace pas la fiche du jour que chaque
parent attend le soir. L'onglet Observations porte donc un **troisième
sous-onglet**, « Journée » (`state.obsTab === 'journee'`).

```js
state.transmissions[idEnfant]['2026-09-03'] = {
  siestes: [{ debut, fin }], midi, gouter, biberons,
  propreteMode, pipis, selles, humeur, temperature, mot,
}
```

- ⚠️ **La date est en heure LOCALE** (`aujourdhuiISO()`). `toISOString()`
  donnerait la veille en début de nuit l'été, et une transmission saisie à 23 h
  se rangerait au mauvais jour. Le piège existe déjà côté tests (§7).
- ⚠️ **Volontairement séparé de `activites` et de `observations`.** Les trois
  répondent à des questions différentes — comment s'est passée la journée,
  qu'a-t-on fait de beau, où en est le développement — et se consultent sur des
  rythmes différents. Les mélanger obligerait à filtrer partout. Un test vérifie
  le cloisonnement dans les deux sens.
- ⚠️ **`setTrans` clone l'arbre entier.** `state.transmissions` est imbriqué sur
  deux niveaux (enfant, puis jour) : une mutation en place ne déclencherait pas
  l'enregistrement, `saveToStorage` comparant les références (§5.2).
- **Le geste visé est celui du soir**, debout, un enfant dans les bras : tout se
  choisit d'un appui, les pastilles font des cibles larges, et seuls la
  température et le mot du soir demandent le clavier. Un second appui sur une
  pastille l'annule.
- **On n'ouvre pas l'avenir** : `transSuivPossible` bloque la navigation au-delà
  d'aujourd'hui — une transmission se remplit le soir, pas avant.
- **La feuille d'heure est celle des horaires du contrat, réutilisée.**
  `sheets.js` traite `st.timeSheet` et `st.transSieste` : même rendu, seules la
  liste d'options et l'action de validation changent. Un second composant aurait
  dupliqué trente lignes de mise en page (§5.5 : ne pas revenir à un `<select>`).
- **La page imprimée suit le jour affiché**, comme le cahier de vie suit son
  filtre (§5.2 quater) : pas de second sélecteur côté impression. Tout texte
  saisi passe par `esc()`, test d'échappement dédié.
- `transJour` et `transSieste` sont **transitoires** : retirés par
  `saveToStorage`, sans quoi le jour consulté serait figé d'une ouverture à
  l'autre.
- Les `code` de `data/transmissions.js` sont enregistrés : ne pas les renommer
  sans migration, ajouter une option en fin de liste.

### 5.2 duodecies Cinq autorisations — `src/data/autorisations.js`

L'autorisation photo était aboutie mais seule. Quatre documents du même genre
manquaient : **sorties, transport en véhicule, soins et médicaments, jeux
d'eau**. Toute la machinerie existait — texte figé à la signature, deux
emplacements, exemplaire papier, version imprimable : `logic/consentement.js`
la porte désormais pour les cinq.

**Chaque méthode prend un `code` en dernier paramètre, qui vaut `photo` par
défaut.** Les appels existants continuent donc de fonctionner sans changement,
et c'est volontaire : la généralisation ne devait rien casser.

```js
enfant.autorisations[code] = { version, texte, signatures: [.., ..], papier }
```

- ⚠️ **`enfant.consentement` n'est PAS supprimé par la migration.**
  `signaturesReferencees()` balaie les deux formes. Une signature oubliée là
  serait effacée par le ménage des orphelines (§5.2 quinquies) ; balayer les
  deux coûte trois lignes et met la migration à l'abri de ses propres ratés,
  notamment si une sauvegarde antérieure est restaurée sans repasser par elle.
- ⚠️ **`ouvrirSignature` retient le code du document.** Sans cela, valider une
  signature l'écrirait sur l'autorisation photo quel que soit le document
  ouvert. Le bug aurait été silencieux et attribué au mauvais document.
- **`photo` doit rester en tête de la liste et garder son code** : c'est là que
  la migration range l'ancienne autorisation.
- **Seule la photo est modifiable dans les Réglages** — c'est celle qui
  existait, et son texte personnalisé doit continuer d'être respecté. Les
  quatre autres partent de leur modèle livré ; cinq champs de texte dans les
  Réglages répondraient à un besoin qui ne s'est pas manifesté.
- **La liste se lit comme une bande d'onglets** : cinq lignes avec l'état de
  chacune, et le détail suit toujours la sélection. Il n'y a pas de repli par
  document — c'est le bloc entier qui se replie, une fois (§5.2 decies).

⚠️ **Ce que les textes doivent dire, et pourquoi ne pas les alléger.**

- **Soins et médicaments** suit les conditions du **décret n° 2021-1131 du
  30 août 2021** : ordonnance au nom de l'enfant, pas d'intervention prescrite
  d'un auxiliaire médical, médicament fourni par les parents, acte sans
  difficulté particulière. L'autorisation doit préciser **le médicament, le
  dosage et la durée**. Ces mentions sont la condition de la légalité de
  l'acte, pas des précautions de style.
- **Transport** : l'assureur doit avoir été informé du transport d'enfants dans
  le cadre professionnel, et le dispositif de retenue être homologué et adapté.
- **Jeux d'eau** : le texte reste volontairement restrictif — quelques
  centimètres, surveillance au bord, eau vidée aussitôt — et rappelle que
  **le règlement de l'agrément et la PMI tranchent**, pas les parents. Le
  risque de noyade chez le jeune enfant est immédiat et silencieux.

Le **registre des médicaments** que le même décret impose, et que
l'autorisation « soins » annonce aux parents, est tenu depuis : voir
§5.2 terdecies.

### 5.2 terdecies Registre des médicaments — `src/logic/registre.js`

⚠️ **Obligation légale.** Le décret n° 2021-1131 du 30 août 2021 impose
d'inscrire **immédiatement** chaque soin ou médicament administré dans un
registre mentionnant l'identité de l'enfant, la date et l'heure de l'acte, le
médicament et son dosage, et l'identité du professionnel. L'autorisation
« soins » (§5.2 duodecies) l'annonce aux parents : sans le registre,
l'application promettait ce qu'elle ne tenait pas.

```js
state.registreSoins = [
  { id, idEnfant, date: 'AAAA-MM-JJ', heure: 'HH:MM',
    medicament, dosage, motif, par, ordonnance }
]
```

- ⚠️ **Un tableau plat, un seul registre pour tous les enfants**, parce que
  c'est ce que dit le décret : le registre porte l'identité de l'enfant, il n'y
  en a pas un par enfant. C'est aussi la forme qui se présente à un contrôle.
  Un arbre par enfant obligerait à tout réassembler pour l'imprimer.
- ⚠️ **L'heure et la date sont locales**, comme les transmissions
  (§5.2 undecies) : un médicament donné à 23 h se rangerait au mauvais jour
  avec `toISOString()`.
- ⚠️ **Rien ne se modifie en place.** Un registre se tient, il ne se réécrit
  pas : aucune méthode de modification n'est exposée, une entrée fausse se
  retire — sur confirmation — et se ressaisit. C'est aussi pourquoi
  l'ordonnance est une **case à cocher** et non un texte libre : elle constate
  une condition légale, elle ne la commente pas.
- **La saisie part de l'instant même** — date du jour affiché, heure du moment,
  professionnel pré-rempli — puisque le décret demande une inscription
  immédiate.
- **L'inscription reste possible sans autorisation « soins ».** Le registre doit
  refléter ce qui s'est passé, pas ce qui aurait dû. L'absence d'autorisation
  est affichée, l'absence d'ordonnance signalée en rouge dans la liste **et
  comptée en tête du registre imprimé** : « N inscriptions sans ordonnance
  présentée : à régulariser. »
- **Le registre imprimé est en ordre chronologique CROISSANT**, contrairement à
  la liste de l'écran : il se lit du début à la fin. Il est regroupé par mois,
  sans quoi un an d'inscriptions donnerait une page illisible.
- `soinBrouillon` est **transitoire** : une saisie non validée n'a pas à
  survivre à une fermeture de l'application, elle n'est pas au registre.
- La saisie vit dans l'onglet **Journée** : l'enfant et la date y sont déjà, et
  c'est là qu'on se trouve au moment de donner le médicament.

### 5.2 quaterdecies Projet de contrat — `src/logic/contrat.js`, `src/logic/agrement.js`

La fiche contenait déjà presque tout ce qu'un contrat de travail exige. Le
reconstituer à la main dans un traitement de texte, contrat après contrat, était
du travail que l'application peut faire.

⚠️ **C'est un PROJET, et le document le dit sur toutes ses pages.**
L'application ne peut pas garantir qu'un contrat est complet et adapté à une
situation : elle assemble ce qu'elle sait, laisse en pointillés ce qu'elle
ignore, liste en tête ce qui manque, et renvoie à la convention collective, au
relais petite enfance et à la PMI. **Ne pas adoucir ces mentions** — un contrat
présenté comme définitif alors qu'il omet une clause causerait un tort réel, et
c'est l'utilisatrice qui le porterait.

⚠️ **Les mentions obligatoires ne s'enlèvent pas.** La convention collective de
la branche (IDCC 3239) et le code de l'action sociale imposent : identité et
adresse des deux parties, numéro d'agrément, identité et date de naissance de
l'enfant, numéro Pajemploi de l'employeur, dates du contrat, horaires
habituels, rémunération et mensualisation, indemnités, congés et **leurs
modalités de paiement**, jours fériés, période d'essai si elle est appliquée, et
les pièces annexes — copie de l'agrément, copie de l'assurance. La suite 20
vérifie les vingt-neuf mentions une par une : **ajouter une clause à la liste
du test avant de la retirer du document**, jamais l'inverse.

- ⚠️ **`contratManquants(en)` liste ce qui manque AVANT d'imprimer**, et chaque
  entrée dit **où** renseigner la donnée (« Réglages », « fiche, Contrat »).
  Produire un contrat troué sans le dire serait le pire des services.
- **La période d'essai laissée vide ne s'applique pas**, et le document l'écrit.
  Deux mois au maximum : ne pas préremplir une durée, ce serait imposer une
  clause que personne n'a voulue.
- Tout texte saisi passe par `esc()`, y compris les adresses sur plusieurs
  lignes — test d'échappement dédié, attributs d'événement compris.

**Identité professionnelle** (`logic/agrement.js`) : ces données n'existaient
pas, l'application ne connaissait que le prénom (`amNom`). Elles vivent à la
racine de l'état — `amNomFamille`, `amAdresse`, `amTelephone`, `amEmail`,
`amAgrement`, `amAssurance` — parce qu'elles décrivent la professionnelle, ni un
enfant ni un tarif. **Aucune n'entre dans un calcul de paie.**

⚠️ **`bilanCapacite()` ne dit rien sans capacité renseignée.** L'agrément fixe
un nombre propre à chaque professionnelle : inventer un plafond serait pire que
de se taire. Les enfants comptés sont ceux dont le contrat **court aujourd'hui**
— un contrat terminé ou pas encore commencé ne prend pas de place.

### 5.2 quindecies Vue journée — `src/logic/journee.js`

La saisie est organisée par enfant : il n'existait aucune vue montrant un mardi
avec les trois enfants côte à côte — ce qui est pourtant la façon dont une
journée se vit, et le seul moyen de voir si la capacité de l'agrément est
respectée. Écran atteint depuis l'accueil.

⚠️ **Deux horloges, à ne pas confondre.**

- Les **horaires du contrat** donnent un début et une fin : c'est ce qui permet
  de placer les enfants sur une frise et de repérer les chevauchements. Ils sont
  **prévus**.
- Les **heures saisies** ne donnent qu'une durée, pas des bornes. Elles sont
  **réelles**, et disent si la journée a été plus courte ou plus longue.

La frise repose donc sur le prévu, la durée réelle s'affiche à côté, et l'écran
l'explique. Placer sur une frise des heures dont on ignore le début serait
inventer une information.

⚠️ **`creneauPrevu` respecte le cycle pluri-hebdomadaire.** `cycleIndexFor` dit
quelle semaine du cycle tombe sur la date demandée. Prendre `joursActifs()`
donnerait la semaine que l'utilisatrice **consulte** dans la fiche, pas celle du
jour — un contresens invisible et permanent. Un test le couvre en réglant
`cycleSel` sur la semaine 2 et en vérifiant qu'une date de semaine 1 reste en
semaine 1.

⚠️ **`repereDuJour` suppose que les semaines pavent les mois sans trou ni
recouvrement**, ce qui est le cas (`genWeeks` part du premier lundi). Une
semaine à cheval sur deux mois appartient au mois de son **lundi** : un test
le fixe sur le 1ᵉʳ juillet 2026, qui relève de la semaine du 29 juin.

- **Qui figure** : les enfants dont le contrat court à cette date et qui ont
  soit un créneau, soit des heures, soit une nature de jour. Un enfant sans
  rapport avec ce mardi n'encombre pas la vue.
- **Une absence retire l'enfant des présents** sans effacer son créneau : le
  contrat n'a pas changé, seule la journée l'a fait. Il ne compte alors plus
  dans la simultanéité.
- **La simultanéité** est le plus grand nombre d'enfants présents au même
  instant. On ne balaie que les **bornes de créneaux**, seuls instants où le
  compte peut changer.
- ⚠️ **Aucun dépassement n'est annoncé sans capacité renseignée** (§5.2
  quaterdecies) : l'écran invite alors à la saisir, plutôt que de se taire ou
  d'inventer un plafond.
- `jourVue` est **transitoire** : le jour consulté n'a pas à survivre d'une
  ouverture à l'autre.
- `logic/journee.js` ne modifie rien : c'est un module de lecture. L'écran,
  lui, sait désormais saisir les heures — voir §5.2 quindecies bis.

### 5.2 quindecies bis Saisir depuis la vue journée — `setHeuresLe`

La vue journée montrait déjà les trois enfants d'un même mardi côte à côte,
mais en lecture seule. Or c'est **l'écran du soir** : les enfants sont partis,
il reste à noter trois durées. Il fallait pour cela trois passages par l'écran
Saisie, avec un changement d'enfant à chaque fois. Chaque ligne porte
maintenant son champ d'heures.

⚠️ **L'écriture vit dans `logic/saisie.js`, pas dans `logic/journee.js`.**
C'est là que sont toutes les mutations de `state.saisie`, et c'est ce qui
garde `journee.js` lisible comme ce qu'il est : un module de lecture. Le
module n'écrit toujours rien lui-même ; il fournit le repérage
(`repereDuJour`) dont l'écriture se sert.

⚠️ **`setDay` et `setHeuresLe` s'arrêtent à la même frontière.** Un jour
verrouillé par une nature sans travail (absence, congé AM, férié chômé) refuse
l'écriture des deux côtés. Sans cette garde, la vue journée pourrait poser des
heures sur un jour que l'écran Saisie affiche à zéro et verrouillé — deux
écrans en désaccord sur les mêmes données. **Le champ n'est même pas rendu**
dans ce cas : la pastille de nature dit déjà pourquoi, et un champ grisé de
plus n'apprendrait rien (c'est aussi ce qui évite d'introduire un texte à
1,7:1, voir §5.8).

⚠️ **Le tampon de saisie numérique est indexé par jour ET par enfant**
(`'j.' + jour + '.' + id`, §5.4). Sans le jour dans la clé, une frappe laissée
en cours sur mardi réapparaîtrait sur mercredi en changeant de jour, le tampon
primant sur l'état à l'affichage. Un test navigue d'un jour au suivant et
vérifie que la valeur ne suit pas.

⚠️ **Un mois enregistré peut être plus COURT que le calendrier**, et ce défaut
était latent : les données d'exemple ont un juin 2026 à **quatre** semaines
quand il en compte **cinq**. L'écran Saisie borne sa navigation à ce qui
existe (`curWeek` écrête sur `ws.length - 1`) et n'atteint donc jamais la
semaine du 29 juin ; la vue journée, elle, part d'une date et tombe dessus.
La frappe était perdue **sans un mot** — c'est la suite 31 qui l'a révélé.
`setHeuresLe` complète désormais le mois depuis `genWeeks` avant d'écrire. Les
semaines ajoutées sont vides, donc **aucun montant ne change** : `rawAgg` et
`weekExtra` rendent zéro sur une semaine à zéro.

Autres points en place :

- **Les deux écrans écrivent au même endroit**, et un test le vérifie dans les
  deux sens : ce qui est tapé sur la journée se relit dans la semaine, et
  inversement.
- **Le salaire mensualisé ne bouge pas** — la mensualisation ne dépend pas des
  heures saisies (§5.1). Seules les heures du mois suivent.
- **La frise n'a pas été touchée.** Le champ est posé sur la ligne de texte qui
  suit chaque barre, dans un bloc `flex:none` à droite : la géométrie de la
  frise et l'alignement des graduations sont inchangés.
- Une note sous les totaux dit où vont les heures tapées — sans elle, on
  pourrait croire à une saisie parallèle à celle de l'écran Saisie.

Le défaut voisin de `creneauPrevu`, signalé ici lors de ce travail, a depuis
été corrigé : voir §5.2 quindecies ter.

### 5.2 quindecies ter La frise ne repose que sur des horaires réels

⚠️ **Le défaut.** `creneauPrevu` appelait `horairesJours(en)`, qui rend une
grille **par défaut** — cinq jours de 8h30 à 17h00 — quand l'enfant n'a pas de
grille enregistrée. La vue journée annonçait donc « 08:30 → 17:00 (8h30) » à
Jade, dont le contrat dit « Lun, Mer–Ven · 8h30–16h00 · 30 h ». C'est le même
défaut que §5.1 bis a corrigé sur le résumé de la fiche, et que §5.13 évite
dans le pré-remplissage.

⚠️ **Et ce créneau inventé ne restait pas décoratif.** Il alimentait :

- l'**écart** affiché à côté des heures réelles — « −1h30 » calculé contre un
  contrat que personne n'a écrit ;
- la **simultanéité** et le contrôle de la **capacité d'agrément** — donc une
  alerte, ou pire un « Dans la limite de votre agrément » rassurant, fondés sur
  des horaires devinés.

C'est ce second point qui a tranché l'arbitrage : une décoration approximative
se tolère, un apaisement infondé sur une obligation légale non.

`creneauPrevu` exige désormais `horairesRenseignes(en)`, et rend `null` sinon.

⚠️ **Ne jamais rassurer sur ce qu'on ne voit pas.** Un enfant sans horaires
n'apparaît pas sur la frise : le compte des présents est alors **incomplet**.
`journeeData` expose `complet` et `sansHoraires`, et tant qu'il manque des
horaires l'écran ne dit **ni** « dépassement » **ni** « dans la limite de votre
agrément » — il explique pourquoi il ne peut pas se prononcer. Même règle que
§5.2 quaterdecies, poussée d'un cran : se taire vaut mieux qu'un faux
apaisement.

Un bandeau nomme les enfants concernés et renvoie à la fiche, section
« Contrat ». Les heures saisies, elles, restent comptées : c'est le **prévu**
qui manque, pas le réel.

⚠️ **Les données d'exemple ont reçu une grille**, sans quoi la vue journée se
serait vidée pour tout le monde à la première ouverture. Chaque grille
**concorde exactement** avec le contrat de l'enfant :

| | contrat | grille |
| --- | --- | --- |
| Léa | 42h30 · 5 j | Lun–Ven 08:30–17:00 |
| Tom | 35 h · 5 j | Lun–Ven 08:00–15:00 |
| Jade | 30 h · 4 j | Lun, Mer–Ven 08:30–16:00 |

⚠️ **Les textes libres `horaires` se contredisaient** avec le contrat : Tom
annonçait « 8h00–16h00 », soit 40 h, pour 35 h au contrat ; Jade
« 8h30–16h30 », soit 32 h, pour 30 h. Ils ont été alignés. Sans cela la fiche
aurait signalé un écart sur les données livrées — l'application aurait
reproché à ses propres exemples une incohérence qu'elle portait elle-même.

⚠️ **Aucun montant ne bouge** : `heuresSem` reste la valeur qui commande la
mensualisation (§5.1 bis), et seul `setHoraireJour` la réécrit. Vérifié au
centime sur les trois enfants, sur deux mois, et sur le récap annuel entier.

Conséquences sur les suites, toutes assumées :

- **la suite 01** vérifiait que les données livrées n'avaient **pas** de
  grille. Elle vérifie maintenant l'inverse — qu'elles en ont une, et qu'elle
  concorde avec le contrat — et fabrique explicitement le cas « grille pas
  encore saisie », qui reste celui de toute fiche neuve. Ses valeurs de
  synchronisation partent désormais de 7 h et non de la grille par défaut ;
- **la suite 29** fabrique elle aussi son enfant sans grille ;
- **la suite 09 reste juste** : les semaines d'exemple étant déjà remplies du
  lundi au vendredi, le bouton de pré-remplissage n'a rien à proposer et
  l'écran Saisie ne bouge pas.

### 5.2 sexdecies Planification des congés — `src/logic/planning.js`

« Congé AM » existait comme nature de jour, une fois la journée passée. Poser
ses semaines à l'avance, et noter les absences que les familles annoncent,
n'était pas possible. Écran atteint depuis l'accueil.

⚠️ **Ce que dit la convention collective**, et qui fait tout l'intérêt de
l'écran :

- les dates sont fixées **d'un commun accord**, à partir du 1ᵉʳ janvier et
  **au plus tard le 1ᵉʳ mars** de chaque année ;
- à défaut d'accord, l'assistante maternelle qui a **plusieurs employeurs**
  fixe elle-même ses dates : **quatre semaines entre le 1ᵉʳ mai et le
  31 octobre, et une semaine en hiver**, communiquées **par écrit** au plus
  tard le 1ᵉʳ mars.

L'écran compte les semaines posées, les situe dans ces deux fenêtres, rappelle
l'échéance et suit ce qui a été communiqué. **La note imprimable est l'écrit
que la convention demande** : elle rappelle la règle et porte sa date
d'édition, qui fait la preuve.

- ⚠️ **Les jours se comptent en OUVRABLES**, dimanche exclu. C'est l'unité des
  congés payés — 30 jours pour cinq semaines — donc la seule qui se compare aux
  droits acquis (§5.1 septies). Compter en jours calendaires donnerait 35 pour
  cinq semaines et fausserait la comparaison. Quatre semaines d'été font donc
  **24 jours ouvrables**, et c'est ce seuil que l'écran vérifie.
- ⚠️ **Rien n'est écrit dans `saisie`.** Un congé posé est un projet : le
  reporter d'office en nature de jour créerait des lignes de saisie pour des
  dates à venir, et l'application ne touche à la paie que sur choix explicite
  (§5.1). L'écran le dit, et invite à reporter les journées le moment venu.
- ⚠️ **Aucun dépassement n'est annoncé sans droits connus.** Sur une base peu
  remplie, les droits acquis estimés sont faibles ; reprocher un dépassement
  qu'on ne peut pas établir serait pire que se taire.
- **Une période dont la fin précède le début compte pour zéro** et le dit, au
  lieu de rendre un nombre négatif.
- `congesAnnee` est **transitoire** : l'année consultée n'a pas à être figée
  d'une ouverture à l'autre.
- Le type `'famille'` note les vacances qu'une famille annonce, rattachées à
  l'enfant ; le type `'am'` les congés de l'assistante maternelle, qui valent
  pour tous les employeurs.

### 5.2 septdecies Rappels et échéances — `src/logic/rappels.js`

Traite ensemble les constats 15 et 17 de l'audit, parce qu'ils sont le même
sujet : les dates de l'agrément, de l'assurance et des formations sont
précisément ce qu'un rappel doit annoncer, aux côtés des fins de contrat, du
1ᵉʳ mars des congés, de la sauvegarde et des anniversaires. Écran atteint depuis
l'accueil.

Ce module ne détient presque aucune donnée : il **interroge les autres** —
agrément, contrats, veille, planning, entretien, rémunération — et rend une
liste unique triée par urgence. C'est le seul endroit de l'application qui
regarde tout à la fois.

⚠️ **Un rappel n'invente jamais une échéance.** Sans date renseignée, il n'y a
pas de rappel : le premier contrôle de la suite 23 vérifie qu'une base neuve
n'en produit **aucun**. Une alerte fondée sur une date devinée apprendrait à
ignorer les alertes, et la prochaine — celle qui compte — ne serait plus lue.
Même règle que la capacité d'agrément (§5.2 quaterdecies) et que le rappel de
sauvegarde (§5.2 bis). Pour la même raison, la pastille de l'accueil **ne
s'affiche que s'il y a quelque chose à dire**.

⚠️ **Aucun rappel ne modifie quoi que ce soit** — un test compare l'état et le
salaire du mois avant et après. Chacun porte au mieux un chemin vers l'écran où
agir : l'agrément vers les Réglages, la capacité vers la vue journée, une fin de
contrat vers la régularisation.

- **Quatre niveaux** : `depasse`, `urgent` (≤ 15 jours), `bientot` (≤ 90 jours,
  ou ≤ 60 pour une fin de contrat) et `info`. Au-delà, rien : trois mois avant,
  c'est trop tôt pour déranger. L'ordre de la liste est celui de la
  **conséquence** — ce qui expose l'utilisatrice passe avant ce qui l'embête.
- **Les échéances libres** (`state.echeances = [{ id, libelle, date, fait }]`)
  couvrent ce que l'application ne peut pas connaître : formation continue,
  recyclage secourisme, visite médicale. `ECHEANCES_SUGGEREES` les propose d'un
  appui à qui n'en a aucune — les quatre que le métier impose. Cochée « faite »,
  une échéance cesse de déranger sans être perdue : la démarche se refait, la
  date se remet.
- **Elles se modifient sur cet écran même**, d'où leur `ecran: null` : un rappel
  qui renverrait à l'écran où l'on se trouve déjà serait un cul-de-sac.
- **Les anniversaires sont le seul rappel qui fait plaisir**, et le seul de
  niveau `info` : ils ne lèvent pas d'alerte. Deux semaines avant, pas plus.
  ⚠️ **Aucun en mode démo**, comme les mois non soldés (§5.2 septdecies bis) :
  les enfants d'exemple ont de vraies dates de naissance, et six semaines par
  an la démo s'ouvrait sur un rappel — la suite 23 échouait alors selon le
  jour où elle tournait. Ses tests d'anniversaire sortent donc du mode démo
  et éloignent les autres enfants de leur date.

### 5.2 septdecies bis Mois non soldés — `src/logic/impayes.js`

L'application enregistrait déjà les encaissements (`state.paye`, saisis sur la
fiche sous « Suivi du paiement ») et connaissait le jour de paiement convenu
(`en.jourPaiement`, imprimé par le projet de contrat, §5.2 quaterdecies).
**Rien ne rapprochait les deux** : personne ne disait qu'un mois passé n'avait
pas été réglé. C'était le seul risque financier direct que l'application ne
couvrait pas — elle vérifiait l'agrément, l'assurance, la sauvegarde et les
minimums, mais pas si l'argent était arrivé.

```
reste = payBreakdown(enfant, mois).total − paidAmount(enfant, mois)
```

⚠️ **Trois gardes, et ce sont elles le sujet.** Le calcul, lui, tient en une
soustraction.

**1. On ne réclame rien à qui ne note pas ses encaissements**
(`suitLesPaiements` : au moins un montant noté pour cet enfant). Sans cette
garde, une utilisatrice qui ne se sert pas du champ « payé » verrait **tous**
ses mois signalés comme impayés, en permanence. Elle apprendrait à ignorer les
rappels, et le jour où l'un d'eux compte vraiment il ne serait plus lu — la
règle de §5.2 septdecies et de §5.2 bis, appliquée au cas où elle est le plus
tentante à contourner.

**2. On n'invente aucune échéance.** Sans jour de paiement renseigné, le mois
qui vient de s'achever n'est **pas** réclamé : on ne sait pas quand il devait
être réglé, on attend qu'il ait un mois entier de retard. Le projet de contrat
propose « 18 » comme exemple — c'est un exemple, pas une donnée, et il n'a pas
à devenir une échéance dans le dos de l'utilisatrice.

**3. Rien en mode démo.** Les données d'exemple portent de vrais mois non
soldés — c'est ce qui les rend réalistes — mais ce n'est l'argent de personne.
Trois bandeaux rouges à la première ouverture apprendraient tout de suite à
ignorer les rappels. C'est aussi ce qui garde l'invariant du premier contrôle
de la suite 23 : **une base livrée ne produit aucun rappel**.

⚠️ **L'application ne sait pas si l'argent est arrivé**, seulement ce qui a été
noté. Le libellé le dit dans cet ordre — « Notez l'encaissement s'il a été
reçu, sinon relancez les parents ». Accuser des parents à tort sur la foi d'un
champ oublié serait le pire service à rendre, et c'est le risque propre à ce
rappel-ci. **Ne pas inverser les deux propositions.**

Autres points en place :

- **La tolérance est de 0,50 €** (`SEUIL_IMPAYE`), exactement celle qui fait
  déjà afficher « Solde réglé » sur la fiche : une seule définition de
  « soldé » dans l'application. Un trop-perçu n'est pas un impayé — on ne
  rembourse personne ici.
- **Un mois n'est examiné que s'il a été « saisi »** au sens de `recapData` et
  d'`aggAnnee` (§5.9) : des heures y figurent, ou un encaissement y a été noté.
  Encore une définition unique. Le mois en cours n'est jamais réclamé, il n'est
  pas fini.
- **On ne remonte pas au-delà de douze mois** (`MOIS_REGARDES`) : au-delà, ce
  n'est plus un rappel, c'est de la comptabilité.
- **Un rappel par enfant**, pas un par mois — sinon la liste serait noyée. Il
  nomme les mois (trois au plus, puis « et N autres ») et donne le reste total.
  Le plus gros reste passe en tête.
- **Niveau** : `urgent` pour un seul mois de retard, `depasse` dès deux — deux
  mois, ce n'est plus un décalage de calendrier.
- ⚠️ **`_rappel` porte désormais un `etat`**, posé en même temps que l'écran
  quand on suit le rappel. Celui-ci pose `selChild`, `payMonth` (le mois le
  **plus ancien** non soldé, celui par lequel commencer) et
  `ancre: 'suiviPaiement'`. Sans l'ancre, le renvoi tomberait sur une section
  repliée : « Suivi du paiement » l'est par défaut. C'est le même mécanisme que
  le renvoi du cahier de vie vers « Santé & suivi » (§5.2 decies), et
  `basculerSection` oublie déjà l'ancre pour qu'on puisse refermer.
- **Rien n'est modifié** — un test compare l'état et le total du mois avant et
  après.

### 5.2 octodecies Annuler la dernière action — `src/logic/annuler.js`

L'application n'avait aucun retour en arrière. Le cas qui fait mal :
`setDayNature` avec « Congé AM » ou « Férié chômé » écrit chez **tous les
enfants à la fois** et met leurs heures à zéro (`isNatureSansTravail`). Un
appui de travers dans la feuille des natures effaçait donc trois journées
saisies, et il fallait les retrouver et les retaper une par une.

Un bandeau apparaît alors sous l'en-tête : « Mercredi marqué « Congé AM » »
avec un bouton **Annuler**.

⚠️ **Portée volontairement étroite : le domaine `state.saisie`.** Une
annulation restaure une **photo** de l'état d'avant. Si quelque chose d'autre a
écrit entre-temps, la restaurer effacerait ce travail-là — c'est la seule façon
dont cette fonctionnalité pourrait faire perdre des données. La garantie n'est
donc tenable que sur un domaine dont on peut **énumérer tous les écrivains**, et
`state.saisie` n'en a que huit : cinq dans `logic/saisie.js`, deux remises à
vide dans `logic/enfants.js`, la restauration d'une sauvegarde dans
`logic/storage.js`.

⚠️ **Chaque écrivain POUSSE une photo ou OUBLIE la pile. Jamais ni l'un ni
l'autre.**

| Écrivain | |
| --- | --- |
| `setDayNature` | pousse |
| `remplirSemaineHoraires` | pousse |
| `setDay`, `setExtra`, `setHeuresLe` | oublient — une frappe se retape |
| `deleteChild`, `startEmpty`, `repartirZero` | oublient |
| restauration d'une sauvegarde | oublie |

La suite 33 rend la règle exécutoire par un **contrôle statique** :
`logic/saisie.js` doit contenir autant d'appels à `memoriserPourAnnuler` ou
`oublierAnnulation` que d'écritures de `saisie`. Ajouter un sixième écrivain
sans le déclarer fait échouer les tests.

⚠️ **La suppression d'un enfant n'est PAS annulable**, et c'est un choix. Sa
photo devrait couvrir `enfants`, `saisie`, `paye` et `selChild`, dont les
écrivains sont dispersés dans tout le projet — `setEnfant` est appelé depuis des
dizaines d'endroits, et aucune énumération ne tiendrait. La suppression demande
déjà une confirmation qui dit « Cette action est définitive ».

⚠️ **La pile vit HORS de l'état React** (`this._pileAnnuler`), comme le tampon
de saisie numérique (§5.4). Elle n'est donc ni enregistrée, ni emportée par la
sauvegarde `.zip`, et disparaît au rechargement — ce qui est exactement voulu :
on annule ce qu'on vient de faire, pas ce qu'on a fait la semaine dernière. Un
test vérifie qu'aucune trace n'en atteint le `localStorage`.

Autres points en place :

⚠️ **Le bandeau est posé HORS de la zone défilante**, juste au-dessus de la
barre de navigation. La première version le plaçait avec les bandeaux de
veille, en haut du défilement : on marque une nature **après** avoir fait
défiler jusqu'au jour concerné, si bien que la proposition se retrouvait à
plusieurs centaines de pixels au-dessus de l'œil — mesuré à **460 px** — et
qu'on ne la voyait jamais. Une annulation doit être là où l'œil se trouve. La
suite 33 défile de 420 px avant de marquer, puis vérifie que le bouton est
réellement dans la fenêtre : sans ce contrôle, le défaut a existé et les tests
passaient.

- **La proposition ne s'affiche que sur l'écran où l'action a eu lieu**
  (`annulable()` compare `ecran`). Une annulation retrouvée trois écrans plus
  loin ne voudrait plus rien dire, et on ne saurait plus ce qu'elle défait.
  L'écran est passé explicitement, une action pouvant changer d'écran au
  passage.
- **Le libellé dit ce qui sera défait** — « Mercredi marqué « Congé AM » »,
  « 4 jours pré-remplis ». Il utilise le libellé court de `data/natures.js`,
  qui tient sur une ligne.
- **Pile de cinq** (`PILE_MAX`) : deux ou trois maladresses d'affilée, pas un
  historique. Les annulations se dépilent dans l'ordre inverse, ce qui est
  correct puisque rien d'autre n'a pu écrire entre-temps.
- **`_numEdit` est vidé à l'annulation** (§5.4) : sans cela un champ garderait
  à l'écran la valeur qu'on vient de défaire.
- **Aucun montant n'est calculé ici.** Les montants reviennent d'eux-mêmes avec
  les heures — un test le vérifie au centime, sur une base où la déduction des
  absences de §5.1 est activée.
- Il n'y a **pas de « Rétablir »**. Le geste visé est le rattrapage d'une
  fausse manœuvre, pas la navigation dans un historique.

### 5.2 novodecies Le rideau — `src/logic/verrou.js`

L'application détient des allergies, des projets d'accueil individualisés, des
photos d'enfants et des signatures de parents — sur un téléphone qui se prête,
se pose sur une table et se donne à un enfant pour regarder une vidéo. Rien
n'en interdisait la lecture. Un code à quatre chiffres, **désactivé par
défaut**, peut être demandé à l'ouverture.

⚠️ **CE N'EST PAS DU CHIFFREMENT, et les libellés le disent — deux fois.**

Les données restent en clair dans le `localStorage` (§5.2) : qui sait ouvrir
les outils de développement d'un navigateur les lit sans le code. Ce rideau
arrête un regard, pas quelqu'un qui cherche. L'écran de verrouillage porte la
mention, et les Réglages la répètent avant qu'on choisisse un code. Même parti
pris que la signature à l'écran, qui reste un complément de l'exemplaire papier
(§5.2 septies) : **ne pas adoucir ces mentions**, ce serait donner une fausse
sécurité.

⚠️ **Le code ne peut PAS faire perdre de données.** C'est la garantie qui rend
ce rideau acceptable. Un code oublié qui rendrait les données inaccessibles en
ferait une machine à perdre un mois de saisie — l'exact contraire de ce que
§5.2 bis protège. « Code oublié ? » le retire donc, sans toucher à une seule
donnée, et **les Réglages l'annoncent avant même qu'on en choisisse un**. Cela
ne retire aucune sécurité : qui peut appuyer sur ce bouton pouvait déjà lire le
`localStorage`. La suite 37 compare enfants, saisie, paiements, observations et
le salaire du mois, avant et après le retrait.

⚠️ **Aucun compteur d'échecs, aucun blocage temporaire.** Ce serait feindre une
sécurité que ce rideau n'a pas, et finir par enfermer l'utilisatrice dehors
pour rien. Trente essais ratés ne bloquent rien — un test le vérifie.

⚠️ **Verrouillé, `Shell.jsx` ne rend QUE le rideau.** La première version le
posait en surcouche par-dessus les écrans : le contenu restait alors dans le
DOM, et **un lecteur d'écran l'aurait lu à travers** — précisément ce que ce
code doit empêcher. Le test l'a trouvé. Une sortie anticipée règle la question :
rien d'autre n'est rendu.

Autres points en place :

- **Le code n'est pas écrit en clair** (`empreinteCode`). ⚠️ Ce n'est pas une
  fonction de hachage cryptographique et cela ne prétend pas l'être : quatre
  chiffres se retrouvent en dix mille essais, et la suite 37 le **démontre**
  plutôt que de faire semblant. L'empreinte évite seulement que le code
  s'affiche à qui ouvre le stockage par curiosité.
- **`crypto.subtle` n'est pas employé** : il exige un contexte sécurisé, absent
  en HTTP local, et il est asynchrone. Une empreinte qui échouerait à s'établir
  selon l'adresse serait pire que pas d'empreinte — même piège que
  `navigator.share` (§5.2 bis).
- **Le déverrouillage est transitoire.** `deverrouille`, `codeSaisi`,
  `codeErreur`, `codeNouveau` et `codeReglage` sont retirés par
  `saveToStorage` : sans cela le code ne serait demandé qu'une fois dans la vie
  de l'appareil. Seul `codeAcces` est enregistré.
- **Poser un code déverrouille du même geste** : on vient de le choisir, le
  redemander dans la foulée serait absurde.
- Le pavé est fait de vraies cibles nommées (`Chiffre 3`, `Effacer le dernier
  chiffre`), et l'avancement de la frappe est annoncé par `aria-live`
  (§5.8 bis) : quatre pastilles ne disent rien à qui ne les voit pas.

**Ce que ce rideau ne remplace pas** : il ne protège pas contre la perte du
téléphone, seulement contre un regard. La sauvegarde reste la seule protection
des données (§5.2 bis).

### 5.3 Repères de développement — `src/data/reperes.js`

Le statut d'un repère est enregistré sous la clé `` `${catégorie}-${index}` ``.
**Insérer ou retirer un repère au milieu d'une liste décalerait les observations
déjà enregistrées.** Ajouter uniquement en fin de liste.

### 5.4 Saisie numérique — `src/logic/numeric.js`

Les champs de nombre utilisent un tampon hors état React (`this._numEdit`) pour
permettre de taper « 0,5 » sans que le re-render écrase la frappe. Le nettoyage
du tampon est différé (60 ms) : un re-render synchrone pendant le `focusout`
empêche le clavier iOS de s'ouvrir sur le champ suivant. **Ne pas « simplifier »
en champ contrôlé classique.**

### 5.5 Sélecteurs d'heure

Les `<select>` natifs ne s'ouvrent pas sur iPhone quand l'application est lancée
depuis l'écran d'accueil. Ils ont été remplacés par une feuille personnalisée
(`src/screens/TimeSheet.jsx`). **Ne pas revenir à un `<select>`.**

### 5.6 Mise en page mobile

La coquille (`Shell.jsx`) est en `height: 100dvh` avec `max-width: 560px`, une
zone défilante et une barre de navigation en `position: absolute`. Les marges de
sécurité iOS passent par `env(safe-area-inset-*)`. `#root { height: 100% }` dans
`global.css` est nécessaire au bon calcul de la hauteur.

Cette description reste celle de la forme **téléphone**, qui est le défaut sur
un téléphone et le restera. Sur un ordinateur, la coquille s'élargit et la
barre passe sur le côté : voir §5.15.

### 5.6 ter Le défilement, d’un écran à l’autre — `src/logic/defilement.js`

⚠️ **Le défaut.** Tous les écrans partagent UNE zone défilante (`.om-screen`,
§5.6). React garde ce nœud, donc `scrollTop` survivait au changement d’écran
et se faisait simplement rogner par la hauteur du nouveau contenu. Mesuré :

| geste | on atterrissait à |
| --- | --- |
| accueil descendu à 897 px → Saisie | **723 px**, au milieu |
| Réglages descendu à 2000 px → accueil | **897 px**, son maximum, donc tout en bas |

On n’arrivait jamais en haut d’un écran qu’on ouvrait, et l’application
donnait l’impression d’avoir perdu sa place.

⚠️ **Ce qui est remis à zéro, et ce qui ne l’est PAS.** C’est la moitié
difficile. Un changement d’écran remet en haut ; mais plusieurs gestes
changent l’état SANS changer de page, et garder la position y est ce qu’on
attend — on compare deux états du même écran :

- changer d’enfant sur Saisie, changer de semaine ou de mois ;
- déplier une section ;
- taper une heure — une remise à zéro ferait sauter la page à chaque frappe.

`CLES_NOUVELLE_PAGE` ne contient donc que `screen` et **`obsTab`** : les trois
sous-onglets d’Observations sont des écrans à part entière (§5.2 quater,
§5.2 undecies), pas des variantes du même contenu. Ne pas « simplifier » en
remettant à zéro à chaque mise à jour de l’état.

⚠️ **Deux comportements du navigateur à ne pas prendre pour des défauts**, et
que la suite 38 a d’abord signalés à tort :

- quand une section s’ouvre au-dessus de la position courante, le navigateur
  ajuste lui-même `scrollTop` pour que le contenu visible ne bouge pas
  (*scroll anchoring*). Exiger un `scrollTop` identique ferait échouer la
  suite sur une aide du navigateur ;
- donner le focus à un champ le fait défiler jusqu’à être visible. C’est
  voulu : on doit voir ce qu’on tape.

La suite mesure donc ce qui compte — **on ne repart pas du haut, et ce qu’on
vient de toucher reste à l’écran** — et non une égalité de pixels.
### 5.6 bis La mise en page tient quand le texte grossit

Tout est en pixels fixes (§5.6). Une utilisatrice qui agrandit le texte de son
navigateur ne doit pas perdre l'application pour autant.

⚠️ **Comment le zoom se mesure.** Un zoom de navigateur réduit la largeur en
pixels CSS : 200 % sur un écran de 390 px donne une mise en page de **195 px**.
On mesure donc à largeur réduite — ce n'est pas une approximation, c'est très
exactement ce que voit le moteur de rendu. La suite 36 passe quatre largeurs :
390 (référence), 320 (petit téléphone), 260 (zoom 150 %) et 195 (zoom 200 %).

⚠️ **Deux casses trouvées et corrigées.**

**1. La barre de navigation débordait.** Six onglets, et « Observations » ne
tient sur aucune largeur lisible. Chaque onglet était `flex:1` sans
`min-width:0` : un élément flex ne descend jamais sous la largeur de son texte,
donc la barre sortait du cadre et le sixième onglet était coupé — la
**navigation**, ce qu'il faut préserver en dernier. Les onglets rétrécissent
désormais, les libellés se tronquent, puis s'effacent sous 300 px
(`.om-nav-label` dans `styles/global.css`).

⚠️ **Les onglets se dimensionnent sur leur CONTENU** (`flex: 1 1 auto`), pas à
parts égales. Régression vécue : mis à `flex: 1` — base nulle —, les six
faisaient exactement 60 px, et « Observations », qui en demande 66, se faisait
tronquer en « Observati… » **dès la largeur de référence**. Ils gardent leur
faculté de rétrécir (`min-width: 0`) quand la place manque vraiment. La
suite 36 vérifie de 320 à 430 px qu’aucun libellé affiché n’est coupé.

⚠️ **Effacer un libellé rendrait la barre muette** si le nom accessible en
dépendait. Chaque onglet porte donc un `aria-label` — **identique au texte
visible**, seul cas où poser un `aria-label` sur un élément qui a du texte est
correct (§5.8 bis). La suite vérifie les six noms à chaque largeur.

**2. La ligne d'un jour de Saisie écrasait la pastille de nature.** Pastille du
jour + nature + champ + unité : à 195 px la nature était réduite à quelques
pixels et le champ passait par-dessus. La ligne passe maintenant à la ligne
(`flexWrap` + une base de 96 px sur la nature). Aucun effet au-dessus de
~300 px : il y a la place, donc rien ne bouge.

**3. Les mots longs se coupent** (`overflow-wrap: break-word` sur `body`).
« Régularisation », « Observations » dépassaient leur conteneur et se faisaient
rogner par la carte qui les porte : le texte devenait illisible sans que rien
ne le signale. Sans effet à largeur normale, où aucun mot ne déborde.

⚠️ **Où la barre est placée, et pourquoi.** Le contrôle est **strict jusqu'à
260 px** — WCAG 1.4.10 se juge à 320 px, l'application y est propre. À 195 px,
au-delà donc de ce qu'exige la norme, **cinq** libellés dépassent leur boîte de
deux à cinq pixels : les trois prénoms de l'accueil et deux libellés des
Réglages, dans des rangées « nom + valeur » qui n'ont plus la place. Les faire
toutes passer à la ligne demanderait de retoucher des dizaines de rangées, au
risque de déplacer la mise en page normale. Le chiffre est donc **borné et
inscrit**, comme les écarts voulus de la suite 9 : le contrôle tombe dès qu'il
en apparaît un sixième.

⚠️ **Mesurer les boîtes ne suffit pas.** Le premier état de la suite 36 ne
regardait que les rectangles : elle ne voyait donc pas les libellés de
navigation, dont le TEXTE débordait d'une boîte qui, elle, restait dans le
cadre. Vérifié en retirant le correctif : la suite passait quand même. Elle
compare maintenant aussi `scrollWidth` à `clientWidth`.

⚠️ **Les polices s'attendent avant de mesurer** (`document.fonts.ready`).
Mesurées trop tôt, les largeurs de texte sont fausses et le compte varie d'une
exécution à l'autre — il annonçait onze débordements au lieu de cinq.

**Ce qui n'est pas traité** : iOS n'applique pas le réglage système de taille de
texte aux pages web. Le seul levier de l'utilisatrice y est le zoom par site de
Safari (le bouton « Aa »), qui agit sur les pixels — donc exactement ce qui est
mesuré ici.

### 5.6 quater Un seul motif de section repliable — `src/screens/Section.jsx`

Trois écrans repliaient des sections, chacun avec son balisage. Mesuré :

| | en-tête | chevron |
| --- | --- | --- |
| Fiche (9 sections) | 30–39 px | 26×26, dans une pastille |
| Guide (16 sections) | 47–65 px | **11×18, nu** |
| Observations (3 catégories) | 46 px | 14×20, nu |

Le même geste avait trois habillages, et onze pixels de chevron ne disent pas
qu’on peut déplier. `SectionRepliable` est désormais le seul en-tête.

⚠️ **Ce qui est unifié : la GÉOMÉTRIE, pas les couleurs.** Chevron dans une
pastille de 26 px, même écart, même traitement du résumé. Les teintes restent
propres à chaque écran — les catégories d’observations portent les leurs, et
§5.8 veut qu’une couleur se juge devant son fond.

⚠️ **Le résumé tient sur UNE ligne, coupée si besoin.** Sans cela, replier ne
dégage pas de la place : ça cache l’information tout en gardant la hauteur
(§5.2 decies). Le Guide laissait le sien s’enrouler sur deux ou trois lignes.

⚠️ **Les en-têtes de la fiche RESTENT à 30 px, et c’est un arbitrage.** Les
porter à 44 px — la cible recommandée par Apple — coûterait 126 px sur neuf
sections, pour **39 px de marge** seulement sous le budget de la suite 8
(2493 px pour 2532 admis). Ce serait défaire §5.2 decies, dont tout le propos
était de réduire cette fiche de 4339 à 2493 px. La rangée entière est
cliquable sur 310 px de large, et WCAG 2.5.8 demande 24 px : le seuil est
tenu. Ne pas « améliorer » cela sans regarder d’abord le budget.

⚠️ **La pastille coûte 25 px au Guide**, mesuré : 1996 → 2021 px sur seize
sections, soit 1,3 %. Le chevron plus large fait parfois passer un titre sur
deux lignes, mais le résumé ramené à une ligne compense presque tout.

- **`aria-expanded` sur chaque en-tête.** Sans lui, un lecteur d’écran annonce
  « bouton » sans jamais dire « replié » (§5.8 bis).
- Le composant vit dans `src/screens/` sans être un écran, comme `Dessin.jsx`
  et `BottomNav.jsx` : c’est le dossier des composants d’affichage.
### 5.6 quinquies Déplier amène la section sous les yeux

⚠️ **Le défaut mesuré.** Déplier « Suivi du paiement » ne faisait sauter la
page d’aucun pixel — c’est bien —, mais l’en-tête restait à **691 px sur
844**. Le contenu révélé naissait sous la ligne de flottaison, et il fallait
aller le chercher. On déplie pour voir, pas pour chercher.

⚠️ **Et l’inverse compte autant : une section qui laisse déjà assez de place
sous elle ne doit PAS bouger.** Faire glisser la page à chaque bascule serait
pire que le défaut corrigé.

`SEUIL_SECTION` vaut **0,6**, et il est mesuré, pas choisi. Sur 844 px de
haut :

| en-tête à | contenu visible dessous | |
| --- | --- | --- |
| 321 px | 523 px | on ne bouge pas |
| 461 px | 383 px | on ne bouge pas |
| 711 px | 133 px | on remonte à 16 px |

⚠️ **Le cadrage est appelé APRÈS le rendu**, par le rappel de `setState` :
avant, la section est encore repliée et sa hauteur n’est pas celle qu’on veut
cadrer. Et **seulement à l’ouverture** — replier ne montre rien.

- **L’écriture reste dans la logique**, pas dans les écrans : ceux-ci n’ont ni
  état local ni effet (§4). Le composant se contente de porter
  `data-section`, qui permet de le retrouver dans le DOM.
- **Le glissement respecte `prefers-reduced-motion`** : doux par défaut,
  instantané pour qui a demandé moins de mouvement.
### 5.6 sexies Les Réglages en sections repliables — `src/logic/sections.js`

L'écran faisait **5 684 px** de défilement : le thème de saison commençait à
4 626 px, au sixième écran. C'était le mal de la fiche enfant avant §5.2 decies,
et il a reçu le même remède. Dix sections se replient derrière un résumé d'une
ligne : **1 608 px** par défaut, soit 72 % de moins. La suite 43 garde ce budget
sous deux hauteurs de téléphone.

- **Seule « Sauvegarde de mes données » est ouverte au départ.** C'est la seule
  protection des données (§5.2 bis) : le geste ne doit pas demander de chercher.
  La carte du prénom, en tête, n'est pas repliable — elle tient en quelques lignes.
- ⚠️ **Un rappel qui mène ici ouvre SA section** : il porte une ancre
  `reglages-<clé>` (agrément et assurance → identité, entretien → indemnités,
  taux → rémunération, sauvegarde et stockage → sauvegarde), `reglageOuvert`
  la respecte, et la section vient sous les yeux une fois l'écran rendu
  (`montrerSection`, §5.6 quinquies). Sans cela, « Agrément bientôt échu »
  tombait sur un bloc replié. Refermer la section oublie l'ancre.
- ⚠️ **Replier ne fait pas taire un avertissement.** Le résumé porte « ⚠ sous le
  minimum » ou « ⚠ barèmes à revoir », en encre d'alerte `#8C2F1C` (§5.8). Un
  bloc replié qui cacherait une alerte serait pire que l'ancien écran trop long.
- **L'état est enregistré** (`state.reglagesSections`, ajouté par migration) :
  l'écran reste arrangé comme on l'a laissé. Les clés de `SECTIONS_REGLAGES`
  sont enregistrées — ne pas les renommer, ajouter en fin de liste.
- Les résumés vivent dans `view/parts/reglagesSections.js`, les en-têtes
  réutilisent `SectionRepliable` (§5.6 quater) avec la géométrie commune.
- ⚠️ **Les suites qui lisent le CONTENU des Réglages ouvrent tout**
  (`REGLAGES_OUVERTS`, `tests/lib/app.mjs`). Sans cela, un contrôle de
  contraste ou d'accessibilité passerait en ne mesurant plus que des en-têtes.
  Les suites 24 et 34 mesurent EN PLUS l'écran replié, tel qu'on le voit. La
  suite 9 trouve ainsi le même texte qu'avant, sections ouvertes.

### 5.7 Exports Office

`src/lib/zip.js` et `src/lib/ooxml.js` fabriquent les `.xlsx` / `.docx` à la
main (ZIP sans compression + XML). Ne pas remplacer par une bibliothèque sans
raison, cela réintroduirait une dépendance.

**La suite 28 les couvre désormais**, et elle a été écrite parce qu'ils ne
l'étaient pas : les scripts qui comparaient les fichiers octet pour octet à
ceux de l'export d'origine avaient quitté le dépôt avec la conversion (§7), et
rien ne les avait remplacés.

⚠️ **Elle a trouvé un défaut réel, corrigé du même coup : `xmlEsc` laissait
passer les caractères de contrôle.** XML 1.0 les interdit — sauf tabulation,
saut de ligne et retour chariot. Un seul suffisait à rendre le document
impossible à analyser, et **Excel comme Word refusent alors le fichier sans
dire pourquoi**. Ils n'arrivent pas au clavier, mais un copier-coller depuis un
PDF ou un courriel en produit : il suffisait d'un champ de fiche enfant collé
pour que l'export devienne inouvrable. Ils sont maintenant retirés.

⚠️ **Ce que la suite ne peut pas faire : ouvrir le fichier dans Excel.** Elle
fait la chose la plus proche, et cela attrape l'essentiel de ce qui casse un
document OOXML :

1. **chaque partie XML est analysée** par le navigateur — un document mal formé
   est refusé net ;
2. **chaque relation pointe vers une partie qui existe** — une cible manquante
   est la panne classique, et elle est invisible à l'œil ;
3. **chaque `Override` de `[Content_Types].xml` désigne une partie réelle** ;
4. **les valeurs se retrouvent dans la feuille** : le total dû de l'année y est
   comparé à celui que calcule `recapData`.

Elle vérifie aussi les limites d'Excel qu'on ne voit pas venir : un nom de
feuille de plus de 31 caractères ou contenant `[ ] : * ? / \` fait refuser le
classeur. Et un texte hostile — esperluette, chevrons, guillemets, apostrophe,
caractère de contrôle — est passé dans les deux formats, chaque partie étant
réanalysée ensuite.

Deux constats sans gravité, laissés tels quels : l'**apostrophe n'est pas
échappée**, et n'a pas à l'être puisque tous les attributs produits sont
délimités par des guillemets droits ; le **nom du fichier Word remplace les
accents par des soulignés** (« Léa Moreau » donne « L_a_Moreau »), ce qui n'est
pas joli mais reste identifiable.

### 5.8 Contraste des textes — le seuil AA

Constat 18 de l'audit. Deux gris portaient du texte à **2,15:1** et **2,98:1**,
très en dessous des 4,5:1 que demande le niveau AA pour du texte de taille
ordinaire. Sur un téléphone en plein soleil, ce n'est pas une question de
conformité : c'est du texte qu'on ne lit pas — et l'application affiche des
montants qui servent à déclarer de vraies rémunérations.

La mesure a montré bien plus large que les deux gris : **20 écrans sur 21**
portaient au moins un texte sous le seuil, et 53 couples encre/fond distincts.
La cause principale n'était pas les gris mais le **texte blanc sur les aplats
pastel** — blanc sur le jaune d'une pastille enfant vaut 1,83:1.

⚠️ **Les teintes n'ont pas bougé.** Assombrir les aplats jusqu'au seuil aurait
dénaturé l'application : le jaune `#EBB84D` serait devenu `#8F702F`, un brun.
Quatre règles ont été appliquées à la place, dans cet ordre.

**1. Une seule encre grise, `#6B6580`.** Les six gris de texte (`#9892AE`,
`#B3AEC2`, `#7C77A0`, `#8C86A8`, `#C0BBCF`, `#A7A2B8`, `#C8C3D6`) devaient tous
être assombris jusqu'à la même valeur pour passer : ramenés au seuil, ils
devenaient indiscernables. Mieux vaut une encre que six presque identiques. La
hiérarchie est portée par la taille, la graisse, la casse et l'interlettrage,
comme elle l'était déjà. `#6B6580` est **le plus clair** des gris de cette
teinte qui passe sur **tous** les fonds clairs de l'application (pire cas 4,54:1
sur `#E3EBE2`) : l'assombrissement est celui que le seuil impose, pas un de
plus.

**2. Sur un aplat pastel, l'encre passe au foncé — `#221F33`.** Les grandes
cartes en dégradé, l'écran de bienvenue et les pastilles enfants gardent leur
couleur exacte et reçoivent une encre sombre. C'est ce qui préserve le mieux
l'application, et c'est aussi la seule voie possible pour les pastilles :
⚠️ **les couleurs des enfants sont des DONNÉES** (`enfant.colors`), propres à
chaque enfant et déjà enregistrées — on ne peut pas les changer. `#221F33` est
la seule encre qui passe sur les quinze aplats de la palette, y compris
l'indigo `#7C83DB`, le plus sombre (4,67:1).

**3. Les BOUTONS gardent l'encre blanche, leur aplat s'assombrit.** Du blanc sur
une couleur est l'idiome d'une action : c'est le seul endroit où l'aplat bouge,
et seulement autant qu'il faut, à teinte constante — `#5FA98C` → `#48806A`,
`#3FA37B` → `#338464`, `#7C83DB` → `#696FBA`. Ces couleurs restent inchangées
partout où elles servent d'arrêt de dégradé.

⚠️ **4. L'opacité ne s'applique plus à du texte.** C'était le piège le plus
sournois : `opacity:.9` sur un sous-titre de carte le faisait tomber de 4,67:1 à
4,08:1, et rien ne le disait. Trente occurrences retirées. Deux conséquences à
ne pas défaire :

- la **pastille enfant non sélectionnée** était atténuée à 45 %, ce qui rendait
  ses initiales illisibles ; la sélection se marque par l'anneau, les autres
  pastilles restent lisibles (`filter:saturate(.55)` remplace l'opacité) ;
- la **ligne d'un mois vide** du récap annuel était à 50 % ; elle porte
  maintenant un fond `#FBFAFE`, et les « — » des trois colonnes disaient déjà
  que le mois est vide.

**La suite 24 mesure tout cela dans le navigateur, pas dans le code source**, sur
vingt-cinq surfaces — les surcouches comprises : choix de la semaine, feuille de
signature, écran d'ouverture, saisie du registre. Deux restent hors de portée
d'un test et sont à vérifier à la main si on y touche : la visionneuse de
photos, qui demande une image dans IndexedDB, et le garde-fou de rendu, qui
demande une erreur de rendu.
Une couleur ne se juge que devant son fond, et le fond vient souvent d'un
ancêtre, parfois translucide, souvent en dégradé. Deux angles morts sont traités
et vérifiés par des témoins : `backgroundColor` renvoie « transparent » sur un
dégradé (on relève les arrêts et on retient le pire), et **les emoji n'obéissent
pas à `color`** — mesurer le contraste d'un 🦊 n'a aucun sens.

⚠️ **Conséquence sur la suite 9**, à lire avant de la « réparer » : la couleur
d'un texte a changé sur tous les écrans sans en déplacer un seul, donc le relevé
de pixels annonce 1 à 5 % d'écart partout. Le garder comme critère aurait obligé
à inscrire les vingt-deux écrans dans `ECARTS_VOULUS`, et un écran inscrit n'est
plus vérifié du tout. **Le critère est désormais le texte affiché, mot pour
mot** — il s'applique aux vingt-deux écrans au lieu de dix, et le pourcentage de
pixels reste affiché à titre indicatif. Une comparaison de la géométrie des
blocs a été essayée puis abandonnée : elle mesure le DOM et non la mise en page.

### 5.8 bis Ce qui est cliquable doit être atteignable — `src/lib/a11y.js`

§5.8 a mis les couleurs au seuil AA et s'est arrêté là. Le pendant manquait, et
il était plus grave. L'application était bâtie en `<div onClick>` : **un seul
`<button>` existait dans tout le projet**, et il vivait dans le garde-fou de
rendu. Mesuré avant correction, sur 22 écrans :

| | |
| --- | --- |
| cibles cliquables | **370** |
| annoncées comme telles par un lecteur d'écran | **0** |
| atteignables au clavier | **0** |
| sans aucun nom — chevrons, flèches de retour, croix | **37** |

Une application qui affiche des montants à déclarer doit être utilisable par
une professionnelle malvoyante. Sous VoiceOver, ces cibles étaient lues comme
du texte ordinaire, sans dire qu'on pouvait agir dessus ; les trente-sept
autres n'étaient pas lues du tout.

⚠️ **`clic()` ne change AUCUN style.** Il ne pose que des attributs — `role`,
`tabIndex`, `aria-label` — et un gestionnaire de clavier. C'est ce qui a permis
d'en équiper 189 sites d'un coup sans déplacer un pixel : la suite 9 trouve
toujours les dix écrans de référence au texte identique, et la suite 24 ne
relève aucune encre fautive.

```jsx
<div {...clic(v.prevWeek, 'Semaine précédente')} style={…}>
```

⚠️ **Un `onClick` absent ne donne pas de bouton.** Plusieurs cibles ne sont
cliquables que sous condition — un rappel n'a pas toujours d'écran où aller
(§5.2 septdecies). Leur donner un rôle et un arrêt de tabulation annoncerait
une action qui n'existe pas.

⚠️ **`aria-label` n'est à donner qu'aux cibles à pictogramme seul.** Sur un
élément qui porte déjà son texte, il le **remplace** : on dirait alors autre
chose que ce qui est écrit à l'écran. Seuls neuf motifs distincts en avaient
besoin, retrouvés par leur empreinte SVG.

⚠️ **Les cibles répétées portent des noms distincts.** « Ouvrir la fiche »
trois fois de suite ne dit pas laquelle : le nom porte celui de l'enfant, et
les sept lignes d'horaires nomment leur jour et leur borne. Ces libellés sont
construits dans `view/parts/`, pas dans le JSX — les écrans restent sans
logique.

⚠️ **Un fond de surcouche n'est pas un bouton** (`fondSurcouche`). Il ferme au
doigt, mais il est `aria-hidden` et hors tabulation : ce serait sinon un arrêt
muet, et un lecteur d'écran annoncerait un « bouton » qui n'est qu'une zone
vide. La fermeture au clavier passe par la croix de la feuille, qui est un vrai
bouton et porte désormais un nom.

- **La bascule des Réglages porte `role="switch"` et `aria-checked`** : une
  bascule n'est pas un bouton, elle a un état, et il faut l'annoncer.
- **Le focus se voit** — anneau de 3 px en `#48806A` sur `:focus-visible`, dans
  `styles/global.css`. Sans lui, rendre les cibles atteignables au clavier ne
  servirait à rien : on tabulerait à l'aveugle. `:focus-visible` ne se déclenche
  qu'au clavier, donc rien ne change au doigt ni à la souris.
- **Entrée et Espace déclenchent**, comme sur un vrai `<button>`, et l'Espace
  ne fait pas défiler la page sous le doigt (`preventDefault`).

**La suite 34 mesure tout cela dans le navigateur**, pas dans le code source —
même principe que la suite 24 pour le contraste. Sur 23 écrans, surcouches et
sections dépliées comprises : 425 cibles, chacune annoncée, nommée, atteignable
et sans champ imbriqué.

⚠️ **Comment une cible est reconnue : par `cursor: pointer`.** C'est la
convention du projet, tenue partout, et la seule marque observable depuis le
DOM — React n'expose pas ses gestionnaires. Un contrôle vérifie donc en plus
qu'aucun écran n'a **zéro** cible : un changement de convention ferait
autrement passer la suite pour une réussite alors qu'elle ne mesurerait plus
rien.

⚠️ **Deux états ne se rétablissent pas depuis les données enregistrées** et
demandent un clic dans le test : `natureSheetOpen` (feuille des natures) — à la
différence de `pickerOpen`, qui lui est rétabli. Et **les sélecteurs d'heure
n'existent que pour les jours d'accueil ouverts** : la suite en ouvre les sept,
sans quoi elle n'en mesurerait que cinq et croirait avoir tout vu.

Ce qui reste hors de portée, à vérifier à la main : l'annonce réelle par
VoiceOver sur un iPhone, et l'ordre de tabulation perçu.

### 5.9 Vue « année » de l'accueil — `aggAnnee` dans `src/logic/paie.js`

Constat 20 de l'audit. Le sélecteur Semaine / Mois / Année de l'accueil
affichait, pour « année », le mois courant **multiplié par douze**, sous le
titre « Total à verser cette année ». Sur les données d'exemple, cela donnait
**28 068 €** pour une année réelle de **6 534 €**.

Le titre présentait donc une projection comme un fait, et la projection était
fausse de plusieurs façons à la fois :

- elle **ignorait les données des autres mois**, que l'application détient
  pourtant — `recapData` les additionne déjà pour le Récap annuel ;
- elle multipliait par douze les **heures en plus** d'un mois inhabituel ;
- elle comptait `salaireFixe` douze fois **sans égard pour les dates du
  contrat**, donc sans la proratisation des mois incomplets (§5.1 ter) : un
  contrat démarré en juin affichait une année pleine.

```
année = somme des payBreakdown des mois RÉELLEMENT saisis
```

- ⚠️ **Un mois est « saisi » au même sens que dans `recapData`** : des heures y
  figurent, ou un encaissement y a été noté. Une seule définition dans toute
  l'application — sans quoi l'accueil et le Récap annuel ne diraient pas le même
  nombre. La suite 25 vérifie leur concordance **au centime, enfant par
  enfant** ; c'est son contrôle central.
- **Passer par `payBreakdown` mois par mois fait hériter de tout le reste** :
  la proratisation, les natures de jours, les heures en plus, la majoration.
  Rien n'est recalculé à part.
- **Le nombre de mois comptés est affiché** (« 2026 · 3 mois saisis ») : sans
  lui, le total n'est pas interprétable — on ne sait pas s'il couvre deux mois
  ou dix. Le titre dit « Total à verser **depuis janvier** » et non « cette
  année », et la note précise que **les mois à venir ne sont pas projetés**.
- **Une année sans rien de saisi le dit** et renvoie vers Saisie, plutôt
  d'afficher 0 € sans explication.
- `periodNatureCounts` suit la même portée : sur « année » elle balaie les douze
  mois, sans quoi l'accueil annoncerait les absences d'un seul mois à côté du
  salaire de l'année entière.

`aggPeriod` reste le seul point d'entrée de l'accueil, et n'est utilisé que par
lui : **aucun montant déclaré ne dépend de ce calcul** — Pajemploi est mensuel,
le Récap annuel passe par `recapData`.

### 5.10 Hors ligne — `public/sw.js`, `public/manifest.webmanifest`

Constat 19 de l'audit. L'application ne fait aucun appel réseau une fois
chargée — polices embarquées, aucune bibliothèque distante — mais il en fallait
tout de même pour l'**ouvrir**. Sans signal, l'assistante maternelle ne pouvait
pas consulter ses heures : la promesse « tout est local » n'était pas tenue
jusqu'au bout, et la documentation annonçait un fonctionnement hors ligne qui
n'existait pas.

⚠️ **Un service worker mal conçu serait grave ici.** Servir indéfiniment une
ancienne version d'une application qui calcule des rémunérations, c'est laisser
déclarer avec un barème périmé (§5.1 quater). Deux règles l'évitent, et **elles
ne doivent pas être inversées** :

1. **`index.html` : le RÉSEAU d'abord.** C'est lui qui nomme les fichiers de
   l'application. Tant qu'il y a du réseau, on prend le plus récent, donc on
   charge toujours la dernière version publiée. Le cache ne sert qu'en cas
   d'échec. La suite 25 vérifie que la page principale repasse bien par le
   réseau à chaque ouverture.
2. **`/assets/…` : le CACHE d'abord.** Ces fichiers portent une empreinte dans
   leur nom (`index-C9ggxypL.js`) : à nom égal, contenu égal. Les servir depuis
   le cache est sans risque, et c'est ce qui rend l'ouverture immédiate.

Autrement dit : **le cache accélère et dépanne, il ne décide jamais de la
version.** Une mise en ligne est prise dès le premier chargement avec du réseau,
sans rien demander à l'utilisatrice (`skipWaiting` + `clients.claim`).

⚠️ **« Réseau d'abord » doit vraiment atteindre le réseau.** La première
version appelait `fetch(req)` tout court — qui consulte d'abord le **cache
HTTP du navigateur**. Un `index.html` périmé pouvait donc être rendu, nommer
d'anciens fichiers `/assets/…`, eux-mêmes servis depuis le cache du service
worker puisqu'ils sont en « cache d'abord » : **les deux règles se
combinaient pour faire tourner un ancien programme, en silence et sans limite
de temps** — exactement ce que ces règles sont censées empêcher. Le défaut
s'est manifesté sur une prévisualisation d'éditeur, qui ne pose aucun en-tête
de cache et laisse donc le navigateur décider. `reseauDAbord` force désormais
la revalidation (`cache: 'no-cache'`), et la suite 25 vérifie statiquement que
les deux règles ne sont pas inversées. La requête est reconstruite plutôt que
rejouée : une requête de navigation ne se refait pas telle quelle avec
d'autres options.

⚠️ **Le symptôme à reconnaître** : une évolution ancienne est visible, une
récente ne l'est pas, sans aucune erreur en console. Ce n'est alors pas le
code qu'il faut chercher. Le remède côté utilisatrice est une fenêtre privée
ou « vider les données du site » ; le remède côté projet est de changer
`VERSION` (passée à `doudou-v2` à cette occasion).
- ⚠️ **Rien de ce que l'application enregistre ne passe par le cache du service
  worker.** Les heures, les contrats et les photos vivent dans `localStorage` et
  IndexedDB (§5.2, §5.2 quinquies) ; `sw.js` ne met en cache que les fichiers du
  programme. Vider ce cache ne perd aucune donnée — c'est aussi pourquoi il ne
  dispense pas des sauvegardes (§5.2 bis).
- **Changer `VERSION` dans `sw.js` met au rebut tous les caches précédents.**
  C'est le geste à faire si un fichier de programme devait être invalidé de
  force.
- **Le service worker n'est enregistré qu'en production** (`import.meta.env.PROD`
  dans `main.jsx`) : en développement il masquerait le rechargement à chaud. Son
  échec est **sans conséquence** — l'application fonctionne exactement pareil,
  elle demande simplement du réseau pour s'ouvrir. D'où le `catch` silencieux :
  il n'y a rien à dire à l'utilisatrice.
- **Le manifeste** permet l'ajout à l'écran d'accueil en mode autonome, ce qui
  compte doublement sur iOS : c'est la seule façon d'échapper à la purge du
  stockage après sept jours d'inactivité (§5.2 bis). `short_name` est
  « Doudou », qui tient sous une icône.
- L'icône livrée fait 384 × 384 et le manifeste le déclare tel quel, sans
  `maskable` : l'image n'a pas la marge de sécurité qu'exige ce mode, et
  l'annoncer la ferait rogner.

### 5.11 Le guide — `src/data/guide.js`, `src/logic/guide.js`

Seize sections repliables qui expliquent, en mots simples, ce que
l'application calcule, ce que la loi et la convention prévoient, et ce dont
l'utilisatrice reste responsable. Atteint depuis le **bas des Réglages**,
après « Repartir de zéro » : un endroit qu'on trouve quand on le cherche et qui
ne s'impose pas à chaque ouverture.

⚠️ **Aucun montant n'est écrit dans le contenu.** Les chiffres légaux
apparaissent sous forme de repères entre accolades — `{smicBrut}`,
`{entretien9h}`, `{deductionJour}` — que `view/parts/guide.js` remplace par les
valeurs que l'application **utilise réellement pour calculer**. Même principe
que les repères `{enfant}` / `{parent}` des autorisations (§5.2 duodecies).

La raison n'est pas l'élégance : un guide qui recopierait les chiffres
deviendrait faux à la première revalorisation, et il vaudrait alors **moins que
rien** — il ferait croire à un montant périmé, avec l'autorité d'un document
d'explication. Une entrée de plus dans `data/baremes.js` (§5.1 quater) met le
guide à jour sans qu'on y touche.

**La suite 26 rend cette règle exécutoire, par deux contrôles qui se
complètent :**

1. **`src/data/guide.js` ne contient aucun symbole `€`** — contrôle statique sur
   le fichier. Rien ne peut y être recopié par construction.
2. **Chaque montant affiché égale ce que l'application calcule** — le SMIC, le
   plancher légal, les deux minimums, le minimum garanti, l'indemnité
   d'entretien de référence, le SMIC fiscal, la déduction par journée.

Un troisième contrôle attrape les fautes de frappe : **aucun repère entre
accolades ne doit subsister** dans l'écran rendu. Un repère mal orthographié
reste visible tel quel, ce qui est voulu — mieux vaut un `{smicBrut}` qui saute
aux yeux qu'un trou silencieux — mais il ne doit jamais atteindre
l'utilisatrice.

⚠️ **Le seuil de 45 h fait exception**, et c'est instructif : il est écrit en
dur dans `weekExtra` (`logic/paie.js`) et n'y est pas une constante nommée. On
ne touche pas au cœur de la paie pour un libellé — la suite 26 vérifie donc le
**comportement** en mesurant une semaine de 46 h sur un contrat de 35 h, et une
de 45 h pile. C'est mieux qu'une constante partagée : si la règle changeait, le
test tomberait.

Règles d'écriture, à tenir si on ajoute une section :

- **on s'adresse à l'utilisatrice**, « vous », jamais à la troisième personne ;
- **une idée par phrase**, le chiffre d'abord, l'explication ensuite ;
- **aucun mot de métier sans sa traduction** dans la même phrase ;
- **rien n'est présenté comme certain quand c'est une estimation** — c'est la
  règle de toute l'application, et un guide est justement l'endroit où on serait
  le plus tenté d'y déroger.

La suite 26 vérifie aussi que le guide **ne surpromet pas** : que Pajemploi fait
foi, que les montants sont des estimations, que tout peut être perdu et que
personne ne peut le restituer, que le contrat prime sur la convention, que
l'exemplaire papier protège, que le guide n'est pas un texte de référence.
Ajouter une section ne doit pas diluer ces phrases.

- **Une seule section est ouverte au départ**, et chaque section repliée montre
  un résumé d'une ligne — même raison que la fiche enfant (§5.2 decies) : sans
  résumé, replier cacherait l'information au lieu de dégager de la place.
- `state.guideSections` est **enregistré** : le guide reste arrangé comme on
  l'a laissé.
- Les clés de section sont enregistrées : **ne pas les renommer** sans
  migration, ajouter une section en fin de liste.
- Les mentions légales citées sont vérifiées une par une par la suite 26 :
  IDCC 3239, art. 80 sexies du CGI, décret n° 2021-1131, eIDAS art. 25,
  art. 1367 du code civil, art. D. 423-9 du CASF, art. L. 3141-3 du code du
  travail. **Retirer une citation demande de retirer son contrôle** — donc de
  le faire exprès.

### 5.12 Thèmes de saison — `src/data/themes.js`, `src/logic/themes.js`

L'application prend l'air de la saison : Noël, les vacances d'hiver, le
carnaval, Pâques, l'été, la rentrée, Halloween. Le réglage par défaut est
`auto` — le thème suit la date — et les Réglages permettent d'en fixer un si la
saison ne convient pas, ou de revenir à l'aspect habituel.

⚠️ **Ce qu'un thème change, et ce qu'il ne change JAMAIS.** Il ne fournit que
des **fonds** et du **décor** : la teinte du fond de l'application, celle des
pistes en creux, celle de l'écran d'ouverture, un petit motif de quatre
pictogrammes, deux ou trois messages de saison, un bandeau discret sur
l'accueil. Il ne touche pas :

- aux **encres** (§5.8) — un texte reste lisible en décembre comme en juin ;
- aux **couleurs de sens** : rouge = alerte, vert = à jour, orange = à
  vérifier. Un thème qui repeindrait une alerte en vert serait dangereux ;
- aux **pastilles des enfants**, qui sont des données (§5.2 quinquies) ;
- à **aucun montant**.

**Trois contrôles rendent cette limite exécutoire**, et c'est ce qui rend les
thèmes sûrs plutôt que risqués :

1. ⚠️ **La suite 24 mesure le contraste sur CHAQUE thème**, dans le navigateur.
   Un fond de thème plus sombre ferait passer une encre sous 4,5:1 sans que
   rien ne le dise : ajouter un tel thème fait désormais échouer les tests.
2. **La suite 27 vérifie la liste des champs autorisés** d'un thème. Un thème
   qui voudrait repeindre un texte devrait ajouter un champ, et le contrôle
   tomberait.
3. **Elle compare aussi le salaire du mois d'un thème à l'autre** : identique
   sur les huit.

**Quatre teintes par thème**, et une contrainte qui explique tout le reste :
`fondAppli` (toutes les pages), `fondCreux` (les pistes en creux, le fond
assombri de 1 %), `fondAccueil` (l’écran d’ouverture) et `fondBandeau` (le
bandeau de l’accueil).

⚠️ **Le fond des pages ne peut pas être très coloré, et le bandeau si.** C’est
la même contrainte vue de deux côtés. Sur le fond des pages se pose le gris
`#6B6580`, qui ne vaut que 5,53:1 sur du blanc : il ne reste presque pas de
marge avant 4,5:1, et les fonds plafonnent donc à un écart de 13 à 33 sur 255.
Le bandeau, lui, porte l’encre foncée `#3A3550` (10,9:1 sur blanc) : il peut
être **trois à quatre fois plus teinté**, avec un écart de 46 à 68.

⚠️ **C’est pourquoi le bandeau est le signal principal d’un thème.** La
première version ne teintait que les fonds, avec un écart de 5 à 11 sur 255 :
le thème était **invisible**, et l’usage l’a montré immédiatement. La suite 27
fixe désormais un **plancher de visibilité** — écart d’au moins 30 entre le
bandeau d’un thème et le fond habituel — pour que la même erreur ne se refasse
pas en silence. Un thème qu’on ne voit pas est un thème raté, et cela se
vérifie comme le reste.

L’encre du message de l’écran d’ouverture est passée de `#7C6F52` à `#70644A` :
à 4,58:1 sur le crème, elle ne laissait aucune marge pour teinter cet écran.

**Le calendrier.**

| Thème | Fenêtre | Note |
| --- | --- | --- |
| Carnaval | 10 j avant → 2 j après Mardi gras | **mobile** |
| Pâques | 24 j avant → lundi de Pâques | **mobile** |
| Rentrée | 1ᵉʳ → 7 septembre | |
| Halloween | 15 octobre → 1ᵉʳ novembre | |
| Noël | 1ᵉʳ → 26 décembre | |
| Vacances d'hiver | 1ᵉʳ février → 8 mars | large, les trois zones |
| Vacances d'été | 5 juillet → 31 août | |

⚠️ **L'ordre de `THEMES` EST la priorité** : le premier dont la fenêtre contient
la date gagne. La règle est qu'un événement daté prime sur une saison — le
carnaval tombe en pleines vacances d'hiver et doit passer devant. Déplacer une
entrée dans la liste change donc le comportement, ce n'est pas de la mise en
forme.

⚠️ **La rentrée commence le 1ᵉʳ septembre, l'été s'arrête le 31 août.** Une
rentrée pendant les vacances n'aurait aucun sens ; la suite 27 vérifie que les
deux fenêtres ne se recouvrent sur aucune des trois prochaines années.

⚠️ **Pâques est calculée** (algorithme de Meeus / Jones / Butcher), et le Mardi
gras s'en déduit à 47 jours. Ces deux dates commandent deux thèmes : une erreur
d'un jour les décalerait tous les deux. La suite 27 les vérifie sur 2024 à 2030,
et contrôle en plus que Pâques tombe un dimanche et le Mardi gras un mardi.

⚠️ **Les bornes se jugent à minuit, en heure LOCALE.** Une fenêtre qui commence
le 1ᵉʳ décembre doit s'ouvrir le 1ᵉʳ décembre pour l'utilisatrice, pas la veille
au soir — le même piège que les transmissions (§5.2 undecies) et le nom des
sauvegardes (§5.2 quinquies). Quatre contrôles encadrent les bornes de Noël à la
minute.

⚠️ **Les fenêtres des vacances sont APPROXIMATIVES, et c'est un choix.** Les
vacances scolaires françaises dépendent de la zone (A, B, C) et changent chaque
année. Les inscrire exactement demanderait un réglage de zone et un tableau à
compléter chaque année, comme les barèmes (§5.1 quater) — pour de la décoration.
Un thème qui se trompe de trois jours ne gêne personne ; un tableau périmé, si :
plus aucun thème ne sortirait, sans que rien ne le signale. C'est une ambiance,
pas un calendrier, et l'écran le dit.

**Environ la moitié de l'année n'a pas de thème** — mi-janvier, mai, juin,
septembre, novembre. Ce n'est pas un manque : c'est l'application telle qu'elle
a toujours été.

⚠️ **`messagesAccueil()` vit dans `logic/themes.js`, et les messages dans
`src/data/messages.js` et non dans `data/accueil.js`.** Ce n'est pas cosmétique :
`data/accueil.js` importe les illustrations, donc tout module qui le charge
devient inutilisable hors navigateur — or le calendrier des thèmes est
justement ce qu'on veut vérifier sans écran. Les mots d'un côté, les images de
l'autre. `data/accueil.js` réexporte `MESSAGES_ACCUEIL` pour ne rien casser.

⚠️ **Les messages de saison s'AJOUTENT aux messages généraux**, et le tirage
porte sur l'assortiment complet — `startSplash` et le modèle de vue appellent
tous deux `messagesAccueil()`. Si l'index était tiré sur les seuls messages
généraux, les vœux de saison ne sortiraient jamais. Deux ou trois messages de
Noël contre dix généraux : on tombe sur un vœu environ une ouverture sur
quatre, assez pour faire plaisir, pas assez pour lasser au bout de trois
semaines.

- `state.theme` vaut `'auto'` (défaut) ou le code d'un thème, et il est
  **enregistré** : un choix explicite survit au rechargement.
- **Un code inconnu retombe sur l'automatique**, pas sur une page blanche : un
  thème retiré d'une version à l'autre ne doit rien casser.
- Les Réglages annoncent, pour chaque thème, sa prochaine fenêtre — et pour
  l'automatique, ce qu'il applique en ce moment.
- Pour ajouter un thème : une entrée dans `THEMES`, à la bonne place dans
  l'ordre de priorité. Vérifier les teintes avec la suite 27, qui échouera
  d'elle-même si elles sont trop sombres.

### 5.12 bis Les petits dessins — `src/data/dessins.js`, `src/screens/Dessin.jsx`

Vingt et un dessins de saison, trois par thème : citrouille, chapeau de
sorcière et fantôme pour Halloween ; sapin, étoile et cadeau pour Noël ;
bonhomme de neige, flocon et tasse fumante pour l'hiver ; masque, chapeau de
clown et confettis pour le carnaval ; œuf, poussin et fleur pour Pâques ;
soleil, parasol et pastèque pour l'été ; cartable, crayon et pomme pour la
rentrée.

Ce sont des **SVG écrits à la main** — quelques traits, un aplat, un contour
arrondi. Aucun fichier image, aucune dépendance, aucun appel réseau : la même
raison qui a fait embarquer les polices (§8) et fabriquer les exports Office à
la main (§5.7). L'ensemble pèse quelques kilo-octets dans le paquet.

⚠️ **Un dessin ne se met JAMAIS derrière du texte.** La suite 24 mesure le
contraste d’un texte contre la **couleur** de son fond : elle ne verrait pas un
dessin glissé dessous, alors qu’il gênerait la lecture. Les emplacements sont
donc tous des zones vides — huit dessins par écran, sans surcharge :

- la **frise de fin de défilement**, cinq dessins inclinés, rendue depuis
  `Shell.jsx` après le contenu : **une seule implantation, tous les écrans en
  profitent**, et aucun texte ne peut se trouver dessous puisqu’elle vient
  après tout le reste ;
- à droite du **titre de l’accueil**, où la place est horizontale et le titre
  court ;
- dans le **coin haut droit de la carte des totaux**, là où ne vivait qu’un
  disque décoratif ;
- dans le **bandeau de l’accueil**, à gauche du texte ;
- sous le message de l’**écran d’ouverture**, les trois dessins en ligne ;
- dans la **pastille de la liste des thèmes**, dans les Réglages, où le dessin
  donne un aperçu de la saison.

⚠️ **Les vides ont été MESURÉS, pas devinés.** Sur l’accueil — 1 810 px de
défilement — la seule vraie réserve est la fin de l’écran : **123 px sans un
seul glyphe**, et chaque écran en a au moins autant, 98 px y étant réservés à
la barre de navigation. Toutes les autres bandes vides font 22 à 56 px : ce
sont les interstices entre cartes, rien n’y tient. C’est ce relevé qui a
conduit à la frise plutôt qu’à des dessins semés au jugé.

⚠️ **La suite 27 vérifie qu'aucun dessin ne chevauche un texte**, sur trois
thèmes, **en haut ET en bas du
défilement** — la frise vit sous la ligne de flottaison et ne serait jamais
mesurée sans ce second passage. C’est ce qui rend la règle autre chose qu’une
bonne intention. Elle
compare les **glyphes**, pas les boîtes : un libellé court dans un bloc pleine
largeur a une boîte qui traverse tout l'écran alors que son texte s'arrête bien
avant. La première version comparait les boîtes et signalait trois
chevauchements qui n'existaient pas — `Range.getClientRects()` donne l'étendue
réelle du texte.

⚠️ **Chaque dessin porte ses propres couleurs** et ne suit pas la teinte du
thème : une citrouille est orange, un sapin est vert. C'est ce qui les fait
ressembler à des dessins plutôt qu'à des pictogrammes teintés. Comme ils sont
purement décoratifs, le seuil de contraste ne s'y applique pas — WCAG 1.4.3
écarte ce qui ne porte aucune information — mais ils restent doux, jamais
saturés, et leur contour commun (`TRAIT`, `#5B5470`) les tient en famille.

⚠️ **`aria-hidden="true"`, et la suite le vérifie.** Une citrouille annoncée par
un lecteur d'écran au milieu d'un montant à déclarer serait du bruit.

Pour en ajouter un : une entrée dans `DESSINS` (un cadre `vb`, une liste de
traits `t`), puis sa clé dans `DESSINS_THEME`. La suite 27 refuse une clé qui ne
désigne rien et un dessin sans cadre ou sans trait — deux pannes qui
s'afficheraient autrement comme un blanc, sans rien dire.

`src/screens/Dessin.jsx` n'est pas un écran mais vit dans ce dossier, comme
`BottomNav.jsx` : c'est celui des composants d'affichage.

### 5.13 Pré-remplir la semaine — `prefillSemaine` dans `src/logic/saisie.js`

Remplir un mois à la main, c'est trois enfants × cinq jours × quatre semaines
et demie de frappes au clavier numérique — **soixante à soixante-dix valeurs**,
sur un téléphone, pour des durées que l'application connaît déjà : la grille
d'horaires du contrat (§5.1 bis) donne le début et la fin de chaque journée, et
`hDuree` en tire la durée. Un bouton pose la semaine d'un appui, on corrige les
deux ou trois jours qui ont dérivé.

⚠️ **Ce raccourci écrit dans `state.saisie`, donc dans ce qui commande les
montants déclarés.** Quatre garanties l'encadrent, toutes vérifiées par la
suite 29.

**1. Rien n'est proposé tant que les horaires ne sont pas RÉELLEMENT saisis**
(`horairesRenseignes`). Sans cette garde on écrirait la grille **par défaut** —
cinq jours de 8h30 à 17h00, soit 42h30 — dans la saisie d'un enfant dont le
contrat est à 35 h. C'est exactement le défaut que §5.1 bis a corrigé sur le
résumé de la fiche, mais cette fois dans les données et non dans un libellé.
Conséquence assumée : **les enfants d'exemple ne voient pas le bouton**, ils
n'ont pas de grille enregistrée. Il apparaît dès qu'un horaire est touché dans
la fiche, ce qui écrit `horairesJours`.

**2. Rien n'est jamais écrasé.** Sont laissés tels quels : un jour déjà saisi,
un jour verrouillé par une nature sans travail (absence, congé AM, férié
chômé — la même frontière que `setDay`), et un jour hors des dates du contrat.
Le pré-remplissage **complète, il ne corrige pas** : une heure tapée à la main
est toujours la bonne, c'est l'utilisatrice qui était là. Un férié *travaillé*,
lui, est proposé — il se saisit normalement.

**3. La semaine du cycle est celle du CALENDRIER**, donnée par `cycleIndexFor`,
et non celle que la fiche a sous les yeux (`joursActifs`). Même piège que
`creneauPrevu` (§5.2 quindecies), et il serait ici bien pire : un contresens
invisible qui écrirait les mauvaises heures. La suite 29 le couvre en réglant
la fiche sur la semaine 1 d'un cycle dont la semaine affichée n'est pas celle
du calendrier, et en vérifiant que ce sont les heures du calendrier qui sont
posées.

**4. La lecture ne change rien.** `prefillSemaine` est un calcul pur ; seul
`remplirSemaineHoraires` écrit, et il n'ajoute que des heures : le salaire
mensualisé ne bouge pas, la mensualisation ne dépendant pas des heures saisies.

Autres points en place :

- **Le bouton n'apparaît que s'il reste des jours à poser**, et disparaît une
  fois la semaine complète. C'est aussi le seul retour visuel dont l'action a
  besoin. Un bouton toujours là, qui parfois ne fait rien, apprend à ne plus le
  regarder — même raison que les trois conditions du rappel de sauvegarde
  (§5.2 bis).
- **Le libellé dit ce qui va être écrit** (« Remplir 5 jours · 38h00 »), la
  note dit d'où viennent les heures et que rien ne sera écrasé. L'utilisatrice
  doit pouvoir prévoir le résultat avant d'appuyer.
- ⚠️ **`_numEdit` est vidé au passage** (§5.4). Le tampon de saisie numérique
  prime sur l'état à l'affichage : sans ce nettoyage, un champ tout juste
  quitté continuerait de montrer son ancienne frappe par-dessus l'heure qu'on
  vient de poser.
- La suite 29 vérifie enfin que **l'écran Saisie des données d'exemple est
  inchangé** — c'est ce qui garde la suite 9 juste sans avoir à inscrire
  `saisie` dans `ECARTS_VOULUS`.

### 5.14 Jours fériés — `src/data/feries.js`, `src/logic/feries.js`

Les natures « Jour férié chômé » et « Jour férié travaillé » existaient depuis
l'origine (`data/natures.js`), mais rien ne disait **quand**. Il fallait se
souvenir que le 8 mai tombe un vendredi, ou savoir quand tombe l'Ascension,
puis aller marquer le jour à la main. Le calendrier, lui, est parfaitement
connu : le laisser à la charge de l'utilisatrice n'avait aucune raison d'être.

⚠️ **Ce module ne décide de rien, et c'est tout le sujet.** Il dit quel jour est
férié et comment il s'appelle. Marquer le jour chômé ou travaillé reste un
choix explicite, sur la feuille des natures. Trois raisons de ne jamais
automatiser cela :

1. **Un férié n'est pas chômé.** L'accueil est souvent assuré un jour férié, et
   c'est le contrat qui dit lesquels le sont (`en.ferieTravailles`, le champ
   qu'imprime déjà le projet de contrat, §5.2 quaterdecies). Seul le **1ᵉʳ mai**
   est chômé de droit, et l'écran le distingue.
2. **Poser `ferieC` met les heures à zéro** (`isNatureSansTravail`) et, chez qui
   a activé les ajustements de §5.1, **déclenche une déduction**. Un marquage
   d'office ferait donc perdre de l'argent sans que personne l'ait demandé.
3. C'est la règle de toute l'application : elle prévient, elle ne corrige jamais
   d'autorité — comme l'entretien (§5.1 quater) et le taux horaire
   (§5.1 quinquies).

**Le calendrier.** Onze jours en métropole, dont quatre calculés depuis Pâques :
lundi de Pâques (+1), Ascension (+39), lundi de Pentecôte (+50). L'Alsace-
Moselle en ajoute deux — Vendredi saint (−2) et Saint-Étienne le 26 décembre —
pilotés par **`state.amAlsaceMoselle`, le réglage qui existait déjà** pour le
minimum de rémunération (§5.1 quinquies).

⚠️ **`data/feries.js` importe `paques` depuis `data/themes.js`**, où
l'algorithme de Meeus / Jones / Butcher commande déjà trois thèmes et où la
suite 27 le vérifie sur 2024 à 2030. Le recopier ferait deux implémentations à
tenir d'accord, alors qu'une erreur d'un jour décalerait **à la fois des thèmes
et quatre jours fériés**. L'import va donc de `data/` vers `data/`, sans passer
par la logique — et `data/themes.js` n'importe rien, il reste chargeable hors
navigateur (§5.12).

⚠️ **Portée : métropole et Alsace-Moselle.** Les DROM ont leurs propres jours
fériés (abolition de l'esclavage, à des dates différentes selon le territoire),
et l'application n'a pas de réglage de territoire. Ils ne sont pas là, et le
marquage à la main reste possible partout. Même raisonnement que les fenêtres
de vacances de §5.12 : mieux vaut une liste qui se tait qu'une liste qui se
trompe.

⚠️ **Les dates sont construites en heure LOCALE**, jamais par `toISOString()` —
le même piège que les transmissions (§5.2 undecies), le nom des sauvegardes
(§5.2 quinquies) et les bornes des thèmes (§5.12). Un 1ᵉʳ mai calculé en UTC
deviendrait le 30 avril la moitié de l'année.

⚠️ **`feriesSemaine` date chaque jour séparément.** Une semaine part de son
lundi et peut être à cheval sur deux mois — donc, fin décembre, sur deux
**années**. Prendre l'année de la clé de mois ferait manquer le Jour de l'An.
La suite 30 le couvre sur la semaine du 29 décembre 2025.

Où cela se voit, et nulle part ailleurs :

- **Sur la ligne du jour, dans Saisie** : le nom du férié sous la pastille de
  nature, en `#5361BD` — la couleur que `data/natures.js` donne déjà au férié
  chômé, et qui vaut 5,5:1 sur blanc (§5.8).
- **Dans la feuille des natures**, un bandeau qui nomme le jour et renvoie au
  contrat. C'est là que se fait le choix « chômé ou travaillé », les deux
  options y étant déjà : c'est le seul moment où l'information sert vraiment.

**Un cache par année et par régime** (`feriesDeLAnnee`) : l'écran interroge les
sept jours de la semaine à chaque rendu, et le calendrier d'une année ne change
pas. Sans lui, Pâques serait recalculée des dizaines de fois par seconde.

La suite 30 écrit les dates de référence **en dur, année par année** : ce sont
des faits publics, et les recalculer avec le code testé ne prouverait rien. Son
contrôle central est ailleurs — **aucun montant ne bouge**, y compris sur une
base où les ajustements de §5.1 sont activés.

### 5.15 Deux formes — téléphone et ordinateur

L'application a été dessinée pour un téléphone tenu à la main : une colonne de
560 px et une barre de navigation sous le pouce (§5.6). Ouverte sur un
ordinateur, elle restait ce téléphone : une bande étroite au milieu de l'écran,
et une barre en bas là où la main n'est pas — elle est sur une souris. La
forme « ordinateur » élargit la coquille à 1080 px et déplace les six onglets
sur le côté.

⚠️ **Rien d'autre ne change, et c'est le cœur de l'affaire.** Aucun écran n'a
été réécrit, aucun libellé retouché, aucun montant recalculé. `Shell.jsx` et la
navigation sont les seuls fichiers d'affichage concernés ; tout le reste voit
simplement une colonne plus large.

**Le réglage** vit dans les Réglages et suit le modèle du thème de saison
(§5.12) : `state.affichage` vaut `'auto'` (défaut), `'telephone'` ou `'pc'`,
un code inconnu retombe sur l'automatique plutôt que sur une page blanche, et
la ligne « Automatique » dit ce qu'elle applique en ce moment.

⚠️ **Il est posé HAUT dans l'écran, juste après la carte d'identité, et c'est
mesuré.** La première version le rangeait près du thème de saison — les deux
réglages d'aspect côte à côte, ce qui se défendait sur le papier. Mais l'écran
Réglages fait **5 674 px** de défilement, et le bloc tombait à **4 120 px** :
au cinquième écran. Il y était, et on ne le trouvait pas — l'utilisatrice l'a
signalé avant qu'aucun test ne s'en émeuve, puisque tous les contrôles
passaient. À 608 px il est sur le premier écran, dans les deux formes, et un
contrôle de la suite 39 garde ce placement. **Un réglage qu'on ne trouve pas
n'existe pas.**

Les Réglages ont depuis reçu leurs sections repliables (§5.6 sexies) : le bloc
« Affichage » est désormais un en-tête replié, sur le premier écran, avec un
résumé qui dit la forme en cours.

#### La détection

⚠️ **La largeur ne suffit pas.** Un iPhone couché fait 932 px : il passerait
n'importe quel seuil raisonnable et recevrait une barre latérale sur six
pouces. C'est `pointer: fine` qui distingue une souris d'un doigt.

```
(min-width: 900px) and (pointer: fine)
```

Une tablette de 1024 px reste donc en forme téléphone, et c'est voulu — la
suite 39 vérifie les deux cas. Réduire une fenêtre de navigateur sous 900 px
repasse en forme téléphone : c'est la même colonne qui redevient lisible, et
c'est précisément pour cela que le réglage explicite existe.

⚠️ **Ce que la fenêtre mesure ne vit PAS dans l'état React**, mais dans
`this._largeurPC` et `this._railLarge`. Même raison que le tampon de saisie
numérique (§5.4) et la pile d'annulation (§5.2 octodecies) : c'est une
propriété de l'appareil et de l'instant, pas une donnée. Rangé dans l'état,
cela partirait dans le fichier de sauvegarde et provoquerait une écriture dans
le `localStorage` **à chaque redimensionnement de la fenêtre**.

⚠️ **On écoute des requêtes média, pas `resize`.** Une requête ne prévient
qu'au franchissement du seuil : tirer le bord d'une fenêtre déclenche un rendu,
pas deux cents, et il n'y a aucun étranglement à écrire. Le rendu passe par
`forceUpdate` et non `setState` : rien n'a changé dans l'état, donc
`saveToStorage` s'arrête d'emblée (il compare les références) et le défilement
n'est pas remis en haut (§5.6 ter). Un contrôle de la suite 39 le vérifie dans
les deux sens.

#### Ce qui protège la forme téléphone

C'est elle que mesurent les suites 9 (texte identique), 24 (contraste), 34
(accessibilité) et 36 (largeur réduite). Si le nouveau cadre la déplaçait d'un
pixel, quatre suites tomberaient d'un coup — ou, bien pire, resteraient vertes
en mesurant autre chose.

- **Une seule structure pour les deux formes.** La rangée « barre latérale +
  colonne » existe toujours ; en forme téléphone elle n'a qu'un enfant, qui
  prend toute la place. La géométrie est donc exactement celle d'avant.
- **La classe `om-pc` n'est posée qu'en forme ordinateur.** Les trois règles
  ajoutées à `global.css` sont toutes préfixées par elle : en forme téléphone,
  aucune ne s'applique.
- **Le défaut livré est `'auto'`**, et les suites tournent en 390 × 844 —
  donc en forme téléphone.

#### Une liste d'onglets, deux barres

`onglets(app, base)` dans `view/parts/nav.js` définit les six onglets une fois
pour toutes : leur ordre, leur libellé, l'écran qu'ils ouvrent et **quels
écrans les allument**. Sans cette liste commune, « quel onglet est actif »
serait écrit deux fois, et un écran ajouté n'allumerait le bon onglet que sur
une des deux barres. `NavIcones.jsx` fait de même pour les six pictogrammes.

⚠️ **Pour ajouter un onglet, il faut donc toucher les deux** : une entrée dans
`onglets()` et un tracé dans `NavIcones.jsx`. Les deux barres le prennent
ensuite sans autre changement.

La barre latérale porte `role="navigation"`, chaque entrée son `aria-current`,
et ses teintes sont celles de la barre du bas — `#2B745C` sur `#E6F0E7` pour
l'onglet actif, `#6B6580` sinon (§5.8). La suite 39 les remesure tout de même
dans le navigateur, fond translucide composé sur celui de la coquille : une
couleur ne se juge que devant son fond.

⚠️ **Sous 760 px, la barre se réduit à ses pictogrammes** (66 px au lieu de
216). Cela ne se produit qu'en forme **imposée** — le seuil de détection est
plus haut — mais 216 px de barre sur une fenêtre de 390 ne laisseraient rien au
contenu. Chaque entrée porte donc un `aria-label` **identique à son texte
visible** : c'est le second cas, avec la barre du bas (§5.6 bis), où poser un
`aria-label` sur un élément qui a déjà du texte est correct — précisément
parce que ce texte peut disparaître. La navigation ne devient jamais muette.

#### Deux choses ont dû être bridées, et seulement deux

Élargir la colonne ne casse presque rien, parce que tout est en flex. Deux
exceptions, mesurées :

1. ⚠️ **Les feuilles qui montent du bas** (semaine, nature, heure, signature).
   Étalé sur 1080 px, un sélecteur d'heure devient une bande où l'œil ne
   retrouve plus le bouton qu'il vient de quitter. Elles portent la classe
   `om-feuille` et gardent 560 px, centrées. Marges automatiques : c'est ce qui
   centre un élément positionné en `left:0; right:0`.
2. ⚠️ **Les trois photos de présentation de la fiche** sont des boîtes à ratio
   (`padding-top: 112%`) : elles suivent donc la largeur, et passaient de 185 à
   **293 px de haut**, occupant tout le premier écran de la fiche. Classe
   `om-profils`, bridées à leur taille de téléphone.

**L'écran d'ouverture, lui, a été laissé pleine largeur** : son illustration
est en `aspect-ratio: 1` avec `object-fit: cover` qui rogne le HAUT, c'est-à-
dire la partie vide (§5.2 ter). Sur un grand écran, cela donne un bandeau — le
résultat est meilleur que la version bridée.

#### Ce que la suite 39 garde

⚠️ **Le contrôle central est le même que partout : aucun montant ne bouge.**
Il prend ici une forme plus forte qu'ailleurs — **le texte de douze écrans est
comparé mot pour mot d'une forme à l'autre**. Seule la disposition change, donc
rien de ce qui est écrit ne peut différer, et un écart signalerait aussitôt
qu'un calcul dépend de la largeur de la fenêtre.

Le réglage est **enregistré**, donc emporté par la sauvegarde `.zip` : restaurée
sur un autre appareil, elle apporte la forme choisie avec elle. Sur
« Automatique », chaque appareil décide seul — c'est la raison du défaut.

## 6. Pour intervenir

| Besoin | Où aller |
| --- | --- |
| Changer un libellé, une couleur, une mise en page | `src/screens/<Écran>.jsx` |
| Changer une valeur affichée / un style calculé | `src/view/parts/<écran>.js` |
| Changer quand une section dépliée est cadrée | `SEUIL_SECTION` dans `src/logic/defilement.js` — lire §5.6 quinquies |
| Toucher à un en-tête de section repliable | `src/screens/Section.jsx` — lire §5.6 quater : la géométrie est commune, les teintes non |
| Changer ce qui remet le défilement en haut | `CLES_NOUVELLE_PAGE` dans `src/logic/defilement.js` — lire §5.6 ter |
| Toucher à la mise en page à largeur réduite | `src/styles/global.css` — lire §5.6 bis : la barre de navigation et les mots longs |
| Rendre une cible cliquable au clavier | `clic()` de `src/lib/a11y.js` — lire §5.8 bis : aucun style, que des attributs |
| Choisir une couleur de texte | lire §5.8 — encre grise `#6B6580`, encre sur pastel `#221F33`, jamais d'opacité sur du texte |
| Changer un calcul de montant | `src/logic/paie.js` |
| Toucher à la vue « année » de l'accueil | `aggAnnee` dans `src/logic/paie.js` — lire §5.9, jamais de projection |
| Toucher au cache hors ligne | `public/sw.js` — lire §5.10, ne pas inverser les deux règles |
| Ajouter un petit dessin de saison | `src/data/dessins.js` — lire §5.12 bis : jamais derrière du texte |
| Ajouter un thème de saison ou changer une date | `src/data/themes.js` — lire §5.12 : l'ordre est la priorité, les fonds sont mesurés |
| Compléter le guide ou une mention légale | `src/data/guide.js` — lire §5.11 : aucun montant recopié, des repères |
| Retoucher un export Excel / Word | `src/lib/ooxml.js` — lire §5.7 ; la suite 28 couvre la structure, ouvrir tout de même le fichier produit |
| Proratiser un mois de contrat incomplet | `prorataMois` dans `src/logic/paie.js` — lire §5.1 ter avant |
| Mettre à jour un montant légal (SMIC, minimum garanti…) | `src/data/baremes.js`, une entrée de plus en tête — lire §5.1 quater et quinquies ; chaque 1ᵉʳ janvier, sans quoi l'appli signale des barèmes périmés |
| Ajouter un champ à la fiche enfant | `src/view/parts/fiche.js` (valeur + gestionnaire) puis `src/screens/Fiche.jsx` ; ajouter le champ dans `data/seed.js` si un défaut est utile |
| Ajouter ou corriger un jour férié | `src/data/feries.js` — lire §5.14 : le calendrier informe, il ne marque jamais |
| Toucher au pré-remplissage de la semaine | `prefillSemaine` dans `src/logic/saisie.js` — lire §5.13 : rien sans horaires saisis, rien d'écrasé |
| Plier/déplier une section de la fiche, changer les résumés | `src/logic/sections.js` (liste et défauts) puis `sectionsFiche` dans `src/view/parts/fiche.js` |
| Ajouter un bloc aux Réglages, changer un résumé | `SECTIONS_REGLAGES` dans `src/logic/sections.js`, résumé dans `src/view/parts/reglagesSections.js` — lire §5.6 sexies : un rappel qui y mène ouvre sa section |
| Ajouter un écran | un fichier dans `src/screens/`, un `parts/`, un booléen `isXxx` dans `view/parts/nav.js`, et l'aiguillage dans `Shell.jsx` ; s'il doit allumer un onglet, l'ajouter à `onglets()` |
| Changer le seuil téléphone / ordinateur | `src/data/affichage.js` — lire §5.15 : la largeur seule ne suffit pas |
| Toucher au cadre ou à la barre latérale | `src/Shell.jsx`, `src/screens/SideNav.jsx` — lire §5.15 : la forme téléphone ne doit pas bouger d'un pixel |
| Ajouter un onglet de navigation | `onglets()` dans `src/view/parts/nav.js` **et** un tracé dans `src/screens/NavIcones.jsx` — les deux barres le prennent ensuite |
| Calculer une régularisation de fin d'année | `src/logic/regularisation.js` — lire §5.1 sexies, deux pièges |
| Toucher à la déduction fiscale | `src/logic/impots.js` — lire §5.1 octies : cinq règles, dont le SMIC de chaque date et le prorata sous 8 h |
| Changer la date ou le contenu du rappel des revalorisations | `.github/workflows/rappel-baremes.yml` — lire §5.1 quater |
| Ajouter un montant légal ou sa source | `src/data/baremes.js` (`BAREMES`, `SMIC_HORAIRE`) — chaque entrée porte ses `liens` officiels, la suite 42 l'exige ; l'écran « Barèmes et sources » les affiche seul |
| Toucher au code d'accès | `src/logic/verrou.js` — lire §5.2 novodecies : il masque, il ne chiffre pas |
| Toucher au stockage ou à l'envoi d'une sauvegarde | `src/logic/storage.js` — lire §5.2 et §5.2 bis avant |
| Changer la durée, les messages ou la scène de l'écran d'accueil | `src/data/accueil.js` (tout y est) |
| Ajouter une catégorie d'activité | `src/data/activites.js`, en fin de liste |
| Ajouter un document d'autorisation | `src/data/autorisations.js`, en fin de liste — lire §5.2 duodecies |
| Poser des congés à l'avance | `src/logic/planning.js` — lire §5.2 sexdecies, jours ouvrables |
| Ajouter un rappel ou une échéance | `src/logic/rappels.js` — lire §5.2 septdecies, rien ne s'invente |
| Toucher au rappel de mois non soldé | `src/logic/impayes.js` — lire §5.2 septdecies bis, trois gardes |
| Rendre une action annulable | `src/logic/annuler.js` — lire §5.2 octodecies : tout écrivain de `saisie` pousse ou oublie |
| Toucher à la vue journée | `src/logic/journee.js` — lire §5.2 quindecies, deux horloges |
| Toucher à la frise de la vue journée | `creneauPrevu` dans `src/logic/journee.js` — lire §5.2 quindecies ter : rien sans horaires saisis |
| Saisir les heures depuis la vue journée | `setHeuresLe` dans `src/logic/saisie.js` — lire §5.2 quindecies bis |
| Toucher au projet de contrat | `src/logic/contrat.js` — lire §5.2 quaterdecies, les mentions obligatoires |
| Inscrire un médicament au registre | `src/logic/registre.js` — lire §5.2 terdecies, obligation légale |
| Ajouter un champ aux transmissions du soir | `src/data/transmissions.js` puis `src/logic/transmissions.js` — lire §5.2 undecies |
| Changer la taille ou la qualité des photos | `src/lib/image.js` (`TAILLE_MAX`, `TAILLE_VIGNETTE`) |
| Changer la mise en page du cahier imprimable | `src/logic/cahier.js` (le bloc `<style>`) |

## 7. Vérifier une modification

```bash
npm test
```

⚠️ **Rien n'est publié si une seule suite échoue.** `.github/workflows/pages.yml`
enchaîne vérifier → construire → publier : sur `main`, les 43 suites tournent
sur GitHub (Linux, `TZ=Europe/Paris`) avant toute mise en ligne, et un échec
laisse l'ancienne version en ligne. Sur toute autre branche, seule la
vérification tourne : c'est ainsi qu'on essaie une modification sans rien
publier. En cas d'échec, les captures des suites sont jointes au passage.

**Dependabot** (`.github/dependabot.yml`) propose chaque mois, en une seule
demande de fusion, les nouvelles versions des actions GitHub. Les suites y
tournent comme sur toute branche ; rien n'est publié avant la fusion. ⚠️ Les
paquets npm n'y sont **pas** : React reste en 18 (§8), et Vite ou Playwright
se montent exprès, écrans à l'appui.

⚠️ **Le fuseau est fixé à Paris** parce que les dates de l'application sont
locales (§5.2 undecies, §5.12) : en UTC, plusieurs suites mesureraient autre
chose. Et **une suite qui affiche un écran doit fixer le thème** quand son
contrôle porte sur un texte : du 1ᵉʳ au 26 décembre, le bandeau de Noël dit
« Noël », et la suite 30 le prenait pour un jour férié nommé — le premier
passage sur GitHub l'a révélé, le 1ᵉʳ décembre 2026.

Quarante-trois suites, **2 240 contrôles**, environ vingt-quatre minutes. Le détail de ce que couvre
chacune est dans [`tests/README.md`](tests/README.md) — à lire avant d'en
écrire une nouvelle, il recense aussi les pièges déjà rencontrés.

`npm test` construit l'application, la sert sur un port libre et lance les
suites l'une après l'autre. Pour n'en jouer qu'une : `npm test -- 07`.

`playwright` est une dépendance de **développement** ; l'application, elle, ne
dépend toujours que de React. Sur une machine neuve, si le navigateur manque :
`npx playwright install chromium`.

⚠️ **La suite 9 mérite d'être comprise avant d'être « réparée ».** Elle compare
chaque écran à l'export d'origine et porte la liste des écarts voulus
(`ECARTS_VOULUS`, avec la raison de chacun). Elle échoue dans deux cas : un
écran dérive sans être dans la liste (régression), ou un écran de la liste
redevient identique (évolution perdue). Après une évolution assumée sur un
nouvel écran, **ajouter son nom et sa raison**.

Son critère est le **texte affiché, mot pour mot** ; le relevé de pixels est
affiché mais n'est plus un critère depuis la mise au seuil de contraste, qui a
changé la couleur d'un texte sur tous les écrans sans en déplacer un seul. Le
détail et les raisons sont en §5.8 — **ne pas tenter d'y remettre une
comparaison d'image sans l'avoir lu**, la question a déjà été instruite.

### Ce que les tests ne couvrent pas

À vérifier à la main, sur un vrai téléphone :

- le choix d'une photo (appareil ou galerie) et le poids réel des images ;
- l'impression depuis Safari sur iOS ;
- ⚠️ **l'envoi de la sauvegarde par la feuille de partage** (§5.2 bis). La
  suite 35 SIMULE `navigator.share` : elle vérifie la logique — annulation qui
  ne compte pas, échec qui retombe sur le téléchargement, date notée au bon
  moment — mais elle ne peut pas prouver qu'iOS accepte l'archive. Chromium ne
  fournit pas `navigator.share`, et l'API exige en plus un **contexte
  sécurisé** : ni le serveur de développement en HTTP, ni une adresse
  `http://192.168.x.x` ne l'exposent. L'essai réel demande donc un téléphone
  et l'application servie en HTTPS ;
- l'annonce des cibles cliquables par VoiceOver et l'ordre de tabulation
  perçu (§5.8 bis) ;
- l'ouverture du clavier sur les champs de nombre (§5.4) et des sélecteurs
  d'heure quand l'application est lancée depuis l'écran d'accueil (§5.5).

Pour le reste, la ronde manuelle reste utile après un gros changement :

```bash
npm run dev
```

1. parcourir les 6 onglets ;
2. sur **Saisie**, taper des heures avec une virgule (« 7,5 ») et vérifier que le
   total de la semaine et le total du mois bougent ;
3. sur **Fiche**, modifier un champ, changer d'écran, revenir : la valeur doit
   être conservée (elle est écrite dans `localStorage`) ;
4. sur **Récap**, vérifier le récapitulatif Pajemploi, l'export Excel et
   l'estimation des congés ;
5. sur **Réglages**, télécharger une sauvegarde puis la restaurer ;
6. recharger la page : l'état doit être retrouvé à l'identique.

### La conversion d'origine

Elle a été validée par comparaison automatique avec
`Outil assistante maternelle - v8.html` (gardé à la racine, il s'ouvre par
double-clic et est autonome) : 22 situations de modèle de vue (318 valeurs
chacune) identiques, 22 écrans identiques au pixel, et exports `.xlsx` /
`.docx` identiques octet pour octet.

Les deux scripts qui l'ont établie ne sont **pas** dans le dépôt : ils
dépendaient d'un dépaquetage de l'export d'origine (manifeste compressé,
reconstitution de la classe `Component`) qui n'a plus d'usage. La suite 9
conserve la partie qui garde de la valeur : la comparaison écran par écran.

Elle tient aujourd'hui **10 écrans au texte identique** et 11 écarts voulus.
La comparaison d’image, elle, n’a plus cours : voir §5.8. La validation des
exports `.xlsx` / `.docx` est partie avec ces scripts, mais la **suite 28**
l’a remplacée — autrement : par la structure du paquet plutôt que par une
comparaison d’octets (§5.7).

## 8. À savoir aussi

- **React 18** est volontaire (l'original tournait sur React 18.3.1). Une montée
  en React 19 est possible mais n'apporte rien ici ; à faire séparément, en
  vérifiant les écrans.
- **Pas de `<StrictMode>`** : le double-montage en développement rend le
  débogage confus sur un composant à effets de bord au montage.
- **Polices embarquées** (`src/assets/fonts/`) : aucun appel à Google Fonts.
  L'application n'expose rien à un tiers — souhaitable pour des données
  concernant des enfants — et ne demande le réseau que pour s'ouvrir, grâce au
  service worker (§5.10). Avant celui-ci, « fonctionne hors ligne » était une
  promesse en avance sur les faits : rien ne sortait, mais rien ne s'ouvrait
  sans signal non plus.
- **Dépôt Git** : le dossier du projet se trouve, au moment de la conversion,
  à l'intérieur d'un dépôt Git dont la racine est le dossier utilisateur
  (`C:\Users\NicolasMASSOT`). Le `.gitignore` de ce projet ne protège donc pas
  grand-chose. Il est recommandé de faire un `git init` dans ce dossier pour en
  faire un dépôt autonome avant tout commit.
