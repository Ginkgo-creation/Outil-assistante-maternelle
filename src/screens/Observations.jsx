import { Fragment } from 'react';
import { css } from '../lib/css.js';
import Activites from './Activites.jsx';
import Transmissions from './Transmissions.jsx';

/**
 * Écran Observations — suivi du développement de l'enfant : liste des observations
 * et éditeur (repères par catégorie, statut, commentaires, synthèse).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Observations({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0" }}>
        <div style={{ fontSize: "12.5px", color: "#9892AE", fontWeight: "700" }}>Suivi de l'enfant</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
        >
          Observations & journées
        </div>
      </div>
      {/* sous-onglets : repères de développement / cahier de vie / transmissions */}
      <div
        style={{ display: "flex", margin: "14px 22px 0", background: "#F4F1FB", borderRadius: "14px", padding: "3px", gap: "3px" }}
      >
        <div onClick={v.tabReperes} style={css(v.tabReperesStyle)}>Repères</div>
        <div onClick={v.tabActivites} style={css(v.tabActivitesStyle)}>Activités</div>
        <div onClick={v.tabJournee} style={css(v.tabJourneeStyle)}>Journée</div>
      </div>
      <div style={{ display: "flex", gap: "10px", padding: "16px 22px 0" }}>
        {(v.obsChildChips || []).map((c, $index) => (
          <Fragment key={$index}>
            <div onClick={c.onClick} style={css(c.style)}>
              <span style={{ fontSize: "15px", lineHeight: "1.05" }}>{c.initial}</span>
              <span
                style={{ fontSize: "8px", fontWeight: "800", letterSpacing: ".03em", lineHeight: "1", marginTop: "1px", opacity: ".95" }}
              >
                {c.inits}
              </span>
            </div>
          </Fragment>
        ))}
      </div>
      {/* pas de date de naissance */}
      {v.obsNoDOB ? (
        <>
          <div
            style={{ margin: "18px 22px 0", background: "#FCF1D8", borderRadius: "16px", padding: "16px", display: "flex", gap: "11px", alignItems: "flex-start" }}
          >
            <svg
              width="20"
              height="20"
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
            <div style={{ fontSize: "13px", color: "#8A6D17", fontWeight: "700", lineHeight: "1.45" }}>Renseignez la date de naissance de l'enfant dans sa fiche (onglet Enfants) pour activer les repères de développement adaptés à son âge.</div>
          </div>
        </>
      ) : null}
      {/* LISTE des observations */}
      {v.obsShowList ? (
        <>
          <div
            style={{ margin: "14px 22px 0", borderRadius: "24px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "20px 22px", color: "#fff", position: "relative", overflow: "hidden", boxShadow: "0 16px 30px -14px rgba(124,131,219,.55)" }}
          >
            <div
              style={{ position: "absolute", right: "-24px", top: "-24px", width: "110px", height: "110px", borderRadius: "50%", background: "rgba(255,255,255,.12)" }}
            />
            <div
              style={{ fontSize: "12px", fontWeight: "800", letterSpacing: ".05em", textTransform: "uppercase", opacity: ".9", fontFamily: "'Quicksand',sans-serif" }}
            >
              Âge {v.obsPremaLabel}· tranche de repères
            </div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "30px", fontWeight: "700", lineHeight: "1.05", marginTop: "6px" }}
            >
              {v.obsRangeLabel}
            </div>
            <div style={{ fontSize: "12.5px", marginTop: "8px", opacity: ".92", fontWeight: "700" }}>Sélection automatique d'après l'âge : {v.obsAgeLabel}</div>
          </div>
          <div
            onClick={v.obsNew}
            style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#5FA98C", borderRadius: "18px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(124,131,219,.7)" }}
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
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            <span
              style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Nouvelle observation
            </span>
          </div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#9892AE", textTransform: "uppercase", letterSpacing: ".04em", margin: "22px 22px 0" }}
          >
            Historique
          </div>
          {v.obsHasHistory ? (
            <>
              <div style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "10px" }}>
                {(v.obsHistory || []).map((h, $index) => (
                  <Fragment key={$index}>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderRadius: "18px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                    >
                      <div onClick={h.onOpen} style={{ flex: "1", minWidth: "0", cursor: "pointer" }}>
                        <div
                          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
                        >
                          {h.dateLabel}
                        </div>
                        <div
                          style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginTop: "2px" }}
                        >
                          {h.rangeLabel} · {h.countLabel}
                        </div>
                      </div>
                      <div
                        onClick={h.onDelete}
                        style={{ width: "34px", height: "34px", flex: "none", borderRadius: "50%", background: "#FDECE7", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#E26A50"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                          <path d="M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14" />
                        </svg>
                      </div>
                      <div onClick={h.onOpen} style={{ cursor: "pointer", flex: "none" }}>
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#C8C3D6"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </>
          ) : null}
          {v.obsNoHistory ? (
            <>
              <div
                style={{ margin: "12px 22px 0", textAlign: "center", fontSize: "12.5px", color: "#B3AEC2", fontWeight: "700", lineHeight: "1.5", padding: "20px 0" }}
              >
                Aucune observation pour le moment.
                <br />
                Touchez « Nouvelle observation » pour commencer.
              </div>
            </>
          ) : null}
          {v.obsHasHistory ? (
            <>
              <div
                onClick={v.obsExportWord}
                style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#fff", border: "2px solid #5B7BC2", borderRadius: "18px", padding: "14px", cursor: "pointer" }}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3B5BA0"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v12" />
                  <path d="M7 10l5 5 5-5" />
                  <path d="M5 21h14" />
                </svg>
                <span
                  style={{ color: "#3B5BA0", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700" }}
                >
                  Exporter le suivi en Word
                </span>
              </div>
            </>
          ) : null}
          <div
            style={{ margin: "18px 22px 0", fontSize: "11px", color: "#B3AEC2", fontWeight: "600", lineHeight: "1.5" }}
          >
            Repères indicatifs, jamais une norme : chaque enfant avance à son rythme. Cet outil sert une observation bienveillante, pas une évaluation.
          </div>
        </>
      ) : null}
      {/* ÉDITEUR d'observation */}
      {v.obsShowEditor ? (
        <>
          <div style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              onClick={v.obsBackList}
              style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
            >
              <svg
                width="16"
                height="16"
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
            <div style={{ flex: "1", minWidth: "0" }}>
              <div
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
              >
                {v.obsCurDateLabel}
              </div>
              <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700" }}>Tranche {v.obsCurRangeLabel} · âge {v.obsCurAgeLabel}</div>
            </div>
          </div>
          {/* bandeau contexte (lecture seule) */}
          <div
            style={{ margin: "12px 22px 0", background: "#E6F0E7", borderRadius: "14px", padding: "12px 14px" }}
          >
            <div
              style={{ fontSize: "10.5px", color: "#7C77A0", fontWeight: "800", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "4px" }}
            >
              Contexte (fiche enfant)
            </div>
            <div style={{ fontSize: "12.5px", color: "#5C5685", fontWeight: "700", lineHeight: "1.5" }}>
              Langue(s) : {v.obsCtxLangues}
              <br />
              Suivis en cours : {v.obsCtxSuivis}
            </div>
          </div>
          {/* sections */}
          <div style={{ margin: "14px 22px 0", display: "flex", flexDirection: "column", gap: "14px" }}>
            {(v.obsSections || []).map((s, $index) => (
              <Fragment key={$index}>
                <div>
                  <div onClick={s.toggle} style={css(s.headerStyle)}>
                    <span style={css(s.headerTextStyle)}>{s.label}</span>
                    {" "}
                    <span style={css(s.headerTextStyle)}>{s.chevron}</span>
                  </div>
                  <div style={css(s.bodyStyle)}>
                    {(s.reperes || []).map((r, $index) => (
                      <Fragment key={$index}>
                        <div style={{ padding: "11px 0", borderTop: "1px solid #F4F2FA" }}>
                          <div
                            style={{ fontSize: "13.5px", color: "#3A3550", fontWeight: "700", lineHeight: "1.4" }}
                          >
                            {r.text}
                          </div>
                          <div style={{ display: "flex", gap: "7px", marginTop: "9px" }}>
                            {(r.pills || []).map((p, $index) => (
                              <Fragment key={$index}>
                                <div onClick={p.onClick} style={css(p.style)}>{p.label}</div>
                              </Fragment>
                            ))}
                          </div>
                          {" "}
                          <input
                            type="text"
                            value={r.comment}
                            onChange={r.onComment}
                            placeholder="Commentaire…"
                            style={{ width: "100%", marginTop: "8px", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "8px 10px", fontFamily: "'Nunito',sans-serif", fontSize: "13px", fontWeight: "600", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
                          />
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* synthèse */}
          <div
            style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "18px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#9892AE", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "8px" }}
            >
              Synthèse de l'observation
            </div>
            {" "}
            <textarea
              onChange={v.onObsSynthese}
              placeholder="Points forts, points de vigilance, échanges avec la famille, pistes d'accompagnement…"
              style={{ width: "100%", minHeight: "96px", resize: "vertical", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "11px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "13.5px", fontWeight: "600", color: "#3A3550", outline: "none", background: "#FBFAFE", lineHeight: "1.5" }}
            >
              {v.obsSynthese}
            </textarea>
          </div>
          <div
            onClick={v.obsSaveBack}
            style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#3FA37B", borderRadius: "18px", padding: "16px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(63,163,123,.6)" }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
            <span
              style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Enregistrer l'observation
            </span>
          </div>
          <div
            onClick={v.obsCurDelete}
            style={{ margin: "10px 22px 0", textAlign: "center", fontSize: "12.5px", color: "#C98C7B", fontWeight: "700", cursor: "pointer" }}
          >
            Supprimer cette observation
          </div>
        </>
      ) : null}

      {/* sous-onglet « Activités » (cahier de vie) */}
      {v.isTabActivites ? <Activites v={v} /> : null}
      {/* sous-onglet « Journée » (transmissions du soir) */}
      {v.isTabJournee ? <Transmissions v={v} /> : null}
    </>
  );
}
