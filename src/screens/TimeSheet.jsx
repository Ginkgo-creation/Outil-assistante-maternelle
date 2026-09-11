import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic, fondSurcouche } from '../lib/a11y.js';

/**
 * Feuille de sélection d'une heure de début / fin d'accueil.
 * Remplace un <select> natif, qui ne s'ouvre pas sur iPhone en mode « écran d'accueil ».
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function TimeSheet({ v }) {
  return (
    <>
      <div
        {...fondSurcouche(v.closeTimeSheet)}
        style={{ position: "absolute", inset: "0", background: "rgba(58,53,80,.4)", backdropFilter: "blur(2px)", zIndex: "20" }}
      />
      <div
        className="om-feuille"
        style={{ position: "absolute", left: "0", right: "0", bottom: "0", zIndex: "21", background: "#EEF3EC", borderRadius: "28px 28px 0 0", padding: "8px 0 26px", boxShadow: "0 -16px 40px -16px rgba(40,30,60,.4)" }}
      >
        <div
          style={{ width: "42px", height: "5px", borderRadius: "3px", background: "#D8D2E6", margin: "8px auto 4px" }}
        />
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 22px 2px" }}
        >
          <div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "18px", fontWeight: "700", color: "#3A3550" }}
            >
              {v.timeSheetTitle}
            </div>
            <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{v.timeSheetSub}</div>
          </div>
          <div
            {...clic(v.closeTimeSheet, 'Fermer le choix de l’heure')}
            style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#E3EBE2", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#7C77A0"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </div>
        </div>
        <div
          className="om-screen"
          style={{ marginTop: "10px", padding: "2px 22px 6px", maxHeight: "44vh", overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "8px" }}
        >
          {(v.timeSheetOptions || []).map((t, $index) => (
            <Fragment key={$index}>
              <div {...clic(t.onClick)} style={css(t.style)}>{t.label}</div>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
