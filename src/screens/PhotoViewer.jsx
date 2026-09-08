import { clic, fondSurcouche } from '../lib/a11y.js';
/**
 * Visionneuse plein écran d'une photo d'activité.
 *
 * Structure reprise des autres surcouches de l'application (sélecteur de
 * semaine, nature du jour) : un fond cliquable qui referme, puis le contenu
 * au-dessus — ainsi un appui sur « Supprimer » ne referme pas la visionneuse
 * avant que la confirmation ait répondu.
 *
 * L'image met quelques dizaines de millisecondes à arriver (lecture depuis
 * IndexedDB, voir logic/photos.js) : on affiche le fond sombre en attendant.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/parts/activites.js).
 */
export default function PhotoViewer({ v }) {
  return (
    <>
      <div
        {...fondSurcouche(v.photoViewerClose)}
        style={{ position: "absolute", inset: "0", zIndex: "80", background: "rgba(24,20,36,.94)", cursor: "pointer" }}
      />
      <div
        style={{ position: "absolute", inset: "0", zIndex: "81", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", pointerEvents: "none" }}
      >
        {v.photoViewerUrl ? (
          <>
            <img
              src={v.photoViewerUrl}
              alt=""
              style={{ maxWidth: "100%", maxHeight: "74vh", borderRadius: "14px", objectFit: "contain" }}
            />
          </>
        ) : null}
      </div>
      <div
        style={{ position: "absolute", left: "0", right: "0", bottom: "calc(22px + env(safe-area-inset-bottom))", zIndex: "82", display: "flex", justifyContent: "center", gap: "10px" }}
      >
        <div
          {...clic(v.photoViewerClose, 'Fermer la photo')}
          style={{ background: "rgba(255,255,255,.18)", borderRadius: "13px", padding: "11px 20px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#fff", cursor: "pointer" }}
        >
          Fermer
        </div>
        <div
          {...clic(v.photoViewerDelete)}
          style={{ background: "rgba(226,106,80,.92)", borderRadius: "13px", padding: "11px 20px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#fff", cursor: "pointer" }}
        >
          Supprimer
        </div>
      </div>
    </>
  );
}
