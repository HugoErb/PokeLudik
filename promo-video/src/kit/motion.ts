import { Easing, interpolate, spring } from 'remotion';
import { FPS } from './theme';

/** Courbes de l'application (styles.css, animations.ts), plus une courbe symétrique pour les trajets. */
export const COURBE = {
  sortie: Easing.bezier(0.22, 1, 0.36, 1),
  entree: Easing.bezier(0.4, 0, 1, 1),
  trajet: Easing.bezier(0.65, 0, 0.35, 1),
  rebond: Easing.bezier(0.34, 1.56, 0.64, 1),
  lineaire: Easing.linear,
};

/** Images que met une scène à s'effacer : l'écran sortant a disparu quand le suivant prend sa place. */
export const SORTIE = 5;

/** Valeur qui va de `de` à `a` pendant `duree` images à partir de `debut`. */
export const tween = (
  f: number, debut: number, duree: number, de = 0, a = 1, courbe: (t: number) => number = COURBE.sortie,
): number => interpolate(f, [debut, debut + duree], [de, a], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: courbe,
});

/** Ressort de 0 à 1. */
export const ressort = (f: number, debut: number, damping = 14, stiffness = 190): number =>
  spring({ frame: f - debut, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

/** Impulsion 0 → 1 → 0 centrée sur `centre`. */
export const impulsion = (f: number, centre: number, avant = 3, apres = 7): number =>
  interpolate(f, [centre - avant, centre, centre + apres], [0, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
