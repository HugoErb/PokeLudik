import { Composition, Folder } from 'remotion';
import { verifier } from './engine/controle';
import { dureeDe } from './engine/timeline';
import { Video } from './engine/Video';
import { FPS, HAUTEUR, LARGEUR } from './kit/theme';
import type { Fiche } from './scenes';
import { VIDEOS } from './videos';
import './style.css';

const dimensions = { fps: FPS, width: LARGEUR, height: HAUTEUR };

/** Une composition par vidéo, plus chaque scène de la première vidéo isolée dans le dossier « scenes ». */
export const Root = () => (
  <>
    {VIDEOS.map(video => (
      <Composition key={video.id} id={video.id} component={Video} defaultProps={{ video }} {...dimensions} durationInFrames={dureeDe(video)}
        calculateMetadata={({ props }) => {
          const erreurs = verifier(props.video);
          if (erreurs.length) throw new Error(erreurs.join('\n'));
          return { durationInFrames: dureeDe(props.video) };
        }} />
    ))}
    <Folder name="scenes">
      {VIDEOS[0].scenes.map(scene => {
        const video: Fiche = { id: scene.scene, vitesse: VIDEOS[0].vitesse, scenes: [scene] };
        return <Composition key={scene.scene} id={`scene-${scene.scene}`} component={Video} defaultProps={{ video }} {...dimensions} durationInFrames={dureeDe(video)} />;
      })}
    </Folder>
  </>
);
