import { clic } from '../lib/a11y.js';
/**
 * Écran de premier lancement — choix entre découvrir avec des exemples ou
 * démarrer à vide.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Onboarding({ v }) {
  return (
    <>
      <div
        style={{ position: "absolute", inset: "0", zIndex: "60", background: "linear-gradient(170deg,#5FA98C,#7FB6CC)", display: "flex", flexDirection: "column", overflowY: "auto", padding: "max(28px,env(safe-area-inset-top)) 26px calc(28px + env(safe-area-inset-bottom))" }}
      >
        <div
          style={{ flex: "1", display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: "420px", width: "100%", margin: "0 auto" }}
        >
          <div style={{ fontSize: "46px", textAlign: "center" }}>🦊</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "700", color: "#221F33", textAlign: "center", marginTop: "12px", lineHeight: "1.15" }}
          >
            Bienvenue dans votre outil assistante maternelle
          </div>
          <div
            style={{ fontSize: "14px", color: "#221F33", fontWeight: "700", textAlign: "center", lineHeight: "1.5", marginTop: "12px" }}
          >
            Suivez les heures de garde, calculez le salaire et les indemnités, et préparez votre déclaration Pajemploi — en toute simplicité.
          </div>
          <div
            style={{ background: "rgba(255,255,255,.16)", borderRadius: "22px", padding: "18px 20px", marginTop: "24px", display: "flex", flexDirection: "column", gap: "14px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
              <div
                style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "#fff", color: "#3D8E72", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700" }}
              >
                1
              </div>
              <div style={{ fontSize: "14px", color: "#221F33", fontWeight: "700", lineHeight: "1.3" }}>J'ajoute mes enfants</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
              <div
                style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "#fff", color: "#3D8E72", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700" }}
              >
                2
              </div>
              <div style={{ fontSize: "14px", color: "#221F33", fontWeight: "700", lineHeight: "1.3" }}>Je saisis les heures</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
              <div
                style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "#fff", color: "#3D8E72", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700" }}
              >
                3
              </div>
              <div style={{ fontSize: "14px", color: "#221F33", fontWeight: "700", lineHeight: "1.3" }}>Je consulte le récap</div>
            </div>
          </div>
          <div
            style={{ display: "flex", gap: "9px", alignItems: "flex-start", marginTop: "18px", background: "rgba(255,255,255,.12)", borderRadius: "14px", padding: "12px 14px" }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flex: "none", marginTop: "1px" }}
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <div
              style={{ fontSize: "12px", color: "#221F33", fontWeight: "700", lineHeight: "1.45" }}
            >
              Vos données restent sur ce téléphone. Pensez à télécharger une sauvegarde de temps en temps.
            </div>
          </div>
          <div
            {...clic(v.onboardEmpty)}
            style={{ marginTop: "24px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#fff", borderRadius: "16px", padding: "16px", cursor: "pointer", boxShadow: "0 14px 26px -12px rgba(20,40,30,.4)" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3D8E72"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            <span
              style={{ color: "#2B745C", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Démarrer à vide avec mes enfants
            </span>
          </div>
          <div
            {...clic(v.onboardDemo)}
            style={{ marginTop: "11px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.5)", borderRadius: "16px", padding: "16px", cursor: "pointer" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span
              style={{ color: "#221F33", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Découvrir avec des exemples
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
