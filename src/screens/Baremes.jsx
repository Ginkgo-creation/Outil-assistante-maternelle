import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran « Barèmes et sources » — les montants légaux de l'application, leur
 * date et leurs textes officiels.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/parts/baremes.js).
 * Les liens sont de vrais `<a>` : ils s'ouvrent dans un nouvel onglet et ne
 * sont suivis que si l'utilisatrice appuie dessus — l'application, elle, ne
 * contacte aucun site.
 */

const carte = { margin: "14px 22px 0", background: "#fff", borderRadius: "16px", padding: "13px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "9px" };
const titre = { fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550" };
const note = { fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45" };
const lien = { fontSize: "12px", color: "#2B745C", fontWeight: "800", textDecoration: "underline", lineHeight: "1.45", overflowWrap: "anywhere" };

function Liens({ liens }) {
  if (!liens || !liens.length) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      {liens.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" style={lien}>
          {l.libelle} ↗
        </a>
      ))}
    </div>
  );
}

function Ligne({ label, valeur }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
      <span style={{ fontSize: "13px", color: "#3A3550", fontWeight: "600", minWidth: "0" }}>{label}</span>
      <span style={{ fontSize: "14px", color: "#3A3550", fontWeight: "800", flex: "none" }}>{valeur}</span>
    </div>
  );
}

export default function Baremes({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          {...clic(v.baremesRetour, v.baremesRetourNom)}
          style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F2856D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Montants légaux</div>
          <div style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}>
            Barèmes et sources
          </div>
        </div>
      </div>

      <div style={{ margin: "14px 22px 0" }}>
        <div role="status" style={css(v.baremesEtatStyle)}>{v.baremesEtat}</div>
      </div>
      <div style={{ ...note, margin: "10px 24px 0" }}>{v.baremesExplication}</div>

      <div style={carte}>
        <div style={titre}>{v.baremesCourantTitre}</div>
        {(v.baremesCourantLignes || []).map((l) => <Ligne key={l.label} label={l.label} valeur={l.valeur} />)}
        <div style={note}>Sources</div>
        <Liens liens={v.baremesCourantLiens} />
      </div>

      {(v.baremesAVenir || []).map((x) => (
        <div key={x.cle} style={carte}>
          <div style={titre}>{x.titre}</div>
          <div style={note}>{x.resume}</div>
          <Liens liens={x.liens} />
        </div>
      ))}

      <div style={carte}>
        <div style={titre}>{v.baremesSmicTitre}</div>
        <div style={note}>{v.baremesSmicNote}</div>
        {(v.baremesSmic || []).map((s) => (
          <div key={s.cle} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <Ligne label={s.label} valeur={s.valeur} />
            <Liens liens={s.liens} />
          </div>
        ))}
        <div style={note}>La règle</div>
        <Liens liens={v.baremesSmicLiens} />
      </div>

      <div style={carte}>
        <div style={titre}>{v.baremesHistoriqueTitre}</div>
        {(v.baremesHistorique || []).map((h) => (
          <div key={h.cle} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontSize: "13px", color: "#3A3550", fontWeight: "800" }}>{h.titre}</div>
            <div style={note}>{h.resume}</div>
            <Liens liens={h.liens} />
          </div>
        ))}
      </div>

      <div style={{ ...note, margin: "12px 24px 0" }}>{v.baremesFoi}</div>
    </>
  );
}
