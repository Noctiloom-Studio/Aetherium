# Aetherium sur la plateforme Noctiloom Studio

Aetherium est publié dans la boutique de **Noctiloom Studio** : https://noctiloom-studio.github.io/Aetherium/

Le fonctionnement complet de la plateforme est décrit dans le dépôt de la boutique :
https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/FONCTIONNEMENT.md

## Règles à respecter dans ce dépôt

1. **Fichiers d'installation : ne pas les modifier ni les supprimer.**
   - `sw.js` : mode hors-ligne. Seule `VERSION` peut changer (passer à `v2`, `v3`…) après un gros changement de fichiers. La constante `JEU` reste `aetherium`.
   - `noctiloom-pwa.js` : bouton « Installer le jeu ».
   - `manifest.webmanifest` et `assets/icons/aetherium-app-*.png` : identité de l'application installée.
2. **`index.html`** : garder la ligne `<script src="./noctiloom-pwa.js" defer></script>` avant `</body>` et le lien vers le manifest dans `<head>`.
3. **Chemins relatifs uniquement** (`./src/main.js`, jamais `/src/main.js`) : le jeu est servi sous `/Aetherium/`.
4. **Sauvegardes** : elles sont stockées dans le navigateur et liées à l'adresse du site. Ne jamais changer les clés de sauvegarde sans migration.
5. **Publication** : le workflow `pages.yml` publie tout le dépôt à chaque envoi sur `main`. Aucun fichier à lister.
6. **Langue** : commentaires de code, messages de commit et documentation en français.

## Problèmes constatés

- **Test « Verify static game » : échec intermittent, partiellement corrigé le 28 novembre 2026 (un second scénario fragile reste à traiter, voir la fin de ce point).** Entre le 26 et le 28 novembre (échecs sur `dc00506`, `8133d05` et `3ac5990`), l'étape « Exercise the booster gallery in real Chromium » (`verify.yml`) échouait toujours au même scénario : **« Annales fits 320 »**, dans `tests/chromatic-browser-smoke.mjs` ligne 344 (troisième des quatre scénarios : `booster-browser-smoke`, `trial-responsive-browser-smoke`, `chromatic-browser-smoke`, `onboarding-browser-smoke`). Le test exigeait des boutons d'au moins 44 px à 320 px de large, or « Sylve, l'Éclaireuse » était mesuré à 43,9998 px malgré `min-height:44px` : un arrondi interne du navigateur, pas un défaut d'affichage. Correctif : tolérance de 0,1 px (`cf91972`). Ne pas durcir de nouveau ce seuil sans raison. **Second échec le soir du 28 novembre 2026** sur `64b5c34` (commit de documentation seule) : cette fois au quatrième scénario, `tests/onboarding-browser-smoke.mjs` ligne 154 (`assert.deepEqual(exceptions,[])`), avec `NotSupportedError: Failed to execute 'showPopover' on 'HTMLElement': Not supported on elements that are not popovers`. Le seul appel est dans `src/main.js`, fonction `openSheet` (ligne 73). **Hypothèse, non reproduite** : `openSheet` teste `mobileView.matches` en direct, mais l'attribut `popover` n'est posé que par `syncMobileSheets`, appelée sur l'événement `change` de cette requête média, donc un peu plus tard ; si l'écran vient de changer de taille et qu'on clique tout de suite, l'état est brièvement incohérent. **Correctif envisagé, à décider par le propriétaire du jeu** : dans `openSheet`, poser `popover="manual"` s'il manque avant d'appeler `showPopover()`. La publication du jeu n'a jamais été bloquée.
- **Contrôle « Development sandbox checks » de la branche `dev`** : il échoue sur ses six derniers envois (27 novembre 2026). Cause non examinée.
- **Conflit de casse** : `docs/ECONOMY-AUDIT.md` et `docs/economy-audit.md` coexistent dans le dépôt. Windows n'en garde qu'un, ce qui provoque un faux fichier modifié. Renommer l'un des deux (par exemple `economy-audit-2.md`) puis supprimer le doublon si le contenu est identique.
- **Ancienne adresse du jeu** : l'ancien site (avant le passage dans l'organisation du studio) ne fonctionne plus. Les liens du `README.md` et de `LICENSE` ont été mis à jour ; les liens partagés ailleurs (Discord, réseaux) sont à remplacer.

## Optimisations possibles

- Précharger les fichiers essentiels dans `sw.js` pour un mode hors-ligne complet dès l'installation (aujourd'hui le cache se remplit au fil du jeu).
- Monter la version des actions GitHub (`actions/checkout`, `actions/setup-node`) : Node.js 20 est signalé comme obsolète.
- Vérifier que l'export de sauvegarde (`save-backup`) est bien mis en avant pour les joueurs qui changent d'adresse ou d'appareil.
