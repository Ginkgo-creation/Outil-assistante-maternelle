/**
 * Convertit une chaîne CSS (« color:red;font-size:12px; ») en objet de style React.
 *
 * Pourquoi c'est nécessaire : une partie des styles de l'application est
 * *calculée* dans le modèle de vue (src/view/) sous forme de chaînes CSS —
 * par exemple `background:${couleur};opacity:.5;`. Plutôt que de réécrire ces
 * centaines de chaînes en objets (et risquer des écarts visuels), on garde le
 * même mécanisme que le moteur d'origine, qui faisait exactement cette
 * conversion à chaque rendu.
 *
 * Les styles *statiques* du JSX, eux, sont déjà écrits en objets littéraux :
 * `style={{ display: 'flex' }}`. On n'appelle `css()` que pour le dynamique.
 *
 * Algorithme identique à celui du moteur d'origine (dc-runtime) :
 * découpage sur « ; », première occurrence de « : », mise en camelCase sauf
 * pour les variables CSS (--ma-var).
 */
const kebabToCamel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

export function css(cssText) {
  const out = {};
  if (!cssText) return out;
  for (const decl of String(cssText).split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    out[prop.startsWith('--') ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim();
  }
  return out;
}

export default css;
