import { build } from 'esbuild';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
export const chemin = (...morceaux) => join(RACINE, ...morceaux);

/** Compile les fiches et les contrôles (TypeScript) pour les lire depuis Node. */
export async function charger() {
  mkdirSync(chemin('.cache'), { recursive: true });
  mkdirSync(chemin('src/generated'), { recursive: true });
  for (const nom of ['bounds', 'icons']) {
    if (!existsSync(chemin(`src/generated/${nom}.json`))) writeFileSync(chemin(`src/generated/${nom}.json`), '{}\n');
  }
  const sortie = chemin('.cache/fiches.mjs');
  await build({
    stdin: {
      contents: `export { VIDEOS } from './src/videos'; export { spritesDe, verifier } from './src/engine/controle'; export { planifier, dureeDe, imageDe } from './src/engine/timeline'; export { POKEDEX } from './src/kit/data';`,
      resolveDir: RACINE, loader: 'ts',
    },
    bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', outfile: sortie, logLevel: 'error',
  });
  return import(`${pathToFileURL(sortie).href}?t=${Date.now()}`);
}

/** Lance un outil de node_modules. N'affiche sa sortie qu'en cas d'échec. */
export function lancer(script, ...args) {
  const r = spawnSync(process.execPath, [chemin('node_modules', script), ...args], { cwd: RACINE, encoding: 'utf8', maxBuffer: 1 << 27 });
  if (r.status !== 0) {
    console.error((r.stdout + r.stderr).trim().split('\n').slice(-40).join('\n'));
    process.exit(1);
  }
  return r.stdout + r.stderr;
}

export const remotion = (...args) => lancer('@remotion/cli/remotion-cli.js', ...args);

/** Variante qui rend la main : permet de mener deux rendus de front. */
export const remotionAsync = (...args) => new Promise(fini => {
  const p = spawn(process.execPath, [chemin('node_modules/@remotion/cli/remotion-cli.js'), ...args], { cwd: RACINE });
  let journal = '';
  for (const flux of [p.stdout, p.stderr]) flux.on('data', d => { journal += d; });
  p.on('close', code => {
    if (code === 0) return fini();
    console.error(journal.trim().split('\n').slice(-40).join('\n'));
    process.exit(1);
  });
});

/** Compile la vidéo une seule fois tant que rien ne change, et renvoie le dossier à donner à Remotion. */
export function paquet() {
  const empreinte = createHash('md5');
  for (const dossier of ['src', 'public']) {
    for (const nom of readdirSync(chemin(dossier), { recursive: true }).sort()) {
      const { mtimeMs, size } = statSync(chemin(dossier, nom));
      empreinte.update(`${nom}${mtimeMs}${size}`);
    }
  }
  const [dossier, temoin, valeur] = [chemin('.cache/bundle'), chemin('.cache/bundle.txt'), empreinte.digest('hex')];
  if (!existsSync(temoin) || readFileSync(temoin, 'utf8') !== valeur) {
    remotion('bundle', 'src/index.ts', '--out-dir', dossier, '--log=error');
    writeFileSync(temoin, valeur);
  }
  return dossier;
}

export function videoDe(videos, id) {
  const video = videos.find(v => v.id === (id ?? videos[0].id));
  if (!video) {
    console.error(`Vidéo inconnue : ${id}. Vidéos : ${videos.map(v => v.id).join(', ')}`);
    process.exit(1);
  }
  return video;
}
