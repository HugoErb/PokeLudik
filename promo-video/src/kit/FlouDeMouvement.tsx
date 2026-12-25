import { useId, type FC, type ReactNode } from 'react';

/** Part de l'image pendant laquelle l'obturateur est ouvert. */
const OBTURATEUR = 0.6;

interface Point { x: number; y: number }

/**
 * Étire son contenu dans le sens de son déplacement : un trajet rapide reste fluide à 30 images par seconde.
 * `position` donne le centre du contenu, en pixels de la vidéo, à un décalage donné autour de l'image courante.
 */
export const FlouDeMouvement: FC<{ position: (decalage: number) => Point; children: ReactNode }> = ({ position, children }) => {
  const id = useId();
  const [de, vers, centre] = [position(-OBTURATEUR / 2), position(OBTURATEUR / 2), position(0)];
  const [dx, dy] = [vers.x - de.x, vers.y - de.y];
  // Écart type d'une traînée uniforme de cette longueur.
  const flou = Math.hypot(dx, dy) / Math.sqrt(12);
  if (flou < 0.8) return <>{children}</>;
  const angle = Math.atan2(dy, dx);
  const cadre = { position: 'absolute', inset: 0, transformOrigin: `${centre.x}px ${centre.y}px` } as const;
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${flou} 0`} /></filter>
      </svg>
      <div style={{ ...cadre, transform: `rotate(${angle}rad)`, filter: `url(#${id})` }}>
        <div style={{ ...cadre, transform: `rotate(${-angle}rad)` }}>{children}</div>
      </div>
    </>
  );
};
