import type { FC } from 'react';
import { Img } from 'remotion';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Bandeau } from '../kit/Bandeau';
import { Chiffre } from '../kit/Chiffre';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur, presse } from '../kit/Curseur';
import { POKEDEX, poke } from '../kit/data';
import { Icone } from '../kit/Icone';
import { ressort, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { Sprite, urlSprite } from '../kit/Sprite';

export interface SilhouetteParams {
  scene: 'silhouette'; duree: number; phrase: string;
  pokemon: string;
  /** Début du nom tapé au clavier, avant de choisir la suggestion. */
  saisie: string;
}

const ZOOM = 1.7;
const PANNEAU = { x: 880, y: 172, largeur: 944 };
const IMAGE = { x: PANNEAU.x + (21 + 128) * ZOOM, y: PANNEAU.y + (21 + 128) * ZOOM, taille: 256 * ZOOM };
/** Points d'une manche (who-that-pokemon-utils.ts) : 5, moins 1 par indice révélé. */
const POINTS = 5;

const Vue: FC<{ p: SilhouetteParams }> = ({ p }) => {
  const { f, beat, arrive, parti } = useScene();
  const cible = poke(p.pokemon);
  const [indice, frappe, choix, valide] = [15, 25, 45, 54].map(beat);
  const pasFrappe = (choix - frappe - 6) / p.saisie.length;
  const tape = p.saisie.slice(0, Math.max(0, Math.floor((f - frappe) / pasFrappe) + 1));
  const texte = f >= choix ? cible.name : f >= frappe ? tape : '';
  const suggestions = f >= frappe && f < choix ? POKEDEX.filter(q => q.name.toLowerCase().startsWith(tape.toLowerCase())).slice(0, 2) : [];
  const revele = f >= valide + 1;
  const t = tween(f, indice + 1, 11);
  const joie = revele ? ressort(f, valide + 1, 9, 170) : 0;

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase}>
        <Chiffre avant={revele ? '+' : ''} paliers={[{ f: 0, valeur: POINTS }, { f: indice, valeur: POINTS - 1 }, { f: valide + 1, valeur: POINTS - 1 }]} apres={revele ? 'points' : 'points potentiels'} />
      </Colonne>
      <Panneau {...PANNEAU} zoom={ZOOM}>
        <div className="absolute -top-9 left-1 flex gap-4 text-[17px] font-black uppercase tracking-widest text-slate-400">
          <span>Indices {f >= indice ? 1 : 0} / 3</span>
        </div>
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-700 bg-slate-800 p-5 shadow-xl">
          <div className="flex h-64 items-center gap-3">
            <div className="h-64 w-64 shrink-0 rounded-3xl" style={{ background: `radial-gradient(circle, rgba(34,211,238,${0.2 + joie * 0.25}), transparent 68%)` }} />
            <div className="flex-1" style={{ opacity: t, transform: `translateY(${(1 - t) * -14}px)` }}>
              <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4 text-center font-bold text-slate-200">
                <span className="text-[17px]">Première lettre :</span>
                <span className="block text-[64px] font-black leading-none text-cyan-300">{cible.name[0]}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[15px] font-black">
            <div data-cible="indice" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-200" style={presse(f, indice)}>
              <Icone nom="mdi:lightbulb-on-outline" className="text-lg" /> Révéler un indice
            </div>
            <div className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600/70 bg-slate-700/45 text-slate-300">
              <Icone nom="mdi:skip-next-outline" className="text-lg" /> Passer ce Pokémon
            </div>
          </div>
          <div className="relative flex gap-2 text-[17px]">
            <div data-cible="champ" className={`flex h-12 flex-1 items-center gap-2 rounded-lg border bg-slate-700 px-3 ${f >= frappe - 3 ? 'border-blue-500' : 'border-slate-600'}`}>
              <Icone nom="mdi:magnify" className="text-slate-400" />
              <span className={texte ? 'font-bold text-white' : 'text-slate-400'}>{texte || 'Rechercher un Pokémon...'}</span>
              {f >= frappe && f < choix && <span className="-ml-1.5 h-6 w-0.5 bg-white" />}
            </div>
            <div data-cible="valider" className="flex items-center rounded-lg bg-cyan-600 px-5 font-bold" style={presse(f, valide)}>Valider</div>
            <div data-cible="suggestion" className="absolute left-0 top-[54px] h-10 w-[400px]" />
            {suggestions.length > 0 && (
              <div className="absolute left-0 top-[54px] w-[400px] overflow-hidden rounded-xl border border-slate-600 bg-slate-800 shadow-2xl">
                {suggestions.map((s, i) => (
                  <div key={s.id} className={`px-4 py-2 font-bold ${i === 0 ? 'bg-cyan-500/15 text-cyan-100' : 'text-slate-200'}`}>{s.name}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Panneau>
      {revele && [0, 1].map(i => {
        const onde = tween(f, valide + 1 + i * 3, 16);
        const r = 150 + onde * 260;
        return onde < 1 && <div key={i} style={{ position: 'absolute', left: IMAGE.x - r, top: IMAGE.y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${12 * (1 - onde)}px solid #67e8f9`, opacity: 1 - onde }} />;
      })}
      {arrive && !parti && (
        <Sprite id={cible.id} {...IMAGE} ombre={revele ? 0 : 1} eclat={revele ? 1.6 * (1 - tween(f, valide + 1, 9)) : 0} echelle={revele ? 0.88 + 0.12 * joie : 1} />
      )}
      <Bandeau debut={valide + 4}>
        <div className="flex items-center gap-4 rounded-2xl border border-green-500/60 bg-slate-800 px-5 py-3 shadow-2xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-green-500/30 bg-green-500/15"><Img src={urlSprite(cible.id)} className="h-10 w-10 object-contain" /></div>
          <div>
            <p className="text-[17px] font-black uppercase tracking-widest text-green-300">Bonne réponse</p>
            <p className="text-[19px] font-bold text-white">{cible.name}</p>
          </div>
        </div>
      </Bandeau>
      <Curseur couleur="#67e8f9" fin={valide + 6} pas={[
        { f: 4, vers: { x: 1500, y: 1140 } }, { f: indice, vers: 'indice', clic: true },
        { f: frappe - 2, vers: 'champ', dx: 160 }, { f: choix, vers: 'suggestion', clic: true }, { f: valide, vers: 'valider', clic: true },
      ]} />
    </>
  );
};

export const silhouette: DefScene<SilhouetteParams> = {
  accent: 'cyan', base: 80, Vue,
  entree: p => ({ id: poke(p.pokemon).id, ...IMAGE, ombre: 1 }),
  sortie: p => ({ id: poke(p.pokemon).id, ...IMAGE, ombre: 0 }),
  pokemon: p => [poke(p.pokemon).id],
  lectures: (p, duree) => lectureColonne("Who's That Pokémon ?", p.phrase, duree),
  controle: p => (poke(p.pokemon).name.toLowerCase().startsWith(p.saisie.toLowerCase()) ? [] : [`« ${p.saisie} » n'est pas le début de « ${p.pokemon} »`]),
};
