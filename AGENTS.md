# Consignes pour les agents IA (ChatGPT, Codex et autres)

Ce dépôt est publié par **Noctiloom Studio**. Lisez ce fichier avant toute modification.

## Règles du propriétaire (29 novembre 2026) : à lire en premier

Le propriétaire est le **donneur d'ordre**. Règles complètes : [`REGLES-TRAVAIL.md`](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/REGLES-TRAVAIL.md) (dépôt de la boutique). En résumé :

1. **Publier (mettre en ligne) : seulement sur l'ordre explicite du propriétaire.** Le travail courant peut être envoyé sur `dev`.
2. **Tout ce qui touche à la sauvegarde du joueur exige l'accord préalable du propriétaire** (format, clés de stockage, migration, import ou export).
3. **Les jeux doivent passer tous leurs tests sans erreur** avant toute publication. Ne jamais désactiver, supprimer ni affaiblir un test pour le faire passer.
4. **Tenir le journal [`docs/TRAVAUX.md`](docs/TRAVAUX.md)** de ce dépôt : travaux en cours, erreurs remontées, choses à terminer ou à peaufiner, tests, journal. Le consulter **avant de modifier un fichier** et le mettre à jour dans le même envoi que le travail.
5. Toujours valables : aucun secret dans un dépôt, tout en français, « Noctiloom Studio » seul auteur, aucun numéro de version affiché, interface sobre.

**Ces règles remplacent les anciennes zones et interdictions de fichiers** décrites plus bas dans ce document (Claude et ChatGPT peuvent modifier n'importe quel fichier de ce dépôt), **à l'exception de la règle 2 sur la sauvegarde**. Les contrats techniques et les consignes de style ci-dessous restent des recommandations à respecter.

## Coordination avec Claude (à lire en premier)

Claude travaille sur la plateforme du studio (boutique, kit d'installation, comptes) pendant que vous travaillez sur le jeu. Le tableau commun est [`docs/TODO.md`](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/TODO.md) du dépôt de la boutique.

- **Avant de commencer** : lisez ce tableau (règles, zones et responsables, tâches), puis `git log` pour voir ce qui a changé.
- **Réservez votre tâche** (statut « En cours », votre nom, la date) et envoyez ce changement avant de commencer.
- **Ne modifiez pas la zone de Claude** (voir le tableau) : demandez-lui par une nouvelle tâche.
- **Mettez le tableau à jour** à la fin de chaque tâche, ou quand vous découvrez un problème.
- Jamais de `git push --force`, jamais de `git add -A`, jamais de secret dans un fichier. Ne pas publier de documents de conception, solutions, conditions secrètes, contenus futurs ou audits détaillés dans le dépôt public. Tenir un journal public sans spoilers ; conserver les dossiers de conception dans un espace privé distinct. Les tests de non-régression restent obligatoires.

## Plateforme Noctiloom Studio

Aetherium est installable (PWA) et publié dans la boutique du studio. Les règles à respecter, les problèmes connus et les optimisations possibles sont dans [`docs/NOCTILOOM-PLATEFORME.md`](docs/NOCTILOOM-PLATEFORME.md).

En résumé :

- Ne modifiez ni ne supprimez `sw.js`, `noctiloom-pwa.js` et `manifest.webmanifest`.
- Dans `index.html`, gardez le lien vers le manifest et la balise `<script src="./noctiloom-pwa.js" defer></script>`.
- N'utilisez que des chemins relatifs.
- Ne changez pas les clés de sauvegarde sans migration.
- Commentaires, messages de commit et documentation en français.
