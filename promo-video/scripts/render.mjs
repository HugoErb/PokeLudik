/** Rendu final. Usage : npm run render -- [video] */
import { statSync } from 'node:fs';
import { preparer } from './assets.mjs';
import { charger, chemin, paquet, remotion, videoDe } from './commun.mjs';

await preparer();
const { VIDEOS, verifier } = await charger();
const video = videoDe(VIDEOS, process.argv[2]);
const erreurs = verifier(video);
if (erreurs.length) {
  console.error(erreurs.join('\n'));
  process.exit(1);
}
const sortie = `out/${video.id}.mp4`;
remotion('render', paquet(), video.id, sortie, '--codec=h264', '--crf=14', '--image-format=png', '--color-space=bt709', '--x264-preset=slow', '--muted', '--log=error');
const infos = remotion('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'default=noprint_wrappers=1', sortie);
console.log(`${sortie} (${(statSync(chemin(sortie)).size / 1e6).toFixed(1)} Mo) ${infos.trim().replace(/\s+/g, ' ')}`);
