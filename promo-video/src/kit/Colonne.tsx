import type { CSSProperties, FC, ReactNode } from 'react';
import { useScene } from '../engine/SceneContext';
import { typo } from './data';
import { Icone } from './Icone';
import { modeDe } from './modes';
import { COURBE, ressort, SORTIE, tween } from './motion';
import { ACCENTS, HAUTEUR, MARGE, TEXTE } from './theme';

/** Images où le titre et la phrase sont lisibles, pour le contrôle du temps de lecture. */
export const lectureColonne = (titre: string, phrase: string, duree: number) =>
  [{ texte: `${titre} ${phrase}`, de: 2, a: duree - 5 }];

/** Ligne qui monte derrière un masque à l'entrée et repart vers le haut à la sortie. */
export const LigneMasquee: FC<{ entree: number; sortie?: number; style?: CSSProperties; children: ReactNode }> = ({ entree, sortie, style, children }) => {
  const { f } = useScene();
  const monte = tween(f, entree, 15, 112, 0);
  const part = sortie === undefined ? 0 : tween(f, sortie, 7, 0, -145, COURBE.entree);
  return (
    <span style={{ display: 'block', overflow: 'hidden', padding: '0.14em 0.06em 0.2em', margin: '-0.14em -0.06em -0.2em', ...style }}>
      <span style={{ display: 'block', transform: `translateY(${monte + part}%) rotate(${(monte / 112) * 3}deg)`, transformOrigin: '0 100%' }}>{children}</span>
    </span>
  );
};

/** Phrase dont les mots arrivent l'un après l'autre. */
export const Mots: FC<{ texte: string; debut: number; pas?: number }> = ({ texte, debut, pas = 1.6 }) => {
  const { f } = useScene();
  return (
    <>
      {typo(texte).split(' ').map((mot, i) => {
        const t = tween(f, debut + i * pas, 11);
        return <span key={i}><span style={{ display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 26}px)` }}>{mot}</span> </span>;
      })}
    </>
  );
};

interface Props { scene: string; phrase: string; large?: boolean; children?: ReactNode }

/** Bloc de texte d'un mode : icône, nom, phrase, puis un chiffre clé. `large` : en bandeau au-dessus de l'interface. */
export const Colonne: FC<Props> = ({ scene, phrase, large, children }) => {
  const { f, duree, precedee, suivie } = useScene();
  const mode = modeDe(scene);
  if (!mode) throw new Error(`Mode inconnu : ${scene}`);
  const debut = precedee ? -1 : 2;
  const sortie = suivie ? duree - 7 : undefined;
  const efface = suivie ? tween(f, duree - 7, SORTIE, 1, 0, COURBE.lineaire) : 1;
  const lignes = large ? [mode.titre.join(' ')] : mode.titre;
  const couleur = ACCENTS[mode.accent].texte;

  return (
    <div style={large
      ? { position: 'absolute', left: MARGE, top: 80, right: MARGE }
      : { position: 'absolute', left: MARGE, top: 0, width: 760, height: HAUTEUR, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: large ? 'row' : 'column', alignItems: large ? 'center' : 'flex-start', gap: large ? 32 : 30 }}>
        <div
          className={`flex items-center justify-center border-2 ${mode.boite}`}
          style={{ width: 104, height: 104, borderRadius: 30, flexShrink: 0, opacity: efface * Math.min(1, ressort(f, debut, 11) * 3), transform: `scale(${ressort(f, debut, 11) * (0.7 + 0.3 * efface)}) rotate(${(1 - ressort(f, debut)) * -35}deg)` }}
        >
          <Icone nom={mode.icone} className={mode.teinte} style={{ fontSize: mode.taille * 2.5 }} />
        </div>
        <h1 style={{ fontSize: large ? TEXTE.titreLarge : TEXTE.titre, fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 1.02, margin: 0, whiteSpace: 'nowrap' }}>
          {lignes.map((ligne, i) => (
            <LigneMasquee key={ligne} entree={debut + 1 + i * 2} sortie={sortie === undefined ? undefined : sortie + i}>{typo(ligne)}</LigneMasquee>
          ))}
        </h1>
      </div>
      <p style={{
        fontSize: TEXTE.phrase, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.18, color: '#cbd5e1',
        margin: large ? '22px 0 0' : '28px 0 0', opacity: efface, transform: `translateY(${(1 - efface) * -30}px)`,
      }}>
        <Mots texte={phrase} debut={debut + 5} />
      </p>
      <div style={{ opacity: efface, color: couleur, ...(large ? { position: 'absolute', right: 0, top: 0 } : { marginTop: 40, height: 230 }) }}>{children}</div>
    </div>
  );
};
