import { Fragment } from 'react';
import { TRAIT } from '../data/dessins.js';

/**
 * Un petit dessin de saison (voir src/data/dessins.js).
 *
 * ⚠️ **Purement décoratif**, d'où le `aria-hidden` : une citrouille annoncée
 * par un lecteur d'écran au milieu d'un montant à déclarer serait du bruit.
 *
 * ⚠️ **Ne jamais le placer derrière du texte.** La suite 24 mesure le contraste
 * d'un texte contre la couleur de son fond : elle ne verrait pas un dessin
 * glissé dessous, alors qu'il gênerait la lecture.
 *
 * La classe `am-dessin` sert au contrôle de la suite 27, qui vérifie qu'aucun
 * dessin ne chevauche un texte à l'écran. C'est ce qui rend la règle ci-dessus
 * autre chose qu'une bonne intention.
 *
 * Ce fichier n'est pas un écran, mais il vit ici parce que c'est le dossier des
 * composants d'affichage — comme `BottomNav.jsx`, qui n'en est pas un non plus.
 */
export default function Dessin({ d, taille = 40, opacite = 1 }) {
  if (!d) return null;
  return (
    <svg
      width={taille}
      height={taille}
      viewBox={d.vb}
      fill="none"
      stroke={TRAIT}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="am-dessin"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none", opacity: opacite }}
    >
      {(d.t || []).map((p, $index) => (
        <Fragment key={$index}>
          <path d={p.d} fill={p.f || 'none'} strokeWidth={p.w || undefined} />
        </Fragment>
      ))}
    </svg>
  );
}
