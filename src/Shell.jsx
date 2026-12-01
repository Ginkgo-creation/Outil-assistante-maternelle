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
import Impots from './screens/Impots.jsx';
import Baremes from './screens/Baremes.jsx';
import Journee from './screens/Journee.jsx';
import Planning from './screens/Planning.jsx';
import Rappels from './screens/Rappels.jsx';
import Guide from './screens/Guide.jsx';
import { Frise } from './screens/Dessin.jsx';
import BottomNav from './screens/BottomNav.jsx';
import SideNav from './screens/SideNav.jsx';
import Onboarding from './screens/Onboarding.jsx';
import WeekPickerSheet from './screens/WeekPickerSheet.jsx';
import NatureSheet from './screens/NatureSheet.jsx';
import TimeSheet from './screens/TimeSheet.jsx';
import Splash from './screens/Splash.jsx';
import Verrou from './screens/Verrou.jsx';
import PhotoViewer from './screens/PhotoViewer.jsx';
import SignatureSheet from './screens/SignatureSheet.jsx';
import { clic } from './lib/a11y.js';

/**
 * Coquille de l'application : le cadre fixe (largeur maximale, hauteur d'écran,
 * zone défilante + navigation) et l'aiguillage vers l'écran courant.
 *
 * ⚠️ **Deux formes, une seule structure** (§5.15). La forme téléphone garde la
 * colonne de 560 px et la barre du bas ; la forme ordinateur élargit la
 * coquille et déplace la navigation sur le côté. Rien d'autre ne change — les
 * écrans sont les mêmes, et aucun n'a été réécrit. Toutes les dimensions
 * viennent de `view/parts/affichage.js`.
 *
 * La rangée « barre latérale + colonne » existe dans les DEUX formes : en
 * forme téléphone elle n'a qu'un enfant, qui prend toute la place, donc la
 * géométrie reste exactement celle d'avant (suites 9, 24, 34 et 36).
 *
 * Les derniers blocs sont des surcouches (premier lancement, sélecteur de
 * semaine, nature du jour, choix d'heure, signature, photo, ouverture)
 * affichées par-dessus l'écran courant. Elles restent filles de la coquille :
 * elles couvrent donc aussi la barre latérale, comme il se doit pour un
 * dialogue.
 */
export default function Shell({ v }) {
  // Le cadre est le même dans les deux formes : seuls sa largeur et son
  // contenu changent.
  const cadre = {
    position: "relative", width: "100%", maxWidth: v.cadreLargeur, margin: "0 auto",
    height: "100dvh", background: v.themeFondAppli, display: "flex",
    flexDirection: "column", overflow: "hidden", fontFamily: "'Nunito',sans-serif",
  };

  // ⚠️ Verrouillé, on ne rend QUE le rideau — pas une surcouche par-dessus les
  // écrans. Posé en surcouche, le contenu restait dans le DOM : un lecteur
  // d'écran l'aurait lu à travers, et c'est justement ce que ce code est censé
  // empêcher. Un test le vérifie (§5.2 novodecies).
  if (v.verrouOuvert) {
    return (
      <div className={v.shellClasse} style={cadre}>
        <Verrou v={v} />
      </div>
    );
  }
  return (
    <div className={v.shellClasse} style={cadre}>
      {/* Rangée : la barre latérale (forme ordinateur seulement) puis la
          colonne de contenu. C'est la COLONNE qui porte `position:relative` :
          elle cadre la barre du bas et le bandeau « Annuler », qui doivent
          rester au-dessus du contenu et non au-dessus de la barre latérale. */}
      <div style={{ flex: "1", minHeight: "0", width: "100%", display: "flex" }}>
        {v.railShow ? <SideNav v={v} /> : null}
        <div
          style={{ position: "relative", flex: "1", minWidth: "0", display: "flex", flexDirection: "column" }}
        >
          {/* CONTENT */}
          <div
            className="om-screen"
            style={{ flex: "1", overflowY: "auto", paddingTop: "max(16px,env(safe-area-inset-top))", paddingBottom: v.ecranPaddingBas }}
          >
            {/* ===================== VEILLE SUR LES DONNÉES ===================== */}
            {/* Trois bandeaux, du plus grave au plus anodin. Voir logic/veille.js. */}
            {v.veilleStockageKo ? (
              <div
                style={{ margin: "0 22px 12px", background: "#FDE7E1", border: "1.5px solid #E9A392", borderRadius: "16px", padding: "13px 15px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <div style={{ fontSize: "12.5px", color: "#8C2F1C", fontWeight: "800", lineHeight: "1.5" }}>
                  {v.veilleStockageTexte}
                </div>
                <div
                  {...clic(v.veilleStockageAction)}
                  style={{ alignSelf: "flex-start", background: "#fff", border: "1.5px solid #E9A392", borderRadius: "10px", padding: "9px 15px", fontSize: "13px", fontWeight: "800", color: "#8C2F1C", cursor: "pointer" }}
                >
                  Télécharger une sauvegarde
                </div>
              </div>
            ) : null}
            {v.veilleAccueil ? (
              <div
                style={{ margin: "0 22px 12px", background: "#FCF1D8", borderRadius: "16px", padding: "13px 15px", display: "flex", alignItems: "flex-start", gap: "11px" }}
              >
                <div style={{ flex: "1", fontSize: "12.5px", color: "#6B4405", fontWeight: "700", lineHeight: "1.5" }}>
                  {v.veilleAccueilTexte}
                </div>
                <div
                  {...clic(v.veilleAccueilFermer)}
                  style={{ flex: "none", width: "26px", height: "26px", borderRadius: "9px", background: "rgba(255,255,255,.7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "800", color: "#6B4405", cursor: "pointer" }}
                >
                  ✕
                </div>
              </div>
            ) : null}
            {v.veilleSauvegarde ? (
              <div
                style={{ margin: "0 22px 12px", background: "#EFEDF9", borderRadius: "16px", padding: "13px 15px", display: "flex", flexDirection: "column", gap: "9px" }}
              >
                <div style={{ fontSize: "12.5px", color: "#5A5280", fontWeight: "700", lineHeight: "1.5" }}>
                  {v.veilleSauvegardeTexte}
                </div>
                <div
                  {...clic(v.veilleSauvegardeAction)}
                  style={{ alignSelf: "flex-start", background: "#fff", borderRadius: "10px", padding: "9px 15px", fontSize: "13px", fontWeight: "800", color: "#4A3F8A", cursor: "pointer", boxShadow: "0 3px 10px -6px rgba(60,50,90,.3)" }}
                >
                  Télécharger une sauvegarde
                </div>
              </div>
            ) : null}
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
            {v.isImpots ? <Impots v={v} /> : null}
            {v.isBaremes ? <Baremes v={v} /> : null}
            {v.isJournee ? <Journee v={v} /> : null}
            {v.isPlanning ? <Planning v={v} /> : null}
            {v.isRappels ? <Rappels v={v} /> : null}
            {v.isGuide ? <Guide v={v} /> : null}
            {/* Frise de saison, après le contenu : la seule vraie réserve d'espace
                de l'application (§5.12 bis). Aucun texte ne peut être dessous. */}
            <Frise dessins={v.themeDessins} />
          </div>
          {/* ANNULER LA DERNIÈRE ACTION — voir logic/annuler.js.
              ⚠️ Posé HORS de la zone défilante, juste au-dessus de la barre de
              navigation. Placé en haut du défilement, il se retrouvait à plusieurs
              centaines de pixels au-dessus de l'œil : on marque une nature après
              avoir fait défiler jusqu'au jour, donc on ne le voyait jamais.
              Les appuis passent à côté de la carte : voir pointerEvents. */}
          {v.annulerShow ? (
            <div
              style={{ position: "absolute", left: "0", right: "0", bottom: v.annulerBas, zIndex: "15", padding: "0 22px", pointerEvents: "none" }}
            >
              <div
                style={{ background: "#EFEDF9", border: "1.5px solid #D8D2E6", borderRadius: "16px", padding: "11px 13px", display: "flex", alignItems: "center", gap: "10px", pointerEvents: "auto", boxShadow: "0 10px 26px -12px rgba(40,30,60,.5)" }}
              >
                <div
                  style={{ flex: "1", minWidth: "0", fontSize: "12px", color: "#5A5280", fontWeight: "700", lineHeight: "1.45" }}
                >
                  {v.annulerTexte}
                </div>
                <div
                  {...clic(v.annulerAction)}
                  role="button"
                  aria-label="Annuler la dernière action"
                  style={{ flex: "none", background: "#fff", borderRadius: "10px", padding: "8px 14px", fontSize: "12.5px", fontWeight: "800", color: "#5A5280", cursor: "pointer", boxShadow: "0 2px 6px -3px rgba(60,50,90,.3)" }}
                >
                  Annuler
                </div>
              </div>
            </div>
          ) : null}
          {/* BOTTOM NAV — forme téléphone seulement : la forme ordinateur a sa
              barre latérale, et deux navigations vaudraient moins qu'une. */}
          {v.railShow ? null : <BottomNav v={v} />}
        </div>
      </div>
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
