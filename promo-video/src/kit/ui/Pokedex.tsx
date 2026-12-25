import type { FC } from 'react';
import { Img, staticFile } from 'remotion';
import { TYPE_COLORS, TYPE_ICON_PATHS } from '../../../../src/app/constants/type-chart';
import type { Pokemon } from '../data';
import { tween } from '../motion';
import { urlSprite } from '../Sprite';

const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const TYPES = Object.keys(TYPE_COLORS);
const ORDRE = ['Normal', 'Feu', 'Eau', 'Électrik', 'Plante', 'Glace', 'Combat', 'Vol', 'Insecte', 'Poison', 'Psy', 'Sol', 'Roche', 'Spectre', 'Dragon', 'Ténèbres', 'Acier', 'Fée'].filter(t => TYPES.includes(t));

export const urlType = (type: string): string => staticFile(`types/${TYPE_ICON_PATHS[type].split('/').pop()}`);

export const PastilleType: FC<{ type: string; actif?: boolean; cible?: string }> = ({ type, actif = true, cible }) => (
  <span data-cible={cible} className={`type-text-outline flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold text-white ring-1 ${actif ? 'ring-white/50' : 'opacity-40 ring-transparent'} ${TYPE_COLORS[type]}`}>
    <Img src={urlType(type)} className="h-[18px] w-[18px] shrink-0 rounded-sm object-contain" style={{ filter: 'drop-shadow(0 0 0.45px #000)' }} />
    {type}
  </span>
);

const Titre: FC<{ children: string; tout?: boolean }> = ({ children, tout }) => (
  <div className="mb-2 flex items-center gap-2">
    <p className="text-xs uppercase tracking-wider text-slate-400">{children}</p>
    {tout && <span className="text-xs text-slate-500">Tout - Aucun</span>}
  </div>
);

export interface Filtre { generation?: number; type?: string; stade?: number }

const bouton = (actif: boolean, couleur: string) =>
  `rounded-lg border text-xs font-bold ${actif ? `${couleur} text-white` : 'border-slate-600 bg-slate-700 text-slate-300'}`;

/** Filtres de pokedex.component.html. Un filtre absent = tout est sélectionné, comme à l'ouverture. */
export const Filtres: FC<{ filtre: Filtre; cible: Required<Filtre> }> = ({ filtre, cible }) => (
  <div className="flex flex-col gap-4">
    <div className="flex gap-8">
      <div>
        <Titre tout>Génération</Titre>
        <div className="flex gap-1">
          {GENERATIONS.map(g => (
            <span key={g} data-cible={g === cible.generation ? 'generation' : undefined} className={`px-2.5 py-1 ${bouton(!filtre.generation || filtre.generation === g, 'border-blue-500 bg-blue-600')}`}>{g}</span>
          ))}
        </div>
      </div>
      <div>
        <Titre>Stade Évo.</Titre>
        <div className="flex gap-1">
          {[1, 2, 3].map(s => (
            <span key={s} data-cible={s === cible.stade ? 'stade' : undefined} className={`px-3 py-1 ${bouton(!filtre.stade || filtre.stade === s, 'border-purple-500 bg-purple-600')}`}>{s}</span>
          ))}
        </div>
      </div>
    </div>
    <div>
      <Titre tout>Type</Titre>
      <div className="flex flex-wrap gap-1">
        {ORDRE.map(t => <PastilleType key={t} type={t} actif={!filtre.type || filtre.type === t} cible={t === cible.type ? 'type' : undefined} />)}
      </div>
    </div>
  </div>
);

interface Grille { f: number; pokemon: Pokemon[]; total: number; depuis: number; defile: number; choisi?: number; cible: number }

/** Résultats du Pokédex : `defile` est en lignes, `depuis` l'image du dernier filtre. */
export const Resultats: FC<Grille> = ({ f, pokemon, total, depuis, defile, choisi, cible }) => (
  <div className="flex min-h-0 flex-1 flex-col gap-2">
    <p className="text-xs text-slate-400">Résultats ({total} Pokémon)</p>
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <div className="absolute inset-x-0 top-0 grid grid-cols-6 gap-2" style={{ transform: `translateY(${-defile * 94}px)` }}>
        {pokemon.map((p, i) => {
          const t = tween(f, depuis + Math.min(i, 17) * 0.35, 8);
          return (
            <div key={p.id} data-cible={p.id === cible ? 'resultat' : undefined}
              className={`flex h-[86px] flex-col items-center gap-1 rounded-xl border-2 p-2 ${choisi === p.id ? 'border-red-500 bg-red-900/40' : 'border-transparent bg-slate-700/60'}`}
              style={{ opacity: t, transform: `scale(${0.7 + 0.3 * t})` }}>
              <Img src={urlSprite(p.id)} className="h-12 w-12 object-contain" />
              <span className="w-full truncate text-center text-xs leading-tight text-slate-300">{p.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
