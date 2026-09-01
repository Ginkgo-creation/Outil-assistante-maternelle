import { Fragment } from 'react';
import { css } from '../lib/css.js';

/**
 * Écran d'accueil affiché au lancement de l'application.
 *
 * Disparaît tout seul au bout de SPLASH_DUREE (src/data/accueil.js) ou dès
 * qu'on appuie dessus. Les animations sont dans src/styles/global.css.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Splash({ v }) {
  return (
    <div
      onClick={v.splashDismiss}
      className={v.splashClass}
      style={{ position: "absolute", inset: "0", zIndex: "100", background: "linear-gradient(165deg,#5FA98C,#7FB6CC)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "28px 26px", cursor: "pointer", overflow: "hidden" }}
    >
      <div className="am-splash-carte" style={{ width: "100%", maxWidth: "420px" }}>
        {/* rangée du fond, plus petite */}
        <div
          style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "min(11px,2.8vw)", opacity: ".65", marginBottom: "2px" }}
        >
          {(v.splashSceneFond || []).map((e, $index) => (
            <Fragment key={$index}>
              <span style={css(e.style)}>{e.emoji}</span>
            </Fragment>
          ))}
        </div>
        {/* rangée principale : enfants, animaux et jouets */}
        <div
          style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "min(6px,1.5vw)", minHeight: "54px", flexWrap: "nowrap" }}
        >
          {(v.splashScene || []).map((e, $index) => (
            <Fragment key={$index}>
              <span style={css(e.style)}>{e.emoji}</span>
            </Fragment>
          ))}
        </div>
        {/* sol */}
        <div
          style={{ height: "6px", borderRadius: "3px", background: "rgba(255,255,255,.35)", margin: "10px auto 0", maxWidth: "260px" }}
        />
        {/* salutation */}
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "700", color: "#fff", textAlign: "center", marginTop: "26px", lineHeight: "1.2" }}
        >
          {v.splashSalutation}
          {v.splashNom ? (
            <>
              <br />
              <span style={{ fontSize: "31px" }}>{v.splashNom}</span>
            </>
          ) : null}
        </div>
        {/* message positif du jour */}
        <div
          style={{ fontSize: "14px", color: "rgba(255,255,255,.94)", fontWeight: "700", textAlign: "center", lineHeight: "1.5", marginTop: "14px", minHeight: "42px" }}
        >
          {v.splashMessage}
        </div>
      </div>
    </div>
  );
}
