import type { Accent } from './theme';

/** Les 6 cartes de l'accueil, dans l'ordre et avec les textes de home.component.html. */
export const MODES = [
  { scene: 'guess', accent: 'rose', titre: ['Guess my', 'Pokémon'], description: 'Pose les bonnes questions et trouve le Pokémon adverse', icone: 'ri:question-fill', teinte: 'text-red-400', taille: 24, carte: 'border-rose-400/20 bg-rose-500/[0.07]', boite: 'border-rose-400/20 bg-rose-500/10' },
  { scene: 'silhouette', accent: 'cyan', titre: ["Who's That", 'Pokémon ?'], description: 'Révèle des indices et devine le Pokémon mystère', icone: 'mdi:incognito', teinte: 'text-cyan-300', taille: 24, carte: 'border-cyan-400/20 bg-cyan-500/[0.07]', boite: 'border-cyan-400/20 bg-cyan-500/10' },
  { scene: 'team-builder', accent: 'violet', titre: ['Team', 'Builder'], description: 'Compose une équipe équilibrée et vise le meilleur score', icone: 'arcticons:pokemon-masters-ex-alt-2', teinte: 'text-purple-200', taille: 30, carte: 'border-purple-400/20 bg-purple-500/[0.07]', boite: 'border-purple-400/20 bg-purple-500/10' },
  { scene: 'duel-stats', accent: 'ambre', titre: ['Duel de', 'Base Stats'], description: 'Choisis les meilleures stats pour dominer chaque manche', icone: 'famicons:stats-chart', teinte: 'text-yellow-400', taille: 20, carte: 'border-amber-400/20 bg-amber-500/[0.07]', boite: 'border-amber-400/20 bg-amber-500/10' },
  { scene: 'encheres', accent: 'orange', titre: ['Enchères', 'Pokémon'], description: "Mise intelligemment et construis l'équipe la plus forte", icone: 'mdi:currency-usd', teinte: 'text-orange-300', taille: 24, carte: 'border-orange-400/20 bg-orange-500/[0.07]', boite: 'border-orange-400/20 bg-orange-500/10' },
  { scene: 'size-up', accent: 'emeraude', titre: ['Size', 'It Up'], description: 'Compare deux Pokémon et estime la bonne taille', icone: 'mdi:human-male-height', teinte: 'text-emerald-300', taille: 24, carte: 'border-emerald-400/20 bg-emerald-500/[0.07]', boite: 'border-emerald-400/20 bg-emerald-500/10' },
] as const satisfies readonly { scene: string; accent: Accent; titre: readonly [string, string]; [k: string]: unknown }[];

export type Mode = (typeof MODES)[number];

export const modeDe = (scene: string): Mode | undefined => MODES.find(m => m.scene === scene);
