import { useRef, type FC } from 'react';
import { useScene } from '../engine/SceneContext';
import { COURBE, impulsion, lerp, tween } from './motion';
import { useMesures } from './mesures';

/** Étape du curseur : à l'image `f`, il est au centre de l'élément `data-cible={vers}`, ou au point donné. */
export interface Pas { f: number; vers: string | { x: number; y: number }; clic?: boolean; dx?: number; dy?: number }

const POINTE = 'M5.5 3.2 L5.5 20.4 L10 16.2 L12.9 22.6 L15.9 21.3 L13 15 L19.2 14.6 Z';

export const Curseur: FC<{ pas: Pas[]; couleur?: string; trajet?: number; fin?: number }> = ({ pas, couleur = '#ffffff', trajet = 9, fin }) => {
  const { f } = useScene();
  const racine = useRef<HTMLDivElement>(null);
  const boites = useMesures(racine, pas.flatMap(p => (typeof p.vers === 'string' ? [p.vers] : [])));
  const points = pas.map(p => {
    const c = typeof p.vers === 'string' ? boites[p.vers] : p.vers;
    return { x: (c?.x ?? -300) + (p.dx ?? 0), y: (c?.y ?? -300) + (p.dy ?? 0) };
  });

  let x = points[0].x;
  let y = points[0].y;
  for (let i = 1; i < pas.length; i++) {
    const duree = Math.min(trajet, pas[i].f - pas[i - 1].f - 1);
    const t = tween(f, pas[i].f - duree, duree, 0, 1, COURBE.trajet);
    x = lerp(x, points[i].x, t);
    y = lerp(y, points[i].y, t);
  }
  const appui = Math.max(0, ...pas.filter(p => p.clic).map(p => impulsion(f, p.f, 2, 4)));
  const visible = tween(f, pas[0].f, 4) * (fin === undefined ? 1 : tween(f, fin, 5, 1, 0));

  return (
    <div ref={racine} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {pas.map((p, i) => {
        const onde = p.clic ? tween(f, p.f, 12) : 0;
        if (onde <= 0 || onde >= 1) return null;
        const r = 20 + onde * 70;
        return <div key={i} style={{ position: 'absolute', left: points[i].x - r, top: points[i].y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${7 * (1 - onde)}px solid ${couleur}`, opacity: 1 - onde }} />;
      })}
      <svg viewBox="0 0 24 26" width={78} height={84} style={{ position: 'absolute', left: x - 18, top: y - 10, opacity: visible, transform: `scale(${1 - appui * 0.2})`, transformOrigin: '18px 10px', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.55))' }}>
        <path d={POINTE} fill="white" stroke="#0b1120" strokeWidth={1.5} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Enfoncement d'un bouton cliqué à l'image `clic`. */
export const presse = (f: number, clic: number): { transform?: string } => {
  const t = impulsion(f, clic, 2, 5);
  return t > 0 ? { transform: `scale(${1 - t * 0.06})` } : {};
};
