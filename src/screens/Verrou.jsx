import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Le rideau : le code à quatre chiffres demandé à l'ouverture.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 * Voir `src/logic/verrou.js` pour ce que ce code protège — et ce qu'il ne
 * protège pas.
 */
export default function Verrou({ v }) {
  return (
    <div
      style={{ position: "absolute", inset: "0", zIndex: "95", background: v.themeFondAccueil, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 26px", gap: "18px" }}
    >
      <div style={{ fontSize: "40px" }}>{v.verrouEmoji}</div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "20px", fontWeight: "700", color: "#3A3550", textAlign: "center" }}
      >
        {v.verrouTitre}
      </div>

      {/* les quatre pastilles */}
      <div style={{ display: "flex", gap: "14px" }} aria-live="polite" aria-label={v.verrouEtatLabel}>
        {(v.verrouPastilles || []).map((p, $index) => (
          <Fragment key={$index}>
            <div style={css(p.style)} />
          </Fragment>
        ))}
      </div>

      {v.verrouErreur ? (
        <div style={{ fontSize: "13px", fontWeight: "800", color: "#8C2F1C" }} role="alert">
          {v.verrouErreurTexte}
        </div>
      ) : null}

      {/* le pavé */}
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(3, 68px)", gap: "12px", marginTop: "4px" }}
      >
        {(v.verrouTouches || []).map((t, $index) => (
          <Fragment key={$index}>
            {t.vide ? (
              <div />
            ) : (
              <div
                {...clic(t.onClick, t.nom)}
                style={{ height: "58px", borderRadius: "18px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "22px", fontWeight: "700", color: "#3A3550", cursor: "pointer", boxShadow: "0 3px 10px -6px rgba(60,50,90,.3)" }}
              >
                {t.libelle}
              </div>
            )}
          </Fragment>
        ))}
      </div>

      <div
        {...clic(v.verrouOublie, v.verrouOublieLabel)}
        style={{ marginTop: "6px", fontSize: "12.5px", fontWeight: "800", color: "#5A5280", cursor: "pointer", textAlign: "center" }}
      >
        {v.verrouOublieTexte}
      </div>

      {/* ⚠️ La mention qui dit ce que ce code ne fait pas. Ne pas la retirer :
          sans elle, le rideau passerait pour une protection du contenu. */}
      <div
        style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", textAlign: "center", maxWidth: "300px" }}
      >
        {v.verrouMention}
      </div>
    </div>
  );
}
