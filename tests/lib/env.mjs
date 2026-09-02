/**
 * Repères d'environnement communs aux suites de vérification.
 *
 * Les suites ont d'abord été écrites hors du dépôt, avec des chemins absolus.
 * Tout ce qui dépend de la machine est réuni ici : elles se contentent
 * d'importer ce module, et `tests/run.mjs` n'a qu'à poser deux variables
 * d'environnement.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Racine du dépôt (tests/lib/env.mjs -> ../..). */
export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** L'application servie. `npm test` lance `vite preview` sur ce port. */
export const URL_APP = process.env.AM_URL || 'http://localhost:4173/';

/** Où déposer les captures d'écran (ignoré par Git). */
export const CAPTURES = process.env.AM_CAPTURES || path.join(RACINE, 'tests', 'captures');

/** L'export Claude Design d'origine, qui sert de référence. */
export const URL_ORIGINE = pathToFileURL(
  path.join(RACINE, 'Outil assistante maternelle - v8.html'),
).href;

/** Les modules du projet, importables par une suite. */
export const SRC = pathToFileURL(path.join(RACINE, 'src')).href;

/** Où déposer les fichiers téléchargés par un test (sauvegarde, .xlsx…). */
export const TELECHARGEMENTS = process.env.AM_TELECHARGEMENTS
  || path.join(CAPTURES, 'telechargements');

export function preparerTelechargements() {
  fs.mkdirSync(TELECHARGEMENTS, { recursive: true });
  return TELECHARGEMENTS;
}

export function preparerCaptures() {
  fs.mkdirSync(CAPTURES, { recursive: true });
  return CAPTURES;
}
