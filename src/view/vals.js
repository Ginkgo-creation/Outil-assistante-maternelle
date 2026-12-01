/**
 * Modèle de vue : transforme l'état de l'application en un objet plat de
 * valeurs prêtes à afficher (libellés déjà formatés, styles calculés,
 * gestionnaires d'événements).
 *
 * Les composants de src/screens/ ne lisent QUE cet objet (`props.v`) : ils ne
 * connaissent ni l'état, ni les calculs. Tout ce qui est décision d'affichage
 * se passe ici, et chaque écran a son fichier dans parts/.
 *
 * Ce découpage reproduit à l'identique le `renderVals()` de l'application
 * d'origine. Les valeurs partagées entre écrans sont calculées une fois dans
 * `base` puis passées à chaque partie.
 */

import { navVals } from './parts/nav.js';
import { affichageVals } from './parts/affichage.js';
import { onboardingVals } from './parts/onboarding.js';
import { saisieVals } from './parts/saisie.js';
import { dashboardVals } from './parts/dashboard.js';
import { pajeVals } from './parts/paje.js';
import { recapVals } from './parts/recap.js';
import { congesVals } from './parts/conges.js';
import { regularisationVals } from './parts/regularisation.js';
import { impotsVals } from './parts/impots.js';
import { baremesVals } from './parts/baremes.js';
import { reglagesSectionsVals } from './parts/reglagesSections.js';
import { journeeVals } from './parts/journee.js';
import { planningVals } from './parts/planning.js';
import { rappelsVals } from './parts/rappels.js';
import { guideVals } from './parts/guide.js';
import { themesVals } from './parts/themes.js';
import { enfantsVals } from './parts/enfants.js';
import { ficheVals } from './parts/fiche.js';
import { observationsVals } from './parts/observations.js';
import { reglagesVals } from './parts/reglages.js';
import { sheetsVals } from './parts/sheets.js';
import { splashVals } from './parts/splash.js';
import { verrouVals } from './parts/verrou.js';
import { activitesVals } from './parts/activites.js';
import { transmissionsVals } from './parts/transmissions.js';
import { registreVals } from './parts/registre.js';

export function buildVals(app) {
  const st = app.state;
  const en = app.getEn(st.selChild);
  const screen = st.screen;
  const ACT = '#2B745C', INACT = '#6B6580';

  // Semaine courante du mois sélectionné (partagée par Saisie et Accueil).
  const ws = app.getWeeks(en.id, st.selMonth);
  const wIdx = app.curWeek();
  const wk = ws[wIdx] || { days: [0, 0, 0, 0, 0, 0, 0], midi: 0, gouter: 0, km: 0, label: '' };
  const monthLabel = app.monthFull(st.selMonth);
  // Mois du suivi des paiements (Accueil et Fiche partagent ce sélecteur).
  const pm = st.payMonth;

  const base = { st, en, screen, ACT, INACT, ws, wIdx, wk, monthLabel, pm };

  return {
    ...navVals(app, base),
    ...affichageVals(app, base),
    ...onboardingVals(app, base),
    ...saisieVals(app, base),
    ...dashboardVals(app, base),
    ...pajeVals(app, base),
    ...recapVals(app, base),
    ...congesVals(app, base),
    ...regularisationVals(app, base),
    ...impotsVals(app, base),
    ...baremesVals(app, base),
    ...reglagesSectionsVals(app, base),
    ...journeeVals(app, base),
    ...planningVals(app, base),
    ...rappelsVals(app, base),
    ...guideVals(app, base),
    ...themesVals(app, base),
    ...enfantsVals(app, base),
    ...ficheVals(app, base),
    ...observationsVals(app, base),
    ...reglagesVals(app, base),
    ...sheetsVals(app, base),
    ...activitesVals(app, base),
    ...transmissionsVals(app, base),
    ...registreVals(app, base),
    ...splashVals(app, base),
    ...verrouVals(app, base),
  };
}

export default buildVals;
