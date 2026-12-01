/**
 * Écran « Barèmes et sources » : les montants légaux que l'application utilise,
 * leur date, et le texte officiel d'où chacun vient.
 *
 * ⚠️ L'application ne se connecte à aucun site (§8) : elle ne peut pas aller
 * chercher seule les nouveaux montants. Ils sont inscrits dans
 * `data/baremes.js`, et cet écran dit lesquels, depuis quand, et où les
 * vérifier. Quand un 1ᵉʳ janvier passe sans mise à jour, il le dit aussi
 * (`etatBaremes`).
 */

import {
  BAREMES, SMIC_HORAIRE, LIENS, PLANCHER_ENTRETIEN_JOUR, PART_SMIC_DEDUCTION,
} from '../../data/baremes.js';
import { fmtEur } from '../../lib/format.js';

/** `2026-06-01` -> `01/06/2026`. */
const jjmmaaaa = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);

/** Une ligne « libellé · valeur », valeur absente si le barème ne l'a pas relevée. */
const ligne = (label, v) => ({ label, valeur: v == null ? 'non relevé' : fmtEur(v) });

export function baremesVals(app, base) {
  const { st, screen } = base;
  const b = app.bareme();
  const etat = app.etatBaremes();
  // Un barème déjà publié mais pas encore en vigueur (le décret paraît
  // quelques jours avant) : ni « en vigueur », ni « précédent ».
  const aVenir = BAREMES.filter((x) => x.depuis > b.depuis).sort((x, y) => (x.depuis < y.depuis ? -1 : 1));
  const resume = (x) => [
    x.smicHoraireBrut != null ? 'SMIC ' + fmtEur(x.smicHoraireBrut) : null,
    x.minimumGaranti != null ? 'minimum garanti ' + fmtEur(x.minimumGaranti) : null,
    x.conventionnelBrut != null ? 'minimum conventionnel ' + fmtEur(x.conventionnelBrut) + ' brut' : null,
  ].filter(Boolean).join(' · ');
  const retour = st.baremesRetour || 'reglages';

  return {
    isBaremes: screen === 'baremes',
    navBaremes: () => app.setState({ screen: 'baremes', baremesRetour: screen }),
    baremesRetour: () => app.setState({ screen: retour }),
    baremesRetourNom: { impots: 'Retour à la déclaration de revenus', rappels: 'Retour aux rappels' }[retour]
      || 'Retour aux réglages',

    baremesPerime: etat.perime,
    baremesEtat: etat.perime
      ? app.avertissementBaremes()
      : aVenir.length
        ? 'Barèmes à jour. Les montants du ' + aVenir[0].libelle + ' sont déjà connus et'
          + ' s’appliqueront d’eux-mêmes ce jour-là.'
        : 'Barèmes à jour : les derniers montants connus datent du ' + etat.libelle + '.',
    baremesAVenir: aVenir.map((x) => ({
      cle: x.depuis,
      titre: 'À partir du ' + x.libelle,
      resume: resume(x),
      liens: x.liens || [],
    })),
    baremesEtatStyle: etat.perime
      ? 'font-size:12.5px;font-weight:800;color:#6B4405;background:#FCF1D8;border-radius:12px;padding:11px 13px;line-height:1.45;'
      : 'font-size:12.5px;font-weight:800;color:#2B745C;background:#E6F0E7;border-radius:12px;padding:11px 13px;line-height:1.45;',
    baremesExplication: 'L’application ne se connecte à aucun site : vos données ne quittent jamais cet'
      + ' appareil. Les montants légaux sont donc inscrits dans l’application elle-même, avec leur'
      + ' date et leur source, et mis à jour à chaque revalorisation. Si un 1ᵉʳ janvier passe sans'
      + ' mise à jour, l’application vous prévient. Les textes officiels font foi.',

    // --- ce qui s'applique aujourd'hui ---
    baremesCourantTitre: 'En vigueur depuis le ' + b.libelle,
    baremesCourantLignes: [
      ligne('SMIC horaire brut', b.smicHoraireBrut),
      ligne('Minimum garanti (base de l’indemnité d’entretien)', b.minimumGaranti),
      ligne('Minimum conventionnel, brut de l’heure', b.conventionnelBrut),
      ligne('Minimum conventionnel, équivalent net', b.conventionnelNet),
      ligne('Plancher légal (0,281 × SMIC), brut de l’heure', app.plancherLegalBrut()),
      ligne('Indemnité d’entretien minimum, journée de 9 h', app.entretienMiniJourneeReference()),
      ligne('Plancher de l’indemnité d’entretien, par journée', PLANCHER_ENTRETIEN_JOUR),
    ],
    baremesCourantLiens: b.liens || [],

    // --- l'impôt : le SMIC de chaque période ---
    baremesSmicTitre: 'SMIC horaire pour la déclaration d’impôts',
    baremesSmicNote: 'La déduction forfaitaire vaut ' + PART_SMIC_DEDUCTION + ' fois le SMIC horaire par'
      + ' journée de garde d’au moins 8 h, au SMIC en vigueur à la date de chaque journée.',
    baremesSmic: SMIC_HORAIRE.map((s) => ({
      cle: s.depuis,
      label: 'Depuis le ' + jjmmaaaa(s.depuis),
      valeur: fmtEur(s.valeur),
      liens: s.liens || [],
    })),
    baremesSmicLiens: [LIENS.bofip80sexies],

    // --- l'historique ---
    baremesHistoriqueTitre: 'Barèmes précédents',
    baremesHistorique: BAREMES.filter((x) => x.depuis < b.depuis).map((x) => ({
      cle: x.depuis,
      titre: 'Du ' + x.libelle,
      resume: resume(x),
      liens: x.liens || [],
    })),
    baremesFoi: 'Montants indicatifs. Le bulletin de paie Pajemploi, la convention collective et les'
      + ' textes officiels font foi.',
  };
}
