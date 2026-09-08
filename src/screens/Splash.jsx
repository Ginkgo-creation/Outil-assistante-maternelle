import { Fragment } from 'react';
import { css } from '../lib/css.js';
import { fondSurcouche } from '../lib/a11y.js';
import Dessin from './Dessin.jsx';

/**
 * Écran d'accueil affiché au lancement de l'application.
 *
 * Disparaît tout seul au bout de SPLASH_DUREE (src/data/accueil.js) ou dès
 * qu'on appuie dessus. Les animations sont dans src/styles/global.css.
 *
 * Mise en page : l'illustration est ancrée en BAS, à la largeur de l'écran, et
 * le message occupe l'espace laissé libre au-dessus. **Le texte ne recouvre
 * donc jamais l'image** — c'est la colonne flexible qui les sépare, et le
 * chevauchement est structurellement impossible.
 *
 * Un fondu court raccorde le bord supérieur de l'image au fond de l'écran.
 * ⚠️ Il faisait 42 % de la hauteur de l'image, ce qui délavait presque la
 * moitié de l'illustration — invisible sur les trois premières, dont le haut
 * est un aplat crème de la même couleur que le fond, mais très visible dès
 * qu'une illustration porte un décor jusqu'en haut (un ciel, une cime). Il ne
 * fait plus que masquer le bord, ce qui est son seul travail.
 *
 * `object-fit: cover` ancré en bas : sur un écran court, c'est le haut de
 * l'image (vide) qui est rogné, jamais les enfants.
 *
 * Composant d'affichage pur : tout vient de `v` (voir src/view/parts/splash.js).
 */
export default function Splash({ v }) {
  return (
    <div
      {...fondSurcouche(v.splashDismiss)}
      className={v.splashClass}
      style={css('position:absolute;inset:0;z-index:100;overflow:hidden;cursor:pointer;'
        + 'display:flex;flex-direction:column;background:' + v.splashFond + ';')}
    >
      {/* message, dans la zone dégagée du haut */}
      <div
        className="am-splash-carte"
        style={{ flex: "1", minHeight: "0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "26px 30px", textAlign: "center" }}
      >
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: "26px", fontWeight: "700", color: "#3A3550", lineHeight: "1.2" }}
        >
          {v.splashSalutation}
          {v.splashNom ? (
            <>
              <br />
              <span style={{ fontSize: "31px", color: "#2B745C" }}>{v.splashNom}</span>
            </>
          ) : null}
        </div>
        <div
          style={{ fontSize: "14px", color: "#70644A", fontWeight: "700", lineHeight: "1.5", marginTop: "13px", maxWidth: "300px" }}
        >
          {v.splashMessage}
        </div>
        {/* les dessins de saison, sous le message : une zone vide, aucun
            texte dessous (§5.12 bis) */}
        {v.themeDessinsShow ? (
          <div style={{ display: "flex", gap: "20px", marginTop: "24px", alignItems: "flex-end" }}>
            {(v.themeDessins || []).map((d, $index) => (
              <Fragment key={$index}>
                <Dessin d={d} taille={$index === 1 ? 68 : 54} />
              </Fragment>
            ))}
          </div>
        ) : null}
      </div>

      {/* Illustration, en bas. Le cadre est CARRÉ comme l'image : rien n'est
          rogné sur les côtés, où se trouvent des enfants. Sur un écran court,
          `max-height` l'aplatit et `cover` rogne alors le haut de l'image — la
          partie vide. La colonne flexible garantit que le texte ne peut jamais
          chevaucher l'image, quelle que soit la taille de l'écran. */}
      <div
        style={{ position: "relative", flex: "none", width: "100%", aspectRatio: "1", maxHeight: "62%", overflow: "hidden" }}
      >
        <img
          src={v.splashImage}
          alt=""
          className="am-splash-image"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center bottom", display: "block" }}
        />
        {/* fondu vers le fond : masque le bord haut de l'image */}
        <div
          style={css('position:absolute;left:0;right:0;top:0;height:16%;'
            + 'background:linear-gradient(to bottom,' + v.splashFond + ' 0%,' + v.splashFond + '00 100%);')}
        />
      </div>
    </div>
  );
}
