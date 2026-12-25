import { createContext, useContext } from 'react';
import { APRES, AVANT, type Etape } from './timeline';

export interface Scene {
  /** Image locale : 0 à la coupe d'entrée, `duree` à la coupe de sortie. */
  f: number;
  duree: number;
  /** Convertit un instant écrit pour la durée de référence vers la durée réelle. */
  beat: (instant: number) => number;
  /** Faux tant que le Pokémon transmis est en vol, donc dessiné par le moteur. */
  arrive: boolean;
  parti: boolean;
  /** Vrai si les éléments doivent entrer depuis, ou sortir vers, une scène voisine. */
  precedee: boolean;
  suivie: boolean;
  /** Scènes voisines, pour les cartes de l'accueil. */
  voisines: { avant?: string; apres?: string };
}

const Contexte = createContext<Scene | null>(null);
export const SceneProvider = Contexte.Provider;

export function useScene(): Scene {
  const scene = useContext(Contexte);
  if (!scene) throw new Error('useScene doit être appelé dans une scène');
  return scene;
}

/** Entrée et sortie gardent leur durée ; seul le milieu s'étire. */
export function beatDe(base: number, duree: number): (n: number) => number {
  const [tete, queue] = [12, 12];
  return n => {
    if (n <= tete) return n;
    if (n >= base - queue) return duree - (base - n);
    return tete + ((n - tete) * (duree - tete - queue)) / (base - tete - queue);
  };
}

export const contexteDe = (etape: Etape, image: number, voisines: Scene['voisines']): Scene => {
  const f = image - etape.debut;
  const duree = etape.fin - etape.debut;
  return {
    f, duree, voisines,
    beat: beatDe(etape.def.base, duree),
    arrive: etape.entree !== 'relais' || f >= APRES,
    parti: etape.sortie === 'relais' && f >= duree - AVANT,
    precedee: etape.entree !== 'aucune',
    // Une scène qui se range dans sa carte y va entière : ses éléments ne sortent pas un par un.
    suivie: etape.sortie !== 'aucune' && etape.sortie !== 'fermeture',
  };
};
