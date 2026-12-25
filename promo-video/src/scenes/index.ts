import type { DefScene } from '../engine/types';
import { accroche } from './accroche';
import { duelStats } from './duel-stats';
import { encheres } from './encheres';
import { final } from './final';
import { guess } from './guess';
import { silhouette } from './silhouette';
import { sizeUp } from './size-up';
import { teamBuilder } from './team-builder';

/** Scènes disponibles. Une nouvelle scène = un fichier dans ce dossier et une ligne ici. */
export const SCENES = {
  accroche,
  guess,
  silhouette,
  'team-builder': teamBuilder,
  'duel-stats': duelStats,
  encheres,
  'size-up': sizeUp,
  final,
};

type Params<D> = D extends DefScene<infer P> ? P : never;
export type SceneFiche = { [K in keyof typeof SCENES]: Params<(typeof SCENES)[K]> }[keyof typeof SCENES];

/** Une vidéo : ses scènes, dans l'ordre. `duree` est en images, 30 = 1 s à vitesse normale. */
export interface Fiche {
  id: string;
  /** Vitesse de lecture de toute la vidéo, transitions comprises. 1 par défaut ; 0.5 = deux fois plus lent. */
  vitesse?: number;
  scenes: SceneFiche[];
}
