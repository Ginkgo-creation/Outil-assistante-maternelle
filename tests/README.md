# Suites de vérification

```bash
npm test                      # les quarante-trois suites, dans l'ordre (environ 24 min)
npm test -- 07                # une seule, par numéro
npm test -- autorisation      # ou par mot du nom
```

`npm test` construit l'application (`vite build`), la sert sur un port libre,
lance chaque suite l'une après l'autre, puis arrête le serveur. Le code de
sortie est 1 dès qu'une suite échoue.

Les suites parlent à l'application **construite**, pas au serveur de
développement : c'est ce qui est déployé qui est vérifié.

## Ce que couvre chaque suite

Les nombres de la colonne « Contrôles » sont indicatifs : ils bougent à chaque
ajout et le compte exact est celui que `npm test` affiche. La suite 9 ne compte
pas en contrôles mais en écrans comparés.

| Suite | Sujet | Contrôles |
| --- | --- | --- |
| `01-contrat.mjs` | horaires → heures/jours par semaine, et surtout : aucun montant ne bouge tant que les horaires ne sont pas touchés (§5.1 bis) | 24 |
| `02-activites.mjs` | cahier de vie : création, catégories, tri, suppression | 34 |
| `03-photos.mjs` | photos en IndexedDB, jamais dans `localStorage` ; sauvegarde `.zip` et restauration des anciennes `.json` (§5.2 quinquies) | 47 |
| `04-cahier.mjs` | cahier imprimable : fenêtre ouverte avant l'`await`, images en URL d'objet, échappement du texte saisi | 27 |
| `05-filtre-periode.mjs` | filtre de période : liste affichée et cahier imprimé, jamais désaccordés | 34 |
| `06-accueil.mjs` | écran d'accueil du lancement, prénom de l'assistante maternelle, et chaque illustration du dossier (carrée, décodable, ≤ 1024 px) | 35 |
| `07-autorisation-photo.mjs` | texte figé à la signature, deux emplacements fixes, exemplaire papier, noms des parents (§5.2 septies, §5.2 octies) | 77 |
| `08-sections-fiche.mjs` | sections repliables : défauts, résumés, mémorisation, renvoi depuis le cahier (§5.2 decies) | 29 |
| `09-fidelite-origine.mjs` | comparaison écran par écran avec `Outil assistante maternelle - v8.html` | 21 écrans |
| `10-mois-incomplet.mjs` | proratisation du premier et du dernier mois de contrat — et surtout : aucun montant ne bouge sur un mois entier (§5.1 ter) | 39 |
| `11-indemnite-entretien.mjs` | minimum conventionnel de l'indemnité d'entretien, barèmes datés, mode horaire (§5.1 quater) | 46 |
| `12-minimum-remuneration.mjs` | minimum de rémunération, conversion brut ↔ net, titre professionnel, Alsace-Moselle (§5.1 quinquies) | 51 |
| `13-regularisation.mjs` | régularisation annuelle : période anniversaire, heures déjà réglées non repayées, écart négatif jamais remboursé (§5.1 sexies) | 42 |
| `14-conges-payes.mjs` | acquisition par quatre semaines travaillées, dixième et maintien de salaire comparés (§5.1 septies) | 35 |
| `15-veille-donnees.mjs` | écriture relue, garde-fou de rendu, purge Safari, suivi de la sauvegarde (§5.2 bis) | 38 |
| `16-transmissions.mjs` | transmissions du soir : date locale, cloisonnement des trois carnets, page imprimée (§5.2 undecies) | 62 |
| `17-autorisations.mjs` | les cinq documents, ce que chaque texte doit dire, migration sans perte de signature (§5.2 duodecies) | 58 |
| `18-impots.mjs` | déduction forfaitaire : 3 ou 4 × SMIC, chaque journée au SMIC de sa date et réduite au prorata sous 8 h, le 1ᵉʳ janvier rangé dans la bonne année, plafond aux sommes reçues, SMIC corrigeable (§5.1 octies) | 80 |
| `19-registre-medicaments.mjs` | ce que le décret exige de chaque inscription, registre imprimé chronologique (§5.2 terdecies) | 63 |
| `20-contrat.mjs` | les 29 mentions obligatoires du contrat, ce qui manque annoncé avant, capacité d'agrément (§5.2 quaterdecies) | 60 |
| `21-vue-journee.mjs` | repérage d'une date dans les semaines, respect du cycle, simultanéité et capacité (§5.2 quindecies) | 59 |
| `22-planning-conges.mjs` | règle du 1ᵉʳ mars, jours ouvrables, note écrite, rien dans la saisie (§5.2 sexdecies) | 76 |
| `23-rappels-echeances.mjs` | aucun rappel sans date renseignée, seuils, ordre de conséquence, échéances libres (§5.2 septdecies) | 63 |
| `24-contraste.mjs` | contraste de chaque texte devant son fond réel, sur 35 écrans, surcouches et thèmes : dégradés, opacités et emoji compris (§5.8) | 37 |
| `25-annee-et-hors-ligne.mjs` | l’année de l’accueil concorde au centime avec le récap annuel ; l’application s’ouvre réseau coupé (§5.9, §5.10) — dont un contrôle statique que les deux règles du cache ne sont pas inversées | 49 |
| `26-guide.mjs` | le guide ne recopie aucun montant, ses repères sont tous résolus, ses mentions légales sont citées (§5.11) | 62 |
| `27-themes.mjs` | calendrier des thèmes, Pâques calculée, priorité du carnaval, ce qu'un thème ne peut pas toucher, et les petits dessins (§5.12, §5.12 bis) | 143 |
| `28-exports-office.mjs` | XML fabriqué à la main, structure des paquets `.xlsx` / `.docx`, relations qui aboutissent, texte hostile (§5.7) | 109 |
| `29-prefill-horaires.mjs` | pré-remplissage de la semaine depuis les horaires : rien sans horaires saisis, rien d'écrasé, la semaine du cycle du calendrier (§5.13) | 47 |
| `30-jours-feries.mjs` | calendrier des onze fériés (quatre calculés depuis Pâques), Alsace-Moselle, semaine à cheval sur deux années, et surtout : rien n'est marqué, aucun montant ne bouge (§5.14) | 106 |
| `31-journee-saisie.mjs` | saisir les heures depuis la vue journée : la bonne cellule pour une date, la même frontière que `setDay`, un mois plus court que le calendrier (§5.2 quindecies bis) | 40 |
| `32-impayes.mjs` | mois non soldés : rien sans encaissement noté, rien sans jour de paiement convenu, rien en mode démo (§5.2 septdecies bis) | 52 |
| `33-annuler.mjs` | annuler la dernière action : contrôle statique que tout écrivain de `saisie` pousse une photo ou oublie la pile, rien d'enregistré, bandeau visible même écran défilé (§5.2 octodecies) | 59 |
| `34-accessibilite.mjs` | chaque cible cliquable est annoncée, nommée et atteignable au clavier, sur 23 écrans ; les fonds de surcouche n'en sont pas (§5.8 bis) | 64 |
| `35-partage-sauvegarde.mjs` | envoi de la sauvegarde par la feuille du système : une annulation ne compte pas, un échec retombe sur le téléchargement (§5.2 bis) | 29 |
| `36-zoom.mjs` | la mise en page de 195 à 390 px : la barre de navigation ne déborde plus, les mots longs se coupent, le texte débordant est borné (§5.6 bis) | 43 |
| `37-verrou.mjs` | le code d'accès : rien par défaut, aucune donnée perdue en le retirant, la mention « il ne chiffre rien » visible (§5.2 novodecies) | 47 |
| `38-defilement.mjs` | défilement remis en haut au changement d’écran, un seul motif de section repliable, et une section dépliée amenée sous les yeux (§5.6 ter à quinquies) | 37 |
| `39-mode-pc.mjs` | forme téléphone / ordinateur : la détection (un doigt n’est pas une souris), le réglage, la barre latérale, et le texte de douze écrans identique mot pour mot d’une forme à l’autre (§5.15) | 79 |
| `40-mois-de-depart.mjs` | une base neuve (« Démarrer à vide », « Repartir de zéro ») s’ouvre sur le mois et la semaine d’aujourd’hui, pas sur juin 2026 ; la démo garde ses mois (§5.2) | 15 |
| `41-baremes-perimes.mjs` | des barèmes qui ont manqué la revalorisation du 1ᵉʳ janvier se signalent — rappel et Réglages —, jamais en démo, sans rien modifier ; le barème en vigueur se lit en heure locale ; une hausse anticipée en novembre ou décembre couvre le 1ᵉʳ janvier (§5.1 quater) | 24 |
| `42-baremes-sources.mjs` | chaque montant légal porte un lien officiel, les listes concordent, l’écran « Barèmes et sources » montre ce que l’application utilise sans contacter aucun site, et on y va et en revient depuis les Réglages, la déclaration et le rappel (§5.1 quater) | 36 |
| `43-reglages-sections.mjs` | les Réglages en sections repliables : sous deux hauteurs de téléphone, la sauvegarde ouverte, chaque rappel ouvre sa section et l’amène à l’écran, un avertissement survit au repli, le choix est enregistré (§5.6 sexies) | 28 |

`01-contrat.mjs` et `40-mois-de-depart.mjs` sont purement logiques : elles
n'ouvrent pas de navigateur et tournent en une seconde.

## La suite 9 mérite une explication

Elle ne dit pas « rien n'a changé » — l'application a évolué depuis la
conversion. Elle dit **« rien n'a changé sauf là où nous l'avons voulu »**.

Les écrans volontairement différents sont listés dans `ECARTS_VOULUS`, avec la
raison de chaque écart. Deux situations font échouer la suite :

- un écran **dérive sans figurer dans la liste** → régression ;
- un écran **de la liste redevient identique** à l'origine → une évolution a
  été perdue.

Quand une évolution touche un nouvel écran, ajouter son nom à `ECARTS_VOULUS`
**avec sa raison**. C'est la trace de ce qui a été décidé, et la seule façon de
garder la comparaison utile plutôt que bruyante.

## Régler ce qui dépend de la machine

`lib/app.mjs` monte une instance d'App hors navigateur pour les suites qui
vérifient un calcul, et `verifierMixins()` échoue si sa liste de domaines
s'écarte de celle d'`App.jsx` — l'oubli a déjà eu lieu.

Tout est dans `lib/env.mjs` : URL de l'application, dossier des captures,
chemin de l'export d'origine. Les suites ne contiennent aucun chemin absolu.

| Variable | Effet |
| --- | --- |
| `AM_URL` | viser une application déjà servie (le lanceur la pose lui-même) |
| `AM_CAPTURES` | où déposer les captures d'écran |
| `AM_TELECHARGEMENTS` | où déposer les fichiers téléchargés par un test |

Par défaut tout va dans `tests/captures/`, ignoré par Git.

## Sur quoi elles reposent

`playwright` est une dépendance de développement, et uniquement de
développement : **l'application, elle, ne dépend que de React**. Si le
navigateur manque après un `npm install` sur une machine neuve :

```bash
npx playwright install chromium
```

## Écrire un contrôle

Chaque suite est un script autonome qui compte ses échecs et sort avec le code
correspondant :

```js
let ko = 0;
const ok = (nom, cond, detail = '') => {
  if (!cond) ko++;
  console.log((cond ? '✓ ' : '✗ ') + nom + (detail ? '   ' + detail : ''));
};
...
process.exit(ko ? 1 : 0);
```

Le `detail` est affiché même quand le contrôle passe : c'est ce qui permet de
lire une valeur réelle sans relancer avec un débogueur.

### Sept pièges déjà rencontrés

- **`innerText` renvoie le texte mis en majuscules par la CSS.** Un titre en
  `text-transform: uppercase` ressort en capitales : comparer sans tenir compte
  de la casse (`/santé/i`).
- **`addInitScript` rejoue le script à chaque navigation.** Un test qui vérifie
  une restauration ou un rechargement doit écrire `localStorage` une seule fois,
  puis recharger — sinon les données de départ sont réinjectées et le test passe
  pour une mauvaise raison.
- **Les dates viennent du fuseau local, pas d'UTC.** `toISOString()` donne la
  veille en début de nuit l'été : construire la date attendue en local, sans
  quoi le test échoue une fois par jour.
- **Une suite qui écrit ses dates en dur cesse de mesurer ce qu'elle croit.**
  Tout ce qui dépend d'une échéance — la suite 23 — construit ses dates à partir
  d'aujourd'hui : `dansNJours(-3)`, jamais `'29/08/2026'`.
- **Ne pas repérer un élément par sa PLACE dans l'arbre.** La suite 27
  lisait le fond du thème par `document.querySelector('.om-screen').parentElement` :
  ce parent était la coquille, il est devenu la colonne de contenu quand la
  forme ordinateur est arrivée (§5.15), et le contrôle a rendu
  `rgba(0, 0, 0, 0)` alors que la page s'affichait parfaitement. Viser
  l'élément voulu (`#root > div`), pas son voisinage.
- **Une largeur de coquille n'est pas une largeur mesurée.** La coquille est
  en `width: 100%` bornée par `max-width` : dans une fenêtre de 390 px, elle
  fait 390 px et non 560. Pour vérifier la forme, lire le PLAFOND
  (`getComputedStyle(...).maxWidth`), pas le rectangle — sans quoi le contrôle
  échoue en annonçant une valeur pourtant juste (suite 39).
- **Une couleur ne se juge que devant son fond, et le fond n'est pas toujours
  celui qu'on croit.** `backgroundColor` renvoie « transparent » sur un élément
  dont le fond est un dégradé, et les emoji ignorent `color`. La suite 24 relève
  donc les arrêts du dégradé, compose les couches translucides, cumule l'opacité
  de toute la lignée, et écarte les pictogrammes — chacun de ces cas a son
  témoin dans la partie 1.
