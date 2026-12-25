import type { CSSProperties, FC } from 'react';
import icones from '../generated/icons.json';
import type { NomIcone } from './icons';

interface Trace { body: string; width: number; height: number }

/** Équivalent de <iconify-icon> : taille 1em, couleur héritée du texte. */
export const Icone: FC<{ nom: NomIcone; className?: string; style?: CSSProperties }> = ({ nom, className, style }) => {
  const trace = (icones as Record<string, Trace>)[nom];
  if (!trace) throw new Error(`Icône absente : ${nom} (lancer npm run check)`);
  return (
    <svg
      viewBox={`0 0 ${trace.width} ${trace.height}`}
      className={className}
      style={{ width: '1em', height: '1em', display: 'inline-block', flexShrink: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: trace.body }}
    />
  );
};
