import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran « Ma journée » — tous les enfants d'une même journée, sur une frise.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Journee({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          {...clic(v.navDashboard, 'Retour à l’accueil')}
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
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Tous les enfants</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Ma journée
          </div>
        </div>
      </div>

      {/* le jour */}
      <div
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.journeePrec)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ‹
        </div>
        <div style={{ flex: "1", minWidth: "0", textAlign: "center" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.journeeLabel}
          </div>
          {v.journeeSous ? (
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>{v.journeeSous}</div>
          ) : null}
        </div>
        <div
          {...clic(v.journeeSuiv)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ›
        </div>
      </div>

      {!v.journeeEstAujourdhui ? (
        <div
          {...clic(v.journeeRetour)}
          style={{ margin: "8px 22px 0", textAlign: "center", fontSize: "12.5px", fontWeight: "800", color: "#2B745C", cursor: "pointer" }}
        >
          Revenir à aujourd'hui
        </div>
      ) : null}

      {v.journeeVide ? (
        <>
          <div
            style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "18px", padding: "26px 20px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ fontSize: "13.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}>
              {v.journeeVideTexte}
            </div>
          </div>
        </>
      ) : null}

      {!v.journeeVide ? (
        <>
          {/* la capacité d'agrément */}
          {v.journeeCapaciteShow ? (
            <div style={{ margin: "12px 22px 0" }}>
              <div style={css(v.journeeCapaciteStyle)}>{v.journeeCapaciteLabel}</div>
            </div>
          ) : null}
          {v.journeeSansHorairesShow ? (
            <div
              style={{ margin: "12px 22px 0", background: "#FCF1D8", borderRadius: "12px", padding: "11px 13px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
            >
              {v.journeeSansHorairesTexte}
            </div>
          ) : null}
          {v.journeeCapaciteAbsente ? (
            <div
              style={{ margin: "12px 22px 0", background: "#EFEDF9", borderRadius: "12px", padding: "11px 13px", fontSize: "12px", color: "#5A5280", fontWeight: "700", lineHeight: "1.45" }}
            >
              {v.journeeCapaciteAbsenteTexte}
            </div>
          ) : null}

          {/* la frise */}
          <div
            style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 15px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            {/* graduations */}
            <div style={{ position: "relative", height: "14px", marginLeft: "44px", marginBottom: "4px" }}>
              {(v.journeeGraduations || []).map((g, $index) => (
                <Fragment key={$index}>
                  <div
                    style={{ position: "absolute", left: g.gauche, transform: "translateX(-50%)", fontSize: "9.5px", color: "#6B6580", fontWeight: "800" }}
                  >
                    {g.label}
                  </div>
                </Fragment>
              ))}
            </div>

            {(v.journeeLignes || []).map((l, $index) => (
              <Fragment key={$index}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                  <div {...clic(l.onFiche)} style={css(l.avatarStyle + 'cursor:pointer;')}>
                    <div>{l.initial}</div>
                  </div>
                  <div
                    style={{ flex: "1", minWidth: "0", position: "relative", height: "40px", background: "#FBFAFE", borderRadius: "9px", overflow: "hidden" }}
                  >
                    {l.barre ? <div style={css(l.barreStyle)} /> : null}
                  </div>
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "44px", marginTop: "3px" }}
                >
                  <div
                    style={{ flex: "1", minWidth: "0", display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}
                  >
                    <span style={{ fontSize: "12.5px", fontWeight: "800", color: "#3A3550" }}>{l.prenom}</span>
                    {l.creneau ? (
                      <span style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}>
                        {l.creneau} ({l.dureePrevue})
                      </span>
                    ) : null}
                    <span style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>{l.saisiLabel}</span>
                    {l.ecartLabel ? <span style={css(l.ecartStyle)}>{l.ecartLabel}</span> : null}
                    {l.natureShow ? <span style={css(l.natureStyle)}>{l.natureLabel}</span> : null}
                  </div>
                  {l.saisieShow ? (
                    <>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        step="0.25"
                        min="0"
                        value={l.saisieValue}
                        placeholder="0"
                        aria-label={"Heures de " + l.prenom}
                        onChange={l.onSaisie}
                        style={{ width: "52px", flex: "none", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "7px 5px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
                      />
                      <span
                        style={{ fontSize: "11px", flex: "none", color: "#6B6580", fontWeight: "700" }}
                      >
                        h
                      </span>
                    </>
                  ) : null}
                </div>
              </Fragment>
            ))}
          </div>

          {/* totaux */}
          <div
            style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "16px", padding: "13px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "4px" }}
          >
            <div style={{ fontSize: "13px", fontWeight: "800", color: "#3A3550" }}>{v.journeeSimultaneLabel}</div>
            {v.journeeAmplitude ? (
              <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>{v.journeeAmplitude}</div>
            ) : null}
            <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>{v.journeeTotalPrevu}</div>
            {v.journeeTotalSaisi ? (
              <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>{v.journeeTotalSaisi}</div>
            ) : null}
          </div>

          <div
            style={{ margin: "10px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
          >
            {v.journeeSaisieNote}
          </div>
          <div
            style={{ margin: "10px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
          >
            {v.journeeDeuxHorloges}
          </div>
        </>
      ) : null}
    </>
  );
}
