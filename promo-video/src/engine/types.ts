import type { FC } from 'react';
import type { Accent } from '../kit/theme';

/** Place d'un Pokémon à l'écran : centre et côté de son image, `ombre` 1 = silhouette noire. */
export interface Ancre { id: number; x: number; y: number; taille: number; ombre: number }

/** Texte à lire et images (locales à la scène) entre lesquelles il est affiché. */
export interface Lecture { texte: string; de: number; a: number }

export interface DefScene<P> {
  accent: Accent;
  Vue: FC<{ p: P }>;
  /** Durée de référence : les instants passés à `beat` sont écrits pour elle. */
  base: number;
  /** Où le Pokémon transmis par la scène précédente se pose, et d'où il repart. */
  entree?: (p: P) => Ancre;
  sortie?: (p: P) => Ancre;
  /** 'depart' : ouvre la carte de la scène suivante. 'arrivee' : range la scène précédente dans sa carte. */
  cartes?: 'depart' | 'arrivee';
  /** Pokémon affichés, pour télécharger leurs images. */
  pokemon: (p: P) => number[];
  lectures: (p: P, duree: number) => Lecture[];
  /** Erreurs propres aux paramètres de la scène. */
  controle?: (p: P) => string[];
}

export type Transition = 'aucune' | 'relais' | 'ouverture' | 'fermeture' | 'iris';
