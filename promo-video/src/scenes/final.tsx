import { useRef, type FC } from 'react';
import type { DefScene } from '../engine/types';
import { useScene } from '../engine/SceneContext';
import { Ball } from '../kit/Ball';
import { LigneMasquee } from '../kit/Colonne';
import { Curseur } from '../kit/Curseur';
import { typo } from '../kit/data';
import { FlouDeMouvement } from '../kit/FlouDeMouvement';
import { useMesures } from '../kit/mesures';
import { MODES } from '../kit/modes';
import { COURBE, impulsion, lerp, ressort, tween } from '../kit/motion';
import { BALL, LARGEUR, MARGE } from '../kit/theme';
import { CarteMode, placeCarte } from '../kit/ui/Accueil';

export interface FinalParams {
  scene: 'final'; duree: number;
  /** Slogan en deux lignes, la seconde en dégradé. */
  slogan: [string, string];
  nom: string;
  appel: string;
}

const Vue: FC<{ p: FinalParams }> = ({ p }) => {
  const { f, duree, beat, precedee, voisines } = useScene();
  const racine = useRef<HTMLDivElement>(null);
  const logo = useMesures(racine, ['logo']).logo ?? { x: 480, y: 460, largeur: 220, hauteur: 220 };
  const aspire = beat(61);
  const lockup = aspire + 7;
  const depart = duree - 11;
  const nait = ressort(f, aspire + 2, 11, 150);
  const glisse = tween(f, lockup, 13, 0, 1, COURBE.trajet) * (1 - tween(f, depart, 11, 0, 1, COURBE.trajet));
  // Les trois secousses d'une capture, puis le déclic.
  const secousse = [16, 25, 34].reduce((s, d, i) => s + impulsion(f, lockup + d, 2, 3) * (i % 2 ? 16 : -16), 0);
  const clic = duree - 14;
  const survol = lockup + 44;

  return (
    <>
      {f < aspire + 8 && (
        <div style={{ position: 'absolute', left: MARGE, top: 74, fontSize: 124, fontWeight: 900, letterSpacing: '-0.055em', lineHeight: 1.04, whiteSpace: 'nowrap' }}>
          {p.slogan.map((ligne, i) => (
            <LigneMasquee key={ligne} entree={(precedee ? -5 : 0) + i * 3} sortie={aspire - 1 + i * 2}>
              <span className={i ? 'bg-gradient-to-r from-rose-300 via-red-400 to-amber-300 bg-clip-text text-transparent' : ''} style={{ paddingRight: '0.08em' }}>{typo(ligne)}</span>
            </LigneMasquee>
          ))}
        </div>
      )}

      {f < aspire + 16 && MODES.map((mode, i) => {
        const carte = placeCarte(mode.scene);
        const entre = mode.scene === voisines.avant ? 1 : tween(f, 1 + i * 1.5, 15, 0, 1, COURBE.rebond);
        const avancee = (d: number) => tween(f + d, aspire + i * 1.1, 10, 0, 1, COURBE.entree);
        const t = avancee(0);
        const [x, y] = [carte.x + carte.largeur / 2, carte.y + carte.hauteur / 2];
        const [dx, dy] = [BALL.x - x, BALL.y - y];
        // Vague de survol, dans l'ordre des modes montrés.
        const vague = f < aspire ? impulsion(f, beat(24) + i * 4, 4, 9) : 0;
        return t < 1 && (
          <FlouDeMouvement key={mode.scene} position={d => ({ x: x + dx * avancee(d), y: y + dy * avancee(d) })}>
            <CarteMode mode={mode} survol={vague} style={{
              opacity: Math.min(1, entre * 1.4) * (1 - t * t * t),
              transform: `translate(${dx * t}px, ${dy * t + (1 - entre) * 240 - vague * 10}px) rotate(${t * 40}deg) scale(${(0.9 + 0.1 * entre) * (1 - 0.94 * t) + vague * 0.025})`,
            }} />
          </FlouDeMouvement>
        );
      })}

      {[0, 5].map(retard => {
        const onde = tween(f, aspire + 12 + retard, 20);
        const r = 130 + onde * 620;
        return onde > 0 && onde < 1 && <div key={retard} style={{ position: 'absolute', left: BALL.x - r, top: BALL.y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${16 * (1 - onde)}px solid #fb7185`, opacity: 1 - onde }} />;
      })}

      <div style={{ position: 'absolute', left: 0, top: 318, width: LARGEUR, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
        <div data-cible="logo" style={{ width: 236, height: 236, flexShrink: 0 }} />
        <div style={{ fontSize: 216, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
          {f >= lockup && (
            <span style={{ display: 'block', overflow: 'hidden', padding: '0 0.06em 0.05em 0', opacity: 1 }}>
              <span style={{ display: 'flex' }}>
                {[...p.nom].map((lettre, i) => {
                  const t = tween(f, lockup + 3 + i * 1.1, 13) * (1 - tween(f, depart - 3 + i * 0.5, 7, 0, 1, COURBE.entree));
                  // Un reflet parcourt le nom, lettre après lettre.
                  const reflet = impulsion(f, lockup + 37 + i * 1.6, 3, 6);
                  return <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 135 - reflet * 6}%)`, color: `rgb(255,${255 - reflet * 142},${255 - reflet * 122})` }}>{lettre}</span>;
                })}
              </span>
            </span>
          )}
          {f < lockup && <span style={{ visibility: 'hidden' }}>{p.nom}</span>}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 660, width: LARGEUR, display: 'flex', justifyContent: 'center' }}>
        <div data-cible="appel" className="rounded-[34px] bg-gradient-to-r from-rose-500 to-red-500 font-black text-white" style={{
          padding: '30px 68px', fontSize: 68, letterSpacing: '-0.03em', lineHeight: 1.1, boxShadow: '0 24px 70px rgba(225,29,72,0.45)',
          opacity: tween(f, lockup + 11, 6) * (1 - tween(f, depart - 1, 6)),
          transform: `translateY(${(1 - ressort(f, lockup + 11, 12, 170)) * 90}px) scale(${(1 + 0.05 * tween(f, survol - 3, 8) - 0.09 * impulsion(f, clic, 2, 4)) * (1 - 0.2 * tween(f, depart - 1, 6))})`,
        }}>{typo(p.appel)}</div>
      </div>

      <div ref={racine} style={{ position: 'absolute', inset: 0 }}>
        {nait > 0 && <Ball x={lerp(BALL.x, logo.x, glisse)} y={lerp(BALL.y, logo.y, glisse)} taille={lerp(BALL.taille * nait, logo.largeur * 0.7, glisse)}
          rotation={secousse + (1 - nait) * -220 - 360 * tween(f, lockup, 13, 0, 1, COURBE.trajet) + 360 * tween(f, depart, 11, 0, 1, COURBE.trajet)} boite={glisse * glisse} halo={lerp(1, 0.7, glisse)} />}
      </div>
      <Curseur couleur="#ffffff" trajet={16} fin={depart} pas={[{ f: lockup + 22, vers: { x: 1560, y: 1140 } }, { f: survol, vers: 'appel', dx: 190, dy: 26 }, { f: clic, vers: 'appel', clic: true, dx: 170, dy: 22 }]} />
    </>
  );
};

export const final: DefScene<FinalParams> = {
  accent: 'accueil', base: 156, Vue, cartes: 'arrivee',
  pokemon: () => [],
  lectures: (p, duree) => [
    { texte: p.slogan.join(' '), de: -1, a: duree - 95 },
    { texte: `${p.nom} ${p.appel}`, de: duree - 85, a: duree - 11 },
  ],
};
