import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';
import NavIcone from './NavIcones.jsx';

/**
 * Barre de navigation latérale — forme ordinateur (§5.15).
 *
 * Les mêmes six onglets que la barre du bas, dans le même ordre et avec les
 * mêmes pictogrammes : sur un écran d'ordinateur, la main est sur une souris,
 * pas en bas de l'écran, et le côté libère toute la hauteur pour le contenu.
 *
 * ⚠️ Sur une fenêtre étroite — la forme ordinateur peut être IMPOSÉE dans les
 * Réglages — la barre se réduit à ses pictogrammes plutôt que de manger la
 * moitié de la place. Le nom accessible reste posé par `clic()`, donc la
 * navigation ne devient jamais muette (§5.6 bis, §5.8 bis).
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/vals.js).
 */
export default function SideNav({ v }) {
  return (
    <div style={css(v.railStyle)} role="navigation" aria-label="Navigation principale">
      <div style={css(v.railMarqueStyle)}>
        <span style={{ fontSize: "20px" }} aria-hidden="true">🦊</span>
        {v.railLarge ? (
          <span
            style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "17px", fontWeight: "700", color: "#3A3550" }}
          >
            {v.railMarqueNom}
          </span>
        ) : null}
      </div>
      {(v.railLiens || []).map((l) => (
        <div
          key={l.cle}
          {...clic(l.onClic, l.nom)}
          aria-current={l.actif ? 'page' : undefined}
          style={css(l.style)}
        >
          <NavIcone cle={l.cle} couleur={l.couleur} taille={20} />
          {v.railLarge ? <span style={css(l.nomStyle)}>{l.nom}</span> : null}
        </div>
      ))}
    </div>
  );
}
