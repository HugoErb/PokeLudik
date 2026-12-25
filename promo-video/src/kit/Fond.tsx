import type { FC } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENTS, melange, rgba, type Accent } from './theme';

const PAS = 48;

/** `.menu-surface` et `.menu-grid` de l'application, avec passage progressif d'un accent à l'autre. */
export const Fond: FC<{ de: Accent; vers?: Accent; t?: number }> = ({ de, vers = de, t = 0 }) => {
  const image = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const primaire = melange(ACCENTS[de].primaire, ACCENTS[vers].primaire, t);
  const secondaire = melange(ACCENTS[de].secondaire, ACCENTS[vers].secondaire, t);
  // Un nombre entier de carreaux sur la durée : la grille raccorde quand la vidéo boucle.
  const tour = image / durationInFrames;
  const glisse = tour * PAS * Math.max(1, Math.round(durationInFrames / 112));
  const houle = Math.sin(tour * Math.PI * 2 * 3);

  return (
    <AbsoluteFill style={{
      background: [
        `radial-gradient(circle at ${12 + houle * 3}% ${10 - houle * 3}%, ${rgba(primaire, 0.2)}, transparent 860px)`,
        `radial-gradient(circle at ${88 - houle * 3}% ${22 + houle * 4}%, ${rgba(secondaire, 0.13)}, transparent 800px)`,
        `radial-gradient(circle at 62% 112%, ${rgba(primaire, 0.12)}, transparent 760px)`,
        'linear-gradient(145deg, #070b14 0%, #0b1120 48%, #090d18 100%)',
      ].join(','),
    }}>
      <AbsoluteFill style={{
        backgroundImage: 'linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)',
        backgroundSize: `${PAS}px ${PAS}px`,
        backgroundPosition: `${-glisse}px ${glisse / 2}px`,
        maskImage: 'linear-gradient(to bottom, black, transparent 88%)',
      }} />
      {/* Grain fixe : évite les paliers visibles dans les dégradés sombres après compression. */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.05 }} />
    </AbsoluteFill>
  );
};
