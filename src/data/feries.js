/**
 * Les jours fériés légaux français.
 *
 * L'application connaissait déjà les natures « Jour férié chômé » et « Jour
 * férié travaillé » (`data/natures.js`), mais il fallait se souvenir que le
 * 8 mai tombe un vendredi, ou savoir quand tombe l'Ascension, puis aller
 * marquer le jour à la main. Le calendrier, lui, est parfaitement connu : il
 * n'y avait aucune raison de le laisser à la charge de l'utilisatrice.
 *
 * ⚠️ **Ce module ne décide de rien.** Il dit quel jour est férié et comment il
 * s'appelle. C'est tout. Marquer un férié chômé ou travaillé reste un choix
 * explicite, parce que ce choix change des montants — même règle que les
 * natures de jours (§5.1) et que les avertissements d'entretien
 * (§5.1 quater) : l'application prévient, elle ne corrige jamais d'autorité.
 *
 * ⚠️ **Un férié n'est pas automatiquement chômé.** L'accueil peut être assuré
 * un jour férié, et il l'est souvent. Seul le 1ᵉʳ mai est chômé de droit ; pour
 * les autres, c'est le contrat qui dit lesquels sont travaillés (`ferieTravailles`
 * dans la fiche). Ne jamais poser `ferieC` d'office.
 *
 * ⚠️ **Portée : métropole, plus l'Alsace-Moselle** quand `amAlsaceMoselle` est
 * coché dans les Réglages — le même réglage que le minimum de rémunération
 * (§5.1 quinquies), qui existait déjà. Les départements et régions d'outre-mer
 * ont leurs propres jours fériés (abolition de l'esclavage, dates variables
 * selon le territoire) : ils ne sont pas ici, et le marquage à la main reste
 * possible partout. Mieux vaut une liste qui se tait qu'une liste qui se
 * trompe — même raison que les fenêtres de vacances de §5.12.
 */

// L'algorithme de Pâques vit dans `data/themes.js`, où il commande déjà trois
// thèmes, et il y est vérifié sur 2024 à 2030 par la suite 27. Le recopier ici
// ferait deux implémentations à tenir d'accord, alors qu'une erreur d'un jour
// décalerait à la fois des thèmes et quatre jours fériés.
import { paques } from './themes.js';

const iso = (d) => d.getFullYear()
  + '-' + String(d.getMonth() + 1).padStart(2, '0')
  + '-' + String(d.getDate()).padStart(2, '0');

/** Une date décalée de N jours, en heure locale. */
const decale = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * Les onze jours fériés de métropole pour une année, plus les deux d'Alsace-
 * Moselle si demandé. Renvoie un objet `{ 'AAAA-MM-JJ': 'nom du jour' }`.
 *
 * ⚠️ Les dates sont construites en heure LOCALE, jamais par `toISOString()` :
 * le même piège que les transmissions (§5.2 undecies) et le nom des
 * sauvegardes (§5.2 quinquies). Un 1ᵉʳ mai calculé en UTC deviendrait le
 * 30 avril pour la moitié de l'année.
 */
export function joursFeries(annee, alsaceMoselle = false) {
  const an = +annee;
  if (!an) return {};
  const p = paques(an);
  const out = {};
  const poser = (d, nom) => { out[iso(d)] = nom; };
  const fixe = (mois, jour, nom) => poser(new Date(an, mois - 1, jour), nom);

  fixe(1, 1, 'Jour de l’An');
  poser(decale(p, 1), 'Lundi de Pâques');
  fixe(5, 1, 'Fête du Travail');
  fixe(5, 8, 'Victoire 1945');
  poser(decale(p, 39), 'Ascension');
  poser(decale(p, 50), 'Lundi de Pentecôte');
  fixe(7, 14, 'Fête nationale');
  fixe(8, 15, 'Assomption');
  fixe(11, 1, 'Toussaint');
  fixe(11, 11, 'Armistice 1918');
  fixe(12, 25, 'Noël');

  if (alsaceMoselle) {
    poser(decale(p, -2), 'Vendredi saint');
    fixe(12, 26, 'Saint-Étienne');
  }
  return out;
}

/**
 * Cache par année et par régime. Le calendrier d'une année ne change pas, et
 * l'écran Saisie interroge les sept jours de la semaine affichée à chaque
 * rendu : sans cache, Pâques serait recalculée des dizaines de fois par
 * seconde pour rien.
 */
const cache = new Map();

export function feriesDeLAnnee(annee, alsaceMoselle = false) {
  const cle = annee + (alsaceMoselle ? '-am' : '');
  if (!cache.has(cle)) cache.set(cle, joursFeries(annee, alsaceMoselle));
  return cache.get(cle);
}
