import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * Onglet Journée — les transmissions du soir, pour un enfant et un jour.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 *
 * Le geste visé est celui du soir, debout, un enfant dans les bras : les
 * pastilles font des cibles larges, et rien n'oblige à taper au clavier.
 */

/** Un compteur à deux boutons, pour les biberons, pipis et selles. */
function Compteur({ c }) {
  return (
    <div
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", background: "#FBFAFE", borderRadius: "13px", padding: "9px 11px" }}
    >
      <div style={{ flex: "1", fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>{c.label}</div>
      <div
        {...clic(c.onMoins)}
        style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "#fff", boxShadow: "0 2px 6px -3px rgba(60,50,90,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
      >
        −
      </div>
      <div
        style={{ minWidth: "26px", textAlign: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "800", color: c.vide ? "#C8C3D6" : "#3A3550" }}
      >
        {c.valeur}
      </div>
      <div
        {...clic(c.onPlus)}
        style={{ width: "34px", height: "34px", flex: "none", borderRadius: "11px", background: "#fff", boxShadow: "0 2px 6px -3px rgba(60,50,90,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "800", color: "#40715E", cursor: "pointer" }}
      >
        +
      </div>
    </div>
  );
}

/** Une rangée de pastilles de choix. */
function Choix({ options }) {
  return (
    <div style={{ display: "flex", gap: "6px" }}>
      {(options || []).map((o, $index) => (
        <Fragment key={$index}>
          <div {...clic(o.onPick)} style={css(o.style)}>
            <span style={{ fontSize: "17px", lineHeight: "1" }}>{o.emoji}</span>
            <span style={css(o.labelStyle)}>{o.label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** L'en-tête d'un bloc. */
function Bloc({ titre, aide, children }) {
  return (
    <div
      style={{ margin: "12px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "9px" }}
    >
      <div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em" }}
        >
          {titre}
        </div>
        {aide ? (
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", marginTop: "2px" }}>{aide}</div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export default function Transmissions({ v }) {
  return (
    <>
      {/* le jour affiché */}
      <div
        style={{ margin: "16px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", background: "#fff", borderRadius: "16px", padding: "10px 12px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          {...clic(v.transPrec)}
          style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
        >
          ‹
        </div>
        <div style={{ flex: "1", minWidth: "0", textAlign: "center" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.transJourLabel}
          </div>
          {v.transJourSous ? (
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700" }}>{v.transJourSous}</div>
          ) : null}
        </div>
        {v.transSuivPossible ? (
          <div
            {...clic(v.transSuiv)}
            style={{ width: "32px", height: "32px", flex: "none", borderRadius: "10px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#6B6580", cursor: "pointer" }}
          >
            ›
          </div>
        ) : (
          <div style={{ width: "32px", flex: "none" }} />
        )}
      </div>

      {!v.transEstAujourdhui ? (
        <div
          {...clic(v.transRetourJour)}
          style={{ margin: "8px 22px 0", textAlign: "center", fontSize: "12.5px", fontWeight: "800", color: "#2B745C", cursor: "pointer" }}
        >
          Revenir à aujourd'hui
        </div>
      ) : null}

      {v.transVide ? (
        <div
          style={{ margin: "12px 22px 0", background: "#EFEDF9", borderRadius: "14px", padding: "12px 14px", fontSize: "12.5px", color: "#5A5280", fontWeight: "700", lineHeight: "1.5" }}
        >
          {v.transVideTexte}
        </div>
      ) : null}

      {/* siestes */}
      <Bloc titre="Sommeil" aide={v.transAucuneSieste ? "Ajoutez une sieste si l'enfant a dormi" : v.transSommeilTotal}>
        {(v.transSiestes || []).map((s, $index) => (
          <Fragment key={$index}>
            <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
              <div
                {...clic(s.onPickDebut)}
                style={{ flex: "1", minWidth: "0", textAlign: "center", background: "#FBFAFE", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 6px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", cursor: "pointer" }}
              >
                {s.debut}
              </div>
              <span style={{ fontSize: "12px", color: "#6B6580", fontWeight: "700" }}>→</span>
              <div
                {...clic(s.onPickFin)}
                style={{ flex: "1", minWidth: "0", textAlign: "center", background: "#FBFAFE", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 6px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", cursor: "pointer" }}
              >
                {s.fin}
              </div>
              <div
                style={{ flex: "none", minWidth: "48px", textAlign: "center", fontSize: "12px", fontWeight: "800", color: "#2B745C" }}
              >
                {s.duree}
              </div>
              <div
                {...clic(s.onRetirer)}
                style={{ flex: "none", width: "28px", height: "28px", borderRadius: "9px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
              >
                ✕
              </div>
            </div>
          </Fragment>
        ))}
        <div
          {...clic(v.transAjouterSieste)}
          style={{ textAlign: "center", border: "1.5px dashed #C8C3D6", borderRadius: "11px", padding: "10px", fontSize: "12.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
        >
          + Ajouter une sieste
        </div>
      </Bloc>

      {/* repas */}
      <Bloc titre="Repas du midi">
        <Choix options={v.transMidi} />
      </Bloc>
      <Bloc titre="Goûter">
        <Choix options={v.transGouter} />
      </Bloc>
      <Bloc titre="Biberons" aide="Pour les plus petits">
        <Compteur c={v.transBiberons} />
      </Bloc>

      {/* propreté */}
      <Bloc titre="Propreté">
        <div style={{ display: "flex", background: "#F4F1FB", borderRadius: "13px", padding: "3px", gap: "3px" }}>
          {(v.transProprete || []).map((o, $index) => (
            <Fragment key={$index}>
              <div {...clic(o.onPick)} style={css(o.style)}>{o.label}</div>
            </Fragment>
          ))}
        </div>
        <Compteur c={v.transPipis} />
        <Compteur c={v.transSelles} />
      </Bloc>

      {/* humeur */}
      <Bloc titre="Humeur de la journée">
        <Choix options={v.transHumeur} />
      </Bloc>

      {/* température et mot */}
      <Bloc titre="Température" aide="Seulement si elle a été prise">
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={v.transTemperature}
          onChange={v.onTransTemperature}
          placeholder="ex : 37,8"
          style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
        />
      </Bloc>

      {/* registre des médicaments — obligation du décret du 30 août 2021 */}
      <Bloc titre="Médicaments" aide={v.registreLabel}>
        {!v.soinsAutorises ? (
          <div
            style={{ background: "#FCF1D8", borderRadius: "11px", padding: "10px 12px", fontSize: "11.5px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
          >
            {v.soinsAvertissement}
          </div>
        ) : null}

        {v.soinsAucun ? (
          <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>{v.soinsAucunTexte}</div>
        ) : null}

        {(v.soinsDuJour || []).map((s, $index) => (
          <Fragment key={$index}>
            <div
              style={{ display: "flex", alignItems: "flex-start", gap: "10px", background: "#FBFAFE", borderRadius: "12px", padding: "10px 11px" }}
            >
              <div
                style={{ flex: "none", fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "800", color: "#2B745C", paddingTop: "1px" }}
              >
                {s.heure}
              </div>
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3A3550" }}>{s.medicament}</div>
                {s.detail ? (
                  <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", marginTop: "1px" }}>{s.detail}</div>
                ) : null}
                {s.par ? (
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "1px" }}>{s.par}</div>
                ) : null}
              </div>
              <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "5px" }}>
                <span style={css(s.ordonnanceStyle)}>{s.ordonnanceLabel}</span>
                <div
                  {...clic(s.onRetirer)}
                  style={{ fontSize: "11px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
                >
                  Retirer
                </div>
              </div>
            </div>
          </Fragment>
        ))}

        {v.soinFormOuvert ? (
          <>
            <div
              style={{ background: "#F4F1FB", borderRadius: "13px", padding: "12px 13px", display: "flex", flexDirection: "column", gap: "9px" }}
            >
              <div style={{ display: "flex", gap: "8px" }}>
                <div style={{ flex: "none", width: "84px" }}>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Heure</div>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={v.soinHeure}
                    onChange={v.onSoinHeure}
                    placeholder="14:00"
                    style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 8px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#fff" }}
                  />
                </div>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Médicament</div>
                  <input
                    type="text"
                    autoComplete="off"
                    value={v.soinMedicament}
                    onChange={v.onSoinMedicament}
                    placeholder="ex : Doliprane"
                    style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
                  />
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Dosage</div>
                  <input
                    type="text"
                    autoComplete="off"
                    value={v.soinDosage}
                    onChange={v.onSoinDosage}
                    placeholder="ex : 1 dose de 8 kg"
                    style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
                  />
                </div>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Motif</div>
                  <input
                    type="text"
                    autoComplete="off"
                    value={v.soinMotif}
                    onChange={v.onSoinMotif}
                    placeholder="ex : fièvre 38,2"
                    style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
                  />
                </div>
              </div>
              <div>
                <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Donné par</div>
                <input
                  type="text"
                  autoComplete="off"
                  value={v.soinPar}
                  onChange={v.onSoinPar}
                  placeholder="Votre prénom"
                  style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 11px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
                />
              </div>
              <div
                {...clic(v.soinOrdonnanceBascule)}
                style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" }}
              >
                <div style={css(v.soinOrdonnanceCheck)}>{v.soinOrdonnanceCoche}</div>
                <div style={{ flex: "1", fontSize: "12.5px", fontWeight: "700", color: "#3A3550", lineHeight: "1.4" }}>
                  Ordonnance présentée, au nom de l'enfant et en cours de validité
                </div>
              </div>
              <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}>
                {v.soinFormAide}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <div
                  {...clic(v.soinFermer)}
                  style={{ flex: "1", textAlign: "center", borderRadius: "13px", padding: "13px", cursor: "pointer", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", background: "#fff", color: "#6B6580" }}
                >
                  Annuler
                </div>
                <div {...clic(v.soinInscrire)} style={css(v.soinInscrireStyle)}>Inscrire</div>
              </div>
            </div>
          </>
        ) : (
          <div
            {...clic(v.soinOuvrir)}
            style={{ textAlign: "center", border: "1.5px dashed #C8C3D6", borderRadius: "11px", padding: "10px", fontSize: "12.5px", fontWeight: "800", color: "#6B6580", cursor: "pointer" }}
          >
            + Inscrire un médicament
          </div>
        )}

        {v.registreTotal > 0 ? (
          <>
            <div
              {...clic(v.registreImprimer)}
              style={{ textAlign: "center", background: "#EFEDF9", borderRadius: "11px", padding: "11px", fontSize: "13px", fontWeight: "800", color: "#4A3F8A", cursor: "pointer" }}
            >
              {v.registreImprimerLabel}
            </div>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}>
              {v.registreAide}
            </div>
          </>
        ) : null}
      </Bloc>

      <Bloc titre="Mot du soir">
        <textarea
          rows="3"
          value={v.transMot}
          onChange={v.onTransMot}
          placeholder={v.transMotPlaceholder}
          style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "13px", padding: "11px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "600", color: "#3A3550", outline: "none", background: "#FBFAFE", resize: "vertical", lineHeight: "1.5" }}
        />
      </Bloc>

      {/* impression */}
      <div
        {...clic(v.transImprimer)}
        style={{ margin: "14px 22px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#48806A", borderRadius: "16px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(95,169,140,.7)" }}
      >
        <span
          style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
        >
          {v.transImprimerLabel}
        </span>
      </div>
      <div
        style={{ margin: "8px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5" }}
      >
        {v.transImprimerAide}
      </div>

      {v.transHistoriqueLabel ? (
        <div
          style={{ margin: "12px 22px 0", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", textAlign: "center" }}
        >
          {v.transHistoriqueLabel}
        </div>
      ) : null}
    </>
  );
}
