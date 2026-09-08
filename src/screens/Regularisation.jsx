import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Régularisation annuelle — comparaison, sur une année de contrat, entre
 * les heures réellement faites et les heures déjà payées.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Regularisation({ v }) {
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
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Estimation indicative</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Régularisation annuelle
          </div>
        </div>
      </div>

      {/* période */}
      <div
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.regulPrev)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ‹
        </div>
        <div
          style={{ flex: "1", textAlign: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}
        >
          {v.regulPeriodeLabel}
        </div>
        <div
          {...clic(v.regulNext)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ›
        </div>
      </div>

      {/* méthode */}
      <div style={{ margin: "12px 22px 0", background: "#EFEDF9", borderRadius: "14px", padding: "13px 15px" }}>
        <div style={{ fontSize: "12.5px", color: "#5A5280", fontWeight: "700", lineHeight: "1.5" }}>
          <span style={{ color: "#4A3F8A", fontWeight: "800" }}>Comment c'est calculé :</span>
          {" "}
          {v.regulMethode}
        </div>
      </div>

      {v.regulPartiel ? (
        <>
          <div
            style={{ margin: "10px 22px 0", background: "#FCF1D8", borderRadius: "14px", padding: "12px 14px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
          >
            {v.regulPartielLabel}
          </div>
        </>
      ) : null}

      {v.regulSansDate ? (
        <>
          <div
            style={{ margin: "10px 22px 0", background: "#FCF1D8", borderRadius: "14px", padding: "12px 14px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
          >
            {v.regulSansDateLabel}
          </div>
        </>
      ) : null}

      {v.regulNoRows ? (
        <>
          <div
            style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "18px", padding: "26px 20px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ fontSize: "13.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}>
              Aucune heure saisie sur cette période. Choisissez une autre année, ou saisissez les heures du contrat.
            </div>
          </div>
        </>
      ) : null}

      {/* une carte par enfant */}
      {(v.regulRows || []).map((r, $index) => (
        <Fragment key={$index}>
          {r.hasData ? (
            <>
              <div
                style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={css(r.avatarStyle)}>
                    <div>{r.initial}</div>
                    <div style={{ fontSize: "8px", fontWeight: "800", letterSpacing: ".04em" }}>{r.inits}</div>
                  </div>
                  <div style={{ flex: "1", minWidth: "0" }}>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
                    >
                      {r.prenom}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>
                      {r.periodeLabel}
                    </div>
                  </div>
                  <div style={css(r.typeStyle)}>{r.typeLabel}</div>
                </div>

                <div style={{ marginTop: "13px", display: "flex", flexDirection: "column", gap: "7px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ color: "#6B6580", fontWeight: "700" }}>Heures réellement faites</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.reellesLabel}</span>
                  </div>
                  {r.dejaPayeesShow ? (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                        <span style={{ color: "#6B6580", fontWeight: "700" }}>− heures en plus déjà réglées</span>
                        <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.dejaPayeesLabel}</span>
                      </div>
                    </>
                  ) : null}
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ color: "#6B6580", fontWeight: "700" }}>− heures mensualisées</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.mensualiseesLabel}</span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "8px", borderTop: "1px solid #F0EEF8" }}
                  >
                    <span style={{ color: "#6B6580", fontWeight: "800", fontSize: "13px" }}>Écart</span>
                    <span style={css(r.ecartStyle)}>{r.ecartLabel}</span>
                  </div>
                </div>

                {r.duShow ? (
                  <>
                    <div
                      style={{ marginTop: "12px", borderRadius: "14px", background: "linear-gradient(150deg,#E9A05B,#E2729C)", padding: "14px 16px", color: "#221F33" }}
                    >
                      <div
                        style={{ fontSize: "10.5px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase" }}
                      >
                        Complément à verser
                      </div>
                      <div
                        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "800", lineHeight: "1.1", marginTop: "3px" }}
                      >
                        {r.montantLabel}
                      </div>
                      <div style={{ fontSize: "11.5px", marginTop: "3px" }}>{r.calculLabel}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      style={{ marginTop: "12px", background: "#E6F0E7", borderRadius: "12px", padding: "11px 13px", fontSize: "12px", color: "#2B745C", fontWeight: "700", lineHeight: "1.45" }}
                    >
                      {r.rienLabel}
                    </div>
                  </>
                )}

                <div
                  style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "9px" }}
                >
                  {r.moisLabel}
                </div>
              </div>
            </>
          ) : null}
        </Fragment>
      ))}

      {v.regulShowTotal ? (
        <>
          <div
            style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "16px", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "baseline", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <span style={{ fontSize: "13.5px", color: "#3A3550", fontWeight: "800" }}>Total à verser</span>
            <span
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "21px", fontWeight: "800", color: "#9F5617" }}
            >
              {v.regulTotal}
            </span>
          </div>
        </>
      ) : null}

      <div
        style={{ margin: "14px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.regulPeriodeNote}
      </div>
    </>
  );
}
