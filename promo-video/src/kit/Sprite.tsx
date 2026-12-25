import type { CSSProperties, FC } from 'react';
import { Img, staticFile } from 'remotion';

export const urlSprite = (id: number): string => staticFile(`sprites/${id}.png`);

interface Props {
  id: number;
  /** Centre et côté de l'image, en pixels de la vidéo. */
  x: number;
  y: number;
  taille: number;
  /** 0 = couleurs, 1 = silhouette noire. */
  ombre?: number;
  eclat?: number;
  rotation?: number;
  echelle?: number;
  opacite?: number;
  halo?: string;
}

/** Pokémon placé librement à l'écran. */
export const Sprite: FC<Props> = ({ id, x, y, taille, ombre = 0, eclat = 0, rotation = 0, echelle = 1, opacite = 1, halo }) => {
  const filtres = [
    ombre > 0 ? `brightness(${1 - ombre})` : eclat > 0 ? `brightness(${1 + eclat})` : '',
    halo ?? 'drop-shadow(0 14px 18px rgba(0,0,0,0.35))',
  ];
  const style: CSSProperties = {
    position: 'absolute', left: x - taille / 2, top: y - taille / 2, width: taille, height: taille,
    maxWidth: 'none', objectFit: 'contain', opacity: opacite, filter: filtres.filter(Boolean).join(' '),
    transform: rotation || echelle !== 1 ? `rotate(${rotation}deg) scale(${echelle})` : undefined,
  };
  return <Img src={urlSprite(id)} style={style} />;
};
