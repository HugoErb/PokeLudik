import type { FC, ReactNode } from 'react';
import { useScene } from '../engine/SceneContext';
import { impulsion, tween } from './motion';
import { TEXTE } from './theme';

export interface Palier { f: number; valeur: number }

/** Valeur affichée : compte jusqu'au palier atteint, en `duree` images. */
export function valeurA(f: number, paliers: Palier[], duree = 9): number {
  return paliers.reduce((valeur, p, i) => (i === 0 ? p.valeur : valeur + tween(f, p.f, duree) * (p.valeur - paliers[i - 1].valeur)), 0);
}

interface Props { paliers: Palier[]; avant?: string; apres?: ReactNode; legende?: ReactNode; format?: (n: number) => string; debut?: number; /** Réduit un nombre long */ echelle?: number }

/** Grand chiffre de la colonne de texte. Il rebondit à chaque palier. */
export const Chiffre: FC<Props> = ({ paliers, avant = '', apres, legende, format = n => String(Math.round(n)), debut = 6, echelle = 1 }) => {
  const { f } = useScene();
  const coup = Math.max(0, ...paliers.slice(1).map(p => impulsion(f, p.f + 1, 2, 8)));
  const entre = tween(f, debut, 12);
  return (
    <div style={{ opacity: entre, transform: `translateY(${(1 - entre) * 40}px)` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, transform: `scale(${1 + coup * 0.09})`, transformOrigin: '0 80%' }}>
        <span style={{ fontSize: TEXTE.chiffre * echelle, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.055em', fontVariantNumeric: 'tabular-nums' }}>
          {avant}{format(valeurA(f, paliers))}
        </span>
        {apres && <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', color: 'white', whiteSpace: 'nowrap' }}>{apres}</span>}
      </div>
      {legende && <div style={{ fontSize: 40, fontWeight: 600, color: '#94a3b8', marginTop: 22, whiteSpace: 'nowrap' }}>{legende}</div>}
    </div>
  );
};
