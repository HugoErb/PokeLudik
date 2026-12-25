import type { Fiche } from '../scenes';
import { FPS } from '../kit/theme';
import { planifier, vitesseDe } from './timeline';

/** Pokémon affichés par une vidéo : leurs images sont téléchargées par scripts/assets.mjs. */
export const spritesDe = (video: Fiche): number[] =>
  [...new Set(planifier(video).flatMap(e => e.def.pokemon(e.fiche)))].sort((a, b) => a - b);

/** Temps minimal pour lire un texte : 0,3 s, plus 0,25 s par mot. */
export const tempsDeLecture = (texte: string): number =>
  0.3 + 0.25 * texte.split(/\s+/).filter(mot => /[\p{L}\p{N}]/u.test(mot)).length;

/** Erreurs d'une fiche : paramètres invalides, textes affichés trop peu de temps. */
export function verifier(video: Fiche): string[] {
  return planifier(video).flatMap(({ fiche, def }) => {
    const ou = `${video.id} / ${fiche.scene}`;
    try {
      def.pokemon(fiche); // Lève une erreur si un nom est inconnu.
      const lectures = def.lectures(fiche, fiche.duree).flatMap(({ texte, de, a }) => {
        const [affiche, requis] = [(a - de) / (FPS * vitesseDe(video)), tempsDeLecture(texte)];
        return affiche + 0.01 >= requis ? [] : [`${ou} : « ${texte} » affiché ${affiche.toFixed(2)} s, il faut ${requis.toFixed(2)} s`];
      });
      return [...(def.controle?.(fiche) ?? []).map(e => `${ou} : ${e}`), ...lectures];
    } catch (e) {
      return [`${ou} : ${(e as Error).message}`];
    }
  });
}
