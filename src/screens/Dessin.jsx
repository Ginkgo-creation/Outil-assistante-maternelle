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

/**
 * Une frise de dessins, pour la fin d'un écran.
 *
 * ⚠️ **C'est la seule vraie réserve d'espace de l'application**, et elle a été
 * mesurée : la fin du défilement de l'accueil offre 123 px sans un seul
 * glyphe, et chaque écran en a au moins autant — 98 px y sont réservés à la
 * barre de navigation. Les autres vides font 22 à 56 px, ce sont les
 * interstices entre cartes : rien n'y tient.
 *
 * Les dessins sont repris en boucle pour en avoir cinq, à des tailles
 * alternées et légèrement inclinés. C'est ce qui les fait ressembler à une
 * frise dessinée à la main plutôt qu'à une rangée d'icônes.
 *
 * Rendue depuis `Shell.jsx`, après le contenu de l'écran : une seule
 * implantation, tous les écrans en profitent, et aucun texte ne peut se
 * trouver dessous puisqu'elle vient après tout le reste.
 */
export function Frise({ dessins, opacite = 0.55 }) {
  if (!dessins || !dessins.length) return null;
  const cinq = [0, 1, 2, 3, 4].map((i) => dessins[i % dessins.length]);
  const tailles = [30, 40, 48, 40, 30];
  const angles = [-9, 6, -4, 8, -7];
  return (
    <div
      style={{ margin: "26px 22px 6px", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "14px" }}
    >
      {cinq.map((d, $index) => (
        <Fragment key={$index}>
          <div style={{ transform: `rotate(${angles[$index]}deg)` }}>
            <Dessin d={d} taille={tailles[$index]} opacite={opacite} />
          </div>
        </Fragment>
      ))}
    </div>
  );
}
