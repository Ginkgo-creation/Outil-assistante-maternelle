/**
 * Une instance d'App utilisable hors navigateur, pour les suites qui vérifient
 * un calcul sans avoir besoin d'un écran.
 *
 * ⚠️ Pourquoi ce fichier existe : chaque suite assemblait sa propre liste de
 * mixins. En ajoutant `logic/entretien.js`, la liste de deux suites est devenue
 * fausse et `payBreakdown` a cessé de fonctionner — dans les tests seulement,
 * l'application marchait très bien. La liste vit donc ici, une fois, et
 * `verifierMixins()` échoue si elle s'écarte de celle d'`App.jsx`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { RACINE, SRC } from './env.mjs';

/**
 * Toutes les sections des Réglages dépliées (§5.6 sexies).
 *
 * ⚠️ Une suite qui lit le CONTENU des Réglages doit les ouvrir : repliées,
 * elles ne laissent voir que leurs en-têtes, et un contrôle de contraste ou
 * d'accessibilité passerait en ne mesurant plus rien.
 */
const { SECTIONS_REGLAGES } = await import(SRC + '/logic/sections.js');
export const REGLAGES_OUVERTS = Object.fromEntries(SECTIONS_REGLAGES.map((x) => [x.cle, true]));

/** Les domaines greffés sur le prototype d'App, dans l'ordre d'`App.jsx`. */
export const MIXINS = [
  'storage', 'numeric', 'dates', 'enfants', 'horaires', 'paie', 'saisie', 'feries', 'impayes', 'annuler', 'verrou', 'defilement', 'affichage',
  'observations', 'activites', 'photos', 'cahier', 'focus', 'consentement',
  'signature', 'profil', 'parents', 'sections', 'entretien', 'remuneration',
  'regularisation', 'conges', 'veille', 'transmissions', 'impots', 'registre', 'agrement', 'contrat', 'journee', 'planning', 'rappels', 'guide', 'themes', 'exports',
];

/**
 * Les domaines qu'on ne peut pas charger dans Node, avec la raison. Les y
 * ajouter est un constat, pas une commodité : tout ce qui touche au calcul doit
 * rester dans `MIXINS`.
 */
export const HORS_NAVIGATEUR = {
  splash: "importe les illustrations WebP de l'écran d'accueil, que Node ne sait pas charger",
};

/**
 * Compare les deux listes ci-dessus aux modules réellement greffés dans
 * `App.jsx`. Renvoie la liste des écarts, vide quand tout concorde — c'est ce
 * qui empêche un nouveau domaine d'être oublié ici.
 */
export function verifierMixins() {
  const src = fs.readFileSync(path.join(RACINE, 'src', 'App.jsx'), 'utf8');
  const bloc = src.slice(src.indexOf('Object.assign('), src.indexOf(');', src.indexOf('Object.assign(')));
  const dansApp = [...bloc.matchAll(/^\s{2}([a-zA-Z]+),\s*$/gm)]
    .map((m) => m[1])
    .filter((n) => n !== 'App' && n !== 'prototype');
  // `exportsMixin` s'appelle ainsi dans App.jsx parce que `exports` est réservé.
  const normalise = (n) => (n === 'exportsMixin' ? 'exports' : n);
  const attendus = dansApp.map(normalise);
  const connus = [...MIXINS, ...Object.keys(HORS_NAVIGATEUR)];
  const ecarts = [];
  if (!attendus.length) ecarts.push("aucun mixin repéré dans App.jsx : le repère a changé");
  attendus.filter((n) => !connus.includes(n))
    .forEach((n) => ecarts.push('greffé dans App.jsx mais absent de tests/lib/app.mjs : ' + n));
  connus.filter((n) => !attendus.includes(n))
    .forEach((n) => ecarts.push("déclaré ici mais plus greffé dans App.jsx : " + n));
  return ecarts;
}

const modules = await Promise.all(MIXINS.map((n) => import(SRC + '/logic/' + n + '.js')));

/**
 * Une instance minimale : l'état demandé, et juste ce qu'il faut de React
 * pour que les méthodes qui appellent `setState` ou `forceUpdate` ne cassent
 * pas. `setState` applique tout de suite, ce qui suffit hors rendu.
 */
export function creerApp(state, patch) {
  const app = Object.assign({}, ...modules.map((m) => m.default));
  app.state = JSON.parse(JSON.stringify(state));
  if (patch) patch(app.state);
  app._numEdit = {};
  app.setState = (o, apres) => {
    Object.assign(app.state, typeof o === 'function' ? o(app.state) : o);
    if (typeof apres === 'function') apres();
  };
  app.forceUpdate = () => {};
  return app;
}
