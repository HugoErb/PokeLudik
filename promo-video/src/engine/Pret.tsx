import { useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import interLatinExt from '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2';
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2';

const FICHIERS = [
  [interLatin, 'U+0000-00FF, U+0152-0153, U+2000-206F, U+2212'],
  [interLatinExt, 'U+0100-0151, U+0154-02BA, U+20A0-20C0'],
];
let police: Promise<unknown> | undefined;
const chargerPolice = () => (police ??= Promise.all(FICHIERS.map(async ([url, unicodeRange]) => {
  document.fonts.add(await new FontFace('Inter', `url(${url})`, { weight: '100 900', unicodeRange }).load());
})));

/** Attend la police et un cadre affiché avant de monter la vidéo : les mesures de mise en page sont alors justes. */
export const Pret: FC<{ children: ReactNode }> = ({ children }) => {
  const cadre = useRef<HTMLDivElement>(null);
  const [pret, setPret] = useState(false);
  const [attente] = useState(() => delayRender('Police et mise en page'));
  useEffect(() => {
    let actif = true;
    const essayer = () => {
      if (!actif) return;
      if (cadre.current?.getBoundingClientRect().width) setPret(true);
      else requestAnimationFrame(essayer);
    };
    void chargerPolice().then(essayer);
    return () => { actif = false; };
  }, []);
  useEffect(() => { if (pret) continueRender(attente); }, [pret, attente]);
  return <AbsoluteFill ref={cadre}>{pret && children}</AbsoluteFill>;
};
