# Consignes pour Claude — Aetherium

Jeu de cartes à collectionner (« Chroniques des Arcanes ») : cartes, boosters, succès (28), pixel art et illustrations en `assets/`. Lire d'abord `AGENTS.md` (règles du propriétaire) puis `docs/TRAVAUX.md`.

## Règles
- Le propriétaire est le donneur d'ordre : **aucune publication sans son ordre explicite** (envoi sur `main`, Pages, étiquette). Le travail courant va sur `dev`.
- **Tout ce qui touche à la sauvegarde** (format, clés de stockage, migration, import/export) : accord préalable du propriétaire.
- Tests et contrôles GitHub (`verify.yml`, `season-conformity.yml`) sans erreur avant publication. Ne jamais les affaiblir.
- Tout en français ; « Noctiloom Studio » seul auteur ; aucun numéro de version affiché ; interface sobre ; aucun secret.

## Particularités du dépôt
- Le dossier local est sur `main` mais en retard sur l'origine et contient un fichier sale (`docs/ECONOMY-AUDIT.md`, casse). **Ne jamais faire `git add -A`**, ne pas écraser le travail de ChatGPT : `git pull --rebase` d'abord, ou travailler depuis `jeux\Aetherium-dev` (branche `dev`).
- Les succès passent par `src/noctiloom-succes.js` et `noctiloom-profil.js` (identique à celui de la boutique).
- Beaucoup d'images : ne pas renommer ni recompresser les fichiers de `assets/` sans raison.

## Pixel art HD / graphismes
Palette et ambiance : fantasy crépusculaire (violet et or). Garder la cohérence avec les cartes existantes ; rendu net (pas de lissage) pour le pixel art.

## À la fin de chaque travail
Mettre à jour `docs/TRAVAUX.md` dans le même envoi, dire ce qui a été vérifié et ce qui ne l'a pas été.
