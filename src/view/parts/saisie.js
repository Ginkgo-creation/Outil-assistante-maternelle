/**
 * Écran Saisie : grille des 7 jours, extras (repas, goûters, km), sélecteur de
 * semaine et feuille « nature du jour ».
 *
 * Les styles calculés ici sont des chaînes CSS, converties par `css()` côté
 * JSX (voir lib/css.js).
 */

import { fmtEur, fmtH } from '../../lib/format.js';
import { JOUR_NATURES } from '../../data/natures.js';

export function saisieVals(app, base) {
  const { st, en, ws, wIdx, wk, monthLabel } = base;
  // ---- week picker ----
  const pickerWeeks = app.getWeeks(st.selChild, st.pickerMonth).map((w, i) => {
    const active = (st.pickerMonth === st.selMonth && i === wIdx);
    const tot = app.weekTotal(w);
    return {
      label: w.label,
      totalLabel: tot > 0 ? fmtH(tot) : '—',
      rowStyle: 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-radius:14px;cursor:pointer;' + (active ? 'background:#E6F0E7;border:1.5px solid #C9CDF1;' : 'background:#F8F7FC;border:1.5px solid transparent;'),
      labelStyle: "font-family:'Quicksand',sans-serif;font-size:14.5px;font-weight:700;color:" + (active ? '#2B745C' : '#3A3550') + ";",
      valStyle: 'font-size:13px;font-weight:700;color:' + (tot > 0 ? '#6B6580' : '#6B6580') + ";",
      onClick: () => app.pickWeek(st.pickerMonth, i),
    };
  });
  const dayNames = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  const dayFull = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
  const tints = [['#FDE7E1','#A74E3B'],['#FCF1D8','#876317'],['#DEF1E9','#2C7558'],['#E2EAFB','#2B745C'],['#F3E5FB','#874DB9'],['#EEEDF2','#6B6580'],['#EEEDF2','#6B6580']];
  // ---- jours fériés de la semaine affichée (logic/feries.js) ----
  // Purement informatif : l'application nomme le jour, elle ne le marque pas.
  // Marquer un férié chômé mettrait les heures à zéro et pourrait déclencher un
  // ajustement de montant (§5.1) — ce choix reste celui de l'utilisatrice.
  const feriesSem = app.feriesSemaine(st.selMonth, wIdx);

  const saisieDays = dayNames.map((dn,i) => {
    const code = app.dayNatureCode(wk, i);
    const ni = app.natureInfo(code);
    const locked = app.isNatureSansTravail(code);
    return {
      name: dn,
      tileStyle: `width:42px;height:42px;border-radius:14px;background:${tints[i][0]};display:flex;align-items:center;justify-content:center;flex:none;` + (locked ? 'opacity:.55;' : ''),
      abbrStyle: `font-size:11px;font-weight:800;color:${tints[i][1]};text-transform:uppercase;font-family:'Quicksand',sans-serif;`,
      value: locked ? '0' : app.nfVal('day.' + i, (+wk.days[i] || 0) > 0 ? (+wk.days[i]) : ''),
      locked,
      onChange: (e) => app.nfChange('day.' + i, e.target.value, v => app.setDay(i, v)),
      inputStyle: locked
        ? "width:56px;border:1.5px solid #ECE9F6;border-radius:12px;padding:9px 6px;font-family:'Quicksand',sans-serif;font-size:16px;font-weight:700;color:#BCB7CC;text-align:center;outline:none;background:#F1EFF6;flex:none;cursor:not-allowed;"
        : "width:56px;border:1.5px solid #ECE9F6;border-radius:12px;padding:9px 6px;font-family:'Quicksand',sans-serif;font-size:16px;font-weight:700;color:#3A3550;text-align:center;outline:none;background:#FBFAFE;flex:none;",
      unitLabel: locked ? '🔒' : 'h',
      ferieNom: feriesSem[i],
      ferieShow: !!feriesSem[i],
      natureEmoji: ni.emoji,
      natureLabel: ni.short,
      naturePillStyle: `display:inline-flex;align-items:center;gap:6px;max-width:100%;background:${ni.bg};color:${ni.color};border-radius:9px;padding:6px 9px;cursor:pointer;`,
      onNature: () => app.setState({ natureSheetOpen: true, natureSheetDay: i }),
    };
  });
  // nature sheet (bottom sheet)
  const nsDay = st.natureSheetDay || 0;
  const natureSheetDayLabel = dayFull[nsDay] + ((+wk.days[nsDay]||0) > 0 ? ' · ' + fmtH(+wk.days[nsDay]) + ' saisies' : ' · aucune heure');
  const curNat = app.dayNatureCode(wk, nsDay);
  // Sur un jour férié, la feuille des natures le dit : c'est là que se fait le
  // choix « chômé ou travaillé », et c'est le seul moment où l'information sert.
  const ferieInfo = app.ferieInfo(en, isoDuJour(app, st.selMonth, wIdx, nsDay));

  const natureSheetOptions = JOUR_NATURES.map(n => ({
    emoji: n.emoji, label: n.label, bg: n.bg, selected: (n.code === curNat),
    note: app.isNatureGlobale(n.code) ? 'Appliqué à tous les enfants · heures à 0' : (n.code === 'absE' ? 'Seulement cet enfant · heures à 0' : (n.code === 'ferieT' ? 'Heures réelles saisies normalement' : 'Saisie des heures normale')),
    rowStyle: 'display:flex;align-items:center;gap:13px;background:#fff;border-radius:16px;padding:11px 14px;cursor:pointer;' + (n.code === curNat ? 'box-shadow:0 0 0 2px ' + n.color + ' inset;' : 'box-shadow:0 2px 8px -5px rgba(60,50,90,.25);'),
    onClick: () => app.setDayNature(nsDay, n.code),
  }));
  // nature counts (mois courant, enfant courant)
  const mCounts = app.monthNatureCounts(en, st.selMonth);
  const natureCountDefs = [
    { code:'', count: mCounts.pres },
    { code:'absE', count: mCounts.absE },
    { code:'congeAM', count: mCounts.congeAM },
    { code:'ferieC', count: mCounts.ferieC },
    { code:'ferieT', count: mCounts.ferieT },
  ];
  const natureCountCards = natureCountDefs.map(d => {
    const ni = app.natureInfo(d.code);
    return { emoji: ni.emoji, label: ni.label, color: ni.color, count: d.count,
      cardStyle: `display:flex;align-items:center;gap:10px;background:${ni.bg};border-radius:14px;padding:11px 13px;` };
  });
  // incidence montant (saisie) — uniquement si options activées
  const sb = app.payBreakdown(en, st.selMonth);
  const saisieDedShow = sb.dedActive && sb.deductionAbs > 0.004;
  const saisieMajoShow = sb.majoFerie > 0.004;
  const saisieAdjShow = saisieDedShow || saisieMajoShow;
  const saisieDedLabel = 'Déduction absences enfant (' + mCounts.absE + ' j × ' + fmtEur(sb.vJour) + ')';
  const saisieMajoLabel = 'Majoration fériés travaillés (' + fmtH(mCounts.ferieTravHeures) + ' × ' + Math.round(sb.majoPct*100) + ' %)';

  // ---- pré-remplissage depuis les horaires du contrat ----
  // La proposition n'apparaît que s'il reste vraiment des jours à poser : un
  // bouton toujours là, qui parfois ne fait rien, apprend à ne plus le regarder.
  const prefill = app.prefillSemaine(en, st.selMonth, wIdx);
  const nPrefill = prefill.jours.length;
  const prefillJours = prefill.jours.map(j => dayNames[j.i]).join(', ');

  const childChips = st.enfants.map(c => {
    const active = c.id === st.selChild;
    const base = `width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:18px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,${c.colors[0]},${c.colors[1]});`;
    // Même règle que dans Observations : l'anneau marque la sélection, le
    // texte des autres pastilles reste pleinement lisible (§5.8).
    const ring = active ? 'box-shadow:0 0 0 3px #EEF3EC,0 0 0 5px ' + c.colors[0] + ';' : 'filter:saturate(.55);';
    return { initial: app.childGlyph(c), inits: app.childInits(c), style: base + ring, onClick: () => app.setState({ selChild: c.id, selWeek: app.curWeek() }) };
  });

  const childAgg = app.agg(en);

  return {
    monthLabel,
    saisieEmpty: st.enfants.length === 0,
    // saisie
    childChips,
    weekLabel: wk.label || ('Semaine ' + (wIdx+1)),
    weekSubLabel: monthLabel + ' · semaine ' + (wIdx+1) + '/' + ws.length,
    weekCycleShow: app.cycleOn(en),
    weekCycleLabel: app.cycleOn(en)
      ? ('Semaine ' + (app.cycleIndexFor(en, st.selMonth, wIdx) + 1) + ' du cycle · ' + fmtH(app.heuresPrevuesSemaine(en, st.selMonth, wIdx)) + ' prévues')
      : '',
    prevWeek: () => { if (wIdx > 0) app.setState({ selWeek: wIdx-1 }); else { const pm = app.shiftMonth(st.selMonth,-1); app.setState({ selMonth: pm, selWeek: app.getWeeks(st.selChild, pm).length-1 }); } },
    nextWeek: () => { if (wIdx < ws.length-1) app.setState({ selWeek: wIdx+1 }); else { const nm = app.shiftMonth(st.selMonth,1); app.setState({ selMonth: nm, selWeek: 0 }); } },
    // week picker
    pickerOpen: st.pickerOpen,
    openPicker: () => app.setState({ pickerOpen: true, pickerMonth: st.selMonth }),
    closePicker: () => app.setState({ pickerOpen: false }),
    pickerMonthLabel: app.monthFull(st.pickerMonth),
    pickerPrevMonth: () => app.setState({ pickerMonth: app.shiftMonth(st.pickerMonth,-1) }),
    pickerNextMonth: () => app.setState({ pickerMonth: app.shiftMonth(st.pickerMonth,1) }),
    pickerWeeks,
    weekTotalLabel: fmtH(app.weekTotal(wk)),
    prefillShow: nPrefill > 0,
    prefillLabel: 'Remplir ' + nPrefill + ' jour' + (nPrefill > 1 ? 's' : '') + ' · ' + fmtH(prefill.heures),
    prefillNote: prefillJours + " — d’après les horaires du contrat."
      + " Les jours déjà saisis ne bougent pas.",
    prefillFill: () => app.remplirSemaineHoraires(),
    saisieDays,
    natureSheetOpen: st.natureSheetOpen,
    closeNatureSheet: () => app.setState({ natureSheetOpen: false }),
    natureSheetDayLabel,
    natureSheetFerieShow: !!ferieInfo,
    natureSheetFerieNom: ferieInfo ? ferieInfo.nom : '',
    natureSheetFerieNote: ferieInfo ? noteFerie(ferieInfo, en) : '',
    natureSheetOptions,
    natureCountCards,
    saisieAdjShow, saisieDedShow, saisieMajoShow,
    saisieDedLabel, saisieDedAmount: '− ' + fmtEur(sb.deductionAbs),
    saisieMajoLabel, saisieMajoAmount: '+ ' + fmtEur(sb.majoFerie),
    extraMidi: app.nfVal('ex.midi', (+wk.midi || 0) > 0 ? (+wk.midi) : ''),
    extraGouter: app.nfVal('ex.gouter', (+wk.gouter || 0) > 0 ? (+wk.gouter) : ''),
    extraKm: app.nfVal('ex.km', (+wk.km || 0) > 0 ? (+wk.km) : ''),
    unitMidi: (+wk.midi || 0) > 1 ? 'repas' : 'repas',
    unitGouter: (+wk.gouter || 0) > 1 ? 'goûters' : 'goûter',
    unitKm: (+wk.km || 0) > 1 ? 'kilomètres' : 'kilomètre',
    onMidi: (e) => app.nfChange('ex.midi', e.target.value, v => app.setExtra('midi', v)),
    onGouter: (e) => app.nfChange('ex.gouter', e.target.value, v => app.setExtra('gouter', v)),
    onKm: (e) => app.nfChange('ex.km', e.target.value, v => app.setExtra('km', v)),
    childMonthTotalLabel: fmtEur(childAgg.total),

  };
}

/** La date ISO locale d'un jour de la semaine affichée. */
function isoDuJour(app, monthKey, semaine, jour) {
  const lundi = app.weekMonday(monthKey, semaine);
  const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + jour);
  return d.getFullYear()
    + '-' + String(d.getMonth() + 1).padStart(2, '0')
    + '-' + String(d.getDate()).padStart(2, '0');
}

/**
 * Ce qu'on peut honnêtement dire d'un jour férié.
 *
 * ⚠️ Aucune de ces phrases ne marque quoi que ce soit : un férié n'est pas
 * chômé d'office, et l'accueil est souvent assuré. La seule règle sans
 * exception est celle du 1ᵉʳ mai.
 */
function noteFerie(info, en) {
  if (info.premierMai) {
    return 'Le 1ᵉʳ mai est le seul jour férié chômé de droit.'
      + ' S’il a été travaillé, marquez-le « férié travaillé ».';
  }
  const prenom = (en && en.prenom) ? en.prenom : 'cet enfant';
  return info.travailles
    ? ('Le contrat de ' + prenom + ' prévoit les jours fériés travaillés et rémunérés.'
      + ' Marquez la journée selon ce qui s’est réellement passé.')
    : ('Le contrat de ' + prenom + ' ne prévoit pas les jours fériés travaillés.'
      + ' Rien n’est marqué à votre place : à vous de dire ce qui s’est passé.');
}
