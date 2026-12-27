// Antes de arrancar: baja lo último del repositorio y compila si ha cambiado algo.
// Para saltarte la descarga: SIN_ACTUALIZAR=1 npm start
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

process.chdir(import.meta.dirname);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }).trim();
const npm = (...a) => execFileSync('npm', a, { stdio: 'inherit' });

if (!process.env.SIN_ACTUALIZAR) {
  // Sin red, sin git o con cambios tuyos que chocan, se arranca con lo que haya
  try { git('pull', '--ff-only', '--quiet'); }
  catch { console.warn('No se ha podido actualizar: arranco con la versión que tienes.'); }
}

let version = 'sin-git';
try { version = git('rev-parse', 'HEAD'); } catch {}
const marca = '.next/version-compilada';
if (!fs.existsSync('.next/BUILD_ID') || !fs.existsSync(marca) || fs.readFileSync(marca, 'utf8') !== version) {
  console.log('Hay una versión nueva: la preparo, tarda un momento.');
  npm('install', '--no-save', '--no-audit', '--no-fund');
  npm('run', 'build');
  fs.writeFileSync(marca, version);
}
