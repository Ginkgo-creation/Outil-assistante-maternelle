import { css } from '../lib/css.js';
import { clic, fondSurcouche } from '../lib/a11y.js';

/**
 * Feuille de signature : le parent trace sa signature au doigt.
 *
 * Le `<canvas>` n'est pas piloté par React — le tracé se fait directement dans
 * son contexte 2D (voir logic/signature.js), sinon chaque point provoquerait un
 * rendu complet. Le composant se contente de fournir la référence et de brancher
 * les gestionnaires « pointer », qui couvrent le doigt, le stylet et la souris.
 *
 * `touchAction: none` est indispensable : sans cela, le geste de tracé fait
 * défiler la page au lieu de dessiner.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/parts/fiche.js).
 */
export default function SignatureSheet({ v }) {
  return (
    <>
      <div
        {...fondSurcouche(v.signatureFermer)}
        style={{ position: "absolute", inset: "0", background: "rgba(58,53,80,.45)", backdropFilter: "blur(2px)", zIndex: "70" }}
      />
      <div
        className="om-feuille"
        style={{ position: "absolute", left: "0", right: "0", bottom: "0", zIndex: "71", background: "#EEF3EC", borderRadius: "28px 28px 0 0", padding: "8px 0 calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -16px 40px -16px rgba(40,30,60,.4)", maxHeight: "94%", overflowY: "auto" }}
      >
        <div style={{ width: "42px", height: "5px", borderRadius: "3px", background: "#D8D2E6", margin: "8px auto 4px" }} />

        <div style={{ padding: "10px 22px 0" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "19px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.signatureTitre}
          </div>
          <div
            style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", marginTop: "4px" }}
          >
            {v.signatureSousTitre}
          </div>
        </div>

        {/* rappel du texte signé */}
        <div
          style={{ margin: "13px 22px 0", background: "#fff", borderRadius: "16px", padding: "13px 15px", maxHeight: "168px", overflowY: "auto" }}
        >
          <div
            style={{ fontSize: "11.5px", color: "#5A5280", fontWeight: "600", lineHeight: "1.55", whiteSpace: "pre-line" }}
          >
            {v.signatureTexte}
          </div>
        </div>

        <div style={{ padding: "13px 22px 0" }}>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginBottom: "5px" }}>Nom du parent qui signe</div>
          <input
            type="text"
            autoComplete="off"
            value={v.signatureNom}
            onChange={v.onSignatureNom}
            placeholder="Prénom et nom du signataire"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "11px 13px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>

        <div style={{ padding: "13px 22px 0" }}>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginBottom: "5px" }}>Signature — tracez avec le doigt</div>
          <canvas
            ref={v.signatureCanvasRef}
            onPointerDown={v.onSignatureDown}
            onPointerMove={v.onSignatureMove}
            onPointerUp={v.onSignatureUp}
            onPointerLeave={v.onSignatureUp}
            onPointerCancel={v.onSignatureUp}
            style={{ width: "100%", height: "170px", display: "block", background: "#fff", border: "1.5px dashed #C8C3D6", borderRadius: "14px", touchAction: "none", cursor: "crosshair" }}
          />
          <div
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "8px" }}
          >
            <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}>{v.signatureEtat}</div>
            <div
              {...clic(v.signatureEffacer)}
              style={{ fontSize: "12.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer", padding: "4px 8px" }}
            >
              Effacer
            </div>
          </div>
        </div>

        {/* le papier reste obligatoire : on le dit ici aussi */}
        <div
          style={{ margin: "13px 22px 0", background: "#FAEEDA", borderRadius: "12px", padding: "11px 13px", fontSize: "11.5px", color: "#633806", fontWeight: "700", lineHeight: "1.45" }}
        >
          {v.signatureMentionPapier}
        </div>

        <div style={{ display: "flex", gap: "10px", padding: "14px 22px 0" }}>
          <div
            {...clic(v.signatureFermer, 'Fermer la signature')}
            style={{ flex: "1", textAlign: "center", background: "#fff", borderRadius: "15px", padding: "14px", cursor: "pointer", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#6B6580" }}
          >
            Annuler
          </div>
          <div
            {...clic(v.signatureValider)}
            style={css(v.signatureValiderStyle)}
          >
            Enregistrer la signature
          </div>
        </div>
      </div>
    </>
  );
}
