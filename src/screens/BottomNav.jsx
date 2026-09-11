import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';
import NavIcone from './NavIcones.jsx';

/**
 * Barre de navigation du bas (6 onglets) — forme téléphone.
 *
 * La forme ordinateur montre les mêmes onglets sur le côté (`SideNav.jsx`,
 * §5.15) ; la liste des onglets et les pictogrammes sont communs aux deux.
 *
 * ⚠️ Les onglets se dimensionnent sur leur CONTENU (`flex: 1 1 auto`), pas à
 * parts égales : avec une base nulle, les six devenaient strictement égaux à
 * 60 px et « Observations », qui en demande 66, se faisait tronquer dès la
 * largeur de référence (§5.6 bis). Ils gardent leur faculté de rétrécir
 * (`min-width: 0`) quand la place manque vraiment, et le libellé s'efface sous
 * 300 px — le nom accessible prend alors le relais.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function BottomNav({ v }) {
  return (
      <div
        style={{ flex: "none", position: "absolute", bottom: "0", left: "0", right: "0", background: "rgba(255,255,255,.92)", backdropFilter: "blur(10px)", borderTop: "1px solid #ECE9F6", display: "flex", padding: "10px 14px calc(14px + env(safe-area-inset-bottom))" }}
      >
        {(v.navOnglets || []).map((o) => (
          <div
            key={o.cle}
            {...clic(o.onClic, o.nom)}
            aria-current={o.actif ? 'page' : undefined}
            style={{ flex: "1 1 auto", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer" }}
          >
            <NavIcone cle={o.cle} couleur={o.couleur} />
            <span
              className="om-nav-label"
              style={css(`font-size:10.5px;font-weight:800;color:${o.couleur};font-family:'Figtree',sans-serif;`)}
            >
              {o.nom}
            </span>
          </div>
        ))}
      </div>
  );
}
