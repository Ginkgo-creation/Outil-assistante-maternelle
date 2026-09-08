import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran « À vérifier » — les échéances et ce qui demande de l'attention.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */

export default function Rappels({ v }) {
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
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Échéances et points d'attention</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            À vérifier
          </div>
        </div>
      </div>

      {/* la liste */}
      <div
        style={{ margin: "14px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}
      >
        {v.rapVide ? (
          <div
            style={{ background: "#E6F0E7", borderRadius: "14px", padding: "13px 15px", fontSize: "12.5px", color: "#2B745C", fontWeight: "700", lineHeight: "1.5" }}
          >
            {v.rapVideTexte}
          </div>
        ) : null}

        {(v.rapListe || []).map((r, $index) => (
          <Fragment key={$index}>
            <div {...clic(r.onAller)} style={css(r.carteStyle)}>
              <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                <div style={css(r.titreStyle)}>{r.titre}</div>
                <div style={{ flex: "1" }} />
                {r.niveauShow ? <span style={css(r.niveauStyle)}>{r.niveauLabel}</span> : null}
              </div>
              <div style={css(r.detailStyle)}>{r.detail}</div>
            </div>
          </Fragment>
        ))}
      </div>

      {/* les échéances libres */}
      <div
        style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em" }}
          >
            Mes échéances
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", marginTop: "2px", lineHeight: "1.45" }}>
            {v.rapEcheancesAide}
          </div>
        </div>

        {(v.rapEcheances || []).map((e, $index) => (
          <Fragment key={$index}>
            <div
              style={{ background: "#FBFAFE", borderRadius: "13px", padding: "11px 12px", display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <input
                type="text"
                autoComplete="off"
                value={e.libelle}
                onChange={e.onLibelle}
                placeholder="Formation, visite médicale…"
                style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
              />
              <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={e.date}
                  onChange={e.onDate}
                  placeholder={v.rapFormatDate}
                  style={{ flex: "1", minWidth: "0", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
                />
                <span style={css(e.joursStyle)}>{e.joursLabel}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div {...clic(e.onFait)} style={css(e.faitCheck)}>{e.faitCoche}</div>
                <div style={{ flex: "1", fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>
                  Démarche accomplie
                </div>
                <div
                  {...clic(e.onRetirer)}
                  style={{ flex: "none", fontSize: "11.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
                >
                  Retirer
                </div>
              </div>
            </div>
          </Fragment>
        ))}

        {/* à qui n'en a aucune, les échéances que le métier impose */}
        {v.rapAucuneEcheance ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
            {(v.rapSuggestions || []).map((s, $index) => (
              <Fragment key={$index}>
                <div
                  {...clic(s.onAjouter)}
                  style={{ background: "#F4F1FB", color: "#4A3F8A", borderRadius: "10px", padding: "8px 11px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}
                >
                  + {s.libelle}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}

        <div
          {...clic(v.rapAjouterVide)}
          style={{ textAlign: "center", border: "1.5px dashed #C8C3D6", borderRadius: "11px", padding: "10px", fontSize: "12.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
        >
          + Ajouter une échéance
        </div>
      </div>

      <div
        style={{ margin: "12px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        Cette liste ne remplace pas vos propres rappels : elle ne connaît que ce qui est
        renseigné dans l'application. Les dates de l'agrément et de l'assurance se saisissent
        dans les Réglages.
      </div>
    </>
  );
}
