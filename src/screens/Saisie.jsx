import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Saisie — grille des 7 jours de la semaine, repas / goûters / kilomètres,
 * nature de chaque jour (absence, férié…) et incidence sur le montant du mois.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Saisie({ v }) {
  return (
    <>
      {v.saisieEmpty ? (
        <>
          <div
            style={{ padding: "64px 34px 0", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
          >
            <div
              style={{ width: "88px", height: "88px", borderRadius: "28px", background: "#EAF2EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px" }}
            >
              🐣
            </div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "20px", fontWeight: "700", color: "#3A3550", marginTop: "20px" }}
            >
              Aucun enfant pour l'instant
            </div>
            <div
              style={{ fontSize: "13.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "8px", maxWidth: "280px" }}
            >
              Ajoutez d'abord un enfant accueilli pour pouvoir saisir ses heures.
            </div>
            <div
              {...clic(v.addChild)}
              style={{ marginTop: "22px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#48806A", borderRadius: "16px", padding: "14px 26px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.75)" }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              <span
                style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700" }}
              >
                Ajouter un enfant
              </span>
            </div>
          </div>
        </>
      ) : null}
      {v.hasChildren ? (
        <>
          <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "13px" }}>
            <div style={{ flex: "1" }}>
              <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Saisie des heures</div>
              <div
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "22px", fontWeight: "700", color: "#3A3550" }}
              >
                {v.monthLabel}
              </div>
            </div>
          </div>
          {/* child chips */}
          <div style={{ display: "flex", gap: "10px", padding: "16px 22px 0" }}>
            {(v.childChips || []).map((c, $index) => (
              <Fragment key={$index}>
                <div {...clic(c.onClick)} style={css(c.style)}>
                  <span style={{ fontSize: "15px", lineHeight: "1.05" }}>{c.initial}</span>
                  <span
                    style={{ fontSize: "8px", fontWeight: "800", letterSpacing: ".03em", lineHeight: "1", marginTop: "1px" }}
                  >
                    {c.inits}
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
          {/* week selector */}
          <div
            style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "16px", padding: "11px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div
              {...clic(v.prevWeek, 'Semaine précédente')}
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
            <div
              {...clic(v.openPicker)}
              style={{ flex: "1", textAlign: "center", cursor: "pointer", padding: "0 6px" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                <span
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#3A3550" }}
                >
                  {v.weekLabel}
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5FA98C"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
              <div style={{ fontSize: "10.5px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{v.weekSubLabel}</div>
              {v.weekCycleShow ? (
                <>
                  <div style={{ fontSize: "10.5px", color: "#40715E", fontWeight: "800", marginTop: "2px" }}>{v.weekCycleLabel}</div>
                </>
              ) : null}
            </div>
            <div
              {...clic(v.nextWeek, 'Semaine suivante')}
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
          {/* week total hero */}
          <div
            style={{ margin: "14px 22px 0", borderRadius: "24px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "18px 22px", color: "#221F33", position: "relative", overflow: "hidden", boxShadow: "0 14px 26px -14px rgba(124,131,219,.6)" }}
          >
            <div
              style={{ position: "absolute", right: "-20px", top: "-20px", width: "100px", height: "100px", borderRadius: "50%", background: "rgba(255,255,255,.12)" }}
            />
            <div
              style={{ fontSize: "12px", fontWeight: "800", letterSpacing: ".05em", textTransform: "uppercase", fontFamily: "'Quicksand',sans-serif" }}
            >
              Total de la semaine
            </div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "40px", fontWeight: "700", lineHeight: "1", marginTop: "6px" }}
            >
              {v.weekTotalLabel}
            </div>
          </div>
          {/* pré-remplissage depuis les horaires du contrat */}
          {v.prefillShow ? (
            <>
              <div style={{ margin: "14px 22px 0" }}>
                <div
                  {...clic(v.prefillFill)}
                  role="button"
                  aria-label={v.prefillLabel}
                  style={{ display: "flex", alignItems: "center", gap: "11px", background: "#48806A", borderRadius: "16px", padding: "12px 15px", cursor: "pointer", boxShadow: "0 10px 20px -12px rgba(72,128,106,.9)" }}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  <span
                    style={{ flex: "1", color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700" }}
                  >
                    {v.prefillLabel}
                  </span>
                </div>
                <div
                  style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", marginTop: "7px", padding: "0 4px" }}
                >
                  {v.prefillNote}
                </div>
              </div>
            </>
          ) : null}
          {/* day inputs */}
          <div style={{ margin: "16px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
            {(v.saisieDays || []).map((d, $index) => (
              <Fragment key={$index}>
                <div
                  style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "11px", background: "#fff", borderRadius: "18px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                >
                  <div style={css(d.tileStyle)}>
                    <span style={css(d.abbrStyle)}>{d.name}</span>
                  </div>
                  <div style={{ flex: "1 1 96px", minWidth: "0" }}>
                    <div {...clic(d.onNature)} style={css(d.naturePillStyle)}>
                      <span style={{ fontSize: "12px", lineHeight: "1" }}>{d.natureEmoji}</span>
                      {" "}
                      <span
                        style={{ fontSize: "11px", fontWeight: "800", lineHeight: "1.1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                      >
                        {d.natureLabel}
                      </span>
                      {" "}
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ flex: "none", opacity: ".7" }}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </div>
                    {d.ferieShow ? (
                      <>
                        <div
                          style={{ fontSize: "10.5px", color: "#5361BD", fontWeight: "800", marginTop: "3px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                        >
                          {"🎌 "}
                          {d.ferieNom}
                        </div>
                      </>
                    ) : null}
                  </div>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    step="0.25"
                    min="0"
                    value={d.value}
                    placeholder="0"
                    disabled={d.locked}
                    onChange={d.onChange}
                    style={css(d.inputStyle)}
                  />
                  <span
                    style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", width: "30px", textAlign: "left", flex: "none" }}
                  >
                    {d.unitLabel}
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
          {/* extras */}
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "20px 22px 0" }}
          >
            Repas & déplacements
          </div>
          <div style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "10px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
            >
              <div
                style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FCF1D8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}
              >
                🍽️
              </div>
              <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Repas midi</div>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                min="0"
                value={v.extraMidi}
                placeholder="0"
                onChange={v.onMidi}
                style={{ width: "60px", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "9px 8px", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
              />
              <span
                style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", width: "78px", textAlign: "left" }}
              >
                {v.unitMidi}
              </span>
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "10px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
            >
              <div
                style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#E2EAFB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}
              >
                🍪
              </div>
              <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Goûters</div>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                min="0"
                value={v.extraGouter}
                placeholder="0"
                onChange={v.onGouter}
                style={{ width: "60px", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "9px 8px", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
              />
              <span
                style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", width: "78px", textAlign: "left" }}
              >
                {v.unitGouter}
              </span>
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "10px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
            >
              <div
                style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FDE7E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}
              >
                🚗
              </div>
              <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Kilomètres</div>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                min="0"
                value={v.extraKm}
                placeholder="0"
                onChange={v.onKm}
                style={{ width: "60px", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "9px 8px", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
              />
              <span
                style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", width: "78px", textAlign: "left" }}
              >
                {v.unitKm}
              </span>
            </div>
          </div>
          <div
            style={{ margin: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#E6F0E7", borderRadius: "16px", padding: "14px 18px" }}
          >
            <span
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13.5px", fontWeight: "700", color: "#2B745C" }}
            >
              Total à verser ce mois
            </span>
            <span
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "18px", fontWeight: "700", color: "#2B745C" }}
            >
              {v.childMonthTotalLabel}
            </span>
          </div>
          {/* nature des jours : récap du mois */}
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "24px 22px 0" }}
          >
            Nature des jours · {v.monthLabel}
          </div>
          <div style={{ margin: "12px 22px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "9px" }}>
            {(v.natureCountCards || []).map((n, $index) => (
              <Fragment key={$index}>
                <div style={css(n.cardStyle)}>
                  <span style={{ fontSize: "16px", lineHeight: "1" }}>{n.emoji}</span>
                  {" "}
                  <div style={{ minWidth: "0" }}>
                    <div
                      style={css(`font-family:'Quicksand',sans-serif;font-size:18px;font-weight:800;line-height:1;color:${n.color};`)}
                    >
                      {n.count}
                    </div>
                    <div
                      style={{ fontSize: "10.5px", fontWeight: "700", color: "#6B6580", marginTop: "2px", lineHeight: "1.15" }}
                    >
                      {n.label}
                    </div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* incidence éventuelle sur le montant (seulement si options activées) */}
          {v.saisieAdjShow ? (
            <>
              <div
                style={{ margin: "14px 22px 0", background: "#fff", border: "1.5px solid #ECE9F6", borderRadius: "16px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
              >
                <div
                  style={{ fontSize: "11px", fontWeight: "800", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".03em" }}
                >
                  Incidence sur le montant ce mois
                </div>
                {v.saisieDedShow ? (
                  <>
                    <div
                      style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginTop: "9px" }}
                    >
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>{v.saisieDedLabel}</span>
                      <span style={{ color: "#876317", fontWeight: "800" }}>{v.saisieDedAmount}</span>
                    </div>
                  </>
                ) : null}
                {v.saisieMajoShow ? (
                  <>
                    <div
                      style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginTop: "9px" }}
                    >
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>{v.saisieMajoLabel}</span>
                      <span style={{ color: "#A74E3B", fontWeight: "800" }}>{v.saisieMajoAmount}</span>
                    </div>
                  </>
                ) : null}
                <div
                  style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "9px", lineHeight: "1.4" }}
                >
                  Ces lignes proviennent de vos options (Réglages) et sont déjà comprises dans le total ci-dessus.
                </div>
              </div>
            </>
          ) : null}
          <div
            style={{ margin: "12px 22px 0", background: "#FCF1D8", borderRadius: "14px", padding: "12px 14px", display: "flex", gap: "9px", alignItems: "flex-start" }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C99423"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flex: "none", marginTop: "1px" }}
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <div style={{ fontSize: "11.5px", color: "#806515", fontWeight: "700", lineHeight: "1.45" }}>Estimation indicative, à vérifier selon le contrat et la convention collective des assistants maternels. Aucune déduction ni majoration n'est appliquée sans votre choix (Réglages).</div>
          </div>
        </>
      ) : null}
    </>
  );
}
