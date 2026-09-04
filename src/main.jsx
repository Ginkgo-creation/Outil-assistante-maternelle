import { createRoot } from 'react-dom/client';

import './styles/fonts.css';
import './styles/global.css';
import App from './App.jsx';
import GardeFou from './screens/GardeFou.jsx';

// Pas de <StrictMode> : le composant App est une classe avec des effets de bord
// au montage (lecture du localStorage, écouteur focusout). Le double-montage de
// StrictMode en développement ne casse rien mais rend le débogage confus, et
// l'export d'origine ne l'utilisait pas non plus.
// Le garde-fou entoure l'application : une erreur de rendu affiche un écran
// de secours avec un bouton de sauvegarde, au lieu d'une page blanche qui
// rendrait les données inaccessibles (voir screens/GardeFou.jsx).
createRoot(document.getElementById('root')).render(
  <GardeFou>
    <App />
  </GardeFou>,
);

// Le service worker rend l'application consultable sans réseau (§5.10). Il
// n'est enregistré qu'en production — en développement il masquerait le
// rechargement à chaud — et son échec est sans conséquence : l'application
// fonctionne exactement pareil, elle demande simplement du réseau pour
// s'ouvrir. D'où le `catch` silencieux : rien à dire à l'utilisatrice.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
