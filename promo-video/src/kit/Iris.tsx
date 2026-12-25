import type { FC, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { COURBE } from './motion';
import { ACCENTS, HAUTEUR, LARGEUR } from './theme';

/** Transition de repli, sans Pokémon à transmettre : la scène s'ouvre comme une Poké Ball. */
export const Iris: FC<{ t: number; fond: ReactNode; children: ReactNode }> = ({ t, fond, children }) => {
  const rayon = COURBE.trajet(t) * Math.hypot(LARGEUR, HAUTEUR) * 0.52;
  const cercle = (r: number, trait: number, couleur: string) => (
    <div style={{
      position: 'absolute', left: LARGEUR / 2 - r, top: HAUTEUR / 2 - r, width: r * 2, height: r * 2,
      borderRadius: '50%', border: `${trait}px solid ${couleur}`,
    }} />
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${rayon}px at 50% 50%)` }}>{fond}{children}</AbsoluteFill>
      {t < 1 && <>{cercle(rayon + 26, 26, '#0b1120')}{cercle(rayon + 40, 14, ACCENTS.rose.texte)}</>}
    </AbsoluteFill>
  );
};
