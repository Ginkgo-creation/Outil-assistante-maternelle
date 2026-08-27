/**
 * Feuille de sélection d'une heure (début / fin d'accueil).
 *
 * Remplace les `<select>` natifs : sur iPhone, en mode « écran d'accueil », le
 * menu déroulant natif ne s'ouvre pas. Ne pas revenir à un `<select>`.
 */

export function sheetsVals(app, base) {
  const { st, en } = base;
  // ---- sélecteur d'horaire (bottom sheet, remplace les <select> natifs cassés sur iOS écran d'accueil) ----
  const ts = st.timeSheet;
  let timeSheetTitle = '', timeSheetSub = '', timeSheetOptions = [];
  if (ts && en && en.id) {
    const dayFullTS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
    const hj = app.joursActifs(en);
    const cur = (hj[ts.day] && hj[ts.day][ts.field]) || (ts.field === 'debut' ? '08:00' : '17:00');
    timeSheetTitle = ts.field === 'debut' ? 'Heure de début' : 'Heure de fin';
    timeSheetSub = dayFullTS[ts.day] + ' · ' + (en.prenom || '');
    timeSheetOptions = app.timeOptions().map(t => ({
      label: t,
      style: "text-align:center;border-radius:11px;padding:11px 0;font-family:'Quicksand',sans-serif;font-size:14px;font-weight:700;cursor:pointer;" + (t === cur
        ? 'background:#5FA98C;color:#fff;box-shadow:0 4px 10px -4px rgba(47,125,99,.6);'
        : 'background:#fff;color:#3A3550;box-shadow:0 2px 6px -4px rgba(60,50,90,.25);'),
      onClick: () => { app.setHoraireJour(en.id, ts.day, { [ts.field]: t }); app.setState({ timeSheet: null }); },
    }));
  }

  return {
    // sélecteur d'horaire (bottom sheet)
    timeSheetOpen: !!ts,
    closeTimeSheet: () => app.setState({ timeSheet: null }),
    timeSheetTitle, timeSheetSub, timeSheetOptions,
  };
}
