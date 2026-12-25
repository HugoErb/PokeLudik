import type { FC, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Fiche } from '../scenes';
import { CarteQuiSOuvre } from '../kit/CarteQuiSOuvre';
import { Fond } from '../kit/Fond';
import { Iris } from '../kit/Iris';
import { COURBE, tween } from '../kit/motion';
import { contexteDe, SceneProvider } from './SceneContext';
import { Pret } from './Pret';
import { APRES, AVANT, instantDe, planifier, type Etape } from './timeline';
import { Vol } from './Vol';

/** Joue une fiche : enchaîne ses scènes et anime les passages de l'une à l'autre. */
export const Video: FC<{ video: Fiche }> = ({ video }) => <Pret><Montage video={video} /></Pret>;

const Montage: FC<{ video: Fiche }> = ({ video }) => {
  const image = instantDe(video, useCurrentFrame());
  const plan = planifier(video);
  const avancement = (coupe: number) => tween(image, coupe - AVANT, AVANT + APRES, 0, 1, COURBE.lineaire);

  const visible = (e: Etape) =>
    image >= e.debut - (e.entree === 'aucune' ? 0 : AVANT) && image < e.fin + (e.sortie === 'aucune' ? 0 : APRES);
  const courante = Math.max(0, plan.findIndex(e => image < e.fin + (e.sortie === 'aucune' ? 0 : APRES)));
  const suivante = plan[courante + 1];

  const rendre = (e: Etape): ReactNode => {
    const i = plan.indexOf(e);
    const voisines = { avant: plan[i - 1]?.fiche.scene, apres: plan[i + 1]?.fiche.scene };
    const Vue = e.def.Vue;
    return (
      <SceneProvider value={contexteDe(e, image, voisines)}>
        <AbsoluteFill><Vue p={e.fiche} /></AbsoluteFill>
      </SceneProvider>
    );
  };

  const habiller = (e: Etape): ReactNode => {
    const contenu = rendre(e);
    const entre = image < e.debut + APRES;
    const sort = image >= e.fin - AVANT;
    const fond = <Fond de={e.def.accent} />;
    if (entre && e.entree === 'ouverture') {
      return <CarteQuiSOuvre mode={e.fiche.scene} t={avancement(e.debut)} fond={fond}>{contenu}</CarteQuiSOuvre>;
    }
    if (entre && e.entree === 'iris') return <Iris t={avancement(e.debut)} fond={fond}>{contenu}</Iris>;
    if (sort && e.sortie === 'fermeture') {
      return <CarteQuiSOuvre mode={e.fiche.scene} t={1 - avancement(e.fin)} fond={fond}>{contenu}</CarteQuiSOuvre>;
    }
    return contenu;
  };

  // La scène qui se range dans sa carte passe devant celle qui arrive.
  const ordre = plan.filter(visible).sort((a, b) =>
    Number(a.sortie === 'fermeture' && image >= a.fin - AVANT) - Number(b.sortie === 'fermeture' && image >= b.fin - AVANT));

  return (
    <AbsoluteFill style={{ backgroundColor: '#070b14', color: 'white', overflow: 'hidden' }}>
      <Fond
        de={plan[courante].def.accent}
        vers={suivante?.def.accent}
        t={suivante ? COURBE.trajet(avancement(plan[courante].fin)) : 0}
      />
      {ordre.map(e => <AbsoluteFill key={e.debut}>{habiller(e)}</AbsoluteFill>)}
      {plan.slice(0, -1).map((e, i) => {
        const b = plan[i + 1];
        if (e.sortie !== 'relais' || !e.def.sortie || !b.def.entree) return null;
        return <Vol key={e.fin} image={image} de={e.def.sortie(e.fiche)} vers={b.def.entree(b.fiche)} coupe={e.fin} />;
      })}
    </AbsoluteFill>
  );
};
