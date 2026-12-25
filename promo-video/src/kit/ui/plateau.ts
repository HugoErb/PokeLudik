import { bornesDe, type Bornes, type Pokemon } from '../data';

export interface Rect { left: number; top: number; width: number; height: number }
export interface Pose { image: Rect; box: Rect }

const ratio = (b: Bornes) => ((b.right - b.left) / Math.max(0.01, b.bottom - b.top)) * b.aspect;

function poser(b: Bornes, metres: number, echelle: number, centre: number, sol: number): Pose {
  const visible = metres * echelle;
  const hauteur = visible / Math.max(0.01, b.bottom - b.top);
  const largeur = hauteur * b.aspect;
  const boite = visible * ratio(b);
  return {
    image: { left: centre - ((b.left + b.right) / 2) * largeur, top: sol - b.bottom * hauteur, width: largeur, height: hauteur },
    box: { left: centre - boite / 2, top: sol - visible, width: boite, height: visible },
  };
}

/** Même calcul d'échelle que `layout` dans size-up-board.component.ts. */
export function calculerPlateau(repere: Pokemon, cible: Pokemon, estimation: number, reel: number | null, largeur: number, hauteur: number) {
  const [br, bc] = [bornesDe(repere.id), bornesDe(cible.id)];
  const sol = hauteur * 0.84;
  const colonne = largeur * 0.44 * 0.95;
  const plusGrand = Math.max(estimation, reel ?? 0);
  const echelle = Math.min((sol - 34) / Math.max(repere.height, plusGrand), colonne / (repere.height * ratio(br)), colonne / (plusGrand * ratio(bc)));
  return {
    sol,
    repere: poser(br, repere.height, echelle, largeur * 0.27, sol),
    cible: poser(bc, estimation, echelle, largeur * 0.72, sol),
    reel: poser(bc, reel ?? estimation, echelle, largeur * 0.72, sol),
  };
}
