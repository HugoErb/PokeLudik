import type { FC } from 'react';
import { getScoreBarColor, getScoreColor } from '../../../../src/app/utils/draft-utils';
import type { Pokemon } from '../data';

const ETIQUETTES: Record<number, [string, string]> = {
  0: ['Starter', 'border-green-700/60 text-green-400'],
  5: ['Légendaire', 'border-yellow-700/60 text-yellow-400'],
};

interface Props { pokemon: Pokemon; place: number; pris: boolean; jauge: number; opacite: number; decalage: number }

/** Une des 6 places de draft.component.html. L'image est dessinée par la scène. */
export const Place: FC<Props> = ({ pokemon, place, pris, jauge, opacite, decalage }) => {
  const note = pokemon.rating ?? 0;
  const etiquette = ETIQUETTES[place];
  return (
    <div className="relative h-full" style={{ opacity: opacite, transform: `translateY(${decalage}px)` }}>
      {etiquette && <span className={`absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-slate-900 px-2.5 py-1 text-[13px] font-bold uppercase leading-none tracking-wider ${etiquette[1]}`}>{etiquette[0]}</span>}
      <div className={`flex h-full flex-col items-center gap-3 rounded-2xl border bg-slate-800 p-5 ${pris ? 'border-yellow-500 ring-2 ring-yellow-500 ring-offset-2 ring-offset-slate-900' : 'border-slate-700'}`}>
        <div className="h-32 w-32 shrink-0" />
        <p className="w-full truncate text-center text-[19px] font-bold leading-tight text-white">{pokemon.name}</p>
        {pris && (
          <div className="mt-auto w-full" style={{ opacity: jauge }}>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">Base stats</span>
              <span className={`text-[17px] font-black ${getScoreColor(note)}`}>{note}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700"><div className={`h-full rounded-full ${getScoreBarColor(note)}`} style={{ width: `${note * 10 * jauge}%` }} /></div>
          </div>
        )}
      </div>
    </div>
  );
};
