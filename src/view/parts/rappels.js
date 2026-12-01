/**
 * Écran « À vérifier » : les échéances et ce qui demande de l'attention.
 *
 * Voir `src/logic/rappels.js` — ce module n'invente jamais une échéance.
 */

import { ECHEANCES_SUGGEREES } from '../../logic/rappels.js';

/** Les couleurs d'un niveau de rappel. */
const NIVEAUX = {
  depasse: { fond: '#FDE7E1', encre: '#8C2F1C', mot: 'Dépassé' },
  urgent: { fond: '#FCF1D8', encre: '#6B4405', mot: 'Bientôt' },
  bientot: { fond: '#EFEDF9', encre: '#4A3F8A', mot: 'À prévoir' },
  info: { fond: '#E6F0E7', encre: '#2B745C', mot: '' },
};

export function rappelsVals(app, base) {
  const { st, screen } = base;
  const b = app.bilanRappels();

  return {
    isRappels: screen === 'rappels',
    navRappels: () => app.setState({ screen: 'rappels' }),

    // --- la pastille de l'accueil ---
    rapNb: b.nb,
    rapAlerte: b.alerte,
    // On n'attire l'œil que s'il y a une raison : une pastille permanente
    // finirait par ne plus rien signifier.
    rapBadgeShow: b.nb > 0,
    rapBadgeLabel: b.nb === 0 ? ''
      : b.nb + (b.nb > 1 ? ' points' : ' point') + ' à vérifier',
    rapBadgeStyle: b.alerte
      ? 'flex:none;background:#FDE7E1;color:#8C2F1C;border-radius:8px;padding:3px 9px;font-size:11px;font-weight:800;'
      : 'flex:none;background:#EFEDF9;color:#4A3F8A;border-radius:8px;padding:3px 9px;font-size:11px;font-weight:800;',
    rapPremierTitre: b.premier ? b.premier.titre : '',

    // --- la liste ---
    rapListe: b.tous.map((r) => {
      const n = NIVEAUX[r.niveau] || NIVEAUX.info;
      return {
        titre: r.titre,
        detail: r.detail,
        niveauLabel: n.mot,
        niveauShow: !!n.mot,
        niveauStyle: 'flex:none;background:rgba(255,255,255,.7);color:' + n.encre
          + ';border-radius:7px;padding:2px 8px;font-size:10.5px;font-weight:800;',
        carteStyle: 'background:' + n.fond + ';border-radius:14px;padding:12px 14px;'
          + 'display:flex;flex-direction:column;gap:4px;'
          + (r.ecran ? 'cursor:pointer;' : ''),
        titreStyle: 'font-size:13.5px;font-weight:800;color:' + n.encre + ';line-height:1.35;',
        detailStyle: 'font-size:12px;font-weight:600;color:' + n.encre
          + ';line-height:1.45;',
        // Chaque rappel mène là où l'on peut agir, quand un tel écran existe.
        // « etat » pose en même temps l'enfant et le mois concernés : on arrive
        // sur le champ à remplir, pas sur l'écran en général.
        // Une section des Réglages visée s'ouvre (ancre) et vient sous les
        // yeux une fois l'écran rendu (§5.6 quinquies).
        onAller: r.ecran ? (() => app.setState({ screen: r.ecran, ...(r.etat || {}) }, () => {
          const a = (r.etat || {}).ancre;
          if (a && a.startsWith('reglages-')) app.montrerSection(a);
        })) : null,
        aUnEcran: !!r.ecran,
      };
    }),
    rapVide: b.nb === 0,
    rapVideTexte: 'Rien à signaler. Les échéances que vous renseignez dans les Réglages'
      + ' — agrément, assurance, formations — apparaîtront ici à l’approche de leur date.',

    // --- les échéances libres, éditables ---
    rapEcheances: app.echeancesLibres().map((e) => {
      const j = app.joursAvant(e.date);
      return {
        id: e.id,
        libelle: e.libelle ?? '',
        onLibelle: (ev) => app.setEcheance(e.id, 'libelle', ev.target.value),
        date: e.date ?? '',
        onDate: (ev) => app.setEcheance(e.id, 'date', ev.target.value),
        // Sans date, aucun décompte : on ne devine pas une échéance.
        joursLabel: j === null ? 'date à renseigner'
          : j < 0 ? 'échue depuis ' + Math.abs(j) + ' jour' + (Math.abs(j) > 1 ? 's' : '')
            : 'dans ' + j + ' jour' + (j > 1 ? 's' : ''),
        joursStyle: j === null
          ? 'font-size:11px;font-weight:700;color:#6B6580;'
          : j < 0 ? 'font-size:11px;font-weight:800;color:#8C2F1C;'
            : j <= 15 ? 'font-size:11px;font-weight:800;color:#6B4405;'
              : 'font-size:11px;font-weight:700;color:#6B6580;',
        fait: !!e.fait,
        faitCheck: 'width:22px;height:22px;flex:none;border-radius:7px;'
          + (e.fait
            ? 'background:#48806A;border:1.8px solid #5FA98C;'
            : 'background:#fff;border:1.8px solid #D8D3E6;')
          + 'display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:900;cursor:pointer;',
        faitCoche: e.fait ? '✓' : '',
        onFait: () => app.basculerEcheanceFaite(e.id),
        onRetirer: () => app.retirerEcheance(e.id),
      };
    }),
    rapAucuneEcheance: (st.echeances || []).length === 0,
    // Les échéances que le métier impose, proposées d'un appui à qui n'en a pas.
    rapSuggestions: ECHEANCES_SUGGEREES.map((libelle) => ({
      libelle,
      onAjouter: () => app.ajouterEcheance(libelle),
    })),
    rapAjouterVide: () => app.ajouterEcheance(''),
    rapEcheancesAide: 'Renseignez la date : le rappel apparaîtra trois mois avant, puis'
      + ' passera en alerte à quinze jours. Cochez « fait » une fois la démarche accomplie —'
      + ' vous pourrez ensuite remettre la nouvelle date.',
    rapFormatDate: 'Format JJ/MM/AAAA.',
  };
}
