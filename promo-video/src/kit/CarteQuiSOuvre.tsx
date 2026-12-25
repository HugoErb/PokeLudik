import type { FC, ReactNode } from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { COURBE, lerp } from './motion';
import { modeDe } from './modes';
import { ACCENTS, HAUTEUR, LARGEUR } from './theme';
import { CARTE, placeCarte } from './ui/Accueil';

/** Une scène vue à travers la carte de son mode : t = 0 dans la carte, t = 1 en plein écran. */
export const CarteQuiSOuvre: FC<{ mode: string; t: number; fond: ReactNode; children: ReactNode }> = ({ mode, t, fond, children }) => {
  const carte = placeCarte(mode);
  const ouverture = COURBE.trajet(t);
  const gauche = lerp(carte.x, 0, ouverture);
  const haut = lerp(carte.y, 0, ouverture);
  const droite = lerp(LARGEUR - carte.x - carte.largeur, 0, ouverture);
  const bas = lerp(HAUTEUR - carte.y - carte.hauteur, 0, ouverture);
  const rayon = lerp(CARTE.rayon, 0, ouverture);
  // Le contenu garde ses proportions et tient dans la carte au départ.
  const largeur = LARGEUR - gauche - droite;
  const echelle = Math.max(largeur / LARGEUR, (HAUTEUR - haut - bas) / HAUTEUR);
  const teinte = ACCENTS[modeDe(mode)?.accent ?? 'accueil'].texte;
  const opacite = interpolate(t, [0, 0.16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: opacite }}>
      <AbsoluteFill style={{ clipPath: `inset(${haut}px ${droite}px ${bas}px ${gauche}px round ${rayon}px)` }}>
        {fond}
        <AbsoluteFill style={t >= 1 ? undefined : {
          transform: `translate(${(gauche + LARGEUR - droite) / 2 - LARGEUR / 2}px, ${(haut + HAUTEUR - bas) / 2 - HAUTEUR / 2}px) scale(${echelle})`,
        }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{
        position: 'absolute', left: gauche, top: haut, right: droite, bottom: bas, borderRadius: rayon,
        border: `3px solid ${teinte}`, opacity: 1 - ouverture, boxShadow: `0 0 70px ${teinte}55`,
      }} />
    </AbsoluteFill>
  );
};
