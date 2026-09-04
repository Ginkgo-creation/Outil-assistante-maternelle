/**
 * Onglet Journée : les transmissions du soir.
 *
 * Tout se choisit d'un appui — voir `src/logic/transmissions.js` pour la forme
 * des données et `src/data/transmissions.js` pour les options.
 */

import { fmtH, JOURS_FULL, MONTHS_FULL } from '../../lib/format.js';
import { APPETITS, HUMEURS, PROPRETE } from '../../data/transmissions.js';

/** « 2026-09-03 » → « jeudi 3 septembre ». */
function jourLong(iso) {
  const [y, m, j] = String(iso).split('-').map(Number);
  const d = new Date(y, m - 1, j);
  const nom = JOURS_FULL[(d.getDay() + 6) % 7];
  return nom.toLowerCase() + ' ' + j + ' ' + MONTHS_FULL[m - 1].toLowerCase();
}

/** Une pastille de choix, retenue ou non. */
function pastille(o, retenue) {
  return 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;'
    + 'border-radius:12px;padding:9px 4px;cursor:pointer;text-align:center;'
    + (retenue
      ? 'background:' + o.bg + ';box-shadow:inset 0 0 0 2px ' + o.color + ';'
      : 'background:#FBFAFE;box-shadow:inset 0 0 0 1.5px #ECE9F6;');
}

export function transmissionsVals(app, base) {
  const { st, en } = base;
  const jour = app.jourTrans();
  const t = app.transCourante();
  const aujourdhui = jour === app.aujourdhuiISO();
  const dureeSommeil = app.dureeSiestes(t);

  const choix = (liste, champ) => liste.map((o) => ({
    code: o.code,
    label: o.court,
    emoji: o.emoji,
    retenue: t[champ] === o.code,
    style: pastille(o, t[champ] === o.code),
    labelStyle: 'font-size:10.5px;font-weight:800;line-height:1.15;'
      + (t[champ] === o.code ? 'color:' + o.color + ';' : 'color:#6B6580;'),
    onPick: () => app.basculerTrans(champ, o.code),
  }));

  const compteur = (champ, label) => ({
    label,
    valeur: String(+t[champ] || 0),
    onMoins: () => app.compterTrans(champ, -1),
    onPlus: () => app.compterTrans(champ, 1),
    vide: (+t[champ] || 0) === 0,
  });

  return {
    isTabJournee: st.obsTab === 'journee',
    tabJournee: () => app.setObsTab('journee'),

    // --- le jour affiché ---
    transJourLabel: aujourdhui ? "Aujourd'hui" : jourLong(jour),
    transJourSous: aujourdhui ? jourLong(jour) : '',
    transEstAujourdhui: aujourdhui,
    transPrec: () => app.decalerJourTrans(-1),
    transSuiv: () => app.decalerJourTrans(1),
    transRetourJour: () => app.revenirAujourdhui(),
    // On n'ouvre pas l'avenir : une transmission se remplit le soir, pas avant.
    transSuivPossible: jour < app.aujourdhuiISO(),

    // --- siestes ---
    transSiestes: (t.siestes || []).map((s, i) => ({
      debut: s.debut || '13:00',
      fin: s.fin || '15:00',
      duree: fmtH(app.hDuree({ debut: s.debut, fin: s.fin, on: true })),
      onPickDebut: () => app.setState({ transSieste: { index: i, field: 'debut' } }),
      onPickFin: () => app.setState({ transSieste: { index: i, field: 'fin' } }),
      onRetirer: () => app.retirerSieste(i),
    })),
    transAjouterSieste: () => app.ajouterSieste(),
    transSommeilTotal: dureeSommeil > 0 ? 'Total : ' + fmtH(dureeSommeil) + ' de sommeil' : '',
    transAucuneSieste: (t.siestes || []).length === 0,

    // --- repas ---
    transMidi: choix(APPETITS, 'midi'),
    transGouter: choix(APPETITS, 'gouter'),
    transBiberons: compteur('biberons', 'Biberons'),

    // --- propreté ---
    transProprete: PROPRETE.map((o) => ({
      code: o.code,
      label: o.label,
      retenue: t.propreteMode === o.code,
      style: 'flex:1;text-align:center;border-radius:11px;padding:9px 6px;font-size:12.5px;'
        + "font-weight:800;font-family:'Quicksand',sans-serif;cursor:pointer;"
        + (t.propreteMode === o.code
          ? 'background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.3);'
          : 'background:transparent;color:#6B6580;'),
      onPick: () => app.basculerTrans('propreteMode', o.code),
    })),
    transPipis: compteur('pipis', t.propreteMode === 'pot' ? 'Pipis au pot' : 'Pipis'),
    transSelles: compteur('selles', 'Selles'),

    // --- humeur, température, mot ---
    transHumeur: choix(HUMEURS, 'humeur'),
    transTemperature: t.temperature ?? '',
    onTransTemperature: (e) => app.setTrans('temperature', e.target.value),
    transMot: t.mot ?? '',
    onTransMot: (e) => app.setTrans('mot', e.target.value),
    transMotPlaceholder: 'Un mot pour les parents : ce qu’il a aimé, ce qu’il faut savoir…',

    // --- état d'ensemble ---
    transVide: !app.transRenseignee(t),
    transVideTexte: en && en.prenom
      ? 'Rien de noté pour ' + en.prenom + ' ce jour-là. Choisissez ce qui s’est passé :'
        + ' tout se remplit d’un appui.'
      : 'Sélectionnez un enfant pour noter sa journée.',
    transNbJours: app.joursRenseignes(st.selChild).length,
    transHistoriqueLabel: (() => {
      const n = app.joursRenseignes(st.selChild).length;
      if (!n) return '';
      return n + ' journée' + (n > 1 ? 's' : '') + ' notée' + (n > 1 ? 's' : '') + ' pour cet enfant';
    })(),

    // --- feuille imprimable ---
    // Ce qui est affiché est ce qui sort sur le papier, comme pour le cahier
    // de vie : pas de second sélecteur côté impression.
    transImprimer: () => app.imprimerJournee(),
    transImprimerLabel: aujourdhui ? 'Imprimer la journée' : 'Imprimer ce jour-là',
    transImprimerAide: 'Une page à remettre aux parents, ou à enregistrer en PDF.'
      + ' C’est le jour affiché qui est imprimé.',

    // --- feuille de sélection d'heure des siestes ---
    transSiesteSheet: st.transSieste,
    transSiesteOuverte: !!st.transSieste,
  };
}
