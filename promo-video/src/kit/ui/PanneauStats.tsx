import type { FC } from 'react';
import { largeurStat, STATS, type Pokemon, type StatKey } from '../data';
import { impulsion, tween } from '../motion';
import { Icone } from '../Icone';

export interface Choix { stat: StatKey; valeur: number }

interface Props {
  f: number; moi: boolean; choix: Choix[]; total: number;
  /** Image de révélation de la manche en cours, qui concerne le dernier choix. */
  revele: number; enAttente?: StatKey; survol?: StatKey; pokemon: Pokemon; apercu: number;
}

/** Colonne « Mon Pokémon » ou « Adversaire » de stat-duel.component.html. */
export const PanneauStats: FC<Props> = ({ f, moi, choix, total, revele, enAttente, survol, pokemon, apercu }) => {
  const visibles = f >= revele ? choix : choix.slice(0, -1);
  const dernier = choix[choix.length - 1].stat;
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[17px] font-bold uppercase tracking-widest text-slate-300">{moi ? 'Mon Pokémon' : 'Adversaire'}</p>
        <div className="flex items-center gap-1">
          {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className={`h-2.5 w-2.5 rounded-full ${i < visibles.length ? (moi ? 'bg-yellow-400' : 'bg-blue-400') : 'bg-slate-700'}`} />)}
          <span className="ml-1 text-sm text-slate-400">{visibles.length}/6</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        {STATS.map(s => {
          const pris = visibles.find(c => c.stat === s.key);
          const neuf = pris && s.key === dernier;
          const t = neuf ? tween(f, revele, 14) : 1;
          const etat = neuf ? (moi ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-blue-500/30 bg-blue-500/5') : survol === s.key ? 'border-white/20 bg-slate-700/40' : 'border-transparent';
          return (
            <div key={s.key} data-cible={moi ? `stat-${s.key}` : undefined} className={`flex items-center gap-2 rounded-xl border px-2 py-2 ${etat}`}>
              <span className={`w-14 shrink-0 text-right text-[17px] font-black uppercase ${pris || moi ? s.texte : 'text-slate-600'}`}>{s.label}</span>
              <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-700/80">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white/20" style={{ width: `${largeurStat(pokemon.stats[s.key]) * apercu}%` }} />
                {pris && <div className={`absolute inset-y-0 left-0 rounded-full ${s.fond}`} style={{ width: `${largeurStat(pris.valeur) * t}%` }} />}
              </div>
              <span className="flex w-12 shrink-0 justify-end text-xl font-black leading-7 tabular-nums">
                {pris ? <span className={neuf ? s.texte : moi ? 'text-white' : 'text-blue-300'} style={neuf ? { transform: `scale(${1 + impulsion(f, revele + 2, 2, 8) * 0.6})` } : undefined}>{Math.round(pris.valeur * t)}</span>
                  : enAttente === s.key ? <Icone nom="mdi:loading" className="text-xl text-blue-400" style={{ transform: `rotate(${f * 24}deg)` }} />
                    : <span className="text-slate-600">-</span>}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-slate-700/50 pt-2">
        <span className="text-[17px] text-slate-400">Total actuel</span>
        <span className={`text-[42px] font-black leading-none tabular-nums ${moi ? 'text-yellow-400' : 'text-blue-400'}`} style={{ transform: `scale(${1 + impulsion(f, revele + 6, 4, 10) * 0.2})`, transformOrigin: '100% 50%' }}>{total}</span>
      </div>
    </div>
  );
};
