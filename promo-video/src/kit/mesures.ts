import { useLayoutEffect, useState, type RefObject } from 'react';
import { LARGEUR } from './theme';

export interface Boite { x: number; y: number; largeur: number; hauteur: number }

/**
 * Mesure dans la page le centre et la taille des éléments `data-cible`, en pixels de la vidéo.
 * Refait à chaque image : les positions suivent le contenu, aucune n'est à recalculer à la main.
 */
export function useMesures(racine: RefObject<HTMLElement | null>, cibles: string[]): Record<string, Boite | undefined> {
  const [boites, setBoites] = useState<Record<string, Boite>>({});
  useLayoutEffect(() => {
    const cadre = racine.current?.getBoundingClientRect();
    const scene = racine.current?.parentElement;
    if (!cadre?.width || !scene) return;
    const k = LARGEUR / cadre.width;
    const arrondi = (n: number) => Math.round(n * 10) / 10;
    const mesures: Record<string, Boite> = {};
    for (const cible of cibles) {
      const r = scene.querySelector(`[data-cible="${cible}"]`)?.getBoundingClientRect();
      if (r) {
        mesures[cible] = {
          x: arrondi((r.left + r.width / 2 - cadre.left) * k), y: arrondi((r.top + r.height / 2 - cadre.top) * k),
          largeur: arrondi(r.width * k), hauteur: arrondi(r.height * k),
        };
      }
    }
    if (JSON.stringify(mesures) !== JSON.stringify(boites)) setBoites(mesures);
  });
  return boites;
}
