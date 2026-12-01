import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Déduction fiscale — ce qu'il faut reporter sur la déclaration de
 * revenus de l'assistante maternelle.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Impots({ v }) {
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
            Ma déclaration de revenus
          </div>
        </div>
      </div>

      {/* année */}
      <div
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.impotsPrev)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ‹
        </div>
        <div
          style={{ flex: "1", textAlign: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
        >
          Revenus {v.impotsAnneeLabel}
        </div>
        <div
          {...clic(v.impotsNext)}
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
          {v.impotsMethode}
        </div>
      </div>

      {/* le SMIC retenu */}
      <div
        style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "9px" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: "1", fontSize: "13.5px", fontWeight: "700", color: "#3A3550" }}>
            {v.impotsSmicLabel}
          </div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.01"
            min="0"
            value={v.impotsSmic}
            placeholder={v.impotsSmicPlaceholder}
            onChange={v.onImpotsSmic}
            style={{ width: "88px", flex: "none", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}>
          {v.impotsSmicAide}
        </div>
        <div style={{ fontSize: "11.5px", color: "#2B745C", fontWeight: "700", lineHeight: "1.45" }}>
          {v.impotsParJour}
        </div>
        <div
          {...clic(v.navBaremes)}
          style={{ fontSize: "12px", color: "#2B745C", fontWeight: "800", textDecoration: "underline", cursor: "pointer" }}
        >
          Voir les barèmes et leurs sources officielles
        </div>
      </div>

      {v.impotsNoRows ? (
        <>
          <div
            style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "18px", padding: "26px 20px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ fontSize: "13.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}>
              Aucune heure saisie sur cette année. Choisissez une autre année.
            </div>
          </div>
        </>
      ) : null}

      {/* une carte par enfant */}
      {(v.impotsRows || []).map((r, $index) => (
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
                      {r.joursLabel} · {r.moisLabel}
                    </div>
                  </div>
                  {r.majoree ? (
                    <div
                      style={{ flex: "none", background: "#EFEDF9", color: "#4A3F8A", borderRadius: "7px", padding: "3px 8px", fontSize: "10.5px", fontWeight: "800" }}
                    >
                      4 × SMIC
                    </div>
                  ) : null}
                </div>

                <div style={{ marginTop: "13px", display: "flex", flexDirection: "column", gap: "7px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ color: "#6B6580", fontWeight: "700" }}>Salaire perçu</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.salaireLabel}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ color: "#6B6580", fontWeight: "700" }}>+ entretien et repas</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.entretienLabel}</span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", paddingTop: "6px", borderTop: "1px solid #F0EEF8" }}
                  >
                    <span style={{ color: "#6B6580", fontWeight: "800" }}>Sommes reçues</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.recuLabel}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span style={{ color: "#6B6580", fontWeight: "700" }}>− déduction forfaitaire</span>
                    <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.deductionLabel}</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>{r.calculLabel}</div>
                  {r.kmShow ? (
                    <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>
                      Kilomètres non comptés : {r.kmLabel}
                    </div>
                  ) : null}
                </div>

                {r.plafonnee ? (
                  <>
                    <div
                      style={{ marginTop: "12px", background: "#FCF1D8", borderRadius: "12px", padding: "11px 13px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
                    >
                      {r.plafonneeLabel}
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      style={{ marginTop: "12px", borderRadius: "14px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "14px 16px", color: "#221F33" }}
                    >
                      <div
                        style={{ fontSize: "10.5px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase" }}
                      >
                        À déclarer pour cet enfant
                      </div>
                      <div
                        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "800", lineHeight: "1.1", marginTop: "3px" }}
                      >
                        {r.aDeclarerLabel}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : null}
        </Fragment>
      ))}

      {v.impotsShowTotal ? (
        <>
          <div
            style={{ margin: "16px 22px 0", borderRadius: "20px", border: "2px solid #5FA98C", padding: "16px 18px" }}
          >
            <div
              style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", fontWeight: "700", color: "#3A3550", padding: "2px 0" }}
            >
              <span>Sommes reçues — tous enfants</span>
              <span>{v.impotsTotalRecu}</span>
            </div>
            <div
              style={{ display: "flex", justifyContent: "space-between", fontSize: "13.5px", fontWeight: "700", color: "#3A3550", padding: "2px 0" }}
            >
              <span>Déduction forfaitaire</span>
              <span>{v.impotsTotalDeduction}</span>
            </div>
            <div
              style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "8px", paddingTop: "10px", borderTop: "1px solid #DCE7DE" }}
            >
              <span style={{ fontSize: "14px", fontWeight: "800", color: "#3A3550" }}>Total à déclarer</span>
              <span
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "23px", fontWeight: "800", color: "#2B745C" }}
              >
                {v.impotsTotalADeclarer}
              </span>
            </div>
            <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginTop: "5px" }}>
              {v.impotsTotalJours}
            </div>
          </div>
        </>
      ) : null}

      {v.impotsKmExclus ? (
        <>
          <div
            style={{ margin: "12px 22px 0", background: "#FCF1D8", borderRadius: "14px", padding: "12px 14px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
          >
            {v.impotsKmExclus}
          </div>
        </>
      ) : null}

      <div
        style={{ margin: "12px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.impotsPlafond}
      </div>
      <div
        style={{ margin: "8px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.impotsAvertissement}
      </div>
    </>
  );
}
