import brut from '../../../src/assets/pokemon.json';
import type { Pokemon } from '../../../src/app/models/pokemon.model';
import bornes from '../generated/bounds.json';

export type { Pokemon };
export type StatKey = keyof Pokemon['stats'];

export const POKEDEX = brut as unknown as Pokemon[];

const parNom = new Map(POKEDEX.map(p => [p.name.toLowerCase(), p]));

/** Pokémon par son nom français, tel qu'écrit dans src/assets/pokemon.json. */
export function poke(nom: string): Pokemon {
  const trouve = parNom.get(nom.toLowerCase());
  if (!trouve) throw new Error(`Pokémon inconnu : « ${nom} »`);
  return trouve;
}

export const stade = (p: Pokemon): number => parseInt(p.evolution_stage?.split('/')[0] || '1', 10) || 1;

export interface Bornes { top: number; bottom: number; left: number; right: number; aspect: number }

/** Zone visible de l'image, mesurée par scripts/assets.mjs comme le fait sprite-bounds.ts. */
export const bornesDe = (id: number): Bornes =>
  (bornes as Record<string, Bornes>)[id] ?? { top: 0, bottom: 1, left: 0, right: 1, aspect: 1 };

/** Mêmes libellés et couleurs que STAT_DEFS (stat-duel.component.ts). */
export const STATS: { key: StatKey; label: string; texte: string; fond: string }[] = [
  { key: 'pv', label: 'PV', texte: 'text-green-400', fond: 'bg-green-500' },
  { key: 'attaque', label: 'ATQ', texte: 'text-red-400', fond: 'bg-red-500' },
  { key: 'defense', label: 'DEF', texte: 'text-blue-400', fond: 'bg-blue-500' },
  { key: 'atq_spe', label: 'ATQ S', texte: 'text-purple-400', fond: 'bg-purple-500' },
  { key: 'def_spe', label: 'DEF S', texte: 'text-pink-400', fond: 'bg-pink-500' },
  { key: 'vitesse', label: 'VIT', texte: 'text-yellow-400', fond: 'bg-yellow-500' },
];

export const largeurStat = (valeur: number): number => Math.min(100, Math.round((valeur / 200) * 100));

/** Espaces insécables devant la ponctuation double. */
export const typo = (texte: string): string => texte.replace(/ ([?!:;»₽])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
