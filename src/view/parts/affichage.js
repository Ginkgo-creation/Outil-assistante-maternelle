/**
 * Modèle de vue de la forme de l'application — téléphone ou ordinateur.
 *
 * Porte trois choses : les dimensions de la coquille (`Shell.jsx`), les liens
 * de la barre latérale (`SideNav.jsx`) et les trois lignes du réglage dans les
 * Réglages. Voir §5.15 et `src/logic/affichage.js`.
 *
 * ⚠️ Les onglets viennent de `parts/nav.js`, comme ceux de la barre du bas :
 * une seule liste, deux habillages.
 */

import {
  AFFICHAGE_AUTO, AFFICHAGE_PC, AFFICHAGE_TELEPHONE, MODES,
  RAIL_LARGE, RAIL_COMPACT, LARGEUR_PC, LARGEUR_TELEPHONE,
} from '../../data/affichage.js';
import { onglets } from './nav.js';

export function affichageVals(app, base) {
  const { ACT, INACT } = base;
  const pc = app.estPC();
  const large = app.railLarge();
  const choisi = app.affichageChoisi();
  const detecte = app.affichageDetecte();
  const nomForme = (code) => (code === AFFICHAGE_PC ? 'ordinateur' : 'téléphone');

  /** Une entrée de la barre latérale. */
  const lien = (o) => ({
    cle: o.cle,
    nom: o.nom,
    onClic: o.onClic,
    actif: o.actif,
    couleur: o.actif ? ACT : INACT,
    style: 'display:flex;align-items:center;border-radius:13px;cursor:pointer;'
      + (large ? 'gap:11px;padding:10px 11px;' : 'justify-content:center;padding:11px 0;')
      + (o.actif ? 'background:#E6F0E7;' : 'background:transparent;'),
    nomStyle: "font-family:'Figtree',sans-serif;font-size:13.5px;font-weight:800;"
      + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:'
      + (o.actif ? ACT : INACT) + ';',
  });

  /** Une ligne du réglage, sur le modèle de la liste des thèmes (§5.12). */
  const ligne = (mode, detail) => ({
    code: mode.code,
    nom: mode.nom,
    emoji: mode.emoji,
    detail,
    actif: choisi === mode.code,
    onChoisir: () => app.setAffichage(mode.code),
    style: 'display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:13px;'
      + 'cursor:pointer;'
      + (choisi === mode.code ? 'background:#E6F0E7;' : 'background:#FBFAFE;'),
    pastille: 'width:34px;height:34px;flex:none;border-radius:11px;display:flex;'
      + 'align-items:center;justify-content:center;font-size:17px;background:'
      + (choisi === mode.code ? 'rgba(255,255,255,.75)' : '#F4F1FB') + ';',
    nomStyle: "font-family:'Quicksand',sans-serif;font-size:14px;font-weight:700;color:"
      + (choisi === mode.code ? '#2B745C' : '#3A3550') + ';',
    detailStyle: 'font-size:11.5px;font-weight:600;color:#6B6580;margin-top:1px;line-height:1.4;',
    cocheStyle: 'flex:none;font-size:15px;font-weight:900;color:#2B745C;',
  });

  const detailDe = {
    [AFFICHAGE_AUTO]: 'Suit la fenêtre. En ce moment : forme ' + nomForme(detecte) + '.',
    [AFFICHAGE_TELEPHONE]: 'Une seule colonne étroite, la navigation en bas, sous le pouce.',
    [AFFICHAGE_PC]: 'La navigation sur le côté, une colonne deux fois plus large.',
  };

  return {
    // --- ce que la coquille en fait ---
    modePC: pc,
    // La classe ne sert qu'en forme ordinateur : en forme téléphone elle est
    // absente, donc aucune règle de `global.css` ne s'applique et pas un pixel
    // ne bouge (suites 9, 24, 34 et 36).
    shellClasse: pc ? 'om-pc' : undefined,
    // Forme téléphone : la colonne de toujours. Forme ordinateur : la coquille
    // s'élargit, et la rangée barre + contenu se centre dedans.
    cadreLargeur: pc ? LARGEUR_PC + 'px' : LARGEUR_TELEPHONE + 'px',
    // Sans barre du bas, la réserve de 98 px n'a plus lieu d'être — elle
    // laisserait un grand vide sous le contenu.
    ecranPaddingBas: pc ? '28px' : 'calc(98px + env(safe-area-inset-bottom))',
    annulerBas: pc ? '18px' : 'calc(98px + env(safe-area-inset-bottom))',

    // --- la barre latérale ---
    railShow: pc,
    railLarge: large,
    railStyle: 'flex:none;width:' + (large ? RAIL_LARGE : RAIL_COMPACT) + 'px;'
      + 'background:rgba(255,255,255,.92);border-right:1px solid #ECE9F6;'
      + 'display:flex;flex-direction:column;gap:3px;overflow-y:auto;'
      + (large ? 'padding:18px 12px 18px;' : 'padding:18px 8px;'),
    railMarqueStyle: 'display:flex;align-items:center;gap:10px;margin-bottom:12px;'
      + (large ? 'padding:2px 11px;' : 'justify-content:center;'),
    railMarqueNom: 'Doudou',
    railLiens: onglets(app, base).map(lien),

    // --- le réglage ---
    affChoisiCode: choisi,
    affLignes: MODES.map((m) => ligne(m, detailDe[m.code])),
    affAide: 'L’application prend d’elle-même la forme qui convient : la navigation'
      + ' en bas sur un téléphone, sur le côté dès qu’il y a la place et une souris.'
      + ' Vous pouvez imposer l’une des deux.',
    affNote: 'Ce réglage ne change que la disposition de l’écran — jamais un montant,'
      + ' jamais une donnée. Il est enregistré avec vos données : une sauvegarde restaurée'
      + ' ailleurs l’emporte avec elle. Sur « Automatique », chaque appareil décide seul.',
  };
}
