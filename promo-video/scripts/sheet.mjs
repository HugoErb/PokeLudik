/**
 * Regroupe les images d'une ou plusieurs scènes dans un PNG chacune, à relire.
 * Usage : npm run sheet -- <scene|debut-fin>[,...] [pas] [video]
 */
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import sharp from 'sharp';
import { preparer } from './assets.mjs';
import { charger, chemin, paquet, remotionAsync, videoDe } from './commun.mjs';

const [quoi = '', pas = '5', id] = process.argv.slice(2);
await preparer();
const { VIDEOS, planifier, dureeDe, imageDe } = await charger();
const video = videoDe(VIDEOS, id);
const plan = planifier(video);

const plages = quoi.split(',').map(nom => {
  const [, a, b] = /^(\d+)-(\d+)$/.exec(nom) ?? [];
  const etape = plan.find(e => e.fiche.scene === nom);
  if (!etape && !a) {
    console.error(`Scènes : ${plan.map(e => e.fiche.scene).join(', ')} (ou une plage d'images, par exemple 160-180)`);
    process.exit(1);
  }
  return { nom, debut: a ? +a : imageDe(video, etape.debut), fin: Math.min(dureeDe(video) - 1, a ? +b : imageDe(video, etape.fin) - 1) };
});

const bundle = paquet();
const [l, h] = [640, 360];
async function planche({ nom, debut, fin }) {
  const dossier = chemin('.cache/images', nom);
  rmSync(dossier, { recursive: true, force: true });
  mkdirSync(dossier, { recursive: true });
  await remotionAsync('render', bundle, video.id, dossier, '--sequence', '--image-format=jpeg', '--jpeg-quality=90', '--scale=0.3334', `--frames=${debut}-${fin}`, `--every-nth-frame=${pas}`, '--concurrency=3', '--log=error');

  const numero = f => +f.match(/\d+/)[0];
  const images = readdirSync(dossier).sort((a, b) => numero(a) - numero(b));
  const colonnes = images.length > 12 ? 4 : 3;
  const calques = images.flatMap((fichier, i) => {
    const [left, top] = [(i % colonnes) * (l + 6), Math.floor(i / colonnes) * (h + 6)];
    const etiquette = Buffer.from(`<svg width="60" height="26"><rect width="60" height="26" fill="#000"/><text x="8" y="19" font-family="Arial" font-size="18" fill="#fff">${debut + i * pas}</text></svg>`);
    return [{ input: `${dossier}/${fichier}`, left, top }, { input: etiquette, left, top }];
  });
  const sortie = chemin(`.cache/${nom}.png`);
  await sharp({ create: { width: colonnes * (l + 6), height: Math.ceil(images.length / colonnes) * (h + 6), channels: 3, background: '#fff' } }).composite(calques).png().toFile(sortie);
  console.log(sortie);
}

// Deux planches à la fois, trois onglets chacune.
const file = [...plages];
await Promise.all([0, 1].map(async () => {
  for (let p = file.shift(); p; p = file.shift()) await planche(p);
}));
