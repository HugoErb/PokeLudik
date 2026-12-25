import type { FC, ReactNode } from 'react';
import { useScene } from '../engine/SceneContext';
import { ressort, tween } from './motion';

/** Notification de l'application, en haut à droite. Elle repart avec la scène. */
export const Bandeau: FC<{ debut: number; children: ReactNode }> = ({ debut, children }) => {
  const { f, duree, suivie } = useScene();
  const t = ressort(f, debut, 13, 200);
  if (f < debut) return null;
  const sort = suivie ? tween(f, duree - 9, 6) : 0;
  return (
    <div style={{ position: 'absolute', right: 72, top: 26, zoom: 1.65, opacity: Math.min(1, t * 1.5) * (1 - sort), transform: `translateY(${(1 - t) * -40 - sort * 30}px)` }}>
      {children}
    </div>
  );
};
