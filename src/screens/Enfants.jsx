import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Enfants — liste des fiches enfants.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Enfants({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0" }}>
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Mes accueillis</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
        >
          Enfants
        </div>
      </div>
      {v.enfantsEmpty ? (
        <>
          <div
            style={{ margin: "18px 22px 0", background: "#fff", borderRadius: "20px", padding: "26px 22px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ fontSize: "34px" }}>🐣</div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550", marginTop: "10px" }}
            >
              Aucun enfant pour l'instant
            </div>
            <div
              style={{ fontSize: "13px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "6px" }}
            >
              Touchez le bouton ci-dessous pour créer votre première fiche enfant.
            </div>
          </div>
        </>
      ) : null}
      <div style={{ margin: "16px 22px 0", display: "flex", flexDirection: "column", gap: "11px" }}>
        {(v.enfantsList || []).map((e, $index) => (
          <Fragment key={$index}>
            <div
              style={{ display: "flex", alignItems: "center", gap: "10px", background: "#fff", borderRadius: "20px", padding: "15px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
            >
              <div
                {...clic(e.onClick, e.ouvrirLabel)}
                style={{ display: "flex", alignItems: "center", gap: "14px", flex: "1", cursor: "pointer", minWidth: "0" }}
              >
                <div style={css(e.avatarStyle)}>
                  <span style={{ fontSize: "24px", lineHeight: "1.05" }}>{e.initial}</span>
                  <span
                    style={{ fontSize: "11px", fontWeight: "800", letterSpacing: ".04em", lineHeight: "1", marginTop: "2px" }}
                  >
                    {e.inits}
                  </span>
                </div>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                    <div
                      style={{ fontSize: "16px", fontWeight: "800", color: "#3A3550", fontFamily: "'Quicksand',sans-serif" }}
                    >
                      {e.fullName}
                    </div>
                    {v.showDemoBadge ? (
                      <>
                        <span
                          style={{ fontSize: "9.5px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase", color: "#846422", background: "#FCF1D8", borderRadius: "7px", padding: "2px 7px", flex: "none" }}
                        >
                          Exemple
                        </span>
                      </>
                    ) : null}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{e.subLabel}</div>
                </div>
              </div>
              <div
                {...clic(e.onDelete, e.supprimerLabel)}
                style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#FDECE7", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#E26A50"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                  <path d="M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </div>
              <div {...clic(e.onClick, e.ouvrirLabel)} style={{ cursor: "pointer", flex: "none" }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C8C3D6"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </div>
            </div>
          </Fragment>
        ))}
        <div
          {...clic(v.addChild)}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#fff", border: "2px dashed #D8D2E6", borderRadius: "20px", padding: "16px", cursor: "pointer" }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#5FA98C"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#2B745C" }}
          >
            Ajouter un enfant
          </span>
        </div>
      </div>
    </>
  );
}
