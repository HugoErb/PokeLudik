import type { Fiche, SceneFiche } from '../scenes';
import { SCENES } from '../scenes';
import type { DefScene, Transition } from './types';

/** Une transition dure de AVANT images avant la coupe à APRES images après. */
export const AVANT = 7;
export const APRES = 8;

export interface Etape {
  fiche: SceneFiche;
  def: DefScene<SceneFiche>;
  debut: number;
  fin: number;
  entree: Transition;
  sortie: Transition;
}

export const defDe = (fiche: SceneFiche): DefScene<SceneFiche> =>
  SCENES[fiche.scene] as unknown as DefScene<SceneFiche>;

export const vitesseDe = (video: Fiche): number => video.vitesse ?? 1;

/** Durée de la vidéo rendue, en images. */
export const dureeDe = (video: Fiche): number =>
  Math.round(video.scenes.reduce((total, s) => total + s.duree, 0) / vitesseDe(video));

/** Instant du montage montré par une image rendue. L'arrondi garde exactes les coupes, placées sur des entiers. */
export const instantDe = (video: Fiche, image: number): number => Math.round(image * vitesseDe(video) * 1e3) / 1e3;

/** Première image rendue à partir d'un instant du montage. */
export const imageDe = (video: Fiche, instant: number): number => Math.ceil(instant / vitesseDe(video) - 1e-6);

function transition(a: SceneFiche | undefined, b: SceneFiche | undefined): Transition {
  if (!a || !b) return 'aucune';
  const [da, db] = [defDe(a), defDe(b)];
  if (da.cartes === 'depart') return 'ouverture';
  if (db.cartes === 'arrivee') return 'fermeture';
  return da.sortie && db.entree ? 'relais' : 'iris';
}

/** Place les scènes bout à bout, à vitesse normale, et choisit la transition de chaque coupe. */
export function planifier(video: Fiche): Etape[] {
  let debut = 0;
  return video.scenes.map((fiche, i) => {
    const etape: Etape = {
      fiche, def: defDe(fiche), debut, fin: debut + fiche.duree,
      entree: transition(video.scenes[i - 1], fiche),
      sortie: transition(fiche, video.scenes[i + 1]),
    };
    debut = etape.fin;
    return etape;
  });
}
