import type { FC } from 'react';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur } from '../kit/Curseur';
import { poke, STATS, type StatKey } from '../kit/data';
import { ressort, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { Sprite } from '../kit/Sprite';
import { LARGEUR, MARGE } from '../kit/theme';
import { PanneauStats, type Choix } from '../kit/ui/PanneauStats';

interface Manche { pokemon: string; moi: StatKey; adversaire: StatKey }
export interface DuelStatsParams {
  scene: 'duel-stats'; duree: number; phrase: string;
  /** Manches de la partie : seule la dernière est jouée à l'écran, les autres donnent les totaux de départ. */
  manches: Manche[];
  /** Pokémon de la manche suivante, transmis à la scène d'après. */
  suivant: string;
}

/** Grille 440 / 260 / 440 de l'application, agrandie à la largeur utile. */
const ZOOM = (LARGEUR - 2 * MARGE) / (440 + 260 + 440 + 48);
const HAUT = 366;
const IMAGE = { x: LARGEUR / 2, y: HAUT + 97 * ZOOM, taille: 144 * ZOOM };

const choixDe = (p: DuelStatsParams, joueur: 'moi' | 'adversaire'): Choix[] =>
  p.manches.map(m => ({ stat: m[joueur], valeur: poke(m.pokemon).stats[m[joueur]] }));
const somme = (choix: Choix[]) => choix.reduce((s, c) => s + c.valeur, 0);

const Vue: FC<{ p: DuelStatsParams }> = ({ p }) => {
  const { f, beat, arrive, parti } = useScene();
  const [clic, revele, suite] = [22, 31, 59].map(beat);
  const manche = p.manches[p.manches.length - 1];
  const courant = poke(manche.pokemon);
  const suivant = poke(p.suivant);
  const change = f >= suite;
  const montre = change ? suivant : courant;
  const apparait = change ? ressort(f, suite, 12, 190) : 1;
  const apercu = change ? 1 - tween(f, suite, 6) : tween(f, revele + 2, 14);
  const ouvre = change ? 1 - tween(f, suite, 7) : tween(f, revele, 11);
  const max = Math.max(...Object.values(courant.stats));

  const total = (choix: Choix[]) => {
    const avant = somme(choix.slice(0, -1));
    return Math.round(avant + tween(f, revele + 1, 13) * (somme(choix) - avant));
  };
  const colonne = (joueur: 'moi' | 'adversaire') => {
    const choix = choixDe(p, joueur);
    const moi = joueur === 'moi';
    return <PanneauStats f={f} moi={moi} choix={choix} total={total(choix)} revele={revele} pokemon={courant} apercu={apercu}
      enAttente={moi && f >= clic ? manche.moi : undefined} survol={moi && f >= clic - 3 && f < clic ? manche.moi : undefined} />;
  };

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase} large />
      <Panneau x={MARGE} y={HAUT} largeur={440 * ZOOM} zoom={ZOOM} depuis="bas">{colonne('moi')}</Panneau>
      <Panneau x={LARGEUR - MARGE - 440 * ZOOM} y={HAUT} largeur={440 * ZOOM} zoom={ZOOM} depuis="bas" retard={4}>{colonne('adversaire')}</Panneau>
      <Panneau x={LARGEUR / 2 - 130 * ZOOM} y={HAUT} largeur={260 * ZOOM} zoom={ZOOM} depuis="bas" retard={2}>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-700 bg-slate-800 px-3 py-6">
          <div className="h-36 w-36" />
          <h3 className="text-[28px] font-black leading-tight text-white" style={{ opacity: change ? Math.min(1, apparait) : 1 }}>{montre.name}</h3>
          <div className="w-full overflow-hidden" style={{ height: ouvre * 132, opacity: ouvre }}>
            <div className="grid grid-cols-3 gap-1.5 border-t border-slate-700/50 pt-3">
              {STATS.map(s => (
                <div key={s.key} className={`flex flex-col items-center rounded-xl border py-1 ${courant.stats[s.key] === max ? 'border-yellow-400/70 bg-yellow-500/10' : 'border-slate-800 bg-slate-900/60'}`}>
                  <span className={`text-[13px] font-black ${s.texte}`}>{s.label}</span>
                  <span className="text-[19px] font-black leading-tight">{courant.stats[s.key]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panneau>
      {arrive && !parti && <Sprite id={montre.id} {...IMAGE} echelle={change ? 0.5 + 0.5 * apparait : 1} opacite={Math.min(1, apparait * 1.6)} eclat={change ? 1 - tween(f, suite, 8) : 0} />}
      <Curseur couleur="#facc15" fin={revele + 10} pas={[{ f: 5, vers: { x: 760, y: 1140 } }, { f: clic, vers: `stat-${manche.moi}`, clic: true, dx: 40 }]} trajet={12} />
    </>
  );
};

export const duelStats: DefScene<DuelStatsParams> = {
  accent: 'ambre', base: 80, Vue,
  entree: p => ({ id: poke(p.manches[p.manches.length - 1].pokemon).id, ...IMAGE, ombre: 0 }),
  sortie: p => ({ id: poke(p.suivant).id, ...IMAGE, ombre: 0 }),
  pokemon: p => [poke(p.manches[p.manches.length - 1].pokemon).id, poke(p.suivant).id],
  lectures: (p, duree) => lectureColonne('Duel de Base Stats', p.phrase, duree),
  controle: p => (['moi', 'adversaire'] as const).flatMap(j => {
    const stats = p.manches.map(m => m[j]);
    return new Set(stats).size === stats.length ? [] : [`${j} choisit deux fois la même stat, le jeu l'interdit`];
  }),
};
