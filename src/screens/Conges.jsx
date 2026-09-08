import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Congés payés — estimation par la méthode du 1/10e sur la période de
 * référence (1er juin → 31 mai).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Conges({ v }) {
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
            Congés payés
          </div>
        </div>
      </div>
      {/* reference period selector */}
      <div
        style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "14px", padding: "9px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.congesPrevYear, 'Année précédente')}
          style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flex: "none" }}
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
        <div style={{ textAlign: "center", padding: "0 6px" }}>
          <div
            style={{ fontSize: "10px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em" }}
          >
            Période de référence
          </div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#3A3550", marginTop: "1px" }}
          >
            {v.congesPeriodLabel}
          </div>
        </div>
        <div
          {...clic(v.congesNextYear, 'Année suivante')}
          style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flex: "none" }}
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
      {/* method note */}
      <div style={{ margin: "14px 22px 0", background: "#EFEDF9", borderRadius: "14px", padding: "13px 15px" }}>
        <div style={{ fontSize: "12.5px", color: "#5A5280", fontWeight: "700", lineHeight: "1.5" }}>
          <span style={{ color: "#4A3F8A", fontWeight: "800" }}>Deux méthodes, la plus favorable :</span>
          {" "}
          {v.congesMethodeTexte}
        </div>
      </div>
      {/* legal warning */}
      <div
        style={{ margin: "12px 22px 0", background: "#FCF3E4", border: "1.5px solid #EBCB8C", borderRadius: "14px", padding: "13px 15px" }}
      >
        <div style={{ display: "flex", gap: "9px", alignItems: "flex-start" }}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C58A28"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none", marginTop: "1px" }}
          >
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
          <div style={{ fontSize: "12px", color: "#7A5A18", fontWeight: "700", lineHeight: "1.5" }}>
            <b style={{ color: "#6A4D12" }}>Estimation à vérifier — pas une valeur légale.</b>
            {" "}
            {v.congesAcquisTexte}
            {" Montants en net, à vérifier selon le contrat et la convention collective des assistants maternels."}
          </div>
        </div>
      </div>
      {v.congesHasRows ? (
        <>
          {/* per child */}
          <div style={{ margin: "14px 22px 0", display: "flex", flexDirection: "column", gap: "14px" }}>
            {(v.congesRows || []).map((r, $index) => (
              <Fragment key={$index}>
                <div
                  style={{ background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={css(r.avatarStyle)}>
                      <span style={{ fontSize: "18px", lineHeight: "1.05" }}>{r.initial}</span>
                      <span
                        style={{ fontSize: "9px", fontWeight: "800", letterSpacing: ".04em", lineHeight: "1", marginTop: "1px" }}
                      >
                        {r.inits}
                      </span>
                    </div>
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <div
                        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
                      >
                        {r.prenom}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>{r.moisLabel}</div>
                    </div>
                  </div>
                  <div
                    style={{ marginTop: "12px", borderRadius: "14px", background: "linear-gradient(150deg,#7C83DB,#9D7CDB)", padding: "14px 16px", color: "#221F33" }}
                  >
                    <div
                      style={{ fontSize: "10.5px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase" }}
                    >
                      Indemnité estimée · {r.methodeLabel}
                    </div>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "800", lineHeight: "1.1", marginTop: "3px" }}
                    >
                      {r.indemnLabel}
                    </div>
                    <div style={{ fontSize: "11.5px", marginTop: "3px" }}>{r.methodeSousTitre}</div>
                  </div>
                  {/* les deux méthodes, celle retenue en vert */}
                  <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "3px" }}>
                    <div style={css(r.dixiemeStyle)}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>
                        Dixième de la rémunération
                        {r.dixiemeRetenu ? <b style={{ color: "#2B745C" }}>{"  · retenu"}</b> : null}
                      </span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.dixiemeLabel}</span>
                    </div>
                    <div style={css(r.maintienStyle)}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>
                        Maintien de salaire
                        {r.maintienRetenu ? <b style={{ color: "#2B745C" }}>{"  · retenu"}</b> : null}
                      </span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.maintienLabel}</span>
                    </div>
                    <div
                      style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", padding: "3px 11px 0", lineHeight: "1.45" }}
                    >
                      {r.ecartLabel}
                    </div>
                  </div>
                  <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "7px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Salaire net cumulé</span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.cumulLabel}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Jours ouvrables acquis</span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.joursLabel}</span>
                    </div>
                    <div
                      style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}
                    >
                      {r.joursDetail}
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* grand total */}
          {v.congesShowTotal ? (
            <>
              <div
                style={{ margin: "16px 22px 0", borderRadius: "20px", border: "2px solid #9D7CDB", padding: "16px 18px" }}
              >
                <div
                  style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "700", color: "#3A3550", padding: "2px 0" }}
                >
                  <span>Salaire net cumulé — tous enfants</span>
                  <span>{v.congesTotalCumul}</span>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700", color: "#6B6580", padding: "2px 0" }}
                >
                  <span>Jours acquis cumulés</span>
                  <span>{v.congesTotalJours}</span>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Quicksand',sans-serif", fontSize: "18px", fontWeight: "800", color: "#5A4F9E", borderTop: "1px solid #EDEAF6", marginTop: "6px", paddingTop: "9px" }}
                >
                  <span>Indemnité estimée — total</span>
                  <span>{v.congesTotalIndemn}</span>
                </div>
              </div>
            </>
          ) : null}
          <div
            style={{ margin: "14px 22px 0", textAlign: "center", fontSize: "11px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}
          >
            Jours acquis : 2,5 jours ouvrables par mois travaillé, plafonnés à 30 jours.
            <br />
            Estimation à vérifier selon le contrat et la convention collective des assistants maternels.
          </div>
        </>
      ) : null}
      {v.congesNoRows ? (
        <>
          <div
            style={{ margin: "18px 22px 0", textAlign: "center", fontSize: "13px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", padding: "24px 0" }}
          >
            Aucun salaire enregistré sur cette période de référence.
            <br />
            Saisissez des heures pour estimer les congés payés.
          </div>
        </>
      ) : null}
    </>
  );
}
