/** Même version de Tailwind que l'application : les classes des templates Angular se recopient telles quelles. */
export default {
  content: [
    './src/**/*.{ts,tsx}',
    '../src/app/constants/type-chart.ts',
    '../src/app/utils/draft-utils.ts',
  ],
  theme: { extend: {} },
  plugins: [],
};
