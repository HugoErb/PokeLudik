/** Prépare les images et les icônes utilisées par les fiches. Ne télécharge que ce qui manque. */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { charger, chemin } from './commun.mjs';

const lire = nom => JSON.parse(readFileSync(chemin(`src/generated/${nom}.json`), 'utf8'));
const ecrire = (nom, contenu) => writeFileSync(chemin(`src/generated/${nom}.json`), JSON.stringify(contenu, null, 1) + '\n');

async function recuperer(url) {
  const reponse = await fetch(url);
  if (!reponse.ok) throw new Error(`${reponse.status} ${url}`);
  return reponse;
}

/** Même mesure que src/app/utils/sprite-bounds.ts : pixels visibles d'une image réduite à 160 px. */
async function mesurer(fichier) {
  const { width: l0, height: h0 } = await sharp(fichier).metadata();
  const { data, info } = await sharp(fichier).ensureAlpha().resize(160, 160, { fit: 'inside', withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  let [haut, bas, gauche, droite] = [info.height, -1, info.width, -1];
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] <= 10) continue;
      haut = Math.min(haut, y); bas = Math.max(bas, y); gauche = Math.min(gauche, x); droite = Math.max(droite, x);
    }
  }
  const r = n => Math.round(n * 1e4) / 1e4;
  return { top: r(haut / info.height), bottom: r((bas + 1) / info.height), left: r(gauche / info.width), right: r((droite + 1) / info.width), aspect: r(l0 / h0) };
}

export async function preparer() {
  const { VIDEOS, spritesDe, POKEDEX } = await charger();
  for (const dossier of ['public/sprites', 'public/types']) mkdirSync(chemin(dossier), { recursive: true });

  const { ICONES } = await import(pathToFileURL(chemin('src/kit/icons.ts')).href);
  const icones = lire('icons');
  const absentes = ICONES.filter(nom => !icones[nom]);
  for (const nom of absentes) {
    const [prefixe, icone] = nom.split(':');
    const jeu = await (await recuperer(`https://api.iconify.design/${prefixe}.json?icons=${icone}`)).json();
    const trace = jeu.icons?.[icone];
    if (!trace) throw new Error(`Icône inconnue : ${nom}`);
    icones[nom] = { body: trace.body, width: trace.width ?? jeu.width ?? 16, height: trace.height ?? jeu.height ?? 16 };
  }
  if (absentes.length) ecrire('icons', icones);

  const types = chemin('../src/assets/type-icons/scarlet-violet/outlined');
  for (const nom of readdirSync(types)) if (!existsSync(chemin('public/types', nom))) copyFileSync(`${types}/${nom}`, chemin('public/types', nom));

  if (!existsSync(chemin('public/grain.png'))) {
    const pixels = Buffer.alloc(256 * 256 * 4);
    let graine = 1;
    for (let i = 0; i < pixels.length; i += 4) {
      graine = (graine * 48271) % 2147483647;
      pixels.fill(graine & 255, i, i + 3);
      pixels[i + 3] = 255;
    }
    await sharp(pixels, { raw: { width: 256, height: 256, channels: 4 } }).png().toFile(chemin('public/grain.png'));
  }

  const bornes = lire('bounds');
  const url = new Map(POKEDEX.map(p => [p.id, p.sprite]));
  // Une fiche en erreur est signalée par `verifier` : ici, on prépare les autres.
  const ids = [...new Set(VIDEOS.flatMap(v => { try { return spritesDe(v); } catch { return []; } }))].filter(id => !existsSync(chemin(`public/sprites/${id}.png`)) || !bornes[id]);
  for (let i = 0; i < ids.length; i += 8) {
    await Promise.all(ids.slice(i, i + 8).map(async id => {
      const fichier = chemin(`public/sprites/${id}.png`);
      if (!existsSync(fichier)) writeFileSync(fichier, Buffer.from(await (await recuperer(url.get(id))).arrayBuffer()));
      bornes[id] = await mesurer(fichier);
    }));
  }
  if (ids.length) ecrire('bounds', bornes);
  return ids.length;
}

if (process.argv[1]?.endsWith('assets.mjs')) await preparer();
