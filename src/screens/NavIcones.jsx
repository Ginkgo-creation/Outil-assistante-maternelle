/**
 * Les six pictogrammes de la navigation, écrits une seule fois.
 *
 * La barre du bas (forme téléphone) et la barre latérale (forme ordinateur,
 * §5.15) montrent les mêmes onglets. Recopier six SVG dans deux fichiers
 * ferait deux dessins à retoucher pour un seul changement — et un jour, deux
 * dessins différents pour le même onglet.
 *
 * Composant d'affichage pur, sans état. Comme `Dessin.jsx` et `BottomNav.jsx`,
 * il vit dans `src/screens/` sans être un écran : c'est le dossier des
 * composants d'affichage.
 *
 * ⚠️ Les tracés sont ceux de la barre du bas, au trait près : le rendu de la
 * forme téléphone ne devait pas bouger d'un pixel (suites 9 et 34).
 */

const TRACES = {
  accueil: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  saisie: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  enfants: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <circle cx="17.5" cy="9" r="2.4" />
      <path d="M16 14.5a5 5 0 0 1 5 5" />
    </>
  ),
  observations: (
    <>
      <path d="M9 4h6a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2" />
      <path d="M9 13l1.5 1.5L13 12" />
      <path d="M9 17.5h6" />
    </>
  ),
  recap: (
    <>
      <path d="M3 3v18h18" />
      <rect x="7" y="11" width="3" height="6" rx="1" />
      <rect x="12" y="7" width="3" height="10" rx="1" />
      <rect x="17" y="13" width="3" height="4" rx="1" />
    </>
  ),
  reglages: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      />
    </>
  ),
};

/**
 * @param {{ cle: string, couleur: string, taille?: number }} props
 *   `cle` est celle des onglets (voir `view/parts/nav.js`).
 */
export default function NavIcone({ cle, couleur, taille = 22 }) {
  const trace = TRACES[cle];
  if (!trace) return null;
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke={couleur}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {trace}
    </svg>
  );
}
