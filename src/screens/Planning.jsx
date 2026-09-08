import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran « Mes congés » — poser ses semaines, noter celles des familles.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */

/** Une période : deux dates, un libellé, l'écrit et la suppression. */
function Periode({ p }) {
  return (
    <div
      style={{ background: "#FBFAFE", borderRadius: "13px", padding: "11px 12px", display: "flex", flexDirection: "column", gap: "8px" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
        <div style={{ flex: "1", minWidth: "0", fontSize: "13px", fontWeight: "800", color: "#3A3550" }}>
          {p.resume}
        </div>
        {p.joursLabel ? (
          <span style={{ flex: "none", fontSize: "11.5px", fontWeight: "800", color: "#2B745C" }}>
            {p.joursLabel}
          </span>
        ) : null}
        {p.estMienne ? <span style={css(p.eteStyle)}>{p.eteLabel}</span> : null}
        {p.enfantLabel ? (
          <span
            style={{ flex: "none", background: "#EFEDF9", color: "#4A3F8A", borderRadius: "7px", padding: "2px 8px", fontSize: "10.5px", fontWeight: "800" }}
          >
            {p.enfantLabel}
          </span>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
        <input
          type="date"
          value={p.debut}
          onChange={p.onDebut}
          style={{ flex: "1", minWidth: "0", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 8px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
        />
        <span style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>→</span>
        <input
          type="date"
          value={p.fin}
          onChange={p.onFin}
          style={{ flex: "1", minWidth: "0", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 8px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
        />
      </div>
      {p.invalide ? (
        <div style={{ fontSize: "11.5px", color: "#8C2F1C", fontWeight: "700" }}>{p.invalideTexte}</div>
      ) : null}
      <input
        type="text"
        autoComplete="off"
        value={p.libelle}
        onChange={p.onLibelle}
        placeholder={p.libellePlaceholder}
        style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {p.estMienne ? (
          <>
            <div {...clic(p.onCommunique)} style={css(p.communiqueCheck)}>{p.communiqueCoche}</div>
            <div style={{ flex: "1", fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>
              Communiquée par écrit aux familles
            </div>
          </>
        ) : (
          <div style={{ flex: "1" }} />
        )}
        <div
          {...clic(p.onRetirer)}
          style={{ flex: "none", fontSize: "11.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
        >
          Retirer
        </div>
      </div>
    </div>
  );
}

export default function Planning({ v }) {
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
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>À poser à l'avance</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Mes congés
          </div>
        </div>
      </div>

      {/* l'année */}
      <div
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.planPrec)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ‹
        </div>
        <div
          style={{ flex: "1", textAlign: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
        >
          Année {v.planAnnee}
        </div>
        <div
          {...clic(v.planSuiv)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ›
        </div>
      </div>

      {/* l'échéance */}
      <div style={{ margin: "12px 22px 0" }}>
        <div style={css(v.planEcheanceStyle)}>
          <b>{v.planEcheanceLabel}</b>
          {" "}
          {v.planEcheanceTexte}
        </div>
      </div>

      {/* mes congés */}
      <div
        style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em" }}
          >
            Mes congés
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", marginTop: "2px" }}>
            {v.planOuvrables} · {v.planOuvrablesEte}
          </div>
        </div>

        {v.planAucuneMienne ? (
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>
            Aucune période posée pour cette année.
          </div>
        ) : null}

        {(v.planMiennes || []).map((p, $index) => (
          <Fragment key={$index}>
            <Periode p={p} />
          </Fragment>
        ))}

        <div
          {...clic(v.planAjouterMienne)}
          style={{ textAlign: "center", border: "1.5px dashed #C8C3D6", borderRadius: "11px", padding: "10px", fontSize: "12.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
        >
          + Ajouter une période
        </div>

        {!v.planAucuneMienne ? (
          <>
            <div
              style={{ fontSize: "12px", fontWeight: "700", lineHeight: "1.45", borderRadius: "10px", padding: "9px 11px", background: v.planQuatreSemaines ? "#E6F0E7" : "#FCF1D8", color: v.planQuatreSemaines ? "#2E7D63" : "#6B4405" }}
            >
              {v.planQuatreSemainesLabel}
            </div>
            {v.planAcquisShow ? (
              <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}>{v.planAcquisLabel}</div>
            ) : null}
            {v.planDepasse ? (
              <div
                style={{ fontSize: "12px", fontWeight: "800", color: "#8C2F1C", background: "#FDE7E1", borderRadius: "10px", padding: "9px 11px", lineHeight: "1.45" }}
              >
                {v.planDepasseLabel}
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {/* les absences des familles */}
      <div
        style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em" }}
          >
            Absences des familles
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", marginTop: "2px" }}>
            Les vacances qu'elles vous annoncent
          </div>
        </div>

        {v.planAucuneFamille ? (
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>
            Rien d'annoncé pour cette année.
          </div>
        ) : null}

        {(v.planFamilles || []).map((p, $index) => (
          <Fragment key={$index}>
            <Periode p={p} />
          </Fragment>
        ))}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
          {(v.planEnfantsPourAjout || []).map((e, $index) => (
            <Fragment key={$index}>
              <div {...clic(e.onAjouter)} style={css(e.style)}>
                <span style={{ fontSize: "14px", lineHeight: "1" }}>{e.initial}</span>
                <span>+ {e.prenom}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      {/* la note écrite */}
      <div
        {...clic(v.planImprimer)}
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#48806A", borderRadius: "16px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.7)" }}
      >
        <span
          style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
        >
          Note de congés à remettre
        </span>
      </div>
      <div
        style={{ margin: "8px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.planNoteAide}
      </div>
      {v.planCommuniqueLabel ? (
        <div
          style={{ margin: "6px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}
        >
          {v.planCommuniqueLabel}
        </div>
      ) : null}
      <div
        style={{ margin: "12px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.planRienEcrit}
      </div>
    </>
  );
}
