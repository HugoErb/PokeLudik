import type { FC } from 'react';
import { random } from 'remotion';
import { computeStatsScore, getScoreBarColor, getScoreColor } from '../../../src/app/utils/draft-utils';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Chiffre } from '../kit/Chiffre';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur } from '../kit/Curseur';
import { POKEDEX, poke, type Pokemon } from '../kit/data';
import { COURBE, impulsion, lerp, ressort, SORTIE, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { Sprite } from '../kit/Sprite';
import { LARGEUR, MARGE } from '../kit/theme';
import { Place } from '../kit/ui/Place';

export interface TeamBuilderParams {
  scene: 'team-builder'; duree: number; phrase: string;
  /** Les 6 Pokémon gardés : un starter d'abord, un légendaire ou un fabuleux à la fin. */
  equipe: [string, string, string, string, string, string];
}

const ZOOM = 1.5;
const ECART = 28;
const LARGE = (LARGEUR - 2 * MARGE - 5 * ECART) / 6;
const HAUT = { debut: 424, fin: 348 };
/** Ordre dans lequel les places sont choisies ; la première est remplie par le Pokémon transmis. */
const ORDRE = [0, 2, 4, 1, 3, 5];
/** Plage inutilisée : chaque Pokémon du jeu a déjà sa note (computeRating). */
const PLAGE = { min: 0, max: 720 };

const special = (q: Pokemon) => q.category === 'légendaire' || q.category === 'fabuleux';
const image = (i: number, haut: number) => ({ x: MARGE + i * (LARGE + ECART) + LARGE / 2, y: haut + 85 * ZOOM, taille: 128 * ZOOM });

/** Pokémon proposés à chaque tour, avec les règles du jeu : la dernière place est toujours légendaire. */
function propositions(p: TeamBuilderParams): Pokemon[][] {
  const equipe = p.equipe.map(poke);
  const pris = new Set(equipe.map(q => q.id));
  const pioche = (graine: string, garde: (q: Pokemon) => boolean) => {
    const choix = POKEDEX.filter(q => !pris.has(q.id) && garde(q));
    const q = choix[Math.floor(random(graine) * choix.length)];
    pris.add(q.id);
    return q;
  };
  return ORDRE.map((_, tour) => equipe.map((q, place) => {
    const choisie = ORDRE.indexOf(place);
    // La place choisie au tour suivant montre déjà le bon Pokémon.
    return choisie <= tour + 1 ? q : pioche(`${tour}-${place}`, place === 5 ? special : c => c.category === 'classique');
  }));
}

const Vue: FC<{ p: TeamBuilderParams }> = ({ p }) => {
  const { f, beat, arrive, parti } = useScene();
  const equipe = p.equipe.map(poke);
  const tours = propositions(p);
  const clics = [8, 19, 29, 37, 44, 51].map(beat);
  const tour = Math.max(0, clics.filter(c => f >= c).length - 1);
  const haut = lerp(HAUT.debut, HAUT.fin, tween(f, clics[5] + 3, 10, 0, 1, COURBE.trajet));
  const note = computeStatsScore(equipe, PLAGE);
  const paraitre = ressort(f, clics[5] + 4, 11, 170);
  const compte = tween(f, clics[5] + 5, 10) * note;

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase} large>
        <Chiffre paliers={clics.map((c, i) => ({ f: c, valeur: i + 1 }))} apres="/ 6" debut={2} />
      </Colonne>
      {equipe.map((q, i) => {
        const rang = ORDRE.indexOf(i);
        const pris = f >= clics[rang];
        const change = clics[tour];
        const libre = !pris && tour > 0 && tours[tour][i].id !== tours[tour - 1][i].id;
        // leaving puis entering (animations.ts), resserrés.
        const sort = libre ? tween(f, change, 2, 0, 1, COURBE.lineaire) : 1;
        const entre = libre ? tween(f, change + 2 + i * 0.35, 6, 0, 1, COURBE.rebond) : 1;
        const montre = pris ? q : tours[sort < 1 ? tour - 1 : tour][i];
        const visible = sort < 1 ? 1 - sort : Math.min(1, entre);
        const decalage = sort < 1 ? -14 * sort : 22 * (1 - entre);
        const coup = impulsion(f, clics[rang], 1, 7);
        const pos = image(i, haut);
        const transmis = (i === 0 && !arrive) || (i === 5 && parti);
        return (
          <div key={i}>
            <Panneau x={pos.x - LARGE / 2} y={haut} largeur={LARGE} hauteur={400} zoom={ZOOM} depuis="bas" retard={i * 1.2}>
              <div className="absolute inset-0 rounded-2xl border border-slate-700/70 bg-slate-800/40" />
              <div data-cible={`place-${i}`} className="relative h-full" style={coup > 0 ? { transform: `scale(${1 + coup * 0.05})` } : undefined}>
                <Place pokemon={montre} place={i} pris={pris} jauge={tween(f, clics[rang] + 1, 10)} opacite={visible} decalage={decalage} />
              </div>
            </Panneau>
            {!transmis && (
              <Entrant retard={i * 1.2}>
                <Sprite id={montre.id} {...pos} y={pos.y + decalage * ZOOM} opacite={visible} echelle={(1 + coup * 0.14) * (sort < 1 ? 1 - 0.12 * sort : 0.9 + 0.1 * entre)} eclat={coup * 0.5} />
              </Entrant>
            )}
          </div>
        );
      })}
      {paraitre > 0 && (
        <Panneau x={LARGEUR / 2 - 230} y={782} largeur={460} zoom={2}>
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-yellow-500/40 bg-slate-800 px-4 py-3 ring-1 ring-yellow-500/20" style={{ opacity: Math.min(1, paraitre * 2), transform: `scale(${0.5 + 0.5 * paraitre})` }}>
            <span className="text-[13px] font-bold uppercase tracking-wider text-slate-300">Note finale</span>
            <div className="flex items-end gap-0.5">
              <span className={`text-[46px] font-black leading-none tabular-nums ${getScoreColor(compte)}`}>{compte.toFixed(1)}</span>
              <span className="mb-1 text-lg font-bold text-slate-400">/10</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700"><div className={`h-full rounded-full ${getScoreBarColor(compte)}`} style={{ width: `${compte * 10}%` }} /></div>
          </div>
        </Panneau>
      )}
      <Curseur couleur="#d8b4fe" trajet={7} fin={clics[5] + 5} pas={[
        { f: 6, vers: { x: 1000, y: 1140 } },
        ...ORDRE.slice(1).map((place, i) => ({ f: clics[i + 1], vers: `place-${place}`, clic: true, dy: 60 })),
      ]} />
    </>
  );
};

/** Les images suivent l'arrivée des cartes qui les portent. */
const Entrant: FC<{ retard: number; children: React.ReactNode }> = ({ retard, children }) => {
  const { f, duree, precedee, suivie } = useScene();
  const t = tween(f, (precedee ? -3 : 0) + retard, 17);
  const s = suivie ? tween(f, duree - 7, SORTIE, 0, 1, COURBE.lineaire) : 0;
  return <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, t * 1.6) * (1 - s), transform: `translateY(${(1 - t) * 320 - s * 12}px)` }}>{children}</div>;
};

export const teamBuilder: DefScene<TeamBuilderParams> = {
  accent: 'violet', base: 80, Vue,
  entree: p => ({ id: poke(p.equipe[0]).id, ...image(0, HAUT.debut), ombre: 0 }),
  sortie: p => ({ id: poke(p.equipe[5]).id, ...image(5, HAUT.fin), ombre: 0 }),
  pokemon: p => propositions(p).flat().map(q => q.id),
  lectures: (p, duree) => lectureColonne('Team Builder', p.phrase, duree),
  controle: p => [
    ...(poke(p.equipe[0]).category === 'starter' ? [] : [`${p.equipe[0]} n'est pas un starter`]),
    ...(special(poke(p.equipe[5])) ? [] : [`${p.equipe[5]} n'est ni légendaire ni fabuleux`]),
  ],
};
