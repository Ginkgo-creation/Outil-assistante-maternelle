import { clic } from '../lib/a11y.js';
/**
 * Écran Récap (sommaire) — accès aux trois récapitulatifs : Pajemploi mensuel,
 * récap annuel et estimation des congés payés.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function RecapHome({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0" }}>
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Vos récapitulatifs</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
        >
          Récap
        </div>
      </div>
      <div style={{ margin: "18px 22px 0", display: "flex", flexDirection: "column", gap: "13px" }}>
        <div
          {...clic(v.navRecapMensuel)}
          style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fff", borderRadius: "20px", padding: "17px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
        >
          <div
            style={{ width: "48px", height: "48px", flex: "none", borderRadius: "15px", background: "#E2EFE8", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3D8E72"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3v18h18" />
              <rect x="7" y="11" width="3" height="6" rx="1" />
              <rect x="12" y="7" width="3" height="10" rx="1" />
              <rect x="17" y="13" width="3" height="4" rx="1" />
            </svg>
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16.5px", fontWeight: "700", color: "#3A3550" }}
            >
              Récap mensuel
            </div>
            <div
              style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              Vue du mois : heures, salaire et indemnités, dû / payé / reste par enfant.
            </div>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C8C3D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none" }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
        <div
          {...clic(v.navPaje)}
          style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fff", borderRadius: "20px", padding: "17px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
        >
          <div
            style={{ width: "48px", height: "48px", flex: "none", borderRadius: "15px", background: "#E7E5F7", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6A6AD0"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="3" width="14" height="18" rx="2" />
              <path d="M9 7h6" />
              <path d="M9 11h6" />
              <path d="M9 15h4" />
            </svg>
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16.5px", fontWeight: "700", color: "#3A3550" }}
            >
              Récap parents / Pajemploi
            </div>
            <div
              style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              Le document à transmettre aux parents et les montants à déclarer sur Pajemploi.
            </div>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C8C3D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none" }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
        <div
          {...clic(v.navConges)}
          style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fff", borderRadius: "20px", padding: "17px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
        >
          <div
            style={{ width: "48px", height: "48px", flex: "none", borderRadius: "15px", background: "#EFE7F9", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9069C9"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6" />
              <path d="M22 11h-6" />
            </svg>
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16.5px", fontWeight: "700", color: "#3A3550" }}
            >
              Congés payés
            </div>
            <div
              style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              Estimation de l'indemnité de congés, par enfant (à vérifier).
            </div>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C8C3D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none" }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
        <div
          {...clic(v.navRegul)}
          style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fff", borderRadius: "20px", padding: "17px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
        >
          <div
            style={{ width: "48px", height: "48px", flex: "none", borderRadius: "15px", background: "#FBEBDD", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D2803F"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20v-6" />
              <path d="M12 8V4" />
              <circle cx="12" cy="11" r="3" />
              <path d="M5 20V9" />
              <path d="M19 20v-5" />
            </svg>
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16.5px", fontWeight: "700", color: "#3A3550" }}
            >
              Régularisation annuelle
            </div>
            <div
              style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              Heures faites contre heures payées, à la date anniversaire du contrat.
            </div>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C8C3D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none" }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
        <div
          {...clic(v.navImpots)}
          style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fff", borderRadius: "20px", padding: "17px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
        >
          <div
            style={{ width: "48px", height: "48px", flex: "none", borderRadius: "15px", background: "#DEF1E9", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2E7D63"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M9 15h6" />
              <path d="M9 11h2" />
            </svg>
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16.5px", fontWeight: "700", color: "#3A3550" }}
            >
              Ma déclaration de revenus
            </div>
            <div
              style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              La déduction forfaitaire et le montant à reporter (à vérifier).
            </div>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C8C3D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flex: "none" }}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </>
  );
}
