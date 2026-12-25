import type { Fiche } from '../scenes';

/** Vidéo de la page de connexion : 30 s, lue en boucle. */
export const accueil: Fiche = {
  id: 'accueil',
  vitesse: 0.85,
  scenes: [
    {
      scene: 'accroche', duree: 96,
      question: ['Tu connais vraiment', 'tes Pokémon ?'],
      reponse: '6 modes pour le prouver.',
      silhouettes: ['Ectoplasma', 'Lucario', 'Rayquaza', 'Évoli', 'Tyranocif', 'Lokhlass'],
    },
    { scene: 'guess', duree: 85, phrase: 'Trouve le Pokémon adverse.', pokemon: 'Dracaufeu' },
    { scene: 'silhouette', duree: 85, phrase: 'Reconnais sa silhouette.', pokemon: 'Amphinobi', saisie: 'Amph' },
    {
      scene: 'team-builder', duree: 85, phrase: 'Compose ton équipe de 6.',
      equipe: ['Amphinobi', 'Carchacrok', 'Lucario', 'Gardevoir', 'Tyranocif', 'Mewtwo'],
    },
    {
      scene: 'duel-stats', duree: 85, phrase: 'Choisis la meilleure stat.',
      manches: [
        { pokemon: 'Leveinard', moi: 'pv', adversaire: 'pv' },
        { pokemon: 'Carchacrok', moi: 'attaque', adversaire: 'vitesse' },
        { pokemon: 'Mewtwo', moi: 'atq_spe', adversaire: 'attaque' },
      ],
      suivant: 'Ronflex',
    },
    { scene: 'encheres', duree: 85, phrase: "Mise plus que l'adversaire.", pokemon: 'Ronflex', mises: [100, 150, 200, 250], budget: 1000 },
    { scene: 'size-up', duree: 85, phrase: 'Estime sa vraie taille.', repere: 'Pikachu', cible: 'Ronflex', estimation: 2 },
    {
      scene: 'final', duree: 159,
      slogan: ['Des jeux Pokémon,', 'seul ou entre amis.'],
      nom: 'PokéLudik', appel: 'Choisis ton mode',
    },
  ],
};
