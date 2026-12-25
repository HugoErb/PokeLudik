/** Contrôle rapide de toutes les fiches : images, types, paramètres, temps de lecture, emoji. Muet si tout va bien. */
import { readdirSync, readFileSync } from 'node:fs';
import { preparer } from './assets.mjs';
import { charger, chemin, lancer } from './commun.mjs';

await preparer();
const { VIDEOS, verifier } = await charger();
const erreurs = VIDEOS.flatMap(verifier);

for (const dossier of ['src', 'scripts', '.']) {
  for (const nom of readdirSync(chemin(dossier), { recursive: dossier !== '.' })) {
    if (!/\.(tsx?|mjs|css|md)$/.test(nom)) continue;
    const trouve = readFileSync(chemin(dossier, nom), 'utf8').match(/\p{Extended_Pictographic}/u);
    if (trouve) erreurs.push(`${dossier}/${nom} : emoji interdit`);
  }
}
if (erreurs.length) {
  console.error(erreurs.join('\n'));
  process.exit(1);
}
lancer('typescript/bin/tsc', '--noEmit');
console.log('OK');
