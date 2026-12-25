import type { FC } from 'react';
import { Icone } from './Icone';
import { ACCENTS, rgba } from './theme';

/** Poké Ball du logo, placée par son centre. `boite` fait apparaître le carré arrondi de la page de connexion. */
export const Ball: FC<{ x: number; y: number; taille: number; rotation?: number; boite?: number; halo?: number }> = ({ x, y, taille, rotation = 0, boite = 0, halo = 1 }) => (
  <div style={{ position: 'absolute', left: x - taille, top: y - taille, width: taille * 2, height: taille * 2 }}>
    <div style={{ position: 'absolute', inset: -taille * 0.4, borderRadius: '50%', opacity: halo, background: `radial-gradient(circle, ${rgba(ACCENTS.rose.primaire, 0.5)}, transparent 62%)` }} />
    <div style={{
      position: 'absolute', inset: taille * 0.28, borderRadius: taille * 0.38, opacity: boite,
      border: `${taille * 0.02}px solid rgba(251,113,133,0.4)`, background: 'rgba(244,63,94,0.12)',
    }} />
    <div className="flex items-center justify-center text-rose-400" style={{ position: 'absolute', inset: 0, fontSize: taille * 1.09, transform: `rotate(${rotation}deg)` }}>
      <Icone nom="mdi:pokeball" />
    </div>
  </div>
);
