import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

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
            <div style={{ fontSize: "12.5px", color: "#806515", fontWeight: "700", lineHeight: "1.45" }}>Ajoutez d'abord un enfant dans l'onglet Enfants pour pouvoir noter des activités.</div>
          </div>
        </>
      ) : null}

      {/* ---------------- liste ---------------- */}
      {v.actShowList ? (
        <>
          {/* filtre de période : pilote la liste ET le cahier imprimé */}
          <div
            style={{ display: "flex", margin: "16px 22px 0", background: "#F4F1FB", borderRadius: "13px", padding: "3px", gap: "3px" }}
          >
            <div {...clic(v.actPeriodeTout)} style={css(v.actPeriodeToutStyle)}>Tout</div>
            <div {...clic(v.actPeriodeAnnee)} style={css(v.actPeriodeAnneeStyle)}>Année</div>
            <div {...clic(v.actPeriodeMois)} style={css(v.actPeriodeMoisStyle)}>Mois</div>
          </div>
          {v.actPeriodeNav ? (
            <>
              <div
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "10px 22px 0", background: "#fff", borderRadius: "14px", padding: "8px 10px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
              >
                <div
                  {...clic(v.actPeriodePrec)}
                  role="button"
                  aria-label="Période précédente"
                  style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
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
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
                >
                  {v.actPeriodeLabel}
                </div>
                <div
                  {...clic(v.actPeriodeSuiv)}
                  role="button"
                  aria-label="Période suivante"
                  style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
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
            </>
          ) : null}

          <div
            {...clic(v.actNew)}
            style={{ margin: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#48806A", borderRadius: "18px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.75)" }}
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
                style={{ margin: "20px 22px 6px", fontSize: "11px", fontWeight: "800", letterSpacing: ".05em", color: "#6B6580", textTransform: "uppercase" }}
              >
                {v.actCountLabel}
              </div>
              <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {(v.actList || []).map((a, $index) => (
                  <Fragment key={$index}>
                    <div
                      style={{ display: "flex", alignItems: "flex-start", gap: "12px", background: "#fff", borderRadius: "18px", padding: "13px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                    >
                      <div {...clic(a.onOpen)} style={css(a.pastilleStyle)}>{a.emoji}</div>
                      <div {...clic(a.onOpen)} style={{ flex: "1", minWidth: "0", cursor: "pointer" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                          <span style={css(a.categorieStyle)}>{a.categorieLabel}</span>
                          <span style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>{a.dateLabel}</span>
                        </div>
                        <div
                          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", marginTop: "5px", lineHeight: "1.25" }}
                        >
                          {a.titre}
                        </div>
                        <div
                          style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "3px" }}
                        >
                          {a.apercu}
                        </div>
                      </div>
                      <div
                        {...clic(a.onDelete)}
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

          {v.actFiltreVide ? (
            <>
              <div
                style={{ margin: "22px 22px 0", background: "#fff", borderRadius: "20px", padding: "24px 20px", textAlign: "center", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
              >
                <div style={{ fontSize: "30px", lineHeight: "1" }}>🗓️</div>
                <div
                  style={{ fontSize: "13px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "10px" }}
                >
                  {v.actFiltreVideTexte}
                </div>
                <div
                  {...clic(v.actVoirTout)}
                  style={{ marginTop: "13px", display: "inline-block", background: "#F4F1FB", borderRadius: "11px", padding: "9px 18px", cursor: "pointer", fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "800", color: "#5A4F9E" }}
                >
                  Voir toutes les activités
                </div>
              </div>
            </>
          ) : null}

          {v.actNoList ? (
            <>
              {v.actFiltreVide ? null : (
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
                    style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "7px" }}
                  >
                    Notez ce que vous avez fait avec l'enfant : un dessin, une sortie, une comptine. De quoi raconter la journée aux parents.
                  </div>
                </div>
              )}
            </>
          ) : null}

          {v.actHasList ? (
            <>
              <div
                {...clic(v.actImprimer)}
                style={{ margin: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#fff", border: "2px solid #7C83DB", borderRadius: "18px", padding: "14px", cursor: "pointer" }}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5A4F9E"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9V3h12v6" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" rx="1" />
                </svg>
                <span
                  style={{ color: "#5A4F9E", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700" }}
                >
                  {v.actImprimerLabel}
                </span>
              </div>
              <div
                style={{ margin: "8px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", textAlign: "center" }}
              >
                {v.actImprimerSous}
              </div>
            </>
          ) : null}

          <div
            style={{ margin: "16px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", textAlign: "center" }}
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
              {...clic(v.actBackList)}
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
              <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>Activité</div>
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
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "10px" }}
            >
              Type d'activité
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
              {(v.actCategories || []).map((c, $index) => (
                <Fragment key={$index}>
                  <div {...clic(c.onPick)} style={css(c.style)}>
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
            <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginBottom: "5px" }}>Date</div>
            <input
              type="date"
              value={v.actCurDate}
              onChange={v.onActDate}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "11px 13px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
            <div
              style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", margin: "13px 0 5px" }}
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
              style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", margin: "13px 0 5px" }}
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

          {/* photos */}
          <div
            style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "10px" }}
            >
              Photos
            </div>

            {v.actSansAutorisation ? (
              <>
                <div
                  style={{ background: "#FAEEDA", borderRadius: "12px", padding: "11px 13px", marginBottom: "11px" }}
                >
                  <div
                    style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "11.5px", color: "#633806", fontWeight: "700", lineHeight: "1.45" }}
                  >
                    <span style={{ fontSize: "13px", lineHeight: "1.2", flex: "none" }}>⚠️</span>
                    <span>{v.actAutorisationTexte}</span>
                  </div>
                  <div
                    {...clic(v.actOuvrirFiche)}
                    style={{ marginTop: "9px", textAlign: "center", background: "#fff", borderRadius: "10px", padding: "8px", cursor: "pointer", fontFamily: "'Quicksand',sans-serif", fontSize: "12.5px", fontWeight: "800", color: "#9F5617" }}
                  >
                    Ouvrir la fiche de l'enfant
                  </div>
                </div>
              </>
            ) : null}

            {v.actHasPhotos ? (
              <>
                <div
                  style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "11px" }}
                >
                  {(v.actPhotos || []).map((p, $index) => (
                    <Fragment key={$index}>
                      <div
                        style={{ position: "relative", paddingTop: "100%", borderRadius: "13px", overflow: "hidden", background: "#F1EFF7" }}
                      >
                        {p.prete ? (
                          <>
                            <img
                              src={p.url}
                              alt=""
                              {...clic(p.onVoir)}
                              style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }}
                            />
                          </>
                        ) : null}
                        <div
                          {...clic(p.onSupprimer)}
                          role="button"
                          aria-label="Supprimer cette photo"
                          style={{ position: "absolute", top: "5px", right: "5px", width: "24px", height: "24px", borderRadius: "50%", background: "rgba(58,53,80,.62)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="3"
                            strokeLinecap="round"
                          >
                            <path d="M18 6L6 18" />
                            <path d="M6 6l12 12" />
                          </svg>
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>
            ) : null}

            <div
              {...clic(v.actPhotoAjouter)}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#F4F1FB", borderRadius: "13px", padding: "13px", cursor: "pointer" }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#7C83DB"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9a2 2 0 0 1 2-2h1.6a2 2 0 0 0 1.7-.9l.8-1.2a2 2 0 0 1 1.7-.9h2.4a2 2 0 0 1 1.7.9l.8 1.2a2 2 0 0 0 1.7.9H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <circle cx="12" cy="13" r="3.2" />
              </svg>
              <span
                style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13.5px", fontWeight: "800", color: "#5A4F9E" }}
              >
                Ajouter une photo
              </span>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={v.onActPhotoFile}
              ref={v.actPhotoInputRef}
              style={{ display: "none" }}
            />

            {v.actPhotoImport ? (
              <>
                <div
                  style={{ marginTop: "9px", textAlign: "center", fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}
                >
                  {v.actPhotoImportLabel}
                </div>
              </>
            ) : null}

            <div
              style={{ marginTop: "9px", fontSize: "11px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45" }}
            >
              Les photos sont réduites automatiquement et restent sur ce téléphone. Elles sont incluses dans la sauvegarde.
            </div>
          </div>

          <div
            {...clic(v.actBackList)}
            style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#48806A", borderRadius: "18px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.75)" }}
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
            {...clic(v.actCurDelete)}
            style={{ margin: "10px 22px 0", textAlign: "center", fontSize: "12.5px", color: "#6B6580", fontWeight: "700", cursor: "pointer" }}
          >
            Supprimer cette activité
          </div>
        </>
      ) : null}
    </>
  );
}
