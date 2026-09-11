import { Component } from 'react';

import { initialState } from './data/seed.js';
import { buildVals } from './view/vals.js';
import Shell from './Shell.jsx';

import storage from './logic/storage.js';
import numeric from './logic/numeric.js';
import dates from './logic/dates.js';
import enfants from './logic/enfants.js';
import horaires from './logic/horaires.js';
import paie from './logic/paie.js';
import saisie from './logic/saisie.js';
import feries from './logic/feries.js';
import impayes from './logic/impayes.js';
import annuler from './logic/annuler.js';
import verrou from './logic/verrou.js';
import defilement from './logic/defilement.js';
import affichage from './logic/affichage.js';
import observations from './logic/observations.js';
import exportsMixin from './logic/exports.js';
import splash from './logic/splash.js';
import activites from './logic/activites.js';
import photos from './logic/photos.js';
import cahier from './logic/cahier.js';
import focus from './logic/focus.js';
import consentement from './logic/consentement.js';
import signature from './logic/signature.js';
import profil from './logic/profil.js';
import parents from './logic/parents.js';
import sections from './logic/sections.js';
import entretien from './logic/entretien.js';
import remuneration from './logic/remuneration.js';
import regularisation from './logic/regularisation.js';
import conges from './logic/conges.js';
import veille from './logic/veille.js';
import transmissions from './logic/transmissions.js';
import impots from './logic/impots.js';
import registre from './logic/registre.js';
import agrement from './logic/agrement.js';
import contrat from './logic/contrat.js';
import journee from './logic/journee.js';
import planning from './logic/planning.js';
import rappels from './logic/rappels.js';
import guide from './logic/guide.js';
import themes from './logic/themes.js';

/**
 * Composant racine — et unique porteur d'état de l'application.
 *
 * Architecture (volontairement simple, sans store externe) :
 *
 *   App (état + méthodes)              <- ce fichier
 *     └─ buildVals(app)                <- src/view/  : état -> valeurs d'affichage
 *          └─ Shell v={...}            <- src/Shell.jsx
 *               └─ écrans v={...}      <- src/screens/*.jsx (affichage pur)
 *
 * Les méthodes métier ne sont pas écrites ici : elles sont réparties par domaine
 * dans src/logic/ et greffées sur le prototype ci-dessous. Elles s'appellent
 * donc toutes en `this.xxx()`, y compris entre modules.
 *
 * Pourquoi une classe et non des hooks ? L'application d'origine était écrite
 * ainsi (un seul gros objet d'état, des méthodes qui s'appellent entre elles) ;
 * la conversion en classe React est un calque exact, sans changement de
 * comportement. Une réécriture en hooks impliquerait de redécouper l'état et
 * ferait courir un risque sur les calculs de salaire.
 */
class App extends Component {
  constructor(props) {
    super(props);
    // Copie de l'état initial : les données de démo ne doivent jamais être
    // mutées, elles resservent de gabarit de migration (voir logic/storage.js).
    this.state = { ...initialState };
    // Tampon de saisie numérique, hors état React donc non persisté.
    this._numEdit = {};
  }

  componentDidMount() {
    this.loadFromStorage();
    this.startSplash();
    // Suit la fenêtre pour choisir entre la forme téléphone et la forme
    // ordinateur (§5.15). Ne touche pas à l'état : voir logic/affichage.js.
    this.surveillerAffichage();
    // Inventaire des photos, et ménage des images qu'aucune activité ne
    // référence plus (activité ou enfant supprimé lors d'une session passée).
    // Le ménage est différé : il doit lire l'état APRÈS `loadFromStorage`,
    // dont le setState n'est pas encore appliqué ici (voir logic/photos.js).
    this.rafraichirStatsPhotos();
    this.planifierNettoyagePhotos();
  }

  componentDidUpdate(prevProps, prevState) {
    this.saveToStorage(prevState);
    // On repart du haut quand on ouvre autre chose — voir logic/defilement.js
    // pour ce qui est remis à zéro et ce qui ne l'est pas.
    this.ajusterDefilement(prevState);
  }

  componentWillUnmount() {
    this.teardownNumEdit();
    this.teardownSplash();
    this.teardownPhotos();
    this.teardownAncre();
    this.teardownAffichage();
  }

  render() {
    return <Shell v={buildVals(this)} />;
  }
}

// Greffe des méthodes métier sur le prototype. Chaque module est un objet de
// méthodes utilisant `this` : l'ajout ici les rend disponibles partout.
Object.assign(
  App.prototype,
  storage,
  numeric,
  dates,
  enfants,
  horaires,
  paie,
  saisie,
  feries,
  impayes,
  annuler,
  verrou,
  defilement,
  affichage,
  observations,
  activites,
  photos,
  cahier,
  focus,
  consentement,
  signature,
  parents,
  sections,
  entretien,
  remuneration,
  regularisation,
  conges,
  veille,
  transmissions,
  impots,
  registre,
  agrement,
  contrat,
  journee,
  planning,
  rappels,
  guide,
  themes,
  profil,
  exportsMixin,
  splash,
);

export default App;
