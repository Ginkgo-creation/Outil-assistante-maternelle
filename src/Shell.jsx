import Saisie from './screens/Saisie.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Enfants from './screens/Enfants.jsx';
import Fiche from './screens/Fiche.jsx';
import Reglages from './screens/Reglages.jsx';
import Observations from './screens/Observations.jsx';
import RecapHome from './screens/RecapHome.jsx';
import RecapAnnuel from './screens/RecapAnnuel.jsx';
import Paje from './screens/Paje.jsx';
import Conges from './screens/Conges.jsx';
import Regularisation from './screens/Regularisation.jsx';
import BottomNav from './screens/BottomNav.jsx';
import Onboarding from './screens/Onboarding.jsx';
import WeekPickerSheet from './screens/WeekPickerSheet.jsx';
import NatureSheet from './screens/NatureSheet.jsx';
import TimeSheet from './screens/TimeSheet.jsx';
import Splash from './screens/Splash.jsx';
import PhotoViewer from './screens/PhotoViewer.jsx';
import SignatureSheet from './screens/SignatureSheet.jsx';

/**
 * Coquille de l'application : le cadre fixe (largeur maximale, hauteur d'écran,
 * zone défilante + barre de navigation) et l'aiguillage vers l'écran courant.
 *
 * Les quatre derniers blocs sont des surcouches (premier lancement, sélecteur de
 * semaine, nature du jour, choix d'heure) affichées par-dessus l'écran courant.
 */
export default function Shell({ v }) {
  return (
    <div
      style={{ position: "relative", width: "100%", maxWidth: "560px", margin: "0 auto", height: "100dvh", background: "#EEF3EC", display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "'Nunito',sans-serif" }}
    >
      {/* CONTENT */}
      <div
        className="om-screen"
        style={{ flex: "1", overflowY: "auto", paddingTop: "max(16px,env(safe-area-inset-top))", paddingBottom: "calc(98px + env(safe-area-inset-bottom))" }}
      >
        {/* ===================== SAISIE ===================== */}
        {v.isSaisie ? <Saisie v={v} /> : null}
        {/* ===================== ACCUEIL / RÉCAP ===================== */}
        {v.isDashboard ? <Dashboard v={v} /> : null}
        {/* ===================== ENFANTS ===================== */}
        {v.isEnfants ? <Enfants v={v} /> : null}
        {/* ===================== FICHE ===================== */}
        {v.isFiche ? <Fiche v={v} /> : null}
        {/* ===================== RÉGLAGES ===================== */}
        {v.isReglages ? <Reglages v={v} /> : null}
        {/* ===================== OBSERVATIONS ===================== */}
        {v.isObservations ? <Observations v={v} /> : null}
        {/* ===================== RÉCAP — SOMMAIRE ===================== */}
        {v.isRecapHome ? <RecapHome v={v} /> : null}
        {/* ===================== RÉCAP ANNUEL ===================== */}
        {v.isRecap ? <RecapAnnuel v={v} /> : null}
        {/* ===================== RÉCAP PAJEMPLOI ===================== */}
        {v.isPaje ? <Paje v={v} /> : null}
        {/* ===================== CONGÉS PAYÉS ===================== */}
        {v.isConges ? <Conges v={v} /> : null}
        {v.isRegul ? <Regularisation v={v} /> : null}
      </div>
      {/* BOTTOM NAV */}
      <BottomNav v={v} />
      {/* ONBOARDING (première ouverture) */}
      {v.showOnboarding ? <Onboarding v={v} /> : null}
      {/* WEEK PICKER OVERLAY */}
      {v.pickerOpen ? <WeekPickerSheet v={v} /> : null}
      {/* NATURE DU JOUR OVERLAY */}
      {v.natureSheetOpen ? <NatureSheet v={v} /> : null}
      {/* CHOIX D'HORAIRE OVERLAY (remplace les <select> natifs, cassés sur iPhone en mode écran d'accueil) */}
      {v.timeSheetOpen ? <TimeSheet v={v} /> : null}
      {/* SIGNATURE DE L’AUTORISATION PHOTO */}
      {v.signatureOuverte ? <SignatureSheet v={v} /> : null}
      {/* VISIONNEUSE DE PHOTO */}
      {v.photoViewerOpen ? <PhotoViewer v={v} /> : null}
      {/* ÉCRAN D'ACCUEIL DU LANCEMENT — au-dessus de tout le reste */}
      {v.splashOpen ? <Splash v={v} /> : null}
    </div>
  );
}
