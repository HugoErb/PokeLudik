import type { CSSProperties, FC } from 'react';
import { ACCENTS, LARGEUR, MARGE } from '../theme';
import { Icone } from '../Icone';
import { MODES, type Mode } from '../modes';
import { typo } from '../data';

const COLONNES = 3;
const ECART = 28;
const HAUT = 366;
const ZOOM = 1.96;
export const CARTE = { largeur: (LARGEUR - 2 * MARGE - (COLONNES - 1) * ECART) / COLONNES, hauteur: 295, rayon: 16 * ZOOM };

/** Place de la carte d'un mode dans la grille de l'accueil. */
export function placeCarte(scene: string): { x: number; y: number; largeur: number; hauteur: number } {
  const i = Math.max(0, MODES.findIndex(m => m.scene === scene));
  return {
    x: MARGE + (i % COLONNES) * (CARTE.largeur + ECART),
    y: HAUT + Math.floor(i / COLONNES) * (CARTE.hauteur + ECART),
    largeur: CARTE.largeur, hauteur: CARTE.hauteur,
  };
}

/** Bouton de mode de home.component.html. `survol` reproduit son état survolé. */
export const CarteMode: FC<{ mode: Mode; survol?: number; style?: CSSProperties }> = ({ mode, survol = 0, style }) => {
  const place = placeCarte(mode.scene);
  return (
    <div data-cible={`carte-${mode.scene}`} style={{ position: 'absolute', left: place.x, top: place.y, width: place.largeur, height: place.hauteur, ...style }}>
      <div className="absolute inset-0 bg-slate-900/70" style={{ borderRadius: CARTE.rayon }} />
      <div
        className={`relative flex h-full w-full flex-col rounded-2xl border p-4 text-left ${mode.carte}`}
        style={{ zoom: ZOOM, boxShadow: '0 12px 30px rgba(0,0,0,0.25)' }}
      >
        <div className={`absolute inset-0 rounded-2xl border ${mode.boite}`} style={{ opacity: survol, borderColor: ACCENTS[mode.accent].texte }} />
        <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl border ${mode.boite}`}>
          <Icone nom={mode.icone} className={mode.teinte} style={{ fontSize: mode.taille + 2 }} />
        </div>
        <span className="whitespace-nowrap text-[23px] font-black leading-tight tracking-[-0.03em] text-white">{typo(mode.titre.join(' '))}</span>
        <span className="mt-1 text-[13.5px] font-medium leading-snug text-slate-300">{mode.description}</span>
      </div>
    </div>
  );
};
