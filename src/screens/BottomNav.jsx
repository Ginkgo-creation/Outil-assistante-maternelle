import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Barre de navigation du bas (6 onglets).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function BottomNav({ v }) {
  return (
      <div
        style={{ flex: "none", position: "absolute", bottom: "0", left: "0", right: "0", background: "rgba(255,255,255,.92)", backdropFilter: "blur(10px)", borderTop: "1px solid #ECE9F6", display: "flex", padding: "10px 14px calc(14px + env(safe-area-inset-bottom))" }}
      >
        <div
          {...clic(v.navDashboard, 'Accueil')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navDashColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navDashColor};font-family:'Figtree',sans-serif;`)}
          >
            Accueil
          </span>
        </div>
        <div
          {...clic(v.navSaisie, 'Saisie')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navSaisieColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navSaisieColor};font-family:'Figtree',sans-serif;`)}
          >
            Saisie
          </span>
        </div>
        <div
          {...clic(v.navEnfants, 'Enfants')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navEnfantsColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 20a6 6 0 0 1 12 0" />
            <circle cx="17.5" cy="9" r="2.4" />
            <path d="M16 14.5a5 5 0 0 1 5 5" />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navEnfantsColor};font-family:'Figtree',sans-serif;`)}
          >
            Enfants
          </span>
        </div>
        <div
          {...clic(v.navObservations, 'Observations')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navObsColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 4h6a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
            <path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2" />
            <path d="M9 13l1.5 1.5L13 12" />
            <path d="M9 17.5h6" />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navObsColor};font-family:'Figtree',sans-serif;`)}
          >
            Observations
          </span>
        </div>
        <div
          {...clic(v.navRecap, 'Récap')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navRecapColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 3v18h18" />
            <rect x="7" y="11" width="3" height="6" rx="1" />
            <rect x="12" y="7" width="3" height="10" rx="1" />
            <rect x="17" y="13" width="3" height="4" rx="1" />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navRecapColor};font-family:'Figtree',sans-serif;`)}
          >
            Récap
          </span>
        </div>
        <div
          {...clic(v.navReglages, 'Réglages')}
          style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.navReglColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
            />
          </svg>
          <span
            className="om-nav-label"
            style={css(`font-size:10.5px;font-weight:800;color:${v.navReglColor};font-family:'Figtree',sans-serif;`)}
          >
            Réglages
          </span>
        </div>
      </div>
  );
}
