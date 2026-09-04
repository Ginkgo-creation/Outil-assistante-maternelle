import { Fragment } from 'react';
import { css } from '../lib/css.js';

/**
 * Écran « Guide » — tout ce qu'il faut savoir, expliqué simplement.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */

/** Un bloc de contenu : paragraphe, liste, chiffres, avertissement ou source. */
function Bloc({ b }) {
  if (b.estP) {
    return (
      <div style={{ fontSize: "13px", color: "#3A3550", fontWeight: "600", lineHeight: "1.6" }}>
        {b.texte}
      </div>
    );
  }
  if (b.estListe) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
        {(b.items || []).map((it, $index) => (
          <Fragment key={$index}>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <span style={{ flex: "none", color: "#2B745C", fontWeight: "800", fontSize: "13px", lineHeight: "1.6" }}>·</span>
              <span style={{ flex: "1", fontSize: "13px", color: "#3A3550", fontWeight: "600", lineHeight: "1.6" }}>{it}</span>
            </div>
          </Fragment>
        ))}
      </div>
    );
  }
  if (b.estChiffres) {
    return (
      <div
        style={{ background: "#FBFAFE", borderRadius: "13px", padding: "4px 12px", display: "flex", flexDirection: "column" }}
      >
        {(b.lignes || []).map((l, $index) => (
          <Fragment key={$index}>
            <div
              style={{ padding: "10px 0", borderTop: $index === 0 ? "none" : "1px solid #ECE9F6", display: "flex", alignItems: "baseline", gap: "10px" }}
            >
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={{ fontSize: "12.5px", color: "#3A3550", fontWeight: "700", lineHeight: "1.35" }}>{l.label}</div>
                {l.detailShow ? (
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", marginTop: "2px", lineHeight: "1.35" }}>{l.detail}</div>
                ) : null}
              </div>
              <div
                style={{ flex: "none", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#2B745C" }}
              >
                {l.valeur}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    );
  }
  if (b.estAlerte) {
    return (
      <div
        style={{ background: "#FCF1D8", borderRadius: "13px", padding: "11px 13px", display: "flex", gap: "9px", alignItems: "flex-start" }}
      >
        <span style={{ flex: "none", fontSize: "14px", lineHeight: "1.4" }}>⚠️</span>
        <span style={{ flex: "1", fontSize: "12.5px", color: "#806515", fontWeight: "700", lineHeight: "1.55" }}>{b.texte}</span>
      </div>
    );
  }
  return (
    <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5", fontStyle: "italic" }}>
      {b.texte}
    </div>
  );
}

export default function Guide({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          onClick={v.navReglages}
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
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Tout savoir, simplement</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Guide
          </div>
        </div>
      </div>

      <div
        style={{ margin: "12px 22px 0", fontSize: "12.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.55" }}
      >
        {v.guideIntro}
      </div>

      <div style={{ margin: "12px 22px 0", display: "flex", justifyContent: "flex-end" }}>
        <div
          onClick={v.guideToutAction}
          style={{ background: "#F4F1FB", color: "#4A3F8A", borderRadius: "10px", padding: "8px 12px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}
        >
          {v.guideToutLabel}
        </div>
      </div>

      <div style={{ margin: "10px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
        {(v.guideSections || []).map((s, $index) => (
          <Fragment key={$index}>
            <div
              style={{ background: "#fff", borderRadius: "18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", overflow: "hidden" }}
            >
              <div
                onClick={s.onBasculer}
                style={{ padding: "14px 16px", display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" }}
              >
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={css(s.titreStyle)}>{s.titre}</div>
                  {!s.ouverte && s.resume ? <div style={css(s.resumeStyle)}>{s.resume}</div> : null}
                </div>
                <span style={css(s.chevronStyle)}>{s.chevron}</span>
              </div>
              {s.ouverte ? (
                <div
                  style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: "11px" }}
                >
                  {(s.blocs || []).map((b, $i) => (
                    <Fragment key={$i}>
                      <Bloc b={b} />
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </div>
          </Fragment>
        ))}
      </div>

      <div
        style={{ margin: "16px 22px 0", background: "#EFEDF9", borderRadius: "16px", padding: "13px 15px", fontSize: "12px", color: "#4A3F8A", fontWeight: "700", lineHeight: "1.55" }}
      >
        {v.guidePied}
      </div>
    </>
  );
}
