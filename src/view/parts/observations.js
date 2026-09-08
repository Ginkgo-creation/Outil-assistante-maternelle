/**
 * Écran Observations : suivi du développement par repères.
 *
 * L'âge de référence est l'âge CORRIGÉ pour les prématurés. La tranche de
 * repères est figée à la création de l'observation (`obs.range`) : une
 * observation ancienne garde donc ses repères d'origine.
 */

import { OBS_CATS, OBS_STATUSES } from '../../data/observations.js';
import { REPERES } from '../../data/reperes.js';

export function observationsVals(app, base) {
  const { st, en } = base;
  // ---- observations ----
  const obsHasDOB = !!app.parseDOB(en && en.dateNaissance);
  const obsAgeMonths = en ? app.correctedMonths(en) : null;
  const obsRangeKey = app.rangeFromMonths(obsAgeMonths) || '0-3';
  const rangeLabelOf = (rk) => rk ? rk.replace('-',' à ') + ' mois' : '';
  const obsChildChips = st.enfants.map(c => {
    const active = c.id === st.selChild;
    const base = `width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:17px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`;
    // La pastille active se marque par son anneau, jamais en atténuant les
    // autres : une opacité sur du texte le fait passer sous le seuil (§5.8).
    const ring = active ? 'box-shadow:0 0 0 3px #EEF3EC,0 0 0 5px ' + c.colors[0] + ';' : 'filter:saturate(.55);';
    return { initial: app.childGlyph(c), inits: app.childInits(c), style: base + ring, onClick: () => app.setState({ selChild: c.id, selObs: null }) };
  });
  const obsHistory = app.obsList(st.selChild).map(o => {
    let acquis=0, total=0;
    Object.keys(o.statuses||{}).forEach(k => { if (o.statuses[k]==='acquis') acquis++; });
    const reps = REPERES[o.range] || {};
    OBS_CATS.forEach(cat => total += (reps[cat.key]||[]).length);
    return {
      dateLabel: app.fmtObsDate(o.date),
      rangeLabel: rangeLabelOf(o.range),
      countLabel: acquis + ' acquis · ' + total + ' repères',
      onOpen: () => app.setState({ selObs: o.id, obsOpen:{ autonomie:true, dev:true, langage:true } }),
      onDelete: () => app.deleteObs(o.id),
    };
  });
  const cur = app.curObs();
  let obsSections = [];
  if (cur) {
    obsSections = OBS_CATS.map(cat => {
      const reps = (REPERES[cur.range] && REPERES[cur.range][cat.key]) || [];
      const open = !!st.obsOpen[cat.key];
      return {
        label: cat.label,
        open,
        chevron: open ? '▾' : '▸',
        headerStyle: `display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-radius:16px 16px ${open?'0 0':'16px 16px'};background:${cat.bg};cursor:pointer;`,
        headerTextStyle: `font-family:'Quicksand',sans-serif;font-size:15px;font-weight:700;color:${cat.text};`,
        // Même en-tête que la fiche et le guide (§5.6 quater) : seules les
        // teintes restent propres aux catégories.
        titre: cat.label,
        ouvert: open,
        entete: `display:flex;align-items:center;gap:10px;padding:13px 16px;border-radius:16px 16px ${open ? '0 0' : '16px 16px'};background:${cat.bg};cursor:pointer;`,
        titreStyle: `font-family:'Quicksand',sans-serif;font-size:15px;font-weight:700;color:${cat.text};`,
        pastilleStyle: `background:rgba(255,255,255,.72);color:${cat.text};`,
        cle: cat.key,
        onToggle: () => app.setState(
          { obsOpen: { ...st.obsOpen, [cat.key]: !st.obsOpen[cat.key] } },
          () => { if (!open) app.montrerSection(cat.key); }),
        bodyStyle: `background:#fff;border-radius:0 0 16px 16px;border:1.5px solid ${cat.bg};border-top:none;padding:4px 14px 12px;` + (open ? '' : 'display:none;'),
        toggle: () => app.setState({ obsOpen: { ...st.obsOpen, [cat.key]: !st.obsOpen[cat.key] } }),
        reperes: reps.map((txt, i) => {
          const rk = cat.key + '-' + i;
          const status = cur.statuses[rk] || '';
          return {
            text: txt,
            pills: OBS_STATUSES.map(s => {
              const on = status === s.key;
              return {
                label: s.label,
                onClick: () => app.setObsStatus(rk, s.key),
                style: on
                  ? `flex:1;text-align:center;padding:7px 4px;border-radius:9px;font-size:11.5px;font-weight:800;font-family:'Figtree',sans-serif;cursor:pointer;background:${s.bg};color:${s.text};border:1.5px solid ${s.border};`
                  : 'flex:1;text-align:center;padding:7px 4px;border-radius:9px;font-size:11.5px;font-weight:700;font-family:\'Figtree\',sans-serif;cursor:pointer;background:#FBFAFE;color:#6B6580;border:1.5px solid #ECE9F6;',
              };
            }),
            comment: cur.comments[rk] || '',
            onComment: (e) => app.setObsComment(rk, e.target.value),
          };
        }),
      };
    });
  }

  return {
    // observations
    obsHasDOB,
    // Les repères ne s'affichent que sous leur sous-onglet : le cahier de vie
    // (activités) partage le même écran mais n'a pas besoin d'une date de
    // naissance, l'avertissement correspondant ne doit donc pas y apparaître.
    // Les repères sont le sous-onglet par défaut : ils s'affichent dès que ce
    // n'est ni « Activités » ni « Journée ».
    obsNoDOB: !obsHasDOB && st.obsTab !== 'activites' && st.obsTab !== 'journee',
    obsShowList: obsHasDOB && !cur && st.obsTab !== 'activites' && st.obsTab !== 'journee',
    obsShowEditor: obsHasDOB && !!cur && st.obsTab !== 'activites' && st.obsTab !== 'journee',
    obsChildChips,
    obsAgeLabel: app.ageLabelMonths(obsAgeMonths),
    obsRangeLabel: rangeLabelOf(obsRangeKey),
    obsBeyond: obsAgeMonths != null && obsAgeMonths >= 36,
    obsPremaNote: !!(en && en.premature && (+en.semainesAmenorrhee) > 0),
    obsHistory,
    obsHasHistory: obsHistory.length > 0,
    obsNoHistory: obsHistory.length === 0,
    obsPremaLabel: (en && en.premature && (+en.semainesAmenorrhee) > 0) ? 'corrigé ' : '',
    obsViewing: !!cur,
    obsNew: () => app.newObservation(),
    obsExportWord: () => app.exportWord(),
    obsBackList: () => app.setState({ selObs: null }),
    obsCurDateLabel: cur ? app.fmtObsDate(cur.date) : '',
    obsCurRangeLabel: cur ? rangeLabelOf(cur.range) : '',
    obsCurAgeLabel: cur ? app.ageLabelMonths(cur.ageMonths) : '',
    obsCtxLangues: (en && en.langues) ? en.langues : '—',
    obsCtxSuivis: (en && en.suivis) ? en.suivis : '—',
    obsSections,
    obsSynthese: cur ? (cur.synthese || '') : '',
    onObsSynthese: (e) => app.setObsSynthese(e.target.value),
    obsCurDelete: () => { if (cur) app.deleteObs(cur.id); },
    obsSaveBack: () => app.setState({ selObs: null }),

  };
}
