import type { FC, ReactNode } from 'react';
import { useScene } from '../engine/SceneContext';
import { COURBE, SORTIE, tween } from './motion';

interface Props { x: number; y: number; largeur: number; hauteur?: number; zoom?: number; retard?: number; depuis?: 'droite' | 'bas'; className?: string; children: ReactNode }

/**
 * Écran de l'application posé dans la vidéo. `largeur` et `hauteur` sont en pixels de la vidéo ;
 * `zoom` agrandit le contenu, écrit aux tailles réelles de l'application.
 */
export const Panneau: FC<Props> = ({ x, y, largeur, hauteur, zoom = 1, retard = 0, depuis = 'droite', className, children }) => {
  const { f, duree, precedee, suivie } = useScene();
  const entre = tween(f, (precedee ? -3 : 0) + retard, 17);
  const sort = suivie ? tween(f, duree - 7, 11, 0, 1, COURBE.entree) : 0;
  const efface = suivie ? tween(f, duree - 7, SORTIE, 1, 0, COURBE.lineaire) : 1;
  const repos = entre === 1 && sort === 0;
  const depart = depuis === 'droite'
    ? `translateX(${(1 - entre) * 420}px) rotateY(${(1 - entre) * -24}deg)`
    : `translateY(${(1 - entre) * 320}px) rotateX(${(1 - entre) * 22}deg)`;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: largeur, height: hauteur,
      opacity: Math.min(1, entre * 1.6) * efface,
      transform: repos ? undefined : `perspective(1900px) ${depart} translateY(${sort * -50}px) scale(${1 - sort * 0.07})`,
    }}>
      <div className={className} style={{ zoom, width: '100%', height: hauteur ? '100%' : undefined }}>{children}</div>
    </div>
  );
};
