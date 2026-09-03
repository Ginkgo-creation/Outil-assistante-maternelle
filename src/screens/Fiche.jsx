import { Fragment } from 'react';
import { css } from '../lib/css.js';

/**
 * Écran Fiche enfant — identité, contexte familial, santé, rythmes, contrat,
 * horaires (avec cycle pluri-hebdomadaire), paramètres de paie et paiement du mois.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function Fiche({ v }) {
  return (
    <>
      <div style={{ padding: "6px 22px 0", display: "flex", alignItems: "center", gap: "8px" }}>
        <div
          onClick={v.backToEnfants}
          style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px -4px rgba(60,50,90,.25)", cursor: "pointer" }}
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
        <div
          style={{ flex: "1", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", textAlign: "center" }}
        >
          Fiche enfant
        </div>
        <div style={{ width: "36px" }} />
      </div>
      <div
        style={{ padding: "14px 22px 0", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
      >
        {/* pastille : le portrait s'il existe, sinon l'animal et les initiales */}
        <div style={css(v.ficheAvatarStyle)}>
          {v.ficheAPortrait ? (
            <>
              <img
                src={v.fichePortraitUrl}
                alt=""
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", display: "block" }}
              />
            </>
          ) : (
            <>
              <span style={{ fontSize: "22px", lineHeight: "1.05" }}>{v.ficheInitial}</span>
              <span
                style={{ fontSize: "10px", fontWeight: "800", letterSpacing: ".04em", lineHeight: "1", marginTop: "2px", opacity: ".95" }}
              >
                {v.ficheInits}
              </span>
            </>
          )}
        </div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "23px", fontWeight: "700", color: "#3A3550", marginTop: "10px" }}
        >
          {v.ficheFullName}
        </div>
        {v.showDemoBadge ? (
          <>
            <span
              style={{ marginTop: "7px", fontSize: "10px", fontWeight: "800", letterSpacing: ".04em", textTransform: "uppercase", color: "#A9802B", background: "#FCF1D8", borderRadius: "8px", padding: "3px 10px" }}
            >
              Fiche exemple
            </span>
          </>
        ) : null}
        <div style={{ fontSize: "12.5px", color: "#9892AE", fontWeight: "700", marginTop: "3px" }}>{v.ficheSub}</div>
      </div>

      {/* photos de présentation : portrait, en pied, doudou */}
      <div style={{ display: "flex", gap: "9px", padding: "14px 22px 0" }}>
        {(v.fichePhotosProfil || []).map((p, $index) => (
          <Fragment key={$index}>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div
                onClick={p.onVoir}
                style={{ position: "relative", paddingTop: "112%", borderRadius: "16px", overflow: "hidden", background: "#fff", border: p.remplie ? "none" : "1.5px dashed #D8D3E6", cursor: "pointer", boxShadow: p.remplie ? "0 4px 12px -7px rgba(60,50,90,.4)" : "none" }}
              >
                {p.prete ? (
                  <>
                    <img
                      src={p.url}
                      alt=""
                      style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </>
                ) : (
                  <>
                    <div
                      style={{ position: "absolute", inset: "0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px", padding: "6px" }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#B3AEC2"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 9a2 2 0 0 1 2-2h1.6a2 2 0 0 0 1.7-.9l.8-1.2a2 2 0 0 1 1.7-.9h2.4a2 2 0 0 1 1.7.9l.8 1.2a2 2 0 0 0 1.7.9H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <circle cx="12" cy="13" r="3.2" />
                      </svg>
                      <div
                        style={{ fontSize: "9.5px", color: "#B3AEC2", fontWeight: "800", textAlign: "center", lineHeight: "1.2" }}
                      >
                        {p.aide}
                      </div>
                    </div>
                  </>
                )}
                {p.remplie ? (
                  <>
                    <div
                      onClick={p.onRetirer}
                      role="button"
                      aria-label="Retirer cette photo"
                      style={{ position: "absolute", top: "5px", right: "5px", width: "22px", height: "22px", borderRadius: "50%", background: "rgba(58,53,80,.6)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    >
                      <svg
                        width="11"
                        height="11"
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
                  </>
                ) : null}
              </div>
              <div
                style={{ fontSize: "10.5px", color: "#9892AE", fontWeight: "800", textAlign: "center", marginTop: "5px" }}
              >
                {p.titre}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
      <input
        type="file"
        accept="image/*"
        onChange={v.onFichePhotoProfilFile}
        ref={v.fichePhotoProfilInputRef}
        style={{ display: "none" }}
      />
      {v.fichePhotoProfilEnCours ? (
        <>
          <div
            style={{ padding: "8px 22px 0", textAlign: "center", fontSize: "11.5px", color: "#7C77A0", fontWeight: "700" }}
          >
            Préparation de la photo…
          </div>
        </>
      ) : null}
      <div
        style={{ padding: "8px 22px 0", fontSize: "10.5px", color: "#B3AEC2", fontWeight: "700", lineHeight: "1.45", textAlign: "center" }}
      >
        {v.fichePhotoProfilAide}
      </div>

      {/* identité editable */}
      <div
        style={{ margin: "18px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.civil} />
        {v.ficheSecs.civil.ouvert ? (
          <>
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Prénom</div>
            {" "}
            <input
              type="text"
              value={v.fichePrenom}
              onChange={v.onPrenom}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Nom</div>
            {" "}
            <input
              type="text"
              value={v.ficheNom}
              onChange={v.onNom}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        <div style={{ marginTop: "11px", display: "flex", gap: "14px" }}>
          <div style={{ flex: "1" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "6px" }}>Animal</div>
            <div
              onClick={v.toggleAnimalPicker}
              style={{ display: "flex", alignItems: "center", gap: "8px", width: "fit-content", padding: "5px 12px 5px 6px", borderRadius: "12px", background: "#FBFAFE", border: "2px solid #ECE9F6", cursor: "pointer" }}
            >
              <div
                style={{ width: "34px", height: "34px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "21px", background: "#fff" }}
              >
                {v.animalCurrent}
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9892AE"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {v.animalPickerOpen ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", marginTop: "8px" }}>
                  {(v.animalOptions || []).map((a, $index) => (
                    <Fragment key={$index}>
                      <div onClick={a.onClick} style={css(a.style)}>{a.emoji}</div>
                    </Fragment>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <div style={{ flex: "1" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "6px" }}>Couleur de la pastille</div>
            <div
              onClick={v.toggleColorPicker}
              style={{ display: "flex", alignItems: "center", gap: "8px", width: "fit-content", padding: "5px 12px 5px 6px", borderRadius: "12px", background: "#FBFAFE", border: "2px solid #ECE9F6", cursor: "pointer" }}
            >
              <div style={css(`${v.colorCurrentStyle}width:34px;height:34px;border-radius:9px;`)} />
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9892AE"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {v.colorPickerOpen ? (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", marginTop: "8px" }}>
                  {(v.colorOptions || []).map((cl, $index) => (
                    <Fragment key={$index}>
                      <div onClick={cl.onClick} style={css(cl.style)} />
                    </Fragment>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
        <div style={{ marginTop: "11px" }}>
          <div
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "5px" }}
          >
            <span style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700" }}>Date de naissance</span>
            <span style={{ fontSize: "11px", color: "#9D7CDB", fontWeight: "800" }}>Âge réel : {v.ficheAgeReel}</span>
          </div>
          {" "}
          <input
            type="text"
            value={v.ficheNaissance}
            onChange={v.onNaissance}
            placeholder="jj/mm/aaaa"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "13px" }}
        >
          <span style={{ fontSize: "13.5px", color: "#6E6884", fontWeight: "700" }}>Né(e) prématuré(e)</span>
          <div onClick={v.togglePremature} style={css(v.premaBtnStyle)}>{v.premaBtnLabel}</div>
        </div>
        {v.fichePremature ? (
          <>
            <div style={{ display: "flex", gap: "10px", marginTop: "11px", alignItems: "flex-end" }}>
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Semaines d'aménorrhée (SA)</div>
                {" "}
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  min="22"
                  max="42"
                  value={v.ficheSA}
                  onChange={v.onSA}
                  placeholder="ex : 34"
                  style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
                />
              </div>
              {v.ficheShowCorrige ? (
                <>
                  <div
                    style={{ flex: "1", minWidth: "0", background: "#EEEDFE", borderRadius: "11px", padding: "9px 12px" }}
                  >
                    <div style={{ fontSize: "11px", color: "#6E66B0", fontWeight: "700" }}>Âge corrigé</div>
                    <div
                      style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3C3489", marginTop: "2px" }}
                    >
                      {v.ficheAgeCorrige}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </>
        ) : null}
          </>
        ) : null}
      </div>
      {/* contexte familial & langues */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.famille} />
        {v.ficheSecs.famille.ouvert ? (
          <>
        <div>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Langue(s) parlée(s) à la maison</div>
          <input
            type="text"
            value={v.ficheLangues}
            onChange={v.onLangues}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Structure familiale</div>
          <input
            type="text"
            value={v.ficheStructure}
            onChange={v.onStructure}
            placeholder="ex : garde alternée"
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Personnes autorisées</div>
          <input
            type="text"
            value={v.fichePersonnes}
            onChange={v.onPersonnes}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        {/* Papa / maman : ces deux noms remplissent le texte de l'autorisation
            photo et pré-remplissent les emplacements de signature. */}
        <div style={{ display: "flex", gap: "10px", marginTop: "11px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Nom du papa</div>
            <input
              type="text"
              value={v.ficheNomPapa}
              onChange={v.onNomPapa}
              placeholder="Prénom et nom"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Nom de la maman</div>
            <input
              type="text"
              value={v.ficheNomMaman}
              onChange={v.onNomMaman}
              placeholder="Prénom et nom"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        {v.ficheAncienParents ? (
          <div style={{ marginTop: "7px", background: "#FAEEDA", borderRadius: "10px", padding: "9px 11px", fontSize: "11px", color: "#633806", fontWeight: "700", lineHeight: "1.45" }}>
            Ancienne saisie à répartir : « {v.ficheAncienParents} »
          </div>
        ) : null}
        <div style={{ display: "flex", gap: "10px", marginTop: "11px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Téléphone</div>
            <input
              type="tel"
              value={v.ficheTel}
              onChange={v.onTel}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Email</div>
          <input
            type="email"
            value={v.ficheEmail}
            onChange={v.onEmail}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
          </>
        ) : null}
      </div>
      {/* santé & suivi */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.sante} />
        {v.ficheSecs.sante.ouvert ? (
          <>
        <div>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Allergies / régime</div>
          <input
            type="text"
            value={v.ficheAllergies}
            onChange={v.onAllergies}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Traitements</div>
          <input
            type="text"
            value={v.ficheTraitements}
            onChange={v.onTraitements}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Particularités santé / développement</div>
          <input
            type="text"
            value={v.ficheParticularites}
            onChange={v.onParticularites}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Suivis en cours (orthophonie, psychomotricité…)</div>
          <input
            type="text"
            value={v.ficheSuivis}
            onChange={v.onSuivis}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        {/* majoration de la déduction fiscale : 4 × SMIC au lieu de 3 */}
        <div
          style={{ marginTop: "11px", display: "flex", alignItems: "center", gap: "11px", background: "#FBFAFE", borderRadius: "13px", padding: "11px 12px" }}
        >
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>
              Majoration de salaire (handicap, maladie)
            </div>
            <div style={{ fontSize: "11.5px", color: "#6E6884", fontWeight: "600", lineHeight: "1.45", marginTop: "2px" }}>
              {v.ficheMajorationHint}
            </div>
          </div>
          <div onClick={v.toggleMajoration} style={css(v.ficheMajorationStyle)}>{v.ficheMajorationLabel}</div>
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Infos médicales / PAI</div>
          <input
            type="text"
            value={v.ficheMedical}
            onChange={v.onMedical}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        {/* droit à l'image — cible du lien « Ouvrir la fiche » du cahier de vie */}
        <div ref={v.ficheAutorisationRef} style={css(v.ficheAutorisationEncadre)}>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}
        >
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "13.5px", color: "#3A3550", fontWeight: "700" }}>Autorisation photo des parents</div>
            <div
              style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700", lineHeight: "1.4", marginTop: "2px" }}
            >
              {v.ficheAutorisationHint}
            </div>
          </div>
          <div onClick={v.toggleAutorisationPhoto} style={css(v.ficheAutorisationStyle)}>{v.ficheAutorisationLabel}</div>
        </div>

        {/* consentement : texte, signatures des parents, exemplaire papier */}
        <div style={{ marginTop: "12px", borderTop: "1px solid #F0EEF8", paddingTop: "12px" }}>
          {/* en-tête repliable : déplié, le bloc occupe la moitié de l'écran */}
          <div
            onClick={v.toggleConsent}
            style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
          >
            <div style={{ flex: "1", minWidth: "0" }}>
              <div
                style={{ fontSize: "11px", fontWeight: "800", letterSpacing: ".05em", color: "#9892AE", textTransform: "uppercase" }}
              >
                Autorisations des parents
              </div>
              <div
                style={{ fontSize: "12px", color: "#6E6884", fontWeight: "700", marginTop: "3px" }}
              >
                {v.ficheAutorisationsBilan}
              </div>
            </div>
            <div
              style={{ flex: "none", width: "28px", height: "28px", borderRadius: "9px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", color: "#7C77A0" }}
            >
              {v.ficheConsentChevron}
            </div>
          </div>

          {v.ficheConsentOuvert ? (
            <>
          {/* les cinq documents : une ligne chacun, celui ouvert se déplie */}
          <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "5px" }}>
            {(v.ficheAutorisations || []).map((a, $index) => (
              <Fragment key={$index}>
                <div onClick={a.onOuvrir} style={css(a.ligneStyle)}>
                  <span style={{ flex: "none", fontSize: "16px", lineHeight: "1" }}>{a.emoji}</span>
                  <div style={{ flex: "1", minWidth: "0" }}>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: "#3A3550" }}>{a.titre}</div>
                  </div>
                  <span style={css(a.etatStyle)}>{a.etat}</span>
                  <span style={{ flex: "none", fontSize: "12px", color: "#7C77A0" }}>{a.chevron}</span>
                </div>
              </Fragment>
            ))}
          </div>
          <div
            style={{ marginTop: "12px", display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "10px" }}
          >
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#3A3550" }}
            >
              {v.ficheAutorisationTitre}
            </div>
            <div style={{ flex: "none", fontSize: "11.5px", color: "#9892AE", fontWeight: "700" }}>
              {v.ficheDocResume}
            </div>
          </div>
          {/* Les noms viennent de la fiche : on les rappelle, sans les redemander. */}
          <div
            style={{ marginTop: "12px", background: v.ficheConsentSansNoms ? "#FAEEDA" : "#F4F1FB", borderRadius: "11px", padding: "10px 12px", fontSize: "11.5px", fontWeight: "700", lineHeight: "1.45", color: v.ficheConsentSansNoms ? "#633806" : "#5A5280" }}
          >
            {v.ficheConsentNomsRappel}
          </div>

          <div
            style={{ marginTop: "9px", background: "#FBFAFE", border: "1px solid #ECE9F6", borderRadius: "12px", padding: "12px 13px", maxHeight: "150px", overflowY: "auto" }}
          >
            <div
              style={{ fontSize: "11.5px", color: "#5A5280", fontWeight: "600", lineHeight: "1.55", whiteSpace: "pre-line" }}
            >
              {v.ficheConsentTexte}
            </div>
          </div>
          <div
            style={{ fontSize: "10.5px", color: "#9892AE", fontWeight: "700", lineHeight: "1.4", marginTop: "6px" }}
          >
            {v.ficheDocSourceTexte}
          </div>

          {/* deux emplacements : l'autorisation relève des deux parents */}
          <div style={{ display: "flex", gap: "9px", marginTop: "12px" }}>
            {(v.ficheConsentSignatures || []).map((s, $index) => (
              <Fragment key={$index}>
                <div
                  style={{ flex: "1", minWidth: "0", border: "1.5px solid #ECE9F6", borderRadius: "13px", padding: "10px", background: "#fff" }}
                >
                  <div
                    style={{ fontSize: "10px", fontWeight: "800", letterSpacing: ".04em", color: "#9892AE", textTransform: "uppercase" }}
                  >
                    {s.rang}
                  </div>
                  {s.signe ? (
                    <>
                      <div
                        style={{ height: "54px", marginTop: "6px", background: "#FBFAFE", borderRadius: "8px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        {s.url ? (
                          <>
                            <img
                              src={s.url}
                              alt=""
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            />
                          </>
                        ) : null}
                      </div>
                      <div
                        style={{ fontSize: "12px", fontWeight: "700", color: "#3A3550", marginTop: "6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                        {s.nom}
                      </div>
                      <div style={{ fontSize: "10.5px", color: "#9892AE", fontWeight: "700" }}>{s.dateLabel}</div>
                      <div
                        onClick={s.onRetirer}
                        style={{ marginTop: "7px", textAlign: "center", fontSize: "11.5px", fontWeight: "800", color: "#C8C3D6", cursor: "pointer" }}
                      >
                        Retirer
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        onClick={s.onSigner}
                        style={{ marginTop: "6px", height: "54px", border: "1.5px dashed #C8C3D6", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "11.5px", fontWeight: "800", color: "#7C77A0", textAlign: "center", padding: "4px" }}
                      >
                        Faire signer
                      </div>
                      <div
                        style={{ fontSize: "10.5px", color: "#C8C3D6", fontWeight: "700", marginTop: "6px" }}
                      >
                        {s.nomAttendu || "Aucune signature"}
                      </div>
                    </>
                  )}
                </div>
              </Fragment>
            ))}
          </div>

          {/* le papier est obligatoire */}
          <div
            onClick={v.togglePapier}
            style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px", cursor: "pointer" }}
          >
            <div style={css(v.fichePapierStyle)}>{v.fichePapierCoche}</div>
            <div style={{ flex: "1", fontSize: "12.5px", fontWeight: "700", color: "#3A3550", lineHeight: "1.35" }}>{v.fichePapierLabel}</div>
          </div>
          <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700", lineHeight: "1.45", marginTop: "6px" }}>{v.ficheConsentMentionPapier}</div>

          <div style={css(v.ficheConsentBilanStyle)}>{v.ficheConsentBilan.texte}</div>

          <div
            onClick={v.ficheConsentImprimer}
            style={{ marginTop: "11px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", background: "#fff", border: "2px solid #7C83DB", borderRadius: "14px", padding: "12px", cursor: "pointer" }}
          >
            <svg
              width="17"
              height="17"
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
              style={{ color: "#5A4F9E", fontFamily: "'Quicksand',sans-serif", fontSize: "13.5px", fontWeight: "700" }}
            >
              Imprimer l'autorisation à signer
            </span>
          </div>
            </>
          ) : null}
        </div>
        </div>
          </>
        ) : null}
      </div>
      {/* rythmes & habitudes */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.rythmes} />
        {v.ficheSecs.rythmes.ouvert ? (
          <>
        <div>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Sommeil (siestes, rituels)</div>
          <input
            type="text"
            value={v.ficheSommeil}
            onChange={v.onSommeil}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Repas (régime, autonomie à table)</div>
          <input
            type="text"
            value={v.ficheRepas}
            onChange={v.onRepas}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Propreté</div>
          <input
            type="text"
            value={v.ficheProprete}
            onChange={v.onProprete}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Doudou / objet transitionnel</div>
          <input
            type="text"
            value={v.ficheDoudou}
            onChange={v.onDoudou}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Rituels de séparation et de réconfort</div>
          <input
            type="text"
            value={v.ficheRituels}
            onChange={v.onRituels}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
          />
        </div>
          </>
        ) : null}
      </div>
      {/* contrat editable */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.contrat} />
        {v.ficheSecs.contrat.ouvert ? (
          <>
        <div>
          <div
            onClick={v.toggleCycleMemes}
            style={{ display: "flex", alignItems: "center", gap: "9px", cursor: "pointer", marginBottom: "10px" }}
          >
            <div style={css(v.cycleCheckStyle)}>{v.cycleCheckMark}</div>
            <span style={{ fontSize: "13.5px", color: "#6E6884", fontWeight: "700" }}>Mêmes horaires toutes les semaines</span>
          </div>
          {v.cycleActif ? (
            <>
              <div
                style={{ background: "#F8F7FC", borderRadius: "14px", padding: "10px 11px", marginBottom: "11px" }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}
                >
                  <span style={{ fontSize: "12px", color: "#9892AE", fontWeight: "700" }}>Nombre de semaines du cycle</span>
                  <div
                    style={{ display: "flex", background: "#EEF3EC", borderRadius: "11px", padding: "3px", gap: "2px" }}
                  >
                    {(v.cycleNbOptions || []).map((o, $index) => (
                      <Fragment key={$index}>
                        <div onClick={o.onPick} style={css(o.style)}>{o.label}</div>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
                  {(v.cycleTabs || []).map((t, $index) => (
                    <Fragment key={$index}>
                      <div onClick={t.onPick} style={css(t.style)}>
                        <span>{t.label}</span>
                        <span style={css(t.hoursStyle)}>{t.hours}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
                <div
                  style={{ fontSize: "10.5px", color: "#9892AE", fontWeight: "700", marginTop: "9px", lineHeight: "1.4", textWrap: "pretty" }}
                >
                  {v.cycleHint}
                </div>
              </div>
            </>
          ) : null}
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "7px" }}>Jours & horaires habituels</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            {(v.ficheHorairesJours || []).map((d, $index) => (
              <Fragment key={$index}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div onClick={d.onToggle} style={css(d.dayStyle)}>{d.dayLabel}</div>
                  {d.on ? (
                    <>
                      <div
                        onClick={d.onPickDebut}
                        style={{ flex: "1", minWidth: "0", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 4px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", background: "#FBFAFE", cursor: "pointer" }}
                      >
                        <span>{d.debut}</span>
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#9892AE"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ flex: "none" }}
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </div>
                      {" "}
                      <span style={{ fontSize: "13px", color: "#B3AEC2", fontWeight: "700", flex: "none" }}>→</span>
                      {" "}
                      <div
                        onClick={d.onPickFin}
                        style={{ flex: "1", minWidth: "0", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "9px 4px", fontFamily: "'Quicksand',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", background: "#FBFAFE", cursor: "pointer" }}
                      >
                        <span>{d.fin}</span>
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#9892AE"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ flex: "none" }}
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </div>
                      {" "}
                      <span
                        style={{ fontSize: "12px", color: "#5FA98C", fontWeight: "800", flex: "none", width: "48px", textAlign: "right" }}
                      >
                        {d.duree}
                      </span>
                    </>
                  ) : null}
                  {d.off ? (
                    <>
                      <div
                        onClick={d.onToggle}
                        style={{ flex: "1", fontSize: "12.5px", color: "#C0BBCF", fontWeight: "700", cursor: "pointer", padding: "9px 4px" }}
                      >
                        Pas d'accueil — toucher pour activer
                      </div>
                    </>
                  ) : null}
                </div>
              </Fragment>
            ))}
          </div>
          <div style={{ fontSize: "11.5px", color: "#5FA98C", fontWeight: "800", marginTop: "8px" }}>{v.ficheHorairesResume}</div>
          {v.cycleActif ? (
            <>
              <div style={{ fontSize: "11px", color: "#7C83DB", fontWeight: "800", marginTop: "4px" }}>{v.cycleMoyenne}</div>
            </>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "11px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Début de contrat</div>
            {" "}
            <input
              type="text"
              value={v.ficheDebut}
              onChange={v.onDebut}
              placeholder="jj/mm/aaaa"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Fin de contrat</div>
            {" "}
            <input
              type="text"
              value={v.ficheFin}
              onChange={v.onFin}
              placeholder="en cours"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "13px", padding: "2px 0" }}
        >
          <span style={{ fontSize: "13.5px", color: "#6E6884", fontWeight: "700" }}>Type d'année</span>
          <div style={{ display: "flex", background: "#EEF3EC", borderRadius: "11px", padding: "3px" }}>
            <div onClick={v.setComplete} style={css(v.btnCompleteStyle)}>Complète</div>
            <div onClick={v.setIncomplete} style={css(v.btnIncompleteStyle)}>Incomplète</div>
          </div>
        </div>
        {v.ficheIncomplete ? (
          <>
            <div
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "11px" }}
            >
              <span style={{ fontSize: "13.5px", color: "#6E6884", fontWeight: "700" }}>Semaines d'accueil / an</span>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                min="0"
                max="52"
                value={v.ficheSemaines}
                onChange={v.onSemaines}
                style={{ width: "90px", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
              />
            </div>
          </>
        ) : null}
        <div style={{ display: "flex", gap: "10px", marginTop: "13px" }}>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Heures / semaine</div>
            {" "}
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              step="0.5"
              min="0"
              value={v.ficheHeuresSem}
              onChange={v.onHeuresSem}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ flex: "1", minWidth: "0" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Jours / semaine</div>
            {" "}
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              min="0"
              max="7"
              value={v.ficheJoursSem}
              onChange={v.onJoursSem}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
            />
          </div>
        </div>
        {/* lien avec les horaires du contrat */}
        {v.ficheContratSuitHoraires ? (
          <>
            <div
              style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "9px", fontSize: "11.5px", color: "#5FA98C", fontWeight: "800" }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.7 3" />
                <path d="M21 3v6h-6" />
              </svg>
              <span>Repris automatiquement des horaires du contrat</span>
            </div>
          </>
        ) : null}
        {v.ficheContratEcart ? (
          <>
            <div
              style={{ marginTop: "10px", background: "#FAEEDA", borderRadius: "12px", padding: "10px 12px" }}
            >
              <div
                style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "11.5px", color: "#633806", fontWeight: "700", lineHeight: "1.4" }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flex: "none", marginTop: "1px" }}
                >
                  <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
                <span>{v.ficheContratEcartLabel}. Ces valeurs-ci ne correspondent pas — elles seront utilisées pour le calcul.</span>
              </div>
              <div
                onClick={v.ficheContratReprendre}
                style={{ marginTop: "9px", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", background: "#fff", borderRadius: "10px", padding: "9px", cursor: "pointer", boxShadow: "0 2px 6px -4px rgba(60,50,90,.3)" }}
              >
                <span
                  style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "12.5px", fontWeight: "800", color: "#C2691C" }}
                >
                  Reprendre les horaires du contrat
                </span>
              </div>
            </div>
          </>
        ) : null}
          {/* ce que le contrat de travail exige en plus */}
          <div style={{ marginTop: "11px" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Adresse des parents</div>
            <textarea
              rows="2"
              value={v.ficheAdresseParents}
              onChange={v.onAdresseParents}
              placeholder="Numéro et rue, code postal, commune"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE", resize: "vertical", lineHeight: "1.5" }}
            />
          </div>
          <div style={{ display: "flex", gap: "10px", marginTop: "11px" }}>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>N° Pajemploi de l'employeur</div>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={v.fichePajemploi}
                onChange={v.onPajemploi}
                style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
              />
            </div>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Période d'essai</div>
              <input
                type="text"
                autoComplete="off"
                value={v.fichePeriodeEssai}
                onChange={v.onPeriodeEssai}
                placeholder="ex : 2 mois"
                style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
              />
            </div>
          </div>
          <div style={{ fontSize: "11px", color: "#6E6884", fontWeight: "600", lineHeight: "1.4", marginTop: "5px" }}>
            {v.fichePeriodeEssaiAide}
          </div>
          <div style={{ marginTop: "11px" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Date de paiement du salaire</div>
            <input
              type="text"
              autoComplete="off"
              value={v.ficheJourPaiement}
              onChange={v.onJourPaiement}
              placeholder="ex : le 2 de chaque mois"
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Nunito',sans-serif", fontSize: "14px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#FBFAFE" }}
            />
          </div>
          <div style={{ marginTop: "11px" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Indemnité de congés payés versée</div>
            <div style={{ display: "flex", background: "#F4F1FB", borderRadius: "11px", padding: "3px", gap: "3px" }}>
              {(v.ficheCongesModaliteOptions || []).map((o, $index) => (
                <Fragment key={$index}>
                  <div onClick={o.onPick} style={css(o.style)}>{o.label}</div>
                </Fragment>
              ))}
            </div>
          </div>
          <div
            style={{ marginTop: "11px", display: "flex", alignItems: "center", gap: "11px", background: "#FBFAFE", borderRadius: "13px", padding: "11px 12px" }}
          >
            <div style={{ flex: "1", minWidth: "0" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#3A3550" }}>Jours fériés</div>
              <div style={{ fontSize: "11.5px", color: "#6E6884", fontWeight: "600", lineHeight: "1.45", marginTop: "2px" }}>
                Le 1ᵉʳ mai travaillé est payé double.
              </div>
            </div>
            <div onClick={v.toggleFeries} style={css(v.ficheFeriesStyle)}>{v.ficheFeriesLabel}</div>
          </div>

          {/* le projet de contrat */}
          {v.ficheContratComplet ? null : (
            <div
              style={{ marginTop: "12px", background: "#FCF1D8", borderRadius: "12px", padding: "11px 13px" }}
            >
              <div style={{ fontSize: "12px", color: "#6B4405", fontWeight: "800", lineHeight: "1.45" }}>
                {v.ficheContratManqueLabel}
              </div>
              <div style={{ marginTop: "5px", display: "flex", flexDirection: "column", gap: "3px" }}>
                {(v.ficheContratManquants || []).map((m, $index) => (
                  <Fragment key={$index}>
                    <div style={{ fontSize: "11.5px", color: "#6B4405", fontWeight: "600", lineHeight: "1.4" }}>
                      · {m}
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          )}
          <div
            onClick={v.ficheContratImprimer}
            style={{ marginTop: "11px", textAlign: "center", background: "#EFEDF9", borderRadius: "13px", padding: "13px", fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#4A3F8A", cursor: "pointer" }}
          >
            Projet de contrat de travail
          </div>
          <div style={{ fontSize: "11px", color: "#6E6884", fontWeight: "600", lineHeight: "1.45", marginTop: "6px" }}>
            {v.ficheContratAide}
          </div>
          </>
        ) : null}
      </div>
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.remuneration} />
        {v.ficheSecs.remuneration.ouvert ? (
          <>
        <div
          style={{ display: "flex", background: "#F4F1FB", borderRadius: "12px", padding: "3px", gap: "3px", marginBottom: "12px" }}
        >
          <div onClick={v.setModeCalc} style={css(v.modeCalcStyle)}>Taux horaire</div>
          <div onClick={v.setModeFixe} style={css(v.modeFixeStyle)}>Montant fixe / mois</div>
        </div>
        {v.isModeFixe ? (
          <>
            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Salaire mensualisé net (€/mois)</div>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  step="0.01"
                  min="0"
                  value={v.ficheSalaireFixe}
                  onChange={v.onSalaireFixe}
                  placeholder="ex : 742.90"
                  style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
                />
              </div>
              <div style={{ flex: "1", minWidth: "0" }}>
                <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Heures mensualisées (h/mois)</div>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  step="0.5"
                  min="0"
                  value={v.ficheHeuresMensuPrev}
                  onChange={v.onHeuresMensuPrev}
                  placeholder="ex : 184"
                  style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
                />
              </div>
            </div>
            <div style={{ fontSize: "11.5px", color: "#7FA98C", fontWeight: "700", marginTop: "8px" }}>Taux horaire implicite : {v.ficheTauxImplicite}</div>
          </>
        ) : null}
        <div style={{ marginTop: "11px" }}>
          <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700", marginBottom: "5px" }}>Heures prévues sur l'année (optionnel)</div>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            step="1"
            min="0"
            value={v.ficheHeuresAnneePrev}
            onChange={v.onHeuresAnneePrev}
            placeholder={v.ficheHeuresAnneePlaceholder}
            style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "10px 12px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
          />
        </div>
          </>
        ) : null}
      </div>
      {/* paie editable */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.paie} />
        {v.ficheSecs.paie.ouvert ? (
          <>
        <div style={{ fontSize: "11.5px", color: "#B3AEC2", fontWeight: "600", marginBottom: "6px" }}>{v.fichePaieHint}</div>
        {v.ficheTauxBrut ? (
          <>
            <div style={{ fontSize: "11px", color: "#6E6884", fontWeight: "600", marginBottom: "6px" }}>
              {v.ficheTauxBrut}
            </div>
          </>
        ) : null}
        {(v.fichePaieRows || []).map((p, $index) => (
          <Fragment key={$index}>
            <div
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "9px 0", borderTop: "1px solid #F4F2FA" }}
            >
              <div style={{ flex: "1" }}>
                <div style={{ fontSize: "13.5px", color: "#3A3550", fontWeight: "700" }}>{p.label}</div>
                <div style={{ fontSize: "11px", color: "#B3AEC2", fontWeight: "600", marginTop: "1px" }}>{p.hint}</div>
              </div>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                step={p.step}
                min="0"
                value={p.value}
                placeholder={p.placeholder}
                onChange={p.onChange}
                style={{ width: "88px", flex: "none", border: "1.5px solid #ECE9F6", borderRadius: "11px", padding: "8px", fontFamily: "'Quicksand',sans-serif", fontSize: "15px", fontWeight: "700", color: "#3A3550", textAlign: "center", outline: "none", background: "#FBFAFE" }}
              />
            </div>
            {/* seule l'indemnité d'entretien a un minimum conventionnel */}
            {p.alerte ? (
              <>
                <div
                  style={{ background: "#FDE7E1", borderRadius: "10px", padding: "9px 11px", marginTop: "1px", marginBottom: "4px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}
                >
                  <div style={{ flex: "1", minWidth: "140px", fontSize: "11.5px", color: "#8C2F1C", fontWeight: "700", lineHeight: "1.4" }}>
                    {p.alerteTexte}
                  </div>
                  <div
                    onClick={p.alerteAction}
                    style={{ flex: "none", background: "#fff", border: "1.5px solid #E9A392", borderRadius: "9px", padding: "6px 11px", fontSize: "12px", fontWeight: "800", color: "#8C2F1C", cursor: "pointer" }}
                  >
                    {p.alerteActionLabel}
                  </div>
                </div>
              </>
            ) : null}
          </Fragment>
        ))}
          </>
        ) : null}
      </div>
      {/* auto calc */}
      <div
        style={{ margin: "14px 22px 0", borderRadius: "24px", background: "linear-gradient(150deg,#5FA98C,#7FB6CC)", padding: "20px 22px", color: "#fff", position: "relative", overflow: "hidden", boxShadow: "0 16px 30px -14px rgba(124,131,219,.55)" }}
      >
        <div
          style={{ position: "absolute", right: "-24px", bottom: "-30px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,.12)" }}
        />
        <div
          style={{ fontSize: "11px", fontWeight: "800", letterSpacing: ".06em", textTransform: "uppercase", opacity: ".9", fontFamily: "'Quicksand',sans-serif" }}
        >
          {v.ficheSalaireTag}
        </div>
        <div style={{ fontSize: "13px", fontWeight: "700", opacity: ".92", marginTop: "8px" }}>Salaire mensualisé net (fixe)</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "34px", fontWeight: "700", lineHeight: "1", marginTop: "4px" }}
        >
          {v.ficheSalaireMensuLabel}
          <span style={{ fontSize: "16px", opacity: ".85" }}>/mois</span>
        </div>
        <div style={{ fontSize: "12px", marginTop: "10px", opacity: ".9", fontWeight: "600" }}>{v.ficheCalcDetail}</div>
      </div>
      {/* suivi heures réelles vs prévues */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.heures} />
        {v.ficheSecs.heures.ouvert ? (
          <>
        <div style={{ display: "flex", gap: "8px" }}>
          <div
            style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 8px", textAlign: "center" }}
          >
            <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700" }}>Prévues</div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", marginTop: "2px" }}
            >
              {v.ficheHPrevMois}
            </div>
          </div>
          <div
            style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 8px", textAlign: "center" }}
          >
            <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700" }}>Réelles</div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", marginTop: "2px" }}
            >
              {v.ficheHReelMois}
            </div>
          </div>
          <div
            style={css(`flex:1;border-radius:13px;padding:11px 8px;text-align:center;background:${v.ficheEcartMoisBg};`)}
          >
            <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700" }}>Écart</div>
            <div
              style={css(`font-family:'Quicksand',sans-serif;font-size:16px;font-weight:700;margin-top:2px;color:${v.ficheEcartMoisColor};`)}
            >
              {v.ficheEcartMois}
            </div>
          </div>
        </div>
        <div
          style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #F4F2FA" }}
        >
          <div style={{ flex: "1" }}>
            <div style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "700" }}>Cumul {v.ficheYearLabel}</div>
            <div style={{ fontSize: "12px", color: "#6E6884", fontWeight: "700", marginTop: "2px" }}>{v.ficheCumulDetail}</div>
          </div>
          <div
            style={css(`flex:none;border-radius:11px;padding:8px 12px;background:${v.ficheEcartCumulBg};text-align:center;`)}
          >
            <div style={{ fontSize: "10px", color: "#9892AE", fontWeight: "700" }}>Écart cumulé</div>
            <div
              style={css(`font-family:'Quicksand',sans-serif;font-size:15px;font-weight:800;margin-top:1px;color:${v.ficheEcartCumulColor};`)}
            >
              {v.ficheEcartCumul}
            </div>
          </div>
        </div>
        <div
          style={{ fontSize: "10.5px", color: "#B3AEC2", fontWeight: "600", marginTop: "10px", lineHeight: "1.4" }}
        >
          Estimation indicative, à vérifier selon le contrat et la convention collective des assistants maternels.
        </div>
          </>
        ) : null}
      </div>
      {/* paiement du mois */}
      <div
        style={{ margin: "14px 22px 0", background: "#fff", borderRadius: "20px", padding: "16px 18px", boxShadow: "0 3px 10px -6px rgba(60,50,90,.2)" }}
      >
        <SectionTitre s={v.ficheSecs.paiement} />
        {v.ficheSecs.paiement.ouvert ? (
          <>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8F7FC", borderRadius: "12px", padding: "7px 10px", marginBottom: "14px" }}
        >
          <div
            onClick={v.fichePayPrev}
            style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 5px -3px rgba(60,50,90,.3)" }}
          >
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
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </div>
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "14.5px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.fichePayMonth}
          </span>
          <div
            onClick={v.fichePayNext}
            style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 5px -3px rgba(60,50,90,.3)" }}
          >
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
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "12px", color: "#9892AE", fontWeight: "700" }}>{v.ficheResteCaption}</div>
            <div
              style={css(`font-family:'Quicksand',sans-serif;font-size:30px;font-weight:700;line-height:1;margin-top:3px;color:${v.ficheResteColor};`)}
            >
              {v.ficheResteLabel}
            </div>
          </div>
          <span style={{ fontSize: "11.5px", color: "#9892AE", fontWeight: "800" }}>{v.fichePayPctLabel}</span>
        </div>
        <div
          style={{ height: "8px", borderRadius: "5px", background: "#EEEDF2", margin: "12px 0 14px", overflow: "hidden" }}
        >
          <div
            style={css(`height:100%;border-radius:5px;background:${v.ficheProgressColor};width:${v.ficheProgressWidth};`)}
          />
        </div>
        {/* mois incomplet : le total dû n'est pas le salaire mensualisé habituel */}
        {v.ficheProShow ? (
          <>
            <div style={css(v.ficheProStyle)}>
              <b>{v.ficheProCourt}</b>
              {" — "}
              {v.ficheProLong}
            </div>
          </>
        ) : null}
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 13px" }}>
            <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700" }}>Total dû</div>
            <div
              style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", marginTop: "2px" }}
            >
              {v.ficheDueLabel}
            </div>
          </div>
          <div style={{ flex: "1", background: "#F8F7FC", borderRadius: "13px", padding: "11px 13px" }}>
            <div style={{ fontSize: "11px", color: "#9892AE", fontWeight: "700", marginBottom: "4px" }}>Déjà payé (€)</div>
            {" "}
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              step="0.01"
              min="0"
              value={v.fichePaidValue}
              placeholder="0"
              onChange={v.onFichePaid}
              style={{ width: "100%", border: "1.5px solid #ECE9F6", borderRadius: "10px", padding: "7px 9px", fontFamily: "'Quicksand',sans-serif", fontSize: "16px", fontWeight: "700", color: "#3A3550", outline: "none", background: "#fff" }}
            />
          </div>
        </div>
          </>
        ) : null}
      </div>
    </>
  );
}

/**
 * En-tête d'une section repliable : titre, résumé quand c'est replié, chevron.
 *
 * Composant d'affichage local, sans état ni logique : tout vient de `s`, que
 * construit `view/parts/fiche.js`. Il évite de recopier ces quinze lignes dans
 * les neuf sections de la fiche.
 */
function SectionTitre({ s }) {
  return (
    <div
      onClick={s.onToggle}
      style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", marginBottom: s.ouvert ? "10px" : "0", marginTop: "-2px", padding: "2px 0" }}
    >
      <div style={{ flex: "1", minWidth: "0" }}>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "13px", fontWeight: "700", color: "#9892AE", textTransform: "uppercase", letterSpacing: ".04em" }}
        >
          {s.titre}
        </div>
        {s.resume ? (
          <div
            style={{ fontSize: "12px", color: "#6E6884", fontWeight: "700", marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {s.resume}
          </div>
        ) : null}
      </div>
      <div
        style={{ flex: "none", width: "26px", height: "26px", borderRadius: "9px", background: "#F4F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#7C77A0" }}
      >
        {s.chevron}
      </div>
    </div>
  );
}
