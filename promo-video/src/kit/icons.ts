/** Icônes Iconify utilisées. Une icône ajoutée ici est téléchargée par scripts/assets.mjs. */
export const ICONES = [
  'mdi:pokeball', 'mdi:magnify', 'mdi:sword-cross', 'mdi:check', 'mdi:check-circle', 'mdi:loading',
  'mdi:lightbulb-on-outline', 'mdi:skip-next-outline', 'mdi:close', 'mdi:trophy',
  'ri:question-fill', 'mdi:incognito', 'arcticons:pokemon-masters-ex-alt-2', 'famicons:stats-chart',
  'mdi:currency-usd', 'mdi:human-male-height',
] as const;

export type NomIcone = (typeof ICONES)[number];
