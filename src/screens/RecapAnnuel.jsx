import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Récap annuel — dû / payé / reste à payer mois par mois, export Excel.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function RecapAnnuel({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          {...clic(v.navRecapHome, 'Retour au récapitulatif')}
          style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F2856D"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Vue d'ensemble · année</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Récap mensuel
          </div>
        </div>
      </div>
      {/* year selector */}
      <div
        style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "14px", padding: "9px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.recapPrevYear, 'Année précédente')}
          style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
        >
          <svg
            width="15"
            height="15"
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
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
        >
          {v.recapYearLabel}
        </span>
        <div
          {...clic(v.recapNextYear, 'Année suivante')}
          style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
        >
          <svg
            width="15"
            height="15"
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
      {/* year totals */}
      <div
        style={{ margin: "14px 22px 0", borderRadius: "24px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "20px 22px", color: "#221F33", position: "relative", overflow: "hidden", boxShadow: "0 16px 30px -14px rgba(124,131,219,.6)" }}
      >
        <div
          style={{ position: "absolute", right: "-24px", top: "-24px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,.12)" }}
        />
        <div
          style={{ fontSize: "12px", fontWeight: "800", letterSpacing: ".05em", textTransform: "uppercase", fontFamily: "'Quicksand',sans-serif" }}
        >
          Total dû en {v.recapYearLabel}
        </div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "38px", fontWeight: "700", lineHeight: "1", marginTop: "6px" }}
        >
          {v.recapTotalDue}
        </div>
        <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
          <span
            style={{ background: "rgba(255,255,255,.2)", borderRadius: "999px", padding: "5px 12px", fontSize: "12px", fontWeight: "700" }}
          >
            Payé {v.recapTotalPaid}
          </span>
          <span
            style={{ background: "rgba(255,255,255,.2)", borderRadius: "999px", padding: "5px 12px", fontSize: "12px", fontWeight: "700" }}
          >
            Reste {v.recapTotalReste}
          </span>
        </div>
      </div>
      {/* table */}
      <div
        style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "20px", padding: "6px 0 4px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", overflow: "hidden" }}
      >
        <div
          style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr 1fr 1fr", alignItems: "center", padding: "12px 14px 8px" }}
        >
          <span
            style={{ fontSize: "10.5px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".03em" }}
          >
            Mois
          </span>
          <span
            style={{ fontSize: "10.5px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".03em", textAlign: "right" }}
          >
            Dû
          </span>
          <span
            style={{ fontSize: "10.5px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".03em", textAlign: "right" }}
          >
            Payé
          </span>
          <span
            style={{ fontSize: "10.5px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".03em", textAlign: "right" }}
          >
            Reste
          </span>
        </div>
        {(v.recapRows || []).map((r, $index) => (
          <Fragment key={$index}>
            <div style={css(r.rowStyle)}>
              <span style={css(r.nameStyle)}>{r.name}</span>
              {" "}
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B6580", textAlign: "right" }}>{r.dueLabel}</span>
              {" "}
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B6580", textAlign: "right" }}>{r.paidLabel}</span>
              {" "}
              <span style={css(`font-size:12.5px;font-weight:800;color:${r.resteColor};text-align:right;`)}>{r.resteLabel}</span>
            </div>
          </Fragment>
        ))}
        <div
          style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr 1fr 1fr", alignItems: "center", padding: "13px 14px", background: "#F7F5FD", borderTop: "2px solid #ECE9F6" }}
        >
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13.5px", fontWeight: "700", color: "#2B745C" }}
          >
            Total
          </span>
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#2B745C", textAlign: "right" }}
          >
            {v.recapTotalDue}
          </span>
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#2B745C", textAlign: "right" }}
          >
            {v.recapTotalPaid}
          </span>
          <span
            style={css(`font-family:'Quicksand',sans-serif;font-size:13px;font-weight:700;color:${v.recapResteColor};text-align:right;`)}
          >
            {v.recapTotalReste}
          </span>
        </div>
      </div>
      {/* export */}
      <div
        {...clic(v.doExport)}
        style={{ margin: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", background: "#338464", borderRadius: "18px", padding: "16px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(63,163,123,.6)" }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v12" />
          <path d="M7 10l5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
        <span
          style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
        >
          Exporter en Excel (.xlsx)
        </span>
      </div>
      <div
        style={{ margin: "10px 22px 0", textAlign: "center", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4" }}
      >
        Télécharge le tableau {v.recapYearLabel} (mois × enfant) ouvrable dans Excel.
      </div>
    </>
  );
}
