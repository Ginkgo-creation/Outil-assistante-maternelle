/**
 * Les jours fériés, rapprochés du calendrier de saisie.
 *
 * Le calendrier lui-même est dans `data/feries.js` — ici on ne fait que le
 * relier aux semaines de la saisie et à la fiche de l'enfant.
 *
 * ⚠️ **Rien ici ne modifie de données, et rien ne modifie un montant.** Un
 * jour férié reconnu s'affiche, il ne se marque pas tout seul : poser
 * `ferieC` mettrait les heures à zéro (`isNatureSansTravail`) et pourrait
 * déclencher une déduction si l'utilisatrice a activé les ajustements de
 * §5.1. Le choix reste le sien, sur la feuille des natures — l'application se
 * contente de lui épargner d'avoir à connaître la date de l'Ascension.
 */

import { feriesDeLAnnee } from '../data/feries.js';

export default {
  /** Le régime applicable : Alsace-Moselle ajoute deux jours (§5.1 quinquies). */
  feriesAlsaceMoselle() { return !!this.state.amAlsaceMoselle; },

  /**
   * Le nom du jour férié à une date, ou '' si la date n'en est pas un.
   * La date est au format ISO local `AAAA-MM-JJ`, comme partout ailleurs.
   */
  ferieNom(dateISO) {
    const annee = +String(dateISO || '').slice(0, 4);
    if (!annee) return '';
    return feriesDeLAnnee(annee, this.feriesAlsaceMoselle())[dateISO] || '';
  },

  /**
   * Les sept jours d'une semaine de saisie : le nom du férié, ou '' .
   *
   * ⚠️ La semaine part de son LUNDI (`weekMonday`), et une semaine peut être à
   * cheval sur deux mois — et donc, fin décembre, sur deux ANNÉES. Chaque jour
   * est donc daté puis interrogé séparément : prendre l'année de la clé de mois
   * ferait manquer le Jour de l'An.
   */
  feriesSemaine(monthKey, i) {
    const lundi = this.weekMonday(monthKey, i);
    const out = [];
    for (let j = 0; j < 7; j++) {
      const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + j);
      out.push(this.ferieNom(d.getFullYear()
        + '-' + String(d.getMonth() + 1).padStart(2, '0')
        + '-' + String(d.getDate()).padStart(2, '0')));
    }
    return out;
  },

  /**
   * Ce que l'application peut dire d'un férié à l'utilisatrice, une fois la
   * fiche de l'enfant consultée : le contrat prévoit-il que les fériés sont
   * travaillés ? Renvoie null si la date n'est pas fériée.
   *
   * `travailles` vient de `en.ferieTravailles`, le champ que le projet de
   * contrat imprime déjà (§5.2 quaterdecies). Ce n'est qu'une indication : le
   * 1ᵉʳ mai reste chômé de droit, et une journée peut toujours se dérouler
   * autrement que ce que prévoit le contrat.
   */
  ferieInfo(en, dateISO) {
    const nom = this.ferieNom(dateISO);
    if (!nom) return null;
    return {
      nom,
      travailles: !!(en && en.ferieTravailles),
      premierMai: String(dateISO).slice(5) === '05-01',
    };
  },
};
