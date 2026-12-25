import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { COURBE, lerp, tween } from '../kit/motion';
import { Sprite } from '../kit/Sprite';
import { FlouDeMouvement } from '../kit/FlouDeMouvement';
import { APRES, AVANT } from './timeline';
import type { Ancre } from './types';

/** Trajet du Pokémon transmis entre deux scènes. Il change d'identité à mi-course, en silhouette. */
export const Vol: FC<{ de: Ancre; vers: Ancre; coupe: number }> = ({ de, vers, coupe }) => {
  const image = useCurrentFrame();
  if (image < coupe - AVANT || image >= coupe + APRES) return null;

  const change = de.id !== vers.id;
  const elan = Math.min(190, Math.hypot(vers.x - de.x, vers.y - de.y) * 0.2);
  const avancee = (d: number) => COURBE.trajet(tween(image + d, coupe - AVANT, AVANT + APRES, 0, 1, COURBE.lineaire));
  const position = (d: number) => {
    const t = avancee(d);
    return { x: lerp(de.x, vers.x, t), y: lerp(de.y, vers.y, t) - elan * Math.sin(Math.PI * t) };
  };

  const t = avancee(0);
  const arc = Math.sin(Math.PI * t);
  const ombre = change
    ? (t < 0.5 ? lerp(de.ombre, 1, Math.min(1, t * 3)) : lerp(1, vers.ombre, Math.max(0, t * 3 - 2)))
    : lerp(de.ombre, vers.ombre, t);
  return (
    <FlouDeMouvement position={position}>
      <Sprite
        id={change && t >= 0.5 ? vers.id : de.id}
        {...position(0)}
        taille={Math.min(475, lerp(de.taille, vers.taille, t) * (1 + 0.16 * arc))}
        ombre={ombre}
        rotation={(vers.x > de.x ? 1 : -1) * 7 * arc}
      />
    </FlouDeMouvement>
  );
};
