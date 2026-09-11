import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic, fondSurcouche } from '../lib/a11y.js';

/**
 * Feuille de sélection de la semaine à saisir (mois précédent / suivant).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function WeekPickerSheet({ v }) {
  return (
    <>
      <div
        {...fondSurcouche(v.closePicker)}
        style={{ position: "absolute", inset: "0", background: "rgba(58,53,80,.4)", backdropFilter: "blur(2px)", zIndex: "20" }}
      />
      <div
        className="om-feuille"
        style={{ position: "absolute", left: "0", right: "0", bottom: "0", zIndex: "21", background: "#EEF3EC", borderRadius: "28px 28px 0 0", padding: "8px 0 24px", boxShadow: "0 -16px 40px -16px rgba(40,30,60,.4)", maxHeight: "88%", display: "flex", flexDirection: "column" }}
      >
        <div
          style={{ width: "42px", height: "5px", borderRadius: "3px", background: "#D8D2E6", margin: "8px auto 4px" }}
        />
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 22px 4px" }}
        >
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "18px", fontWeight: "700", color: "#3A3550" }}
          >
            Choisir une semaine
          </div>
          <div
            {...clic(v.closePicker, 'Fermer le choix de la semaine')}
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
        {/* month stepper */}
        <div
          style={{ margin: "12px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            {...clic(v.pickerPrevMonth, 'Mois précédent')}
            style={{ width: "38px", height: "38px", borderRadius: "12px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5FA98C"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </div>
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.pickerMonthLabel}
          </span>
          <div
            {...clic(v.pickerNextMonth, 'Mois suivant')}
            style={{ width: "38px", height: "38px", borderRadius: "12px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5FA98C"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>
        {/* weeks list */}
        <div
          className="om-screen"
          style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "9px", overflowY: "auto" }}
        >
          {(v.pickerWeeks || []).map((w, $index) => (
            <Fragment key={$index}>
              <div {...clic(w.onClick)} style={css(w.rowStyle)}>
                <span style={css(w.labelStyle)}>{w.label}</span>
                {" "}
                <span style={css(w.valStyle)}>{w.totalLabel}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
