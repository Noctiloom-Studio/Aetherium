# Consignes pour les agents IA (ChatGPT, Codex et autres)

Ce dépôt est publié par **Noctiloom Studio**. Lisez ce fichier avant toute modification.

## Coordination avec Claude (à lire en premier)

Claude travaille sur la plateforme du studio (boutique, kit d'installation, comptes) pendant que vous travaillez sur le jeu. Le tableau commun est [`docs/TODO.md`](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/TODO.md) du dépôt de la boutique.

- **Avant de commencer** : lisez ce tableau (règles, zones et responsables, tâches), puis `git log` pour voir ce qui a changé.
- **Réservez votre tâche** (statut « En cours », votre nom, la date) et envoyez ce changement avant de commencer.
- **Ne modifiez pas la zone de Claude** (voir le tableau) : demandez-lui par une nouvelle tâche.
- **Mettez le tableau à jour** à la fin de chaque tâche, ou quand vous découvrez un problème.
- Jamais de `git push --force`, jamais de `git add -A` dans ce dépôt (doublon de casse dans `docs/`), jamais de secret dans un fichier.

## Plateforme Noctiloom Studio

Aetherium est installable (PWA) et publié dans la boutique du studio. Les règles à respecter, les problèmes connus et les optimisations possibles sont dans [`docs/NOCTILOOM-PLATEFORME.md`](docs/NOCTILOOM-PLATEFORME.md).

En résumé :

- Ne modifiez ni ne supprimez `sw.js`, `noctiloom-pwa.js` et `manifest.webmanifest`.
- Dans `index.html`, gardez le lien vers le manifest et la balise `<script src="./noctiloom-pwa.js" defer></script>`.
- N'utilisez que des chemins relatifs.
- Ne changez pas les clés de sauvegarde sans migration.
- Commentaires, messages de commit et documentation en français.
