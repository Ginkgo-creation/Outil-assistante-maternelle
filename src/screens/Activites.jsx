import { Fragment } from 'react';
import { css } from '../lib/css.js';

/**
 * Cahier de vie — sous-onglet « Activités » de l'écran Observations.
 *
 * Deux vues : la liste des activités de l'enfant sélectionné, et l'éditeur
 * d'une activité (catégorie, date, titre, description).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/parts/activites.js).
 */
export default function Activites({ v }) {
  return (
    <>
      {/* aucun enfant enregistré */}
      {v.actNoChild ? (
        <>
          <div
            style={{ margin: "18px 22px 0", background: "#FCF1D8", borderRadius: "16px", padding: "16px", display: "flex", gap: "11px", alignItems: "flex-start" }}
          >
            <div style={{ fontSize: "18px", lineHeight: "1", flex: "none" }}>🐣</div>
            <div style={{ fontSize: "12.5px", color: "#8A6D17", fontWeight: "700", lineHeight: "1.45" }}>Ajoutez d'abord un enfant dans l'onglet Enfants pour pouvoir noter des activités.</div>
          </div>
        </>
      ) : null}

      {/* ---------------- liste ---------------- */}
      {v.actShowList ? (
        <>
          <div
            onClick={v.actNew}
            style={{ margin: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#5FA98C", borderRadius: "18px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.75)" }}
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
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            <span
              style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700" }}
            >
              Nouvelle activité
            </span>
          </div>

          {v.actHasList ? (
            <>
              <div
                style={{ margin: "20px 22px 6px", fontSize: "11px", fontWeight: "800", letterSpacing: ".05em", color: "#9892AE", textTransform: "uppercase" }}
              >
                {v.actCountLabel}
              </div>
              <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {(v.actList || []).map((a, $index) => (
                  <Fragment key={$index}>
                    <div
                      style={{ display: "flex", alignItems: "flex-start", gap: "12px", background: "#fff", borderRadius: "18px", padding: "13px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                    >
                      <div onClick={a.onOpen} style={css(a.pastilleStyle)}>{a.emoji}</div>
                      <div onClick={a.onOpen} style={{ flex: "1", minWidth: "0", cursor: "pointer" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                          <span style={css(a.categorieStyle)}>{a.categorieLabel}</span>
                          <span style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700" }}>{a.dateLabel}</span>
                        </div>
                        <div
                          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", marginTop: "5px", lineHeight: "1.25" }}
                        >
                          {a.titre}
                        </div>
                        <div
                          style={{ fontSize: "12px", color: "#8C86A8", fontWeight: "700", lineHeight: "1.4", marginTop: "3px" }}
                        >
                          {a.apercu}
                        </div>
                      </div>
                      <div
                        onClick={a.onDelete}
                        role="button"
                        aria-label="Supprimer cette activité"
                        style={{ flex: "none", width: "30px", height: "30px", borderRadius: "10px", background: "#FBFAFE", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#C8C3D6"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M19 6l-1 14H6L5 6" />
                        </svg>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </>
          ) : null}

          {v.actNoList ? (
            <>
              <div
                style={{ margin: "22px 22px 0", background: "#fff", borderRadius: "20px", padding: "26px 20px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
              >
                <div style={{ fontSize: "34px", lineHeight: "1" }}>🎨</div>
                <div
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", marginTop: "12px" }}
                >
                  Aucune activité pour l'instant
                </div>
                <div
                  style={{ fontSize: "12.5px", color: "#9892AE", fontWeight: "700", lineHeight: "1.5", marginTop: "7px" }}
                >
                  Notez ce que vous avez fait avec l'enfant : un dessin, une sortie, une comptine. De quoi raconter la journée aux parents.
                </div>
              </div>
            </>
          ) : null}

          <div
            style={{ margin: "16px 22px 0", fontSize: "11.5px", color: "#9892AE", fontWeight: "700", lineHeight: "1.45", textAlign: "center" }}
          >
            Ces notes restent sur votre téléphone, comme le reste de vos données.
          </div>
        </>
      ) : null}

      {/* ---------------- éditeur ---------------- */}
      {v.actShowEditor ? (
        <>
          <div style={{ padding: "16px 22px 0", display: "flex", alignItems: "center", gap: "11px" }}>
            <div
              onClick={v.actBackList}
              style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
            >
              <svg
                width="17"
                height="17"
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
              <div style={{ fontSize: "12px", color: "#9892AE", fontWeight: "700" }}>Activité</div>
              <div
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "19px", fontWeight: "700", color: "#3A3550" }}
              >
                {v.actCurDateLabel}
              </div>
            </div>
          </div>

          <div style={{ margin: "14px 22px 0" }}>
            <div style={css(v.actCurBandeauStyle)}>
              <div style={{ fontSize: "24px", lineHeight: "1", flex: "none" }}>{v.actCurEmoji}</div>
              <div
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
              >
                {v.actCurCategorieLabel}
              </div>
            </div>
          </div>

          {/* catégorie */}
          <div
            style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#9892AE", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "10px" }}
            >
              Type d'activité
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
              {(v.actCategories || []).map((c, $index) => (
                <Fragment key={$index}>
                  <div onClick={c.onPick} style={css(c.style)}>
                    <span style={{ fontSize: "14px", lineHeight: "1" }}>{c.emoji}</span>
                    <span>{c.label}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>

          {/* date, titre, description */}
          <div
            style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Date</div>
            <input
              type="date"
              value={v.actCurDate}
              onChange={v.onActDate}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "11px 13px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
            <div
              style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", margin: "13px 0 5px" }}
            >
              Titre
            </div>
            <input
              type="text"
              autoComplete="off"
              value={v.actCurTitre}
              onChange={v.onActTitre}
              placeholder="Son premier bonhomme"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "11px 13px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
            <div
              style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", margin: "13px 0 5px" }}
            >
              Ce qu'on a fait
            </div>
            <textarea
              rows="5"
              value={v.actCurDescription}
              onChange={v.onActDescription}
              placeholder="Décrivez le moment : ce que l'enfant a fait, ce qu'il a aimé, ce qu'on peut raconter aux parents."
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "11px 13px", fontFamily: "'Figtree',sans-serif", fontSize: "13.5px", fontWeight: "600", color: "#3A3550", lineHeight: "1.5", outline: "none", background: "#FBFAFE", resize: "vertical" }}
            />
          </div>

          {/* photos : arrivent à l'étape suivante */}
          <div
            style={{ margin: "14px 22px 0", background: "#F4F1FB", borderRadius: "16px", padding: "14px 16px", display: "flex", gap: "10px", alignItems: "flex-start" }}
          >
            <div style={{ fontSize: "17px", lineHeight: "1", flex: "none" }}>📷</div>
            <div style={{ fontSize: "12px", color: "#5C5685", fontWeight: "700", lineHeight: "1.45" }}>L'ajout de photos arrive prochainement.</div>
          </div>

          <div
            onClick={v.actBackList}
            style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#5FA98C", borderRadius: "18px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.75)" }}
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
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span
              style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700" }}
            >
              Terminé
            </span>
          </div>

          <div
            onClick={v.actCurDelete}
            style={{ margin: "10px 22px 0", textAlign: "center", fontSize: "12.5px", color: "#C8C3D6", fontWeight: "700", cursor: "pointer" }}
          >
            Supprimer cette activité
          </div>
        </>
      ) : null}
    </>
  );
}
