import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';
import Dessin from './Dessin.jsx';

/**
 * Écran Accueil — total à verser sur la période choisie, répartition par enfant,
 * statistiques et suivi des encaissements du mois.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Dashboard({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ flex: "1", minWidth: "0" }}>
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Vue d'ensemble · tous les enfants</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
        >
          Récapitulatif
        </div>
        </div>
        {/* dessin de saison à droite du titre : la place y est horizontale,
            le titre est court (§5.12 bis) */}
        <Dessin d={(v.themeDessins || [])[2] || v.themeDessinPrincipal} taille={50} />
      </div>
      {v.dashEmpty ? (
        <>
          <div
            style={{ padding: "48px 34px 0", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
          >
            <div
              style={{ width: "88px", height: "88px", borderRadius: "28px", background: "#EAF2EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px" }}
            >
              🏡
            </div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "20px", fontWeight: "700", color: "#3A3550", marginTop: "20px" }}
            >
              Bienvenue !
            </div>
            <div
              style={{ fontSize: "13.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "8px", maxWidth: "290px" }}
            >
              Commencez par ajouter les enfants que vous accueillez. Vous pourrez ensuite saisir leurs heures et suivre les montants à verser.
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
          {/* period selector */}
          <div
            style={{ margin: "16px 22px 0", display: "flex", background: v.themeFondCreux, borderRadius: "14px", padding: "4px", gap: "3px" }}
          >
            <div {...clic(v.setPeriodWeek)} style={css(v.segWeekStyle)}>Semaine</div>
            <div {...clic(v.setPeriodMonth)} style={css(v.segMonthStyle)}>Mois</div>
            <div {...clic(v.setPeriodYear)} style={css(v.segYearStyle)}>Année</div>
          </div>
          {/* note de saison, discrète : elle ne doit pas concurrencer les
              montants qui suivent (§5.12) */}
          {v.themeBandeauShow ? (
            <div style={css(v.themeBandeauStyle)}>
              <Dessin d={v.themeDessinPrincipal} taille={30} />
              <span style={css(v.themeBandeauTexte)}>{v.themeBandeau}</span>
            </div>
          ) : null}
          {/* hero total */}
          <div
            style={{ margin: "14px 22px 0", borderRadius: "26px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "22px", color: "#221F33", position: "relative", overflow: "hidden", boxShadow: "0 16px 30px -14px rgba(124,131,219,.6)" }}
          >
            <div
              style={{ position: "absolute", right: "-24px", top: "-24px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,.12)" }}
            />
            {/* dessin de saison dans le coin : cette zone ne porte que le
                disque décoratif, jamais de texte (§5.12 bis) */}
            {v.themeDessinsShow ? (
              <div style={{ position: "absolute", right: "14px", top: "12px" }}>
                <Dessin d={(v.themeDessins || [])[1] || v.themeDessinPrincipal} taille={54} opacite={0.75} />
              </div>
            ) : null}
            <div
              style={{ fontSize: "12px", fontWeight: "800", letterSpacing: ".05em", textTransform: "uppercase", fontFamily: "'Quicksand',sans-serif" }}
            >
              {v.dashHeroLabel}
            </div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "44px", fontWeight: "700", lineHeight: "1", marginTop: "8px" }}
            >
              {v.dashTotalLabel}
            </div>
            <div style={{ fontSize: "12.5px", marginTop: "10px", fontWeight: "700" }}>{v.dashSubLabel}</div>
            <div style={{ position: "relative", marginTop: "16px", display: "flex", flexDirection: "column" }}>
              {(v.dashChildren || []).map((c, $index) => (
                <Fragment key={$index}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "12px", padding: "11px 0", borderTop: "1px solid rgba(255,255,255,.2)" }}
                  >
                    <div
                      style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", lineHeight: "1" }}
                    >
                      {c.initial}
                    </div>
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <div
                        style={{ fontSize: "14px", fontWeight: "800", fontFamily: "'Quicksand',sans-serif", lineHeight: "1.1" }}
                      >
                        {c.prenom}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "700", marginTop: "1px" }}>{c.hoursLabel}</div>
                    </div>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", flex: "none" }}
                    >
                      {c.totalLabel}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
          {/* essential stats grid */}
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "22px 22px 0" }}
          >
            Données essentielles
          </div>
          <div style={{ margin: "12px 22px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {(v.recapStats || []).map((s, $index) => (
              <Fragment key={$index}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "11px", background: "#fff", borderRadius: "16px", padding: "13px 14px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                >
                  <div style={css(s.tileStyle)}>{s.icon}</div>
                  <div style={{ minWidth: "0" }}>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550", lineHeight: "1.1" }}
                    >
                      {s.value}
                    </div>
                    <div style={{ fontSize: "10.5px", color: "#6B6580", fontWeight: "700", marginTop: "2px" }}>{s.label}</div>
                    <div style={{ fontSize: "9.5px", color: "#6B6580", fontWeight: "600", marginTop: "1px" }}>{s.hint}</div>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* annee note */}
          {v.isAnnee ? (
            <>
              <div
                style={{ margin: "12px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", textAlign: "center", lineHeight: "1.4" }}
              >
                {v.dashAnneeNote}
              </div>
            </>
          ) : null}
      {/* ce qui demande de l'attention — voir src/logic/rappels.js */}
      <div
        {...clic(v.navRappels)}
        style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "18px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
      >
        <div
          style={{ width: "42px", height: "42px", flex: "none", borderRadius: "14px", background: v.rapAlerte ? "#FDE7E1" : "#EFEDF9", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke={v.rapAlerte ? "#8C2F1C" : "#4A3F8A"}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700", color: "#3A3550" }}
            >
              À vérifier
            </div>
            {v.rapBadgeShow ? <span style={css(v.rapBadgeStyle)}>{v.rapBadgeLabel}</span> : null}
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "1px" }}>
            {v.rapBadgeShow ? v.rapPremierTitre : "Agrément, assurance, formations, fins de contrat."}
          </div>
        </div>
        <svg
          width="17"
          height="17"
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
      {/* accès à la vue journée, tous enfants confondus */}
      <div
        {...clic(v.navJournee)}
        style={{ margin: "10px 22px 0", display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "18px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
      >
        <div
          style={{ width: "42px", height: "42px", flex: "none", borderRadius: "14px", background: "#DEF1E9", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2E7D63"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700", color: "#3A3550" }}
          >
            Ma journée
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "1px" }}>
            Tous les enfants sur une frise, et la limite de l'agrément.
          </div>
        </div>
        <svg
          width="17"
          height="17"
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
      {/* accès à la planification des congés */}
      <div
        {...clic(v.navPlanning)}
        style={{ margin: "10px 22px 0", display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "18px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
      >
        <div
          style={{ width: "42px", height: "42px", flex: "none", borderRadius: "14px", background: "#FBEBDD", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D2803F"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18" />
            <path d="M8 3v4" />
            <path d="M16 3v4" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700", color: "#3A3550" }}
          >
            Mes congés
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "1px" }}>
            Poser ses dates avant le 1er mars, et la note à remettre.
          </div>
        </div>
        <svg
          width="17"
          height="17"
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
          {/* paiements */}
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "22px 22px 0" }}
          >
            Suivi des paiements
          </div>
          <div
            style={{ margin: "12px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "14px", padding: "9px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div
              {...clic(v.payPrevMonth, 'Mois précédent')}
              style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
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
            <span
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
            >
              {v.payMonthLabel}
            </span>
            <div
              {...clic(v.payNextMonth, 'Mois suivant')}
              style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#EEF3EC", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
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
          <div
            style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "20px", padding: "18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
          >
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>Reste à encaisser</div>
                <div
                  style={css(`font-family:'Quicksand',sans-serif;font-size:32px;font-weight:700;line-height:1;margin-top:3px;color:${v.payResteColor};`)}
                >
                  {v.payResteLabel}
                </div>
              </div>
              <span style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "800" }}>{v.payPctLabel}</span>
            </div>
            <div
              style={{ height: "9px", borderRadius: "5px", background: "#EEEDF2", margin: "13px 0 14px", overflow: "hidden" }}
            >
              <div
                style={css(`height:100%;border-radius:5px;background:${v.payProgressColor};width:${v.payProgressWidth};`)}
              />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 13px" }}>
                <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>Total dû</div>
                <div
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", marginTop: "2px" }}
                >
                  {v.payDueLabel}
                </div>
              </div>
              <div style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 13px" }}>
                <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>Déjà payé</div>
                <div
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#2C7558", marginTop: "2px" }}
                >
                  {v.payPaidLabel}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "14px" }}>
              {(v.payRemaining || []).map((r, $index) => (
                <Fragment key={$index}>
                  <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                    <div style={css(r.avatarStyle)}>{r.initial}</div>
                    <span
                      style={{ flex: "1", fontSize: "13.5px", fontWeight: "700", color: "#3A3550", fontFamily: "'Quicksand',sans-serif" }}
                    >
                      {r.prenom}
                    </span>
                    <span style={css(`font-size:13px;font-weight:800;color:${r.resteColor};`)}>{r.resteLabel}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
