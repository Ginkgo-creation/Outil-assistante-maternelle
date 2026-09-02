/**
 * Lance les suites de vérification.
 *
 *   npm test                     toutes les suites
 *   npm test -- 07              seulement celles dont le nom contient « 07 »
 *   npm test -- autorisation    idem, par mot
 *
 * Ce que fait ce script, et pourquoi :
 *
 *  1. `vite build`, puis `vite preview`. Les suites parlent à l'application
 *     construite, pas au serveur de développement : c'est ce qui est déployé.
 *  2. Un port libre est choisi et passé aux suites par `AM_URL` — sans quoi un
 *     `npm run preview` déjà ouvert ferait échouer le lancement.
 *  3. Les suites tournent l'une après l'autre. Chacune ouvre son propre
 *     navigateur ; les faire tourner en parallèle sature la machine et rend
 *     les délais d'attente instables.
 *  4. Le serveur est arrêté quoi qu'il arrive (succès, échec, Ctrl+C).
 *
 * Une suite signale son résultat par son code de sortie. Le script rend 1 dès
 * qu'une suite échoue, pour être utilisable dans un enchaînement.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(TESTS, '..');
const filtres = process.argv.slice(2);

const suites = fs.readdirSync(TESTS)
  .filter((f) => /^\d\d-.*\.mjs$/.test(f))
  .sort()
  .filter((f) => !filtres.length || filtres.some((q) => f.includes(q)));

if (!suites.length) {
  console.error('Aucune suite ne correspond à ' + JSON.stringify(filtres) + '.');
  process.exit(1);
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function lancer(cmd, args, opts = {}) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { cwd: RACINE, stdio: 'inherit', shell: process.platform === 'win32', ...opts });
    p.on('error', rej);
    p.on('close', (code) => res(code));
  });
}

/** Un port libre, demandé au système. */
function portLibre() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.on('error', rej);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });
}

function attendre(url, msMax = 30000) {
  const debut = Date.now();
  return new Promise((res, rej) => {
    const essai = () => {
      fetch(url).then(() => res()).catch(() => {
        if (Date.now() - debut > msMax) rej(new Error("le serveur d'aperçu n'a pas démarré"));
        else setTimeout(essai, 200);
      });
    };
    essai();
  });
}

// ---------- 1. construction ----------
console.log('— Construction (vite build)');
const codeBuild = await lancer(npm, ['run', 'build']);
if (codeBuild !== 0) { console.error('\nLa construction a échoué : les suites ne sont pas lancées.'); process.exit(1); }

// ---------- 2. serveur d'aperçu ----------
const port = await portLibre();
const url = 'http://localhost:' + port + '/';
console.log('\n— Serveur d\'aperçu sur ' + url);
const serveur = spawn(npm, ['run', 'preview', '--', '--port', String(port), '--strictPort'], {
  cwd: RACINE, stdio: 'ignore', shell: process.platform === 'win32',
});
const arreter = () => { if (!serveur.killed) { try { serveur.kill(); } catch (e) { /* déjà parti */ } } };
process.on('exit', arreter);
process.on('SIGINT', () => { arreter(); process.exit(130); });

try {
  await attendre(url);
} catch (e) {
  arreter();
  console.error('\n' + e.message);
  process.exit(1);
}

// ---------- 3. les suites ----------
const env = { ...process.env, AM_URL: url };
const resultats = [];
for (const f of suites) {
  console.log('\n\n════ ' + f + ' ' + '═'.repeat(Math.max(0, 60 - f.length)));
  const t0 = Date.now();
  // shell: false — le chemin de node contient un espace sous Windows
  // (« C:Program Files… »), que le shell couperait en deux.
  const code = await lancer(process.execPath, [path.join(TESTS, f)], { env, shell: false });
  resultats.push({ f, code, s: ((Date.now() - t0) / 1000).toFixed(0) });
}

arreter();

// ---------- 4. bilan ----------
console.log('\n\n════ Bilan ' + '═'.repeat(52));
resultats.forEach(({ f, code, s }) => {
  console.log((code === 0 ? '✓' : '✗') + ' ' + f.padEnd(30) + ' ' + s.padStart(3) + ' s');
});
const echecs = resultats.filter((r) => r.code !== 0);
console.log('');
console.log(echecs.length === 0
  ? resultats.length + ' suite(s) : tout passe.'
  : echecs.length + ' suite(s) en échec sur ' + resultats.length + ' : '
    + echecs.map((r) => r.f).join(', '));
process.exit(echecs.length ? 1 : 0);
