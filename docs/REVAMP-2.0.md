# Aetherium — Dossier de production du revamp 2.0

Noctiloom Studio — 1er décembre 2026  
Branche de travail : `dev`. Ce dossier complète le [référentiel maître](REFERENTIEL-MAITRE.md), sans modifier les règles du jeu ni autoriser sa publication.

## 1. Référence artistique validée

La planche de douze écrans approuvée le 1er décembre 2026 constitue la nouvelle cible d'habillage : chargement, hub, Épreuves, choix de difficulté, Expéditions, Circuits, Collection, Forge, Codex, Succès, Profil et récompenses. Elle prime sur les anciennes maquettes pour la direction artistique, mais ne remplace ni les destinations réelles du jeu ni les règles et données existantes. Les textes, chiffres, intitulés et cinq onglets dessinés dans la planche ne sont pas un contrat fonctionnel.

- Pixel art HD fantasy arcanique ; décors lumineux détaillés, ruines et îles suspendues.
- Interface brun-violet/bleu nuit, contours or fins, actions principales dorées, panneaux parchemin et en-têtes compacts.
- Navigation basse illustrée avec état actif doré ; conserver les quatre destinations réelles et les accès secondaires existants.
- Tuiles illustrées et fenêtres de récompenses centrées ; pas de texte ni de faux boutons incrustés dans les décors.
- Portrait plein écran, sans défilement global sur les vues compactes, sur mobile, tablette et ordinateur ; conserver les proportions des illustrations. Défilement interne contrôlé pour les listes longues. Pas de commandes coupées.

Original de la planche : `a_comprehensive_polished_game_ui_mockup_board.png` (référence de conversation, non retrouvée dans les fichiers accessibles lors de cette session). Ne pas recréer une approximation en la déclarant originale. Dépôt cible proposé : `docs/revamp/references/planche-12-ecrans.png`.

## 2. Ressources vérifiées sur dev

| Famille | Emplacement réel | État |
| --- | --- | --- |
| 32 icônes | [assets/ui-v2/hd/icons](../assets/ui-v2/hd/icons) | Archivées |
| 28 composants, cadres et boutons | [assets/ui-v2/hd/ui](../assets/ui-v2/hd/ui) | Archivés |
| 20 effets et ressources | [assets/ui-v2/hd/effects](../assets/ui-v2/hd/effects) | Archivés |
| Manifeste des 80 PNG | [manifest.json](../assets/ui-v2/hd/manifest.json) | Présent ; tailles et empreintes consignées par le précédent travail |
| Anciens atlas web | [assets/ui-v2](../assets/ui-v2) | Conservés pour historique |
| Décors existants | [assets/scenery](../assets/scenery) | Présents ; ne pas remplacer sans validation |
| Prototype | [index.html](../index.html), [interface.js](../src/interface.js), [interface.css](../src/interface.css) | Présent, à raccorder |
| Habillage | [graphic-skin.css](../src/graphic-skin.css), [assets-hd.css](../src/assets-hd.css) | Présent, recette visuelle à réaliser |

Instantané de départ : commit `9cf0178ae37f6d1c1dcc68d70a81b76124a643cc`. Présence des chemins vérifiée dans l'arbre Git ; les octets et le rendu des PNG n'ont pas été réinspectés au cours de cette session.

## 3. Organisation des prochains imports (proposition de classement)

Conserver les assets existants à leur emplacement. Ajouter les nouveaux décors dans `assets/scenery/revamp/`, avec un nom stable et descriptif. Les maquettes complètes servent de références et non de fonds d'écran actifs. Aucun dossier vide ni fichier factice ne doit être ajouté pour simuler un import.

| Décor | Fichier cible proposé | Statut |
| --- | --- | --- |
| Sanctuaire des Arcanes | sanctuaire-des-arcanes.png | Original à retrouver/importer |
| Forge arcanique | forge-arcanique.png | Original à retrouver/importer |
| Bibliothèque du Codex | bibliotheque-du-codex.png | Original à retrouver/importer |

Chaque décor doit être individuel, sans HUD ni texte incrusté, dans la DA validée, et conserver une zone de lisibilité pour les composants superposés. Préserver l'original HD ; dériver si nécessaire une version web optimisée sans modifier les couleurs ni la composition. Ne pas étirer les images. Pour chaque ajout, relever le chemin, les dimensions, le poids, l'empreinte Git, le rôle et la validation. Ne pas déclarer un fichier livré avant vérification de sa présence.

## 4. Ordre de montage

1. **Archivage** : conserver le kit existant ; récupérer la planche originale et les décors originaux ; établir leur inventaire.
2. **Socle commun** : consolider les styles du HUD, navigation, boutons, panneaux et modales ; éviter de dupliquer les composants par écran.
3. **Habillage des écrans** : hub et Épreuves, puis difficultés, Expéditions et Circuits ; Collection/Boosters, Forge, Codex, Succès, Profil, récompenses. Cet ordre est une proposition de production, non une nouvelle navigation.
4. **Raccordement fonctionnel** : comparer avec la version publique et réintégrer les moteurs, données, règles, économie et fonctionnalités réelles. Aucun tirage ou succès temporaire ne doit être confondu avec une fonctionnalité livrée. Préserver les 72 cartes et les trois boosters de la saison existante, les identifiants et les contrats de sauvegarde.
5. **Recette** : vérifier les chemins d'assets, les interactions, l'absence de débordement et d'erreurs JavaScript ; rétablir les tests de non-régression et contrôles existants sans les affaiblir. Contrôler notamment 360×740, 390×844, 768×1024 et 1440×900 ; tester aussi les petits écrans et le zoom. Comparer les résultats à la version publique.
6. **Publication** : uniquement après tests verts, validation du propriétaire et ordre explicite. Aucun changement de sauvegarde sans accord préalable.

## 5. Vigilance technique

La branche dev a été remise à zéro pour la reconstruction 2.0 (commit `2586850b66ca7383b216eb7b6ebc297d463f1ae4`). L'arbre actuel ne contient pas les répertoires de tests ni les workflows du jeu historique. Il s'agit d'un prototype de reconstruction, pas d'une version prête à remplacer main. La recette Chromium n'a pas été exécutée à ce stade. Ne pas fusionner simplement dev vers main : préparer une réintégration contrôlée, inventorier les écarts et conserver toutes les fonctionnalités et protections de la version publique.

Le suivi quotidien est dans [TRAVAUX.md](TRAVAUX.md).

### Complément — planches sources reçues le 1er décembre

Dix planches de kit et de méthodologie ont été reçues. Voir [l'inventaire des sources](revamp/references/INVENTAIRE.md). Archive des originaux préparée et contrôlée localement ; transfert des binaires non effectué. Les quatre références plein écran précédemment listées restent absentes.
