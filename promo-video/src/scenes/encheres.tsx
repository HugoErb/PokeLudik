import type { FC } from 'react';
import { Img } from 'remotion';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Bandeau } from '../kit/Bandeau';
import { Chiffre } from '../kit/Chiffre';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur, presse } from '../kit/Curseur';
import { poke } from '../kit/data';
import { FlouDeMouvement } from '../kit/FlouDeMouvement';
import { Icone } from '../kit/Icone';
import { COURBE, impulsion, lerp, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { Sprite, urlSprite } from '../kit/Sprite';
import { PastilleType } from '../kit/ui/Pokedex';

export interface EncheresParams {
  scene: 'encheres'; duree: number; phrase: string; pokemon: string;
  /** Offres successives. La dernière est la nôtre, et les joueurs alternent. */
  mises: number[];
  budget: number;
}

const ZOOM = 1.6;
const SALLE = { x: 880, y: 176, largeur: 600 };
const EQUIPE = { x: 1508, y: 176, largeur: 316, zoom: 1.6 };
const COTE = (EQUIPE.largeur / EQUIPE.zoom - 26 - 8) / 2;
const IMAGE = { x: SALLE.x + SALLE.largeur / 2, y: SALLE.y + 105 * ZOOM, taille: 176 * ZOOM };
const RANGE = { x: EQUIPE.x + (13 + COTE / 2) * EQUIPE.zoom, y: EQUIPE.y + (13 + 74 + COTE / 2) * EQUIPE.zoom, taille: COTE * 0.86 * EQUIPE.zoom };

const Vue: FC<{ p: EncheresParams }> = ({ p }) => {
  const { f, beat, arrive, parti } = useScene();
  const cible = poke(p.pokemon);
  const n = p.mises.length;
  const instants = p.mises.map((_, i) => beat(9 + (i * 31) / Math.max(1, n - 1)));
  const aMoi = (i: number) => (n - 1 - i) % 2 === 0;
  const actuelle = instants.filter(i => f >= i).length - 1;
  const [vendu, range] = [49, 53].map(beat);
  const prix = p.mises[n - 1];
  const envol = tween(f, range + 1, 20, 0, 1, COURBE.lineaire);
  const prochaine = p.mises.find((_, i) => i > actuelle && aMoi(i)) ?? prix;
  const trajet = (d: number) => tween(f + d, range, 12, 0, 1, COURBE.trajet);
  const position = (d: number) => {
    const t = trajet(d);
    return { x: lerp(IMAGE.x, RANGE.x, t), y: lerp(IMAGE.y, RANGE.y, t) - 90 * Math.sin(Math.PI * t) };
  };

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase}>
        <Chiffre paliers={[{ f: 0, valeur: p.budget }, { f: range, valeur: p.budget - prix }]} apres="₽" legende="Ton solde" />
      </Colonne>
      <Panneau {...SALLE} zoom={ZOOM}>
        <div className="flex flex-col gap-3 rounded-3xl border border-orange-400/20 bg-gradient-to-b from-slate-900 to-slate-950 p-4 shadow-2xl">
          <div className="flex flex-col items-center">
            <div className="flex h-44 w-44 items-center justify-center text-[110px] text-slate-700" style={{ opacity: tween(f, range + 5, 8) }}><Icone nom="mdi:pokeball" /></div>
            <h1 className="text-[32px] font-black leading-tight tracking-tight">{cible.name}</h1>
            <div className="mt-1.5 flex gap-1.5">{cible.types.map(t => <PastilleType key={t} type={t} />)}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3">
            <div className="mb-3 text-center">
              <p className="text-[13px] font-black uppercase tracking-widest text-slate-400">Meilleure offre</p>
              <p className="text-[46px] font-black leading-tight tabular-nums text-orange-300" style={{ transform: `scale(${1 + Math.max(0, ...instants.map(i => impulsion(f, i + 1, 2, 7))) * 0.22})` }}>
                {actuelle < 0 ? '-' : p.mises[actuelle]}<span className="ml-1 text-2xl">₽</span>
              </p>
              <p className={`text-[17px] font-bold ${actuelle >= 0 && aMoi(actuelle) ? 'text-emerald-300' : 'text-slate-300'}`}>{actuelle < 0 ? '\u00a0' : aMoi(actuelle) ? 'Tu mènes' : 'Adversaire mène'}</p>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-right text-xl font-black tabular-nums">{prochaine}</div>
              <div data-cible="miser" className="flex items-center rounded-xl bg-orange-500 px-6 text-lg font-black text-slate-950" style={instants.reduce((s, i, k) => (aMoi(k) ? { ...s, ...presse(f, i) } : s), {})}>Miser</div>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[15px] font-bold text-slate-300">
              {['+10', '+50', '+100', 'MAX'].map(b => <span key={b} className={`rounded-lg border border-white/10 bg-white/[0.04] py-1.5 ${b === 'MAX' ? 'text-orange-300' : ''}`}>{b}</span>)}
            </div>
          </div>
        </div>
      </Panneau>
      <Panneau x={EQUIPE.x} y={EQUIPE.y} largeur={EQUIPE.largeur} zoom={EQUIPE.zoom} retard={3}>
        <div className="rounded-3xl border border-orange-400/15 bg-slate-900/75 p-3 shadow-xl">
          <div className="mb-3 h-[62px]">
            <p className="text-[17px] font-black uppercase tracking-wider text-orange-300">Ton équipe</p>
            <div className="relative mt-1.5 inline-block rounded-xl bg-emerald-500/10 px-3 py-1 text-lg font-black tabular-nums text-emerald-300">
              {p.budget - Math.round(prix * tween(f, range, 9))} ₽
              {envol > 0 && envol < 1 && <span className="absolute left-full top-0 whitespace-nowrap pl-2 text-xl font-black text-red-400" style={{ opacity: 1 - envol, transform: `translateY(${-6 * envol}px)` }}>−{prix} ₽</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <div key={i} className={`flex items-center justify-center rounded-2xl border bg-slate-950/55 ${i === 0 && f >= range + 10 ? 'border-orange-300' : 'border-white/[0.08]'}`} style={{ height: COTE }}>
                {!(i === 0 && f >= range + 6) && <Icone nom="mdi:pokeball" className="text-3xl text-slate-700" />}
              </div>
            ))}
          </div>
        </div>
      </Panneau>
      {arrive && !parti && (
        <FlouDeMouvement position={position}>
          <Sprite id={cible.id} {...position(0)} taille={lerp(IMAGE.taille, RANGE.taille, trajet(0))}
            echelle={1 + Math.max(0, ...instants.map(i => impulsion(f, i + 1, 2, 7))) * 0.05 + impulsion(f, vendu, 3, 5) * 0.12} />
        </FlouDeMouvement>
      )}
      <Bandeau debut={vendu}>
        <div className="flex items-center gap-3 rounded-2xl border border-orange-400/40 bg-slate-900 px-4 py-3 shadow-2xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-orange-400/25 bg-orange-500/15"><Img src={urlSprite(cible.id)} className="h-11 w-11 object-contain" /></div>
          <p className="whitespace-nowrap text-[20px] font-bold text-orange-50">Tu remportes {cible.name} pour {prix} ₽.</p>
        </div>
      </Bandeau>
      <Curseur couleur="#fdba74" fin={instants[n - 1] + 6} trajet={8} pas={[
        { f: 5, vers: { x: 1420, y: 1140 } }, ...instants.flatMap((i, k) => (aMoi(k) ? [{ f: i, vers: 'miser', clic: true }] : [])),
      ]} />
    </>
  );
};

export const encheres: DefScene<EncheresParams> = {
  accent: 'orange', base: 80, Vue,
  entree: p => ({ id: poke(p.pokemon).id, ...IMAGE, ombre: 0 }),
  sortie: p => ({ id: poke(p.pokemon).id, ...RANGE, ombre: 0 }),
  pokemon: p => [poke(p.pokemon).id],
  lectures: (p, duree) => lectureColonne('Enchères Pokémon', p.phrase, duree),
  controle: p => [
    ...(p.mises.every((m, i) => m >= 10 && m % 10 === 0 && m > (p.mises[i - 1] ?? 0)) ? [] : ['les mises doivent monter, par multiples de 10']),
    ...(p.mises[p.mises.length - 1] <= p.budget ? [] : ['la dernière mise dépasse le budget']),
  ],
};
