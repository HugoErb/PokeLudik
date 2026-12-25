import type { CSSProperties, FC } from 'react';
import { Img } from 'remotion';
import { formatMeters, metersToSlider, roundToCm, SIZE_UP_SLIDER_STEPS, sizeUpErrorFactor, sizeUpPoints } from '../../../src/app/utils/size-up-utils';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Chiffre } from '../kit/Chiffre';
import { Colonne, lectureColonne } from '../kit/Colonne';
import { Curseur, presse } from '../kit/Curseur';
import { poke } from '../kit/data';
import { Icone } from '../kit/Icone';
import { COURBE, lerp, tween } from '../kit/motion';
import { Panneau } from '../kit/Panneau';
import { urlSprite } from '../kit/Sprite';
import { calculerPlateau, type Rect } from '../kit/ui/plateau';

export interface SizeUpParams {
  scene: 'size-up'; duree: number; phrase: string;
  /** Pokémon de référence, affiché à sa vraie taille. */
  repere: string;
  cible: string;
  /** Taille proposée par le joueur, en mètres. */
  estimation: number;
}

const ZOOM = 1.5;
const PANNEAU = { x: 880, y: 118, largeur: 944 };
const PLATEAU = { largeur: PANNEAU.largeur / ZOOM - 2, hauteur: 366, haut: 45 };

const place = (r: Rect): CSSProperties => ({ position: 'absolute', left: r.left, top: r.top, width: r.width, height: r.height, maxWidth: 'none' });

const Vue: FC<{ p: SizeUpParams }> = ({ p }) => {
  const { f, beat, arrive } = useScene();
  const [repere, cible] = [poke(p.repere), poke(p.cible)];
  const [saisit, lache, valide] = [14, 38, 47].map(beat);
  const revele = valide + 2;
  const avance = tween(f, saisit + 1, lache - saisit - 1, 0, 1, COURBE.trajet);
  // Le glisser du jeu est exponentiel : on interpole en facteur, pas en mètres.
  const estimation = repere.height * Math.pow(p.estimation / repere.height, avance);
  const t = tween(f, revele, 10);
  const l = calculerPlateau(repere, cible, estimation, lerp(estimation, cible.height, t), PLATEAU.largeur, PLATEAU.hauteur);
  const facteur = sizeUpErrorFactor(p.estimation, cible.height);
  const verdict = facteur < 1.005 ? 'Parfait !' : `×${facteur.toFixed(2).replace('.', ',')} ${p.estimation > cible.height ? 'trop grand' : 'trop petit'}`;
  const metres = formatMeters(roundToCm(estimation));

  return (
    <>
      <Colonne scene={p.scene} phrase={p.phrase}>
        {f < revele
          ? <Chiffre echelle={p.estimation >= 10 ? 0.85 : 1} paliers={[{ f: 0, valeur: 0 }]} format={() => `≈ ${metres}`} legende="Ton estimation" />
          : <Chiffre avant="+" paliers={[{ f: revele - 1, valeur: 0 }, { f: revele, valeur: sizeUpPoints(p.estimation, cible.height) }]} apres="points" legende={`Taille réelle : ${formatMeters(cible.height)}`} debut={revele - 6} />}
      </Colonne>
      <Panneau {...PANNEAU} zoom={ZOOM}>
        <p className="mb-3 h-[33px] text-center text-[22px] font-bold text-slate-300">
          Quelle taille fait <b className="font-black text-white">{cible.name}</b> à côté de <b className="font-black text-sky-200">{repere.name}</b> ?
        </p>
        <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800" style={{ height: PLATEAU.hauteur + 2 }}>
          <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px)', backgroundSize: '100% 32px' }} />
          <div className="absolute inset-x-0 bottom-0 border-t-2 border-emerald-400/40 bg-gradient-to-b from-emerald-900/30 to-slate-950/60" style={{ top: l.sol }} />
          <div className="absolute inset-x-0 border-t border-dashed border-slate-500/50" style={{ top: l.repere.box.top }} />
          <div className="absolute border-l-2 border-sky-300/80" style={{ left: l.repere.box.left - 10, top: l.repere.box.top, height: l.repere.box.height }} />
          <span className="absolute -translate-x-1/2 whitespace-nowrap rounded-md bg-sky-500/20 px-2 text-[17px] font-black text-sky-200" style={{ left: l.repere.box.left + l.repere.box.width / 2, top: l.repere.box.top - 31 }}>{formatMeters(repere.height)}</span>
          <Img src={urlSprite(repere.id)} style={place(l.repere.image)} />
          {arrive && <Img src={urlSprite(cible.id)} style={place(l.cible.image)} />}
          {t > 0 && <Img src={urlSprite(cible.id)} style={{ ...place(l.reel.image), opacity: 0.45 * t, filter: 'saturate(0.6)' }} />}
          <div className={`rounded-md border ${f < valide ? 'border-white/30' : 'border-white/10'}`} style={place(l.cible.box)}>
            {f < valide && <span data-cible="poignee" className="absolute -right-3.5 -top-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-500 shadow-lg"><Icone nom="mdi:human-male-height" className="text-sm text-white" /></span>}
          </div>
          {f < revele && f >= saisit && <span className="absolute -translate-x-1/2 whitespace-nowrap rounded-md bg-white/10 px-2 text-[17px] font-black" style={{ left: l.cible.box.left + l.cible.box.width / 2, top: Math.max(2, l.cible.box.top - 31) }}>≈ {metres}</span>}
          {t > 0 && (
            <div className="rounded-md border-2 border-dashed border-emerald-300" style={{ ...place(l.reel.box), opacity: t }}>
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-emerald-500 px-2.5 py-0.5 text-[17px] font-black text-slate-950">Réel : {formatMeters(cible.height)}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-2 text-center text-[19px] font-black" style={{ top: l.sol + 4 }}>
            <p className="self-center text-sky-200">{repere.name}</p><p className="self-center">{cible.name}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2" style={{ opacity: f < valide ? 1 : 0.5 }}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-lg font-black">−</span>
          <div className="relative h-2 flex-1 rounded-full bg-slate-600">
            <div className="absolute inset-y-0 left-0 rounded-full bg-emerald-400" style={{ width: `${(metersToSlider(estimation) / SIZE_UP_SLIDER_STEPS) * 100}%` }} />
            <div className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400" style={{ left: `${(metersToSlider(estimation) / SIZE_UP_SLIDER_STEPS) * 100}%` }} />
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-lg font-black">+</span>
        </div>
        <div className="relative mt-3 h-[70px]">
          <div data-cible="valider" className="flex h-14 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-green-500 text-xl font-black text-slate-950" style={{ ...presse(f, valide), opacity: 1 - t }}>
            <Icone nom="mdi:check" className="text-2xl" /> Valider ≈ {metres}
          </div>
          {t > 0 && (
            <div className="absolute inset-0 flex items-center justify-between rounded-2xl border border-emerald-400/25 bg-slate-800 px-5 shadow-xl" style={{ opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}>
              <div>
                <p className="text-[15px] font-black uppercase tracking-[0.16em] text-emerald-300">{verdict}</p>
                <p className="text-[17px] text-slate-300">{cible.name} mesure <b className="font-black text-white">{formatMeters(cible.height)}</b></p>
              </div>
              <span className="rounded-xl bg-emerald-500/15 px-3 py-1 text-[32px] font-black text-emerald-300">+{sizeUpPoints(p.estimation, cible.height)}</span>
            </div>
          )}
        </div>
      </Panneau>
      <Curseur couleur="#6ee7b7" fin={valide + 7} pas={[
        { f: 5, vers: { x: 1760, y: 1140 } }, { f: saisit, vers: 'poignee', clic: true, dx: 6, dy: 6 },
        { f: lache, vers: 'poignee', dx: 6, dy: 6 }, { f: valide, vers: 'valider', clic: true, dx: 60 },
      ]} trajet={9} />
    </>
  );
};

export const sizeUp: DefScene<SizeUpParams> = {
  accent: 'emeraude', base: 80, Vue,
  entree: p => {
    const [repere, cible] = [poke(p.repere), poke(p.cible)];
    const { image } = calculerPlateau(repere, cible, repere.height, null, PLATEAU.largeur, PLATEAU.hauteur).cible;
    return {
      id: cible.id, ombre: 0, taille: image.width * ZOOM,
      x: PANNEAU.x + (1 + image.left + image.width / 2) * ZOOM,
      y: PANNEAU.y + (PLATEAU.haut + 1 + image.top + image.height / 2) * ZOOM,
    };
  },
  pokemon: p => [poke(p.repere).id, poke(p.cible).id],
  lectures: (p, duree) => lectureColonne('Size It Up', p.phrase, duree),
  controle: p => (p.repere === p.cible ? ['le repère et la cible doivent être différents'] : []),
};
