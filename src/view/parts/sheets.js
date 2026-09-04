/**
 * Feuille de sélection d'une heure (début / fin d'accueil).
 *
 * Remplace les `<select>` natifs : sur iPhone, en mode « écran d'accueil », le
 * menu déroulant natif ne s'ouvre pas. Ne pas revenir à un `<select>`.
 *
 * La même feuille sert aux horaires du contrat et aux siestes des
 * transmissions : le rendu est identique, seule la liste d'options et l'action
 * de validation changent. Un second composant aurait dupliqué trente lignes de
 * mise en page pour rien.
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
        ? 'background:#48806A;color:#fff;box-shadow:0 4px 10px -4px rgba(47,125,99,.6);'
        : 'background:#fff;color:#3A3550;box-shadow:0 2px 6px -4px rgba(60,50,90,.25);'),
      onClick: () => { app.setHoraireJour(en.id, ts.day, { [ts.field]: t }); app.setState({ timeSheet: null }); },
    }));
  }

  // ---- la même feuille, pour l'heure d'une sieste ----
  const sieste = st.transSieste;
  if (sieste && en && en.id) {
    const s = (app.transCourante().siestes || [])[sieste.index] || {};
    const cur = s[sieste.field] || (sieste.field === 'debut' ? '13:00' : '15:00');
    timeSheetTitle = sieste.field === 'debut' ? 'Début de la sieste' : 'Fin de la sieste';
    timeSheetSub = 'Sieste ' + (sieste.index + 1) + ' · ' + (en.prenom || '');
    timeSheetOptions = app.timeOptions().map((t) => ({
      label: t,
      style: "text-align:center;border-radius:11px;padding:11px 0;font-family:'Quicksand',sans-serif;font-size:14px;font-weight:700;cursor:pointer;" + (t === cur
        ? 'background:#48806A;color:#fff;box-shadow:0 4px 10px -4px rgba(47,125,99,.6);'
        : 'background:#fff;color:#3A3550;box-shadow:0 2px 6px -4px rgba(60,50,90,.25);'),
      onClick: () => { app.setSieste(sieste.index, sieste.field, t); app.setState({ transSieste: null }); },
    }));
  }

  return {
    // sélecteur d'horaire (bottom sheet), partagé horaires / siestes
    timeSheetOpen: !!ts || !!sieste,
    closeTimeSheet: () => app.setState({ timeSheet: null, transSieste: null }),
    timeSheetTitle, timeSheetSub, timeSheetOptions,
  };
}
