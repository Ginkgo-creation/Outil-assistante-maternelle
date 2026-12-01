import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';
import Dessin from './Dessin.jsx';

/**
 * Écran Réglages — tarifs par défaut, options absences / fériés, sauvegarde et
 * restauration des données, remise à zéro.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Reglages({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0" }}>
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700" }}>Valeurs par défaut</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "24px", fontWeight: "700", color: "#3A3550" }}
        >
          Réglages
        </div>
      </div>
      {/* identité de l'assistante maternelle */}
      <div
        style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "10px" }}
        >
          Assistante maternelle
        </div>
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", marginBottom: "5px" }}>Votre prénom</div>
        <input
          type="text"
          autoComplete="off"
          value={v.rNom}
          onChange={v.onRNom}
          placeholder="Votre prénom"
          style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "11px 13px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
        />
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", marginTop: "8px" }}>Utilisé pour vous accueillir à l'ouverture de l'application.</div>
      </div>

      {/* modèle du texte d'autorisation photo */}
      <div
        style={{ margin: "16px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: "10px" }}
        >
          Texte de l'autorisation photo
        </div>
        <textarea
          rows="9"
          value={v.rConsentement}
          onChange={v.onRConsentement}
          style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "12px", padding: "11px 13px", fontFamily: "'Figtree',sans-serif", fontSize: "12.5px", fontWeight: "600", color: "#3A3550", lineHeight: "1.55", outline: "none", background: "#FBFAFE", resize: "vertical" }}
        />
        <div
          style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45", marginTop: "8px" }}
        >
          Repères remplacés automatiquement : {"{"}enfant{"}"}, {"{"}naissance{"}"}, {"{"}am{"}"}, {"{"}parent{"}"}. Modifier ce
          modèle ne change rien aux autorisations déjà signées : le texte signé est
          conservé tel quel sur la fiche de l'enfant.
        </div>
        {v.rConsentementModifie ? (
          <>
            <div
              {...clic(v.rConsentementDefaut)}
              style={{ marginTop: "9px", textAlign: "center", background: "#F4F1FB", borderRadius: "11px", padding: "9px", cursor: "pointer", fontFamily: "'Quicksand',sans-serif", fontSize: "12.5px", fontWeight: "800", color: "#5A4F9E" }}
            >
              Revenir au texte proposé par l'application
            </div>
          </>
        ) : null}
      </div>
      {/* la forme de l'application — téléphone ou ordinateur (§5.15).
          ⚠️ Posé HAUT dans l'écran, et c'est mesuré : les Réglages font
          5 674 px de défilement, et ce bloc, rangé près du thème de saison,
          tombait à 4 120 px — au cinquième écran. Il y était, mais on ne le
          trouvait pas. Un réglage qui change ce qu'on a sous les yeux doit
          être visible sans chercher. */}
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Affichage
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 16px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "8px" }}
      >
        <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "600", lineHeight: "1.55" }}>
          {v.affAide}
        </div>
        {(v.affLignes || []).map((a) => (
          <div key={a.code} {...clic(a.onChoisir)} style={css(a.style)}>
            <div style={css(a.pastille)}>{a.emoji}</div>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={css(a.nomStyle)}>{a.nom}</div>
              <div style={css(a.detailStyle)}>{a.detail}</div>
            </div>
            {a.actif ? <span style={css(a.cocheStyle)}>✓</span> : null}
          </div>
        ))}
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5", marginTop: "2px" }}>
          {v.affNote}
        </div>
      </div>
      <div
        style={{ margin: "16px 22px 0", background: "#FCF1D8", borderRadius: "16px", padding: "13px 15px", display: "flex", gap: "10px", alignItems: "flex-start" }}
      >
        <svg
          width="18"
          height="18"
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
        <div style={{ fontSize: "12px", color: "#806515", fontWeight: "700", lineHeight: "1.45" }}>Ces valeurs s'appliquent à tous les enfants (sauf taux personnalisé). Vérifiez les minimums sur pajemploi.urssaf.fr.</div>
      </div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "22px 22px 0" }}
      >
        Rémunération
      </div>
      <div style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FDE7E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            💶
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Taux horaire net /h</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.05"
            min="0"
            value={v.rTaux}
            onChange={v.onRTaux}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        {/* minimum de rémunération : l'app saisit en net, les minimums sont en brut */}
        <div
          style={{ background: "#fff", borderRadius: "16px", padding: "13px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "10px" }}
        >
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45" }}>
            {v.rTauxBaremeLigne}
          </div>
          <div
            {...clic(v.navBaremes)}
            style={{ fontSize: "12px", color: "#2B745C", fontWeight: "800", textDecoration: "underline", cursor: "pointer" }}
          >
            Voir les barèmes et leurs sources officielles
          </div>
          {v.rBaremesPerime ? (
            <div role="note" style={{ fontSize: "12px", fontWeight: "800", color: "#6B4405", background: "#FCF1D8", borderRadius: "9px", padding: "8px 11px", lineHeight: "1.45" }}>
              {v.rBaremesPerime}
            </div>
          ) : null}
          {v.rTauxSous ? (
            <>
              <div
                style={{ background: "#FDE7E1", borderRadius: "11px", padding: "10px 12px", display: "flex", flexDirection: "column", gap: "9px" }}
              >
                <div style={{ fontSize: "12px", color: "#8C2F1C", fontWeight: "700", lineHeight: "1.45" }}>
                  Le taux par défaut est sous ce minimum. Le taux horaire est une clause du contrat : à revoir avec les parents avant de le changer ici.
                </div>
                <div
                  {...clic(v.rTauxAligner)}
                  style={{ alignSelf: "flex-start", background: "#fff", border: "1.5px solid #E9A392", borderRadius: "9px", padding: "7px 13px", fontSize: "12.5px", fontWeight: "800", color: "#8C2F1C", cursor: "pointer" }}
                >
                  {v.rTauxAlignerLabel}
                </div>
              </div>
            </>
          ) : null}
          {v.rTauxEnfantsSous ? (
            <>
              <div
                style={{ background: "#FCF1D8", borderRadius: "11px", padding: "10px 12px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
              >
                {v.rTauxEnfantsTexte}
                <b>{v.rTauxEnfantsLabel}</b>
                {". Ouvrez la fiche de l'enfant pour l'ajuster."}
              </div>
            </>
          ) : null}
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}>
            {v.rTauxConversion}
          </div>
          <div
            {...clic(v.rTitreBascule)}
            style={{ display: "flex", alignItems: "flex-start", gap: "11px", cursor: "pointer" }}
          >
            <div style={css(v.rTitreCheck)}>{v.rTitreCoche}</div>
            <div style={{ flex: "1" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>
                Je détiens le titre professionnel de la branche
              </div>
              <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45", marginTop: "2px" }}>
                Le minimum de rémunération est alors majoré de 4 %.
              </div>
            </div>
          </div>
          <div
            {...clic(v.rAlsaceBascule)}
            style={{ display: "flex", alignItems: "flex-start", gap: "11px", cursor: "pointer" }}
          >
            <div style={css(v.rAlsaceCheck)}>{v.rAlsaceCoche}</div>
            <div style={{ flex: "1" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>
                Je travaille en Alsace-Moselle
              </div>
              <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45", marginTop: "2px" }}>
                Une cotisation salariale de plus s'y applique : à brut égal, le net est un peu plus bas.
              </div>
            </div>
          </div>
          <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45", background: "#F4F1FB", borderRadius: "9px", padding: "9px 11px" }}>
            {v.rTauxIndicatif}
          </div>
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#F3E5FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            📈
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Majoration {">"} 45 h/sem</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="1"
            min="0"
            value={v.rMajor}
            onChange={v.onRMajor}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
      </div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "22px 22px 0" }}
      >
        Indemnités
      </div>
      <div style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#DEF1E9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            🧸
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Entretien / jour</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.05"
            min="0"
            value={v.rEntretien}
            onChange={v.onREntretien}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        {/* indemnité d'entretien : minimum conventionnel et mode de calcul */}
        <div
          style={{ background: "#fff", borderRadius: "16px", padding: "13px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "10px" }}
        >
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45" }}>
            {v.rEntretienBareme}
          </div>
          {v.rBaremesPerime ? (
            <div role="note" style={{ fontSize: "12px", fontWeight: "800", color: "#6B4405", background: "#FCF1D8", borderRadius: "9px", padding: "8px 11px", lineHeight: "1.45" }}>
              {v.rBaremesPerime}
            </div>
          ) : null}
          {v.rEntretienSous ? (
            <>
              <div
                style={{ background: "#FDE7E1", borderRadius: "11px", padding: "10px 12px", display: "flex", flexDirection: "column", gap: "9px" }}
              >
                <div style={{ fontSize: "12px", color: "#8C2F1C", fontWeight: "700", lineHeight: "1.45" }}>
                  Le tarif par défaut est sous ce minimum. Le tarif d'entretien est une clause du contrat : à revoir avec les parents avant de le changer ici.
                </div>
                <div
                  {...clic(v.rEntretienAligner)}
                  style={{ alignSelf: "flex-start", background: "#fff", border: "1.5px solid #E9A392", borderRadius: "9px", padding: "7px 13px", fontSize: "12.5px", fontWeight: "800", color: "#8C2F1C", cursor: "pointer" }}
                >
                  {v.rEntretienAlignerLabel}
                </div>
              </div>
            </>
          ) : null}
          {v.rEntretienEnfantsSous ? (
            <>
              <div
                style={{ background: "#FCF1D8", borderRadius: "11px", padding: "10px 12px", fontSize: "12px", color: "#6B4405", fontWeight: "700", lineHeight: "1.45" }}
              >
                {v.rEntretienEnfantsTexte}
                <b>{v.rEntretienEnfantsLabel}</b>
                {". Le minimum se proratise sur la durée des journées : ouvrez la fiche de l'enfant pour l'ajuster."}
              </div>
            </>
          ) : null}
          <div
            {...clic(v.rEntretienHoraireBascule)}
            style={{ display: "flex", alignItems: "flex-start", gap: "11px", cursor: "pointer", paddingTop: "2px" }}
          >
            <div style={css(v.rEntretienHoraireCheck)}>{v.rEntretienHoraireCoche}</div>
            <div style={{ flex: "1" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>
                Calculer l'entretien sur la durée réelle de chaque journée
              </div>
              <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45", marginTop: "2px" }}>
                Au lieu d'un forfait par journée d'accueil. Plus juste sur des journées de durées inégales, jamais en dessous de 2,65 € par journée. Cette option change les montants — laissez-la décochée si votre contrat prévoit un forfait.
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FCF1D8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            🍽️
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Repas — midi</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.05"
            min="0"
            value={v.rMidi}
            onChange={v.onRMidi}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#E2EAFB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            🍪
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Repas — goûter</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.05"
            min="0"
            value={v.rGouter}
            onChange={v.onRGouter}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: "13px", background: "#fff", borderRadius: "16px", padding: "12px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div
            style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FDE7E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
          >
            🚗
          </div>
          <div style={{ flex: "1", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Indemnité / km</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="0.01"
            min="0"
            value={v.rKm}
            onChange={v.onRKm}
            style={{ width: "84px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
      </div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Absences & jours fériés
      </div>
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
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
        <div style={{ fontSize: "11.5px", color: "#806515", fontWeight: "700", lineHeight: "1.45" }}>
          {"Par défaut, "}
          <b>aucune déduction</b>
          {" ni "}
          <b>majoration</b>
          {" n'est appliquée. Ces options ne modifient un montant que si vous les activez ici, et chaque incidence reste visible et réversible. Estimation indicative, à vérifier selon le contrat et la convention collective."}
        </div>
      </div>
      <div style={{ margin: "12px 22px 0", display: "flex", flexDirection: "column", gap: "9px" }}>
        <div
          style={{ background: "#fff", borderRadius: "16px", padding: "14px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
            <div
              style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FCF1D8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
            >
              🚫
            </div>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Déduire les absences du salaire</div>
              <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "2px" }}>Absences de l'enfant uniquement</div>
            </div>
            <div {...clic(v.toggleDeduire, 'Déduire les absences de l’enfant')}
              role="switch"
              aria-checked={v.deduireActif} style={css(v.deduireTrackStyle)}>
              <div style={css(v.deduireKnobStyle)} />
            </div>
          </div>
          <div
            style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "11px", background: "#F8F7FC", borderRadius: "11px", padding: "10px 12px" }}
          >
            {v.deduireExplain}
          </div>
        </div>
        <div
          style={{ background: "#fff", borderRadius: "16px", padding: "14px 15px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
            <div
              style={{ width: "40px", height: "40px", borderRadius: "13px", background: "#FDE7E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}
            >
              ⭐
            </div>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#3A3550" }}>Majoration jour férié travaillé</div>
              <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginTop: "2px" }}>0 % = aucune majoration</div>
            </div>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              step="5"
              min="0"
              value={v.majoFerieValue}
              onChange={v.onMajoFerie}
              style={{ width: "74px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
            />
            <span style={{ fontSize: "13px", color: "#6B6580", fontWeight: "800" }}>%</span>
          </div>
          <div
            style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5", marginTop: "11px", background: "#F8F7FC", borderRadius: "11px", padding: "10px 12px" }}
          >
            {"Applique cette majoration aux heures des jours marqués « férié travaillé », affichée comme une ligne distincte. Selon votre contrat. Un jour férié "}
            <b>chômé</b>
            {" reste, lui, normalement payé : rien n'est déduit."}
          </div>
        </div>
      </div>
      {/* identité professionnelle : le contrat de travail l'exige */}
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Mon identité professionnelle
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "11px" }}
      >
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.45" }}>
          {v.rIdentiteAide}
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Prénom</div>
            <input
              type="text"
              autoComplete="off"
              value={v.rAmPrenom}
              onChange={v.onRAmPrenom}
              placeholder="Nadia"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Nom de famille</div>
            <input
              type="text"
              autoComplete="off"
              value={v.rAmNomFamille}
              onChange={v.onRAmNomFamille}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Adresse</div>
          <textarea
            rows="2"
            value={v.rAmAdresse}
            onChange={v.onRAmAdresse}
            placeholder="Numéro et rue, code postal, commune"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE", resize: "vertical", lineHeight: "1.5" }}
          />
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Téléphone</div>
            <input
              type="tel"
              autoComplete="off"
              value={v.rAmTelephone}
              onChange={v.onRAmTelephone}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Email</div>
            <input
              type="email"
              autoComplete="off"
              value={v.rAmEmail}
              onChange={v.onRAmEmail}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
      </div>

      {/* agrément */}
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "11px" }}
      >
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}
        >
          Mon agrément
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Numéro d'agrément</div>
          <input
            type="text"
            autoComplete="off"
            value={v.rAgNumero}
            onChange={v.onRAgNumero}
            placeholder="ex : 31-2024-0142"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Délivré par</div>
          <input
            type="text"
            autoComplete="off"
            value={v.rAgDelivrePar}
            onChange={v.onRAgDelivrePar}
            placeholder="ex : Conseil départemental de la Haute-Garonne"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Valable jusqu'au</div>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={v.rAgValidite}
              onChange={v.onRAgValidite}
              placeholder="JJ/MM/AAAA"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "none", width: "108px" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Enfants autorisés</div>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={v.rAgCapacite}
              onChange={v.onRAgCapacite}
              placeholder="3"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        {v.rCapaciteShow ? (
          <div style={css(v.rCapaciteStyle)}>{v.rCapaciteLabel}</div>
        ) : null}
      </div>

      {/* assurance */}
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 17px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "11px" }}
      >
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550" }}
        >
          Mon assurance responsabilité civile
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Compagnie</div>
            <input
              type="text"
              autoComplete="off"
              value={v.rAsCompagnie}
              onChange={v.onRAsCompagnie}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>N° de police</div>
            <input
              type="text"
              autoComplete="off"
              value={v.rAsPolice}
              onChange={v.onRAsPolice}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "#6B6580", fontWeight: "700", marginBottom: "4px" }}>Valable jusqu'au</div>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={v.rAsValidite}
            onChange={v.onRAsValidite}
            placeholder="JJ/MM/AAAA"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
      </div>

      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Sauvegarde de mes données
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "16px 16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}>Pensez à télécharger une sauvegarde régulièrement (par exemple en fin de mois). Vous pourrez ainsi récupérer vos données en cas de souci, ou les transférer sur un nouveau téléphone.</div>
        <div style={css(v.rSauvegardeStyle)}>{v.rDerniereSauvegarde}</div>
        <div
          style={{ marginTop: "10px", background: "#EEF3EC", borderRadius: "12px", padding: "10px 12px", fontSize: "11.5px", color: "#2B745C", fontWeight: "700", lineHeight: "1.45" }}
        >
          {v.photosResume}
        </div>
        <div
          {...clic(v.doBackup)}
          style={{ marginTop: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#696FBA", borderRadius: "16px", padding: "15px", cursor: "pointer", boxShadow: "0 12px 22px -10px rgba(124,131,219,.7)" }}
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
            <path d="M12 3v12" />
            <path d="M7 10l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          <span
            style={{ color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
          >
            Télécharger ma sauvegarde
          </span>
        </div>
        {v.partageShow ? (
          <div
            {...clic(v.partagerSauvegarde)}
            style={{ marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#EFEDF9", borderRadius: "16px", padding: "15px", cursor: "pointer" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5A5280"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v13" />
              <path d="M7 8l5-5 5 5" />
              <path d="M5 21h14" />
            </svg>
            <span
              style={{ color: "#5A5280", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
            >
              Envoyer ma sauvegarde
            </span>
          </div>
        ) : null}
        {v.partageShow ? (
          <div
            style={{ marginTop: "8px", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.45" }}
          >
            Envoyer met l’archive à l’abri ailleurs — AirDrop, iCloud, un courriel à
            vous-même. Une sauvegarde restée sur ce téléphone ne protège pas de la perte
            du téléphone.
          </div>
        ) : null}
        <div
          {...clic(v.triggerRestore)}
          style={{ marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#EFEDF9", borderRadius: "16px", padding: "15px", cursor: "pointer" }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#5867C9"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 21V9" />
            <path d="M7 14l5-5 5 5" />
            <path d="M5 3h14" />
          </svg>
          <span
            style={{ color: "#5361BD", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
          >
            Restaurer depuis un fichier
          </span>
        </div>
        {" "}
        <input
          type="file"
          accept=".zip,.json,application/zip,application/json"
          onChange={v.onRestoreFile}
          ref={v.restoreInputRef}
          style={{ display: "none" }}
        />
        <div
          style={{ marginTop: "12px", fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.55" }}
        >
          {v.reglagesNomSauvegarde}
        </div>
      </div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Code d'accès
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div style={{ fontSize: "13px", color: "#3A3550", fontWeight: "800" }}>{v.rCodeEtat}</div>
        {/* ⚠️ La mention qui dit ce que ce code ne fait pas. Ne pas la retirer :
            sans elle, il passerait pour une protection du contenu. */}
        <div
          style={{ marginTop: "8px", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}
        >
          {v.rCodeMention}
        </div>
        <div
          style={{ marginTop: "8px", fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}
        >
          {v.rCodeOubliMention}
        </div>
        {!v.rCodeReglageOuvert ? (
          <div style={{ display: "flex", gap: "9px", marginTop: "14px", flexWrap: "wrap" }}>
            <div
              {...clic(v.rCodeOuvrir)}
              style={{ flex: "1 1 130px", textAlign: "center", background: "#696FBA", borderRadius: "14px", padding: "13px 14px", color: "#fff", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", cursor: "pointer" }}
            >
              {v.rCodeOuvrirTexte}
            </div>
            {v.rCodeActif ? (
              <div
                {...clic(v.rCodeRetirer)}
                style={{ flex: "1 1 130px", textAlign: "center", background: "#EFEDF9", borderRadius: "14px", padding: "13px 14px", color: "#5A5280", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", cursor: "pointer" }}
              >
                Retirer le code
              </div>
            ) : null}
          </div>
        ) : null}
        {v.rCodeReglageOuvert ? (
          <div
            style={{ marginTop: "14px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}
          >
            <div style={{ fontSize: "13px", fontWeight: "800", color: "#3A3550" }}>{v.rCodeTitre}</div>
            <div style={{ display: "flex", gap: "14px" }} aria-live="polite" aria-label={v.rCodeEtatLabel}>
              {(v.rCodePastilles || []).map((p2, $i) => (
                <Fragment key={$i}>
                  <div style={css(p2.style)} />
                </Fragment>
              ))}
            </div>
            <div
              style={{ display: "grid", gridTemplateColumns: "repeat(3, 62px)", gap: "10px" }}
            >
              {(v.rCodeTouches || []).map((t, $i) => (
                <Fragment key={$i}>
                  {t.vide ? (
                    <div />
                  ) : (
                    <div
                      {...clic(t.onClick, t.nom)}
                      style={{ height: "52px", borderRadius: "16px", background: "#F8F7FC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Quicksand',sans-serif", fontSize: "20px", fontWeight: "700", color: "#3A3550", cursor: "pointer" }}
                    >
                      {t.libelle}
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
            <div
              {...clic(v.rCodeFermer)}
              style={{ fontSize: "12.5px", fontWeight: "800", color: "#5A5280", cursor: "pointer" }}
            >
              Annuler
            </div>
          </div>
        ) : null}
      </div>
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Repartir de zéro
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "16px 16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <div style={{ fontSize: "12.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.5" }}>Efface définitivement toutes les données de cet appareil (enfants, heures, paiements, observations, y compris les exemples) et repart sur une base vierge. Pensez à télécharger une sauvegarde au préalable.</div>
        <div
          {...clic(v.repartirZero)}
          style={{ marginTop: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "9px", background: "#FDECE7", borderRadius: "16px", padding: "15px", cursor: "pointer" }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#E26A50"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
          <span
            style={{ color: "#A74E3B", fontFamily: "'Quicksand',sans-serif", fontSize: "15.5px", fontWeight: "700" }}
          >
            Effacer les exemples et repartir de zéro
          </span>
        </div>
      </div>
      {/* le thème de saison */}
      <div
        style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#6B6580", textTransform: "uppercase", letterSpacing: ".04em", margin: "26px 22px 0" }}
      >
        Thème de saison
      </div>
      <div
        style={{ margin: "10px 22px 0", background: "#fff", borderRadius: "18px", padding: "15px 16px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", display: "flex", flexDirection: "column", gap: "8px" }}
      >
        <div style={{ fontSize: "12px", color: "#6B6580", fontWeight: "600", lineHeight: "1.55" }}>
          {v.themeAide}
        </div>
        {(v.themeLignes || []).map((t, $index) => (
          <Fragment key={$index}>
            <div {...clic(t.onChoisir)} style={css(t.style)}>
              <div style={css(t.pastille)}>
                {t.dessin ? <Dessin d={t.dessin} taille={24} /> : t.emoji}
              </div>
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={css(t.nomStyle)}>{t.nom}</div>
                <div style={css(t.detailStyle)}>{t.detail}</div>
              </div>
              {t.actif ? <span style={css(t.cocheStyle)}>✓</span> : null}
            </div>
          </Fragment>
        ))}
        <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "600", lineHeight: "1.5", marginTop: "2px" }}>
          {v.themeAideVacances}
        </div>
      </div>
      {/* le guide, discret, tout en bas : on ne le cherche pas, on le trouve */}
      <div
        {...clic(v.navGuide)}
        style={{ margin: "26px 22px 0", display: "flex", alignItems: "center", gap: "12px", background: "#fff", borderRadius: "18px", padding: "14px 16px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)", cursor: "pointer" }}
      >
        <div
          style={{ width: "38px", height: "38px", flex: "none", borderRadius: "13px", background: "#EFEDF9", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4A3F8A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 5a2 2 0 0 1 2-2h9l5 5v13a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2z" />
            <path d="M14 3v6h6" />
            <path d="M8 13h8" />
            <path d="M8 17h5" />
          </svg>
        </div>
        <div style={{ flex: "1", minWidth: "0" }}>
          <div
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.reglagesGuideTitre}
          </div>
          <div style={{ fontSize: "11.5px", color: "#6B6580", fontWeight: "700", lineHeight: "1.4", marginTop: "1px" }}>
            {v.reglagesGuideSous}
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
      <div
        style={{ margin: "22px 22px 4px", textAlign: "center", fontSize: "11.5px", color: "#6B6580", fontWeight: "700" }}
      >
        {v.reglagesCopyright}
      </div>
    </>
  );
}
