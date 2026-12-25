import type { FC } from 'react';
import type { Pokemon, StatKey } from '../data';
import { largeurStat } from '../data';
import { PastilleType } from './Pokedex';

const BARRES: [StatKey, string, string][] = [
  ['pv', 'PV', 'bg-green-500'], ['attaque', 'ATQ', 'bg-red-500'], ['defense', 'DEF', 'bg-blue-500'],
  ['atq_spe', 'ATQ S', 'bg-purple-500'], ['def_spe', 'DEF S', 'bg-indigo-500'], ['vitesse', 'VIT', 'bg-yellow-400'],
];

/** pokemon-card.component.html, variante fenêtre. L'image est dessinée par la scène : ici, sa place reste vide. */
export const FichePokemon: FC<{ pokemon: Pokemon; t: number }> = ({ pokemon, t }) => (
  <div className="flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-800 p-4">
    <div className="flex flex-col items-center gap-2">
      <div className="h-40 w-40" />
      <div className="text-center">
        <p className="text-xs text-slate-400">#{String(pokemon.id).padStart(3, '0')}</p>
        <h2 className="text-xl font-bold text-white">{pokemon.name}</h2>
      </div>
      <div className="flex justify-center gap-1">{pokemon.types.map(type => <PastilleType key={type} type={type} />)}</div>
    </div>
    <div className="mx-auto flex w-5/6 flex-col gap-1.5">
      {BARRES.map(([cle, label, couleur]) => (
        <div key={cle} className="flex items-center gap-2">
          <span className="w-12 shrink-0 text-right text-xs text-slate-400">{label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-700">
            <div className={`h-full rounded-full ${couleur}`} style={{ width: `${largeurStat(pokemon.stats[cle]) * t}%` }} />
          </div>
          <span className="w-7 shrink-0 text-xs text-slate-300">{pokemon.stats[cle]}</span>
        </div>
      ))}
    </div>
  </div>
);
