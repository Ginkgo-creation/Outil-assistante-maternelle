import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Écran Récap Pajemploi — ce qu'il faut déclarer sur pajemploi.urssaf.fr pour le
 * mois choisi, enfant par enfant, avec la version imprimable.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Paje({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          {...clic(v.navRecapHome, 'Retour au récapitulatif')}
          style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F2856D"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Récap parents / Pajemploi</div>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
          >
            Récapitulatif mensuel
          </div>
        </div>
      </div>
      {/* month selector */}
      <div
        style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: "14px", padding: "9px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.pajePrevMonth, 'Mois précédent')}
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
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550" }}
        >
          {v.pajeMonthLabel}
        </span>
        <div
          {...clic(v.pajeNextMonth, 'Mois suivant')}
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
      {/* info note */}
      <div style={{ margin: "14px 22px 0", background: "#EFEDF9", borderRadius: "14px", padding: "13px 15px" }}>
        <div style={{ fontSize: "12.5px", color: "#5A5280", fontWeight: "700", lineHeight: "1.5" }}>
          <span style={{ color: "#4A3F8A", fontWeight: "800" }}>À reporter sur Pajemploi :</span>
          {" le "}
          <b>salaire net</b>
          {" et les "}
          <b>heures</b>
          {" de chaque enfant. Les "}
          <b>indemnités</b>
          {" (entretien, repas, km) ne sont pas du salaire — elles s'ajoutent au montant versé."}
        </div>
      </div>
      {v.pajeAdjAny ? (
        <>
          <div
            style={{ margin: "10px 22px 0", background: "#FCF1D8", borderRadius: "14px", padding: "12px 14px", display: "flex", gap: "9px", alignItems: "flex-start" }}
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
            <div style={{ fontSize: "11.5px", color: "#806515", fontWeight: "700", lineHeight: "1.45" }}>Des déductions / majorations issues de vos options (Réglages) sont incluses ci-dessous. Estimation indicative, à vérifier selon le contrat et la convention collective des assistants maternels.</div>
          </div>
        </>
      ) : null}
      {/* per child */}
      {v.pajeHasRows ? (
        <>
          <div style={{ margin: "14px 22px 0", display: "flex", flexDirection: "column", gap: "14px" }}>
            {(v.pajeRows || []).map((r, $index) => (
              <Fragment key={$index}>
                <div
                  style={{ background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={css(r.avatarStyle)}>
                      <span style={{ fontSize: "18px", lineHeight: "1.05" }}>{r.initial}</span>
                      <span
                        style={{ fontSize: "9px", fontWeight: "800", letterSpacing: ".04em", lineHeight: "1", marginTop: "1px" }}
                      >
                        {r.inits}
                      </span>
                    </div>
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <div
                        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
                      >
                        {r.prenom}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>{r.heuresLabel}</div>
                    </div>
                  </div>
                  <div
                    style={{ marginTop: "12px", borderRadius: "14px", background: "linear-gradient(150deg,#7C83DB,#9D7CDB)", padding: "14px 16px", color: "#221F33" }}
                  >
                    <div
                      style={{ fontSize: "10.5px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase" }}
                    >
                      Salaire net à déclarer sur Pajemploi
                    </div>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "27px", fontWeight: "800", lineHeight: "1.1", marginTop: "3px" }}
                    >
                      {r.salaireLabel}
                    </div>
                    <div style={{ fontSize: "11.5px", marginTop: "3px" }}>{r.salaireSub}</div>
                  </div>
                  {/* mois incomplet : dire pourquoi le montant n'est pas celui du contrat */}
                  {r.proShow ? (
                    <>
                      <div style={css(r.proStyle)}>
                        <b>{r.proCourt}</b>
                        {" — "}
                        {r.proLong}
                      </div>
                    </>
                  ) : null}
                  <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "7px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Indemnité d'entretien</span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.entretienLabel}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Repas & goûters</span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.repasLabel}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Frais kilométriques</span>
                      <span style={{ color: "#3A3550", fontWeight: "800" }}>{r.kmLabel}</span>
                    </div>
                    <div
                      style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px", paddingTop: "6px", borderTop: "1px solid #F0EEF8" }}
                    >
                      <span style={{ color: "#6B6580", fontWeight: "700" }}>Total indemnités (non salariales)</span>
                      <span style={{ color: "#6B6580", fontWeight: "800" }}>{r.indemnLabel}</span>
                    </div>
                  </div>
                  {r.pajeAdjShow ? (
                    <>
                      <div
                        style={{ marginTop: "10px", paddingTop: "9px", borderTop: "1px dashed #E4DFF1", display: "flex", flexDirection: "column", gap: "7px" }}
                      >
                        {r.pajeDedShow ? (
                          <>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                              <span style={{ color: "#6B6580", fontWeight: "700" }}>{r.pajeDedLabel}</span>
                              <span style={{ color: "#876317", fontWeight: "800" }}>{r.pajeDedAmount}</span>
                            </div>
                          </>
                        ) : null}
                        {r.pajeMajoShow ? (
                          <>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                              <span style={{ color: "#6B6580", fontWeight: "700" }}>{r.pajeMajoLabel}</span>
                              <span style={{ color: "#A74E3B", fontWeight: "800" }}>{r.pajeMajoAmount}</span>
                            </div>
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  {r.natShow ? (
                    <>
                      <div
                        style={{ marginTop: "11px", paddingTop: "10px", borderTop: "1px solid #F0EEF8", display: "flex", flexWrap: "wrap", gap: "6px" }}
                      >
                        {(r.natChips || []).map((ch, $index) => (
                          <Fragment key={$index}>
                            <span style={css(ch.chipStyle)}>
                              <span style={{ fontSize: "12px" }}>{ch.emoji}</span>
                              {ch.count}
                            </span>
                          </Fragment>
                        ))}
                      </div>
                    </>
                  ) : null}
                  <div
                    style={{ marginTop: "10px", paddingTop: "10px", borderTop: "2px solid #EDEAF6", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                  >
                    <span
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "800", color: "#5A4F9E" }}
                    >
                      Total à verser
                    </span>
                    <span
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "800", color: "#5A4F9E" }}
                    >
                      {r.totalLabel}
                    </span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* grand total */}
          <div
            style={{ margin: "16px 22px 0", borderRadius: "20px", border: "2px solid #9D7CDB", padding: "16px 18px" }}
          >
            <div
              style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "700", color: "#3A3550", padding: "2px 0" }}
            >
              <span>Salaire net total à déclarer</span>
              <span>{v.pajeTotalSalaire}</span>
            </div>
            <div
              style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700", color: "#6B6580", padding: "2px 0" }}
            >
              <span>Total indemnités</span>
              <span>{v.pajeTotalIndemn}</span>
            </div>
            <div
              style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Quicksand',sans-serif", fontSize: "18px", fontWeight: "800", color: "#5A4F9E", borderTop: "1px solid #EDEAF6", marginTop: "6px", paddingTop: "9px" }}
            >
              <span>Total — tous enfants</span>
              <span>{v.pajeTotalDue}</span>
            </div>
            <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginTop: "6px" }}>{v.pajeTotalMeta}</div>
          </div>
          <div
            {...clic(v.pajePrint)}
            style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", background: "#696FBA", borderRadius: "18px", padding: "16px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(124,131,219,.7)" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" rx="1" />
            </svg>
            <span
              style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Imprimer / Enregistrer en PDF
            </span>
          </div>
          <div
            style={{ margin: "10px 22px 0", textAlign: "center", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4" }}
          >
            Ouvre une page propre, prête à imprimer ou enregistrer en PDF pour les parents.
          </div>
        </>
      ) : null}
      {v.pajeNoRows ? (
        <>
          <div
            style={{ margin: "18px 22px 0", textAlign: "center", fontSize: "13px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", padding: "24px 0" }}
          >
            Aucune heure saisie pour ce mois.
            <br />
            Saisissez des heures pour générer le récapitulatif.
          </div>
        </>
      ) : null}
    </>
  );
}
