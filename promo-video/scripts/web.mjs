/** Version légère d'un rendu, pour l'application : vidéo 720p et affiche dans src/assets/promo/. Usage : npm run web -- [video] */
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { charger, chemin, remotion, videoDe } from './commun.mjs';

const { VIDEOS } = await charger();
const { id } = videoDe(VIDEOS, process.argv[2]);
const source = `out/${id}.mp4`;
if (!existsSync(chemin(source))) {
  console.error(`${source} est introuvable. Lancer d'abord : npm run render -- ${id}`);
  process.exit(1);
}
const dossier = '../src/assets/promo';
mkdirSync(chemin(dossier), { recursive: true });
const [video, affiche] = [`${dossier}/${id}.mp4`, `${dossier}/${id}.jpg`];
const ffmpeg = (...args) => remotion('ffmpeg', '-v', 'error', '-y', '-i', source, '-vf', 'scale=1280:720:flags=lanczos', ...args);

ffmpeg('-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', video);
// La première image, pour que la lecture démarre sans saut visible.
ffmpeg('-frames:v', '1', '-q:v', '4', affiche);
for (const sortie of [video, affiche]) console.log(`src/assets/promo/${sortie.split('/').pop()} (${(statSync(chemin(sortie)).size / 1e6).toFixed(2)} Mo)`);
