/** Réglages visuels communs à toutes les vidéos. */
export const FPS = 30;
export const LARGEUR = 1920;
export const HAUTEUR = 1080;
export const MARGE = 96;

/** Tailles de texte en pixels : la vidéo est affichée réduite dans l'application. */
export const TEXTE = { titre: 124, titreLarge: 116, phrase: 54, chiffre: 168 };

/** Position de la Poké Ball seule : première et dernière image de la boucle. */
export const BALL = { x: LARGEUR / 2, y: HAUTEUR / 2, taille: 300 };

type Rgb = [number, number, number];

/** Couleurs des thèmes `mode-theme-*` de src/styles.css, plus la teinte claire des textes. */
export const ACCENTS = {
  accueil: { primaire: [225, 29, 72], secondaire: [34, 211, 238], texte: '#fb7185' },
  rose: { primaire: [225, 29, 72], secondaire: [251, 113, 133], texte: '#fb7185' },
  cyan: { primaire: [6, 182, 212], secondaire: [34, 211, 238], texte: '#67e8f9' },
  violet: { primaire: [147, 51, 234], secondaire: [192, 132, 252], texte: '#d8b4fe' },
  ambre: { primaire: [245, 158, 11], secondaire: [250, 204, 21], texte: '#facc15' },
  orange: { primaire: [234, 88, 12], secondaire: [251, 146, 60], texte: '#fdba74' },
  emeraude: { primaire: [16, 185, 129], secondaire: [52, 211, 153], texte: '#6ee7b7' },
} satisfies Record<string, { primaire: Rgb; secondaire: Rgb; texte: string }>;

export type Accent = keyof typeof ACCENTS;

export const rgba = (couleur: Rgb, alpha: number): string => `rgba(${couleur.map(Math.round).join(',')},${alpha})`;

export const melange = (a: Rgb, b: Rgb, t: number): Rgb =>
  [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) as Rgb;
