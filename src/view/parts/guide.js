/**
 * Écran « Guide » : le contenu de `data/guide.js`, ses repères résolus.
 *
 * ⚠️ **C'est ici que le guide reste vrai.** Chaque montant légal qu'il cite est
 * lu depuis les méthodes qui servent réellement aux calculs — `bareme()`,
 * `minimumBrutHoraire()`, `entretienMiniJourneeReference()`… — jamais recopié.
 * Une revalorisation dans `data/baremes.js` met donc le guide à jour sans qu'on
 * y touche, et un guide qui annoncerait un montant périmé vaudrait moins que
 * rien.
 *
 * Si un repère n'est pas résolu, il reste visible entre accolades dans le
 * texte : c'est voulu — mieux vaut un `{smicBrut}` qui saute aux yeux qu'un
 * trou silencieux.
 */

import { SECTIONS_GUIDE } from '../../data/guide.js';
import {
  PART_SMIC_DEDUCTION, PART_SMIC_DEDUCTION_MAJOREE, PLANCHER_ENTRETIEN_JOUR,
  PART_SMIC_MINIMUM, PART_MG_ENTRETIEN, HEURES_JOURNEE_REFERENCE, MAJORATION_TITRE,
  smicAuJour,
} from '../../data/baremes.js';
import { PLAFOND_JOURS } from '../../logic/conges.js';
import { fmtEur } from '../../lib/format.js';

/** Un montant par heure, avec sa décimale de centime (0,435 €/h). */
function fmtTauxHoraire(v) {
  return v.toFixed(3).replace(/0$/, '').replace('.', ',') + ' €';
}

export function guideVals(app, base) {
  const { st, screen } = base;
  const b = app.bareme();
  const annee = new Date().getFullYear();
  // Le SMIC du jour : la déduction suit celui de chaque date (BOFiP, § 490).
  const d = new Date();
  const smicIR = smicAuJour(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));

  // Les repères, résolus depuis ce qui sert vraiment aux calculs.
  const REPERES = {
    dateBareme: b.libelle,
    sourceBareme: 'Sources relevées : ' + (b.source || 'non renseignées') + '.',

    smicBrut: b.smicHoraireBrut != null ? fmtEur(b.smicHoraireBrut) : '(non relevé)',
    plancherLegalBrut: fmtEur(app.plancherLegalBrut()),
    miniConvBrut: b.conventionnelBrut != null ? fmtEur(b.conventionnelBrut) : '(non relevé)',
    miniConvNet: b.conventionnelNet != null ? fmtEur(b.conventionnelNet) : '(non relevé)',
    // Le minimum qui s'applique réellement, titre et Alsace-Moselle compris.
    miniRetenu: fmtEur(app.minimumNetHoraire()) + ' net de l’heure et par enfant, '
      + 'soit ' + fmtEur(app.minimumBrutHoraire()) + ' brut',
    majoTitre: (MAJORATION_TITRE * 100).toFixed(0).replace('.', ',') + ' %',
    partSmicMini: String(PART_SMIC_MINIMUM).replace('.', ','),
    // ⚠️ Le seuil de 45 h est écrit en dur dans `weekExtra` (logic/paie.js) et
    // n'y est pas une constante nommée. On ne touche pas au cœur de la paie
    // pour un libellé : c'est la suite 26 qui vérifie que le chiffre annoncé
    // ici correspond au comportement réel, en mesurant une semaine de 46 h.
    seuilMajoration: '45',

    mg: fmtEur(b.minimumGaranti),
    tauxEntretien: fmtTauxHoraire(app.tauxEntretienMini()),
    entretien9h: fmtEur(app.entretienMiniJourneeReference()),
    plancherEntretien: fmtEur(PLANCHER_ENTRETIEN_JOUR),
    partMg: (PART_MG_ENTRETIEN * 100).toFixed(0) + ' %',
    heuresRef: String(HEURES_JOURNEE_REFERENCE),
    plafondConges: String(PLAFOND_JOURS),

    anneeFiscale: String(annee),
    smicFiscal: fmtEur(smicIR),
    partSmic: String(PART_SMIC_DEDUCTION),
    partSmicMaj: String(PART_SMIC_DEDUCTION_MAJOREE),
    deductionJour: fmtEur(PART_SMIC_DEDUCTION * smicIR),
  };

  const resoudre = (texte) => String(texte).replace(/\{(\w+)\}/g,
    (brut, cle) => (REPERES[cle] !== undefined ? REPERES[cle] : brut));

  const sections = SECTIONS_GUIDE.map((sec) => {
    const ouverte = app.sectionGuideOuverte(sec.cle);
    return {
      cle: sec.cle,
      titre: sec.titre,
      // Le résumé s'efface à l'ouverture, et tient sur une ligne quand il est
      // là : replier doit dégager de la place, pas seulement cacher (§5.6 quater).
      resume: ouverte ? '' : resoudre(sec.resume || ''),
      ouverte,
      ouvert: ouverte,
      onBasculer: () => app.basculerSectionGuide(sec.cle),
      onToggle: () => app.basculerSectionGuide(sec.cle),
      chevron: ouverte ? '▾' : '▸',
      entete: 'padding:14px 16px;display:flex;align-items:center;gap:10px;cursor:pointer;',
      titreStyle: "font-family:'Quicksand',sans-serif;font-size:14.5px;"
        + 'font-weight:700;color:#3A3550;line-height:1.3;',
      resumeStyle: 'font-size:11.5px;font-weight:600;color:#6B6580;margin-top:2px;',
      blocs: (sec.blocs || []).map((bl) => ({
        estP: bl.t === 'p',
        estListe: bl.t === 'liste',
        estChiffres: bl.t === 'chiffres',
        estAlerte: bl.t === 'alerte',
        estSource: bl.t === 'source',
        texte: bl.texte ? resoudre(bl.texte) : '',
        items: (bl.items || []).map((i) => resoudre(i)),
        lignes: (bl.lignes || []).map((l) => ({
          label: resoudre(l.label),
          valeur: resoudre(l.valeur),
          detail: resoudre(l.detail || ''),
          detailShow: !!l.detail,
        })),
      })),
    };
  });

  const ouvertes = app.sectionsGuideOuvertes();

  return {
    isGuide: screen === 'guide',
    navGuide: () => app.setState({ screen: 'guide' }),

    guideSections: sections,
    guideNbSections: sections.length,
    // Un seul bouton, dont l'action dépend de l'état : tout ouvrir tant qu'il
    // reste des sections fermées, tout refermer ensuite.
    guideToutLabel: ouvertes < sections.length ? 'Tout déplier' : 'Tout replier',
    guideToutAction: () => app.toutDeplierGuide(ouvertes < sections.length),

    guideIntro: 'Ce guide explique en mots simples ce que l’application calcule, '
      + 'ce que la loi et la convention collective prévoient, et ce dont vous restez '
      + 'responsable. Les montants qu’il cite sont ceux que l’application utilise '
      + 'vraiment : ils suivent le barème, ils ne sont pas recopiés.',
    guidePied: 'Ce guide est une aide à la compréhension, pas un texte de référence. '
      + 'En cas de doute ou de désaccord, ce sont votre contrat, la convention collective '
      + 'et votre bulletin Pajemploi qui tranchent — et le relais petite enfance de votre '
      + 'commune peut vous aider gratuitement.',

    // Le renvoi discret depuis le bas des Réglages.
    reglagesGuideTitre: 'Guide et mentions légales',
    reglagesGuideSous: 'Comment les calculs sont faits, ce que dit la loi, ce que deviennent vos données.',
  };
}
