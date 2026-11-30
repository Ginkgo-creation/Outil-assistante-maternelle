/**
 * Minimum de rémunération, et passage brut ↔ net.
 *
 * ⚠️ Le problème que ce fichier résout. L'application raisonne entièrement en
 * NET — c'est ce que demande Pajemploi. Mais les minimums légaux et
 * conventionnels sont publiés en BRUT. Rien ne faisait le pont : on pouvait
 * saisir 2,00 € de l'heure sans le moindre avertissement.
 *
 * Deux minimums coexistent, et c'est le plus favorable qui s'applique :
 *
 *  - le **plancher légal**, 0,281 fois le SMIC horaire brut, par enfant et par
 *    heure — 3,46 € brut au 1ᵉʳ juin 2026 ;
 *  - le **minimum conventionnel** de la branche — 4,20 € brut, donc supérieur.
 *    C'est lui qui s'applique en pratique, mais on calcule les deux : rien ne
 *    dit que ce sera toujours le cas.
 *
 * Le titre professionnel de la branche ajoute 4 %.
 *
 * ⚠️ **La conversion brut ↔ net est INDICATIVE.** Elle utilise le rapport
 * publié par la branche entre le minimum brut et son équivalent net
 * (4,20 → 3,28, ou 3,23 en Alsace-Moselle). Ce rapport dépend du taux de
 * cotisations salariales, qui bouge, et le bulletin de paie de Pajemploi fait
 * seul foi. Les libellés le disent — ne pas les adoucir.
 *
 * Comme pour l'indemnité d'entretien (§5.1 quater), l'avertissement ne change
 * aucun montant. Le taux horaire est une clause du contrat : l'application
 * prévient et propose d'aligner, elle ne corrige jamais d'autorité.
 */

import { baremeCourant, etatBaremes, PART_SMIC_MINIMUM, MAJORATION_TITRE } from '../data/baremes.js';

export default {
  /**
   * Les barèmes de l'application ont-ils manqué une revalorisation ?
   * Voir `etatBaremes` : la règle tient à l'échéance légale du 1ᵉʳ janvier.
   * La date passe par `aujourdhuiISO()` pour qu'un test puisse la fixer.
   */
  etatBaremes() { return etatBaremes(this.aujourdhuiISO()); },

  /** Le texte de l'avertissement, ou '' quand les barèmes sont à jour. */
  avertissementBaremes() {
    const e = this.etatBaremes();
    if (!e.perime) return '';
    return 'Les minimums de l’application datent du ' + e.libelle + '. Le SMIC et le'
      + ' minimum garanti sont revalorisés chaque 1ᵉʳ janvier : ces montants sont'
      + ' probablement dépassés, et un taux ou une indemnité sous le minimum peut'
      + ' passer sans avertissement. Vérifiez les montants du moment sur'
      + ' pajemploi.urssaf.fr.';
  },

  /** L'assistante maternelle détient-elle le titre professionnel (+ 4 %) ? */
  aLeTitre() { return !!this.state.amTitre; },

  /** Régime Alsace-Moselle : une cotisation salariale de plus, net plus bas. */
  estAlsaceMoselle() { return !!this.state.amAlsaceMoselle; },

  basculerTitre() { this.setState({ amTitre: !this.aLeTitre() }); },
  basculerAlsaceMoselle() { this.setState({ amAlsaceMoselle: !this.estAlsaceMoselle() }); },

  /** Rapport net/brut publié par la branche pour le minimum en vigueur. */
  rapportNetBrut() {
    const b = baremeCourant();
    const net = this.estAlsaceMoselle()
      ? (b.conventionnelNetAlsaceMoselle || b.conventionnelNet)
      : b.conventionnelNet;
    if (!net || !b.conventionnelBrut) return null;
    return net / b.conventionnelBrut;
  },

  /** Conversion indicative. Renvoie `null` si le barème ne permet pas de la faire. */
  brutVersNet(brut) {
    const r = this.rapportNetBrut();
    return r == null ? null : (+brut || 0) * r;
  },

  netVersBrut(net) {
    const r = this.rapportNetBrut();
    return r == null || r === 0 ? null : (+net || 0) / r;
  },

  /** Le plancher légal : 0,281 × SMIC horaire brut. */
  plancherLegalBrut() {
    const b = baremeCourant();
    return (b.smicHoraireBrut || 0) * PART_SMIC_MINIMUM;
  },

  /**
   * Minimum horaire brut applicable : le plus favorable des deux, majoré du
   * titre le cas échéant. Arrondi au centime supérieur, comme l'entretien —
   * un centime en dessous n'est pas conforme.
   */
  minimumBrutHoraire() {
    const b = baremeCourant();
    const base = Math.max(this.plancherLegalBrut(), b.conventionnelBrut || 0);
    const avecTitre = this.aLeTitre() ? base * (1 + MAJORATION_TITRE) : base;
    return Math.ceil((avecTitre - 1e-9) * 100) / 100;
  },

  /** Le même minimum, converti en net — la monnaie dans laquelle on saisit. */
  minimumNetHoraire() {
    const n = this.brutVersNet(this.minimumBrutHoraire());
    return n == null ? null : Math.ceil((n - 1e-9) * 100) / 100;
  },

  /** Quel minimum l'emporte, pour pouvoir le dire à l'utilisatrice. */
  minimumRetenu() {
    const b = baremeCourant();
    return (b.conventionnelBrut || 0) >= this.plancherLegalBrut() ? 'conventionnel' : 'legal';
  },

  /**
   * Le taux horaire de cet enfant atteint-il le minimum ?
   * `sous` dit s'il faut avertir ; aucun montant n'est modifié.
   */
  bilanTaux(en) {
    const net = this.taux(en);
    const mini = this.minimumNetHoraire();
    return {
      net,
      brut: this.netVersBrut(net),
      mini,
      miniBrut: this.minimumBrutHoraire(),
      manque: mini == null ? 0 : Math.max(0, mini - net),
      sous: mini != null && net < mini - 0.005,
      retenu: this.minimumRetenu(),
      titre: this.aLeTitre(),
      bareme: baremeCourant(),
    };
  },

  /** Les enfants dont le taux horaire est sous le minimum. */
  enfantsTauxSousMini() {
    return (this.state.enfants || []).filter((en) => this.bilanTaux(en).sous);
  },

  /** Aligne le taux sur le minimum : Réglages si aucun enfant n'est passé. */
  alignerTaux(idEnfant) {
    const v = this.minimumNetHoraire();
    if (v == null) return null;
    if (!idEnfant) { this.setReglage('taux', v); return v; }
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant);
    if (!en) return null;
    this.setPaieKey(idEnfant, 'taux', v);
    return v;
  },
};
