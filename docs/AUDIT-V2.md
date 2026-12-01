# Audit de la version 2.0 — 1er décembre 2026

Audit réalisé sur la branche `nettoyage-v2`, issue de `main` (`424a3d6`). Les résultats sont ceux des exécutions locales (Node 26, Chrome 158) ; l'exécution des workflows GitHub (Node 22) n'est pas vérifiée.

## 1. Constats

| # | Constat | Gravité | État |
| --- | --- | --- | --- |
| 1 | **Double écran-titre en production.** Le rétablissement de l'« écran de lancement » de l'ancienne version (`bb5648e`) s'ajoutait à l'écran-titre propre de la 2.0 (`.title-screen`, « Jouer » / « Nouveautés »). Le joueur devait cliquer deux fois sur « Jouer ». | Haute (visible de tous) | Corrigé dans cette branche : bloc retiré de `index.html`, test `pwa-launch` supprimé, parcours Chromium vérifiant qu'il n'y a qu'un écran-titre. **À publier.** |
| 2 | La recette Chromium visuelle (`tests/revamp-visual-browser.mjs`) échoue en local à l'étape d'installation PWA (`window.__installCalls` indéfini) avec Chrome 158 en mode sans fenêtre, mais **réussit sur GitHub** (workflow « Recette graphique du prototype dev », commit `c72c70c`). Défaut de l'environnement local, pas du jeu. | Faible | Corrigé : la recette est ajoutée à `verify.yml` (captures archivées). |
| 3 | Quatre tests navigateur de l'ancienne version ne prouvaient rien (ils sautaient sans Chromium) et visaient d'anciens identifiants. | Moyenne | Supprimés ; remplacés par `v2-parcours-navigateur.mjs`. |
| 4 | Les audits économiques lisaient `src/main.js`. | Moyenne | Portés sur la 2.0, mêmes seuils, valeurs de base des épreuves inchangées (35, 45, 50, 65, 60). |
| 5 | Premier lancement du parcours Chromium : une exception `NotAllowedError` du kit PWA (`prompt()` sans geste utilisateur) apparue une seule fois sur cinq exécutions, dans un Chrome déjà utilisé par une autre recette. Cause probable : état résiduel du navigateur ; non démontrée. | Faible | À surveiller si le test devient instable sur GitHub. |

## 2. Fonctions de la 2.0 et couverture par les tests

| Fonction | Tests | Niveau |
| --- | --- | --- |
| Catalogue (72 cartes, ids 1–72), saisons I/II, Signature n° 72 | `v2-catalogue`, `v2-saison-conformite`, `season-release-gate` | Moteur |
| Boosters : 100 Couronnes, 5 cartes, dernière ≥ Inhabituelle, finitions 3/2/2 %, achat refusé sans budget | `v2-boosters`, `revamp-boosters` | Moteur + source |
| Forge, Éclats, doublons, récompenses des épreuves | `v2-forge-economie`, `revamp-forge`, `duplicate-rewards.test`, audits économiques | Moteur |
| Sauvegarde (clés de production, export/import, récupération, carte de la saison II refusée) | `v2-sauvegarde`, `save-backup.test`, `revamp-save` | Moteur |
| Actions de l'interface, navigation, fichiers et visuels référencés, silence | `v2-actions-assets` | Source |
| Règles des cinq épreuves (limites par difficulté, scores, rituels, énigmes à solution unique, sites de fouilles, vingt recettes) | `v2-epreuves-moteur` | Moteur |
| Cinq épreuves jouées en Aventure et en Maîtrise : victoires, seuils de défaite, récompenses exactes, sauvegarde des statistiques après rechargement | `v2-epreuves-navigateur` | Navigateur (Chromium, hasard déterministe) |
| Rendu aux résolutions 360, 390, 768 et 1440 px, scénarios des cinq épreuves, Expéditions, Circuits, Confrontations, Forge, Codex, Succès (jouées dans Chromium) | `revamp-visual-browser` (dans `verify.yml`, captures archivées) | Navigateur (Chromium) |
| Écran-titre, navigation 4 destinations, hub, achat de booster, persistance, profil (Ko-fi, aide d'installation, sauvegardes), plein écran mobile, absence de débordement à 360/768/1440 px, aucune exception | `v2-parcours-navigateur` | Navigateur (Chromium) |
| Succès, Confrontations, Expéditions, Circuits, Codex, panoramas du hub, PWA | `revamp-achievements`, `revamp-confrontations`, `revamp-adventures`, `revamp-codex`, `revamp-hub-artworks`, `revamp-pwa` | Source (non jouées) |
| Plein écran immersif | `immersive-smoke`, `v2-parcours-navigateur` | Source + navigateur |

Les nouveaux tests ont été éprouvés par mutation : modifier le prix du booster, un taux de finition, un coût de Forge, un gain de doublon, la clé de sauvegarde, la borne d'une collection, le bonus Maîtrise, le nom d'une action, un visuel du hub, le lien Ko-fi, la condition mobile du plein écran ou le branchement d'un booster fait échouer le test concerné. Une mutation du bonus Maîtrise avait d'abord survécu : l'assertion a été durcie.

## 3. Ce qui n'est pas testé (à planifier)
- En Aventure et en Maîtrise, les défaites de la Mémoire ancienne, des Fouilles interdites (piège déclenché) et du Laboratoire arcanique (mélanges ratés) ne sont pas jouées ; `revamp-visual-browser` les joue en Initiation.
- Expéditions, Circuits, Confrontations et finale : tests de structure uniquement.
- Forge, Codex, Succès, titres honorifiques et export/import par l'interface (seul le moteur est testé).
- Rendu visuel : la recette `revamp-visual-browser` produit des captures aux quatre résolutions et vérifie l'absence de débordement, mais ne compare pas les images à une référence.
- Accessibilité (focus, lecteurs d'écran) et hors-ligne du service worker.
- Exécution sous Node 22 et Chrome de GitHub.

## 4. Fichiers conservés par prudence
- Modules sans usage direct dans l'interface 2.0 mais documentés ou protégés par un test : `journey-progress.js`, `lore-archive.js`, `collection-completion.js`, `codex-performance.js`, `content-standard.js`, `season-conformity.js`, `booster-views.js` (utilisé par la porte de publication des saisons).
- `assets/ui-v2/hd/` : archive de sprites HD (`effects/`, `ui/`) et manifeste, non chargés par le jeu (environ 4 Mo), décrits dans `docs/REVAMP-2.0.md`.

## 5. Fichiers retirés
Visuels de boosters intermédiaires (v1 à v4), icônes et décors non chargés, trois scripts de génération d'anciens boosters, modules et feuilles sans référence (aperçus de données, vues et retours de boosters, anciennes feuilles de mise en page, logique du guide Premiers pas) et 67 anciens tests qui lisaient l'ancien moteur. L'historique Git conserve tout.
