# Vidéos de PokéLudik

Module Remotion indépendant de l'application. Une vidéo = **une fiche** : la liste de ses scènes, avec leurs textes, leurs durées et leurs Pokémon. Ce guide suffit pour travailler : inutile de lire tout le code.

## Que modifier

| Besoin | Où |
|---|---|
| Changer un texte, une durée, la vitesse, un Pokémon, l'ordre des scènes | La fiche, dans `src/videos/` |
| Créer une vidéo avec les scènes existantes | Une nouvelle fiche, plus son nom dans `src/videos/index.ts` |
| Changer une couleur, une taille de texte, une marge | `src/kit/theme.ts` |
| Changer une courbe d'animation | `src/kit/motion.ts` |
| Suivre une évolution de l'interface du jeu | Le mockup, dans `src/kit/ui/` ou dans la scène du mode |
| Présenter un nouveau mode de jeu | Une ligne dans `src/kit/modes.ts`, un fichier dans `src/scenes/`, une ligne dans `src/scenes/index.ts` |

Débuts de scène, transitions, compteurs, points, notes et images à télécharger sont déduits de la fiche, avec les données et les formules du jeu. Rien d'autre à mettre à jour.

## Commandes

À lancer dans `promo-video/`, après un premier `npm install`.

| Commande | Effet |
|---|---|
| `npm run check` | Contrôle toutes les fiches : Pokémon, paramètres, temps de lecture, types, emoji. Affiche `OK` ou les erreurs |
| `npm run sheet -- size-up` | Regroupe une scène en une seule image, dans `.cache/`, pour la relire. Une image sur 5 |
| `npm run sheet -- 160-180,320-336 1` | Même chose pour des plages d'images, ici toutes les images. Troisième argument : la vidéo, si ce n'est pas la première |
| `npm run studio` | Aperçu interactif : chaque vidéo, et chaque scène seule dans le dossier « scenes » |
| `npm run render -- accueil` | Rendu final dans `out/accueil.mp4` : 1920x1080, 30 images/s, h264, sans son |
| `npm run web -- accueil` | Version légère du rendu pour l'application (720p, environ 3 Mo) et son affiche, dans `src/assets/promo/`. La page de connexion affiche `accueil` |

Ordre conseillé : modifier, `check`, `sheet` sur ce qui a changé, `render`, puis `web` si la vidéo est affichée dans l'application.

## Scènes

Toutes prennent `duree`, en images (30 = 1 s à vitesse normale). Les scènes de mode prennent aussi `phrase`, affichée sous le nom du mode.

| `scene` | Autres paramètres | Durée d'origine |
|---|---|---|
| `accroche` | `question` (2 lignes, finit par « ? »), `reponse`, `silhouettes` (6 Pokémon) | 90 |
| `guess` | `pokemon` à trouver | 80 |
| `silhouette` | `pokemon`, `saisie` (début du nom tapé) | 80 |
| `team-builder` | `equipe` (6 : un starter d'abord, un légendaire ou fabuleux à la fin) | 80 |
| `duel-stats` | `manches` (`pokemon`, stat de `moi` et de `adversaire`), `suivant`. Seule la dernière manche est jouée | 80 |
| `encheres` | `pokemon`, `mises` (la dernière est la nôtre), `budget` | 80 |
| `size-up` | `repere`, `cible`, `estimation` en mètres | 80 |
| `final` | `slogan` (2 lignes), `nom`, `appel` | 156 |

Les noms de Pokémon et de stats sont ceux de `src/assets/pokemon.json`. Une durée peut varier de 10 à 20 % sans retouche : seul le milieu de la scène s'étire. `check` signale un texte affiché trop peu de temps.

`vitesse`, en tête de fiche, ralentit ou accélère toute la vidéo, transitions comprises (1 par défaut). Durée finale : somme des `duree`, divisée par `vitesse`. `accueil` : 765 / 0,85 = 900 images, soit 30 s.

## Transitions

Le moteur (`src/engine/`) les choisit seul, selon les deux scènes voisines :
- deux modes qui se suivent : le Pokémon de l'un vole vers sa place dans l'autre. Reprendre le même Pokémon (Amphinobi, Mewtwo, Ronflex dans `accueil`) donne le meilleur effet, sinon il change en silhouette ;
- `accroche` puis un mode : clic sur la carte du mode, qui s'ouvre ;
- un mode puis `final` : l'écran se range dans sa carte ;
- autre cas : ouverture en Poké Ball.

`accroche` au début et `final` à la fin donnent une boucle sans raccord visible.

## Règles pour une nouvelle scène

- Exporter un `DefScene` : accent, durée d'origine (`base`), vue, Pokémon utilisés, textes à contrôler, et si possible `entree` et `sortie` (place du Pokémon transmis).
- Tout calculer à partir de l'image courante, avec `useScene()` (`f`, `beat`) et `kit/motion.ts`. Aucune transition ni animation CSS : elles saccadent au rendu.
- Écrire les instants pour la durée d'origine, avec `beat(n)`.
- Recopier les classes Tailwind des templates Angular, dans un `Panneau` avec `zoom`. Pas de préfixe responsive (`sm:`, `md:`).
- Placer le curseur sur un élément marqué `data-cible="nom"`.
- Une icône se déclare dans `src/kit/icons.ts`.
- Pas d'emoji, et 150 lignes maximum par fichier.

`src/generated/` et `public/` sont produits par les scripts : ne pas les ouvrir ni les modifier.
