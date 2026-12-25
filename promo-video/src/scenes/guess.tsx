import type { FC } from 'react';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Chiffre } from '../kit/Chiffre';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur, presse } from '../kit/Curseur';
import { POKEDEX, poke, stade, type Pokemon } from '../kit/data';
import { Icone } from '../kit/Icone';
import { COURBE, ressort, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { Sprite } from '../kit/Sprite';
import { FichePokemon } from '../kit/ui/FichePokemon';
import { Filtres, Resultats, type Filtre } from '../kit/ui/Pokedex';

export interface GuessParams { scene: 'guess'; duree: number; phrase: string; /** Pokémon à trouver */ pokemon: string }

const PANNEAU = { x: 880, y: 96, largeur: 944, hauteur: 888 };
const FENETRE = { x: 992, y: 118, largeur: 720, zoom: 1.7 };
const IMAGE = { x: FENETRE.x + FENETRE.largeur / 2, y: FENETRE.y + 110 * FENETRE.zoom, taille: 160 * FENETRE.zoom };

/** Filtre appliqué à chaque clic, du plus large au plus précis, et nombre de Pokémon restants. */
function etapes(nom: string): { filtre: Filtre; liste: Pokemon[] }[] {
  const p = poke(nom);
  const garde = (f: Filtre) => POKEDEX.filter(q =>
    (!f.generation || q.generation === f.generation) && (!f.type || q.types.includes(f.type)) && (!f.stade || stade(q) === f.stade));
  const generation = p.generation;
  const type = [...p.types].sort((a, b) => garde({ generation, type: a }).length - garde({ generation, type: b }).length)[0];
  return [{}, { generation }, { generation, type }, { generation, type, stade: stade(p) }]
    .map(filtre => ({ filtre, liste: garde(filtre) }));
}

/** Lignes prises dans tout le Pokédex, pour le défilement rapide de l'ouverture. */
const APERCU = Array.from({ length: 11 }, (_, i) => POKEDEX.slice(i * 98, i * 98 + 6)).flat();

const Vue: FC<{ p: GuessParams }> = ({ p }) => {
  const { f, beat, parti } = useScene();
  const cible = poke(p.pokemon);
  const plan = etapes(p.pokemon);
  const clics = [17, 28, 39].map(beat);
  const [ouvre, devine] = [beat(50), beat(63)];
  const n = clics.filter(c => f >= c).length;
  const { filtre, liste } = plan[n];
  const affiches = n === 0 ? APERCU : [cible, ...liste].filter((q, i, l) => l.indexOf(q) === i).sort((a, b) => a.id - b.id).slice(0, Math.max(24, liste.indexOf(cible) + 1));
  const fenetre = f >= ouvre ? ressort(f, ouvre, 13, 210) : 0;
  const voile = tween(f, ouvre, 7);

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase}>
        <Chiffre paliers={[{ f: 0, valeur: POKEDEX.length }, ...clics.map((c, i) => ({ f: c, valeur: plan[i + 1].liste.length }))]} apres="Pokémon" />
      </Colonne>
      <Panneau {...PANNEAU} zoom={1.7}>
        <div className="glass-panel relative flex h-full flex-col gap-4 overflow-hidden rounded-[24px] p-5">
          <Filtres filtre={filtre} cible={{ generation: cible.generation, type: plan[2].filtre.type!, stade: stade(cible) }} />
          <Resultats f={f} pokemon={affiches} total={liste.length} depuis={n === 0 ? -20 : clics[n - 1]}
            defile={n === 0 ? tween(f, -8, clics[0] + 6, 0, 8, COURBE.sortie) : 0} choisi={f >= ouvre ? cible.id : undefined} cible={cible.id} />
          <div className="absolute inset-0 rounded-[24px] bg-slate-900/80" style={{ opacity: voile }} />
        </div>
      </Panneau>
      <Panneau x={FENETRE.x} y={FENETRE.y} largeur={FENETRE.largeur} zoom={FENETRE.zoom}>
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-600 bg-slate-800 p-3 shadow-2xl"
          style={{ opacity: Math.min(1, fenetre * 2), transform: fenetre > 0.999 ? undefined : `translateY(${(1 - fenetre) * 30}px) scale(${0.86 + 0.14 * fenetre})` }}>
          <FichePokemon pokemon={cible} t={tween(f, ouvre + 2, 10)} />
          <div data-cible="deviner" className="flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-[17px] font-bold text-white shadow-lg" style={presse(f, devine)}>
            <Icone nom="mdi:sword-cross" className="text-xl" /> Deviner ce Pokémon
          </div>
        </div>
      </Panneau>
      {fenetre > 0 && !parti && (
        <Sprite id={cible.id} {...IMAGE} echelle={0.6 + 0.4 * fenetre} opacite={Math.min(1, fenetre * 2)} eclat={tween(f, devine, 4) * 0.5 * (1 - tween(f, devine + 4, 6))} />
      )}
      <Curseur couleur="#fb7185" fin={beat(68)} pas={[
        { f: 3, vers: { x: 1500, y: 1140 } },
        { f: clics[0], vers: 'generation', clic: true }, { f: clics[1], vers: 'type', clic: true },
        { f: clics[2], vers: 'stade', clic: true }, { f: ouvre, vers: 'resultat', clic: true },
        { f: devine, vers: 'deviner', clic: true },
      ]} />
    </>
  );
};

export const guess: DefScene<GuessParams> = {
  accent: 'rose', base: 80, Vue,
  sortie: p => ({ id: poke(p.pokemon).id, ...IMAGE, ombre: 0 }),
  pokemon: p => [...APERCU, ...etapes(p.pokemon).slice(1).flatMap(e => e.liste.slice(0, 24)), poke(p.pokemon)].map(q => q.id),
  lectures: (p, duree) => lectureColonne('Guess my Pokémon', p.phrase, duree),
};
