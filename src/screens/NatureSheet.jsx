import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic, fondSurcouche } from '../lib/a11y.js';

/**
 * Feuille de sélection de la nature d'un jour (présence, absence, congé, férié).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function NatureSheet({ v }) {
  return (
    <>
      <div
        {...fondSurcouche(v.closeNatureSheet)}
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
              Nature du jour
            </div>
            <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{v.natureSheetDayLabel}</div>
          </div>
          <div
            {...clic(v.closeNatureSheet, 'Fermer la nature du jour')}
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
        {v.natureSheetFerieShow ? (
          <>
            <div
              style={{ margin: "10px 22px 0", background: "#E2EAFB", borderRadius: "16px", padding: "11px 14px" }}
            >
              <div
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}
              >
                {"🎌 "}
                {v.natureSheetFerieNom}
                {" — jour férié"}
              </div>
              <div
                style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", marginTop: "3px" }}
              >
                {v.natureSheetFerieNote}
              </div>
            </div>
          </>
        ) : null}
        <div style={{ padding: "10px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
          {(v.natureSheetOptions || []).map((o, $index) => (
            <Fragment key={$index}>
              <div {...clic(o.onClick)} style={css(o.rowStyle)}>
                <span
                  style={css(`width:38px;height:38px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;font-size:18px;background:${o.bg};`)}
                >
                  {o.emoji}
                </span>
                {" "}
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div
                    style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
                  >
                    {o.label}
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{o.note}</div>
                </div>
                {o.selected ? (
                  <>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#3FA37B"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                ) : null}
              </div>
            </Fragment>
          ))}
        </div>
        <div
          style={{ margin: "14px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", textAlign: "center" }}
        >
          {"Congé AM et férié chômé ferment l'accueil pour "}
          <b>tous les enfants</b>
          {" ce jour-là (heures à 0, champ verrouillé). Repassez le jour en « Présence » pour déverrouiller et ressaisir les heures."}
        </div>
      </div>
    </>
  );
}
