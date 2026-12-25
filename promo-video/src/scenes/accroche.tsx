import { useRef, type FC } from 'react';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Ball } from '../kit/Ball';
import { Mots } from '../kit/Colonne';
import { Curseur } from '../kit/Curseur';
import { poke, typo } from '../kit/data';
import { useMesures } from '../kit/mesures';
import { MODES } from '../kit/modes';
import { COURBE, lerp, tween } from '../kit/motion';
import { Sprite } from '../kit/Sprite';
import { BALL, LARGEUR, MARGE } from '../kit/theme';
import { CarteMode } from '../kit/ui/Accueil';

export interface AccrocheParams {
  scene: 'accroche'; duree: number;
  /** Question en deux lignes. Elle finit par « ? », dont la Poké Ball devient le point. */
  question: [string, string];
  reponse: string;
  /** Pokémon qui défilent en silhouette. */
  silhouettes: string[];
}

const TAILLE = 172;
const REDUIT = 0.32;

const Vue: FC<{ p: AccrocheParams }> = ({ p }) => {
  const { f, duree, beat, voisines } = useScene();
  const racine = useRef<HTMLDivElement>(null);
  const point = useMesures(racine, ['point']).point ?? { x: BALL.x, y: BALL.y, largeur: 60, hauteur: 60 };
  const [bascule, clic] = [beat(38), beat(81)];
  const r = tween(f, bascule, 9, 0, 1, COURBE.trajet);
  const vol = tween(f, 2, 14, 0, 1, COURBE.trajet);
  const lignes = [p.question[0], p.question[1].replace(/\s*\?$/, '')];
  let rang = 0;

  return (
    <>
      {p.silhouettes.map((nom, i) => {
        const monte = tween(f, 5 + i * 2, 16);
        const descend = tween(f, bascule - 2 + i, 11, 0, 1, COURBE.entree);
        if (descend >= 1) return null;
        return (
          <div key={nom} style={{ position: 'absolute', inset: 0, opacity: monte * (1 - descend) }}>
            <div style={{ position: 'absolute', left: 170 + i * 345 - f * 5, top: 560, width: 460, height: 460, borderRadius: '50%', background: `radial-gradient(circle, ${i % 2 ? 'rgba(34,211,238,0.30)' : 'rgba(244,63,94,0.36)'}, transparent 66%)` }} />
            <Sprite id={poke(nom).id} x={400 + i * 345 - f * 5} y={795 + (1 - monte) * 380 + descend * 420} taille={410} ombre={1} halo="drop-shadow(0 0 2px rgba(251,113,133,0.9))" />
          </div>
        );
      })}

      <div style={{
        position: 'absolute', left: MARGE, top: lerp(136, 70, r), width: LARGEUR, transformOrigin: '0 0', transform: `scale(${lerp(1, REDUIT, r)})`,
        fontSize: TAILLE, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.04, whiteSpace: 'nowrap', color: r > 0 ? `rgba(${lerp(255, 203, r)},${lerp(255, 213, r)},${lerp(255, 225, r)},1)` : 'white',
      }}>
        {lignes.map((ligne, k) => (
          <div key={ligne}>
            {ligne.split(' ').map(mot => {
              const t = tween(f, 3 + rang++ * 2.6, 13);
              return (
                <span key={mot}><span style={{ display: 'inline-block', opacity: Math.min(1, t * 1.5), transform: `translateY(${(1 - t) * 90}px) rotate(${(1 - t) * 6}deg)` }}>{mot}</span> </span>
              );
            })}
            {k === 1 && (
              <span style={{ position: 'relative', display: 'inline-block', padding: '0 0.05em', opacity: tween(f, 13, 4), transform: `scale(${lerp(0.6, 1, tween(f, 13, 12, 0, 1, COURBE.rebond))})`, transformOrigin: '40% 90%' }}>
                {/* Le point d'origine du glyphe est masqué : la Poké Ball le remplace. */}
                <span style={{ display: 'inline-block', clipPath: 'inset(-10% -10% 38% -10%)' }} className="bg-gradient-to-r from-rose-300 to-red-500 bg-clip-text text-transparent">?</span>
                <span data-cible="point" style={{ position: 'absolute', left: '0.2em', top: '0.704em', width: '0.255em', height: '0.255em' }} />
              </span>
            )}
          </div>
        ))}
      </div>

      <div style={{ position: 'absolute', left: MARGE, top: 206, fontSize: 124, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.04, whiteSpace: 'nowrap' }}>
        {f >= bascule && <Mots texte={typo(p.reponse)} debut={bascule + 6} pas={1.4} />}
      </div>

      {MODES.map((mode, i) => {
        const t = tween(f, bascule + 5 + i * 2.2, 15, 0, 1, COURBE.rebond);
        const survol = mode.scene === voisines.apres ? tween(f, clic - 7, 5) : 0;
        return t > 0 && <CarteMode key={mode.scene} mode={mode} survol={survol} style={{ opacity: Math.min(1, t * 1.4), transform: `translateY(${(1 - t) * 260 - survol * 8}px) scale(${0.9 + 0.1 * t + survol * 0.02})` }} />;
      })}

      <div ref={racine} style={{ position: 'absolute', inset: 0 }}>
        <Ball x={lerp(BALL.x, point.x, vol)} y={lerp(BALL.y, point.y, vol) - Math.sin(Math.PI * vol) * 60}
          taille={lerp(BALL.taille * (1 - 0.1 * Math.sin(Math.PI * tween(f, 0, 4, 0, 1, COURBE.lineaire))), point.largeur * 1.12, vol)} rotation={vol * 360} halo={1 - vol * 0.75} />
      </div>
      {voisines.apres && <Curseur couleur="#fb7185" trajet={14} fin={duree - 3} pas={[{ f: beat(62), vers: { x: 1240, y: 1140 } }, { f: clic, vers: `carte-${voisines.apres}`, clic: true, dx: 60, dy: 30 }]} />}
    </>
  );
};

export const accroche: DefScene<AccrocheParams> = {
  accent: 'accueil', base: 90, Vue, cartes: 'depart',
  pokemon: p => p.silhouettes.map(n => poke(n).id),
  lectures: (p, duree) => [
    { texte: p.question.join(' '), de: 3, a: duree },
    { texte: p.reponse, de: (duree * 38) / 90 + 6, a: duree + 1 },
  ],
  controle: p => (p.question[1].endsWith('?') ? [] : ['la question doit finir par « ? »']),
};
