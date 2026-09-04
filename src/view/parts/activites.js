/**
 * Cahier de vie : sous-onglet « Activités » de l'écran Observations.
 *
 * Deux vues, comme pour les repères : la liste chronologique des activités de
 * l'enfant sélectionné, et l'éditeur d'une activité (`state.selAct`).
 *
 * `activite.photos` ne contient que des identifiants : les images vivent dans
 * IndexedDB (voir logic/photos.js et lib/photostore.js).
 */

import { MONTHS_SHORT } from '../../lib/format.js';
import { ACT_CATEGORIES, categorieInfo } from '../../data/activites.js';

export function activitesVals(app, base) {
  const { st, en } = base;
  const cur = app.curAct();
  const toutes = app.actList(st.selChild);
  // La liste affichée est celle du filtre de période, et c'est exactement celle
  // qui part à l'impression (voir logic/cahier.js).
  const liste = app.actListFiltree(st.selChild);
  const periodeLabel = app.libellePeriodeAct();
  const filtree = st.actPeriode !== 'tout';
  const aEnfant = !!(en && en.id);

  // « 2026-06-12 » -> « 12 juin 2026 » (même rendu que les observations)
  const fmtDate = (iso) => {
    const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/);
    return m ? (+m[3]) + ' ' + MONTHS_SHORT[(+m[2]) - 1] + ' ' + m[1] : iso;
  };
  // Aperçu de la description dans la liste, sur une ligne.
  const apercu = (a) => {
    const t = (a.description || '').trim().replace(/\s+/g, ' ');
    if (!t) return 'Pas encore de description';
    return t.length > 70 ? t.slice(0, 70).trimEnd() + '…' : t;
  };

  return {
    // --- sous-onglets ---
    // Trois sous-onglets : « Repères » est celui par défaut, donc tout ce qui
    // n'est ni « Activités » ni « Journée » lui revient.
    isTabReperes: st.obsTab !== 'activites' && st.obsTab !== 'journee',
    isTabActivites: st.obsTab === 'activites',
    tabReperes: () => app.setObsTab('reperes'),
    tabActivites: () => app.setObsTab('activites'),
    tabReperesStyle: segStyle(st.obsTab !== 'activites' && st.obsTab !== 'journee'),
    tabActivitesStyle: segStyle(st.obsTab === 'activites'),
    tabJourneeStyle: segStyle(st.obsTab === 'journee'),

    // --- liste ---
    actShowList: aEnfant && !cur,
    actShowEditor: aEnfant && !!cur,
    actNoChild: !aEnfant,
    actHasList: liste.length > 0,
    actNoList: liste.length === 0,
    actCount: liste.length,
    actCountLabel: liste.length + ' activité' + (liste.length > 1 ? 's' : '')
      + (filtree ? ' en ' + periodeLabel : ' enregistrée' + (liste.length > 1 ? 's' : '')),
    actNew: () => app.newActivite(),

    // --- filtre de période ---
    actPeriodeTout: () => app.setActPeriode('tout'),
    actPeriodeAnnee: () => app.setActPeriode('annee'),
    actPeriodeMois: () => app.setActPeriode('mois'),
    actPeriodeToutStyle: segStyle(st.actPeriode !== 'annee' && st.actPeriode !== 'mois'),
    actPeriodeAnneeStyle: segStyle(st.actPeriode === 'annee'),
    actPeriodeMoisStyle: segStyle(st.actPeriode === 'mois'),
    actPeriodeNav: filtree,
    actPeriodeLabel: filtree ? capitale(periodeLabel) : '',
    actPeriodePrec: () => app.decalerPeriodeAct(-1),
    actPeriodeSuiv: () => app.decalerPeriodeAct(1),
    // Message d'explication quand le filtre masque des activités : sans lui,
    // l'écran vide laisserait croire qu'elles ont disparu.
    actFiltreVide: filtree && liste.length === 0 && toutes.length > 0,
    actFiltreVideTexte: 'Aucune activité en ' + periodeLabel + ', mais ' + toutes.length
      + ' au total pour cet enfant.',
    actVoirTout: () => app.setActPeriode('tout'),

    // Cahier de vie imprimable (page à donner aux parents / à enregistrer en PDF).
    // Il reprend la période affichée, telle quelle.
    actImprimer: () => app.imprimerCahier(),
    actImprimerLabel: filtree
      ? 'Imprimer le cahier · ' + periodeLabel
      : 'Imprimer tout le cahier de vie',
    actImprimerSous: liste.length + ' activité' + (liste.length > 1 ? 's' : '')
      + ' — une page à remettre aux parents, ou à enregistrer en PDF.',
    actList: liste.map((a) => {
      const ci = categorieInfo(a.categorie);
      return {
        emoji: ci.emoji,
        categorieLabel: ci.court,
        pastilleStyle: `width:42px;height:42px;flex:none;border-radius:14px;background:${ci.bg};display:flex;align-items:center;justify-content:center;font-size:20px;`,
        categorieStyle: `display:inline-block;background:${ci.bg};color:${ci.color};border-radius:8px;padding:3px 8px;font-size:10.5px;font-weight:800;`,
        dateLabel: fmtDate(a.date),
        titre: (a.titre || '').trim() || ci.label,
        apercu: apercu(a),
        onOpen: () => app.setState({ selAct: a.id }),
        onDelete: () => app.deleteActivite(a.id),
      };
    }),

    // --- éditeur ---
    actCurTitre: cur ? (cur.titre ?? '') : '',
    actCurDescription: cur ? (cur.description ?? '') : '',
    actCurDate: cur ? (cur.date ?? '') : '',
    actCurDateLabel: cur ? fmtDate(cur.date) : '',
    actCurCategorieLabel: cur ? categorieInfo(cur.categorie).label : '',
    actCurEmoji: cur ? categorieInfo(cur.categorie).emoji : '',
    actCurBandeauStyle: cur
      ? `display:flex;align-items:center;gap:12px;background:${categorieInfo(cur.categorie).bg};border-radius:18px;padding:13px 15px;`
      : '',
    onActTitre: (e) => app.setActTitre(e.target.value),
    onActDescription: (e) => app.setActDescription(e.target.value),
    onActDate: (e) => app.setActDate(e.target.value),
    actCategories: ACT_CATEGORIES.map((c) => {
      const on = !!cur && cur.categorie === c.key;
      return {
        emoji: c.emoji,
        label: c.court,
        onPick: () => app.setActCategorie(c.key),
        style: 'display:flex;align-items:center;gap:6px;border-radius:11px;padding:8px 11px;cursor:pointer;'
          + "font-family:'Figtree',sans-serif;font-size:12px;font-weight:800;"
          + (on
            ? `background:${c.bg};color:${c.color};box-shadow:0 0 0 2px ${c.color} inset;`
            : 'background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;'),
      };
    }),
    actBackList: () => app.setState({ selAct: null }),
    actCurDelete: () => { if (cur) app.deleteActivite(cur.id); },

    // --- photos ---
    // `urlVignette` renvoie null au premier appel puis déclenche un nouveau
    // rendu quand l'image est lue (voir logic/photos.js) : le cadre reste vide
    // quelques dizaines de millisecondes.
    actPhotos: cur ? (cur.photos || []).map((id) => ({
      id,
      url: app.urlVignette(id),
      prete: !!app.urlVignette(id),
      onVoir: () => app.ouvrirPhoto(id),
      onSupprimer: () => app.retirerPhoto(id),
    })) : [],
    actHasPhotos: !!cur && (cur.photos || []).length > 0,
    actPhotoAjouter: () => app.declencherAjoutPhoto(),
    onActPhotoFile: (e) => app.onPhotoFile(e),
    actPhotoInputRef: (el) => { app._photoInput = el; },
    actPhotoImport: st.photoImport > 0,
    actPhotoImportLabel: st.photoImport > 1
      ? 'Préparation de ' + st.photoImport + ' photos…'
      : 'Préparation de la photo…',
    // Rappel du droit à l'image, affiché tant que la fiche de l'enfant n'indique
    // pas d'autorisation parentale.
    actSansAutorisation: !!en && !!en.id && !en.autorisationPhoto,
    actAutorisationTexte: en && en.prenom
      ? 'Les parents de ' + en.prenom + " n'ont pas donné d'autorisation photo. Pensez à la recueillir par écrit, puis cochez-la dans la fiche de l'enfant."
      : "Aucune autorisation photo n'est enregistrée pour cet enfant.",
    actOuvrirFiche: () => app.allerVers('fiche', 'autorisationPhoto'),

    // --- visionneuse plein écran ---
    photoViewerOpen: !!st.photoViewer,
    photoViewerUrl: st.photoViewer ? app.urlPhoto(st.photoViewer) : null,
    photoViewerClose: () => app.fermerPhoto(),
    photoViewerDelete: () => { if (st.photoViewer) app.retirerPhoto(st.photoViewer); },
  };
}

const capitale = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// Style d'un onglet du sélecteur « Repères | Activités », réutilisé par le
// sélecteur de période.
function segStyle(actif) {
  return "flex:1;text-align:center;padding:9px 0;border-radius:11px;font-size:13px;font-weight:700;"
    + "font-family:'Quicksand',sans-serif;cursor:pointer;"
    + (actif
      ? 'background:#fff;color:#2B745C;box-shadow:0 2px 6px -2px rgba(60,50,90,.25);'
      : 'background:transparent;color:#6B6580;');
}
