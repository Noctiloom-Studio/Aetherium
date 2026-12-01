# AETHERIUM — Référentiel maître de conception et de production

**Chroniques des Arcanes · Noctiloom Studio**  
**Version du référentiel : 1.0 — 30 novembre 2026**  
**Statut : proposition de référence normative, à ratifier par le responsable du projet**  
**Périmètre : jeu existant, maintenance, futures saisons et refonte Aetherium 2.0**  
**Emplacement GitHub recommandé : `docs/REFERENTIEL-MAITRE.md`**

> Ce document constitue le cadre de travail commun pour le créateur, les développeurs, les assistants IA et les futurs contributeurs autorisés. Il vise à empêcher les régressions, les dérives graphiques, les incohérences narratives et les modifications non sollicitées. Il ne remplace ni la bible narrative ni le code des règles de jeu. Aucun écart au cadre approuvé ne doit être introduit silencieusement.

## 0. Mode d'emploi et autorité

### 0.1 Statuts des règles

- **[EXISTANT]** : comportement ou donnée constaté dans les fichiers du dépôt `dev` consultés le 30 novembre 2026. Cela ne signifie pas que les tests ont été exécutés ni que `main` est identique.
- **[VALIDÉ]** : décision ou préférence établie dans les échanges de conception antérieurs.
- **[STANDARD]** : règle opérationnelle proposée par ce référentiel, destinée à devenir obligatoire après approbation. Les seuils nouveaux ne sont pas des mesures du jeu actuel.
- **[FUTUR]** : piste, chantier ou cible non considérée comme livrée. Une maquette validée ne constitue pas une implémentation validée.
- **[À VÉRIFIER]** : élément à confirmer dans le dépôt, le prototype ou auprès du responsable avant d'en faire une règle technique définitive.

Sauf indication contraire, les prescriptions de processus et les seuils techniques sont des **[STANDARD]**. Une règle de conception validée reste applicable même si une ancienne feuille de style ou un test ne l'impose pas encore. En cas de conflit, signaler le conflit et ne pas modifier silencieusement la règle ou le code.

### 0.2 Hiérarchie des références

| Domaine | Autorité de référence |
|---|---|
| Décision produit, validation finale | Responsable d'Aetherium |
| Lore et chronologie | Bible narrative canonique et catalogues approuvés |
| DA | Maquettes et assets officiellement validés, puis présent référentiel |
| Économie et comportement en production | Code métier, données et tests de la version cible |
| Cible 2.0 | Dernier prototype et kit graphique explicitement approuvés |
| Publication | Autorisation de publication, contrôles et compte rendu de recette |

La dernière décision explicite et documentée prévaut sur une décision antérieure du même périmètre. Un assistant ne doit pas interpréter une absence de consigne comme l'autorisation de refaire une page, rééquilibrer un jeu ou publier une branche.

### 0.3 Règles non négociables

1. Préserver l'identité d'Aetherium et les éléments déjà validés.
2. Ne pas modifier le dépôt, une branche, un asset ou un déploiement sans ordre explicite couvrant cette action.
3. Ne pas travailler directement sur `main` pour expérimenter. Ne pas fusionner sans autorisation ou consigne conditionnelle explicite et tests réussis.
4. Ne jamais sacrifier les sauvegardes, l'accessibilité des saisons publiées ou les possessions des joueurs.
5. Ne pas déformer les illustrations pour les adapter à un écran.
6. Ne pas imposer de défilement global aux écrans de jeu et hubs compacts de la cible 2.0 ; les collections longues restent navigables.
7. Ne pas confondre rareté, finition, type de carte et mode d'obtention.
8. Ne pas inventer de lore, de valeurs économiques, de résultats de tests ou de fonctionnalités livrées.
9. Respecter la gratuité intégrale et la découverte sans pression artificielle.
10. Toute évolution doit être vérifiable, documentée, réversible et limitée au besoin demandé.

---

## 1. Identité, philosophie et périmètre du jeu

**[EXISTANT / VALIDÉ]** Aetherium — Chroniques des Arcanes est un jeu indépendant de collection fantasy en pixel art HD jouable dans un navigateur. Le joueur découvre un monde à travers ses cartes, fragments, épreuves et aventures. Il enrichit un Codex, accumule des ressources, ouvre des boosters et poursuit les découvertes manquantes.

### 1.1 Piliers

| Pilier | Application concrète |
|---|---|
| Collection | Plaisir d'obtenir, contempler, compléter et retrouver les cartes |
| Découverte | Lore par fragments, mystère, secrets découverts en jeu |
| Maîtrise | Mini-jeux variés, progression par l'observation, la logique et l'apprentissage |
| Pérennité | Saisons permanentes, sauvegardes locales portables, identifiants stables |
| Liberté | Jeu gratuit, sans compte obligatoire, sans boutique payante |
| Confort | Interface lisible, compacte et cohérente sur téléphone, tablette et ordinateur |

### 1.2 Boucle principale

Épreuves et aventures → ressources et récompenses → boosters ou Forge → cartes et finitions → Codex, progression et nouvelles découvertes → retour au jeu.

Les récompenses soutiennent le plaisir de jouer, pas une obligation de répétition excessive. Aucun contenu déjà publié ne doit disparaître à la fin d'une saison. Pas de paiement, d'énergie payante, d'avantage achetable, ni de mécanisme de rareté temporelle artificielle. Les succès valorisent les actions accomplies sans contraindre le joueur à un parcours unique.

### 1.3 Terminologie

Employer le vocabulaire du jeu : Aetherium, Arcanes, Archives, Codex, Épreuves, Aventures, Couronnes, Éclats, Forge, Chroniques, saisons, collections, boosters, finitions. Respecter les accents et noms canoniques. Les identifiants internes anglais peuvent rester stables sans transparaître dans les libellés français.

---

## 2. Direction artistique (DA)

### 2.1 Signature visuelle — [VALIDÉ]

Fantasy arcanique, pixel art HD détaillé, atmosphère mystérieuse, majestueuse et onirique. Les Marches de Verre évoquent les cristaux, les ruines, les horizons crépusculaires, les ponts et îlots suspendus, les vestiges anciens, les lueurs magiques. L'interface est sombre, à dominante bleu nuit et violet, relevée de filets dorés, de lumière ambrée et d'accents de magie.

La DA doit évoquer un jeu vidéo et non un tableau de bord SaaS, un site marchand ou un collage de styles incompatibles. Les futures régions gardent cette grammaire commune tout en ayant leurs propres biomes, palettes secondaires, silhouettes et motifs.

### 2.2 Palette de référence

Valeurs observées dans `index.html`, `src/navigation.css` et `src/data.js` : elles constituent un point de départ fidèle, non une extraction exhaustive du kit 2.0.

| Rôle | Référence | Utilisation |
|---|---|---|
| Nuit profonde | `#101322` | Fond, zones de repos visuel |
| Violet d'ombre | `#211A3A` | Panneaux, couches secondaires |
| Violet arcanique | `#34234C` | Action secondaire et profondeur |
| Or doux | `#D5AB73` | Filets, bordures et action privilégiée |
| Or clair | `#F8DFAC` | Titres importants et lumière |
| Texte clair | `#E9DEF5` | Contenu lisible sur fond sombre |
| Texte secondaire | `#D4C3E5` | Informations secondaires |

**[STANDARD]** Centraliser les couleurs par rôles sémantiques dans les futurs tokens CSS. Ne pas créer un violet, un or, un rayon ou une ombre différents à chaque nouvelle page. Réserver les couleurs de rareté aux cartes et indicateurs concernés. Les illustrations gardent leurs propres couleurs ; pas de filtre de désaturation généralisé.

### 2.3 Typographie, hiérarchie et iconographie

- **[EXISTANT]** Georgia est présente dans l'interface actuelle ; `system-ui` est utilisé notamment pour certains textes informatifs de l'écran titre.
- **[VALIDÉ]** Les titres de tuiles d'une même famille doivent avoir la même taille, graisse, alignement, couleur de base et traitement. Ne pas diminuer uniquement les titres des mini-jeux.
- **[STANDARD]** La future échelle typographique est commune à toutes les pages. Point de départ : titres d'écran 22–30 px, titres de tuiles 14–18 px, texte courant 14–16 px, métadonnées 12–14 px, à adapter sans sacrifier la lisibilité. Les valeurs finales du kit 2.0 prévalent après validation.
- Icônes pixel art HD appartenant à une même famille : silhouette identifiable, échelle apparente comparable, détourage propre, contraste sur fond sombre. Aucune boîte opaque accidentelle autour des icônes de navigation.
- Les symboles de ressources doivent être reconnaissables et associés à leurs valeurs ; la couleur ne doit jamais être leur seul identifiant. **[VALIDÉ / cible 2.0]** Ressources en haut à droite sans cercles décoratifs superflus.
- Pas de texte généré dans les illustrations lorsque le texte doit être modifiable ou traduit : titres, badges, chiffres et actions relèvent de l'interface HTML/CSS. Exceptions : logo et packaging illustré expressément validés.

### 2.4 Panneaux, tuiles, fonds et effets

- **[VALIDÉ]** Image de tuile occupant son panneau, sans cartouche dessiné inutile. L'habillage (trait doré, titre, gradient de lisibilité, état actif) est homogène. Ne pas ajouter de sous-titres ou icônes redondants pour remplir l'espace.
- Le gradient assombrit localement la zone du texte ; il ne ternit pas l'ensemble de l'illustration. Conserver les couleurs originales, notamment pour les mini-jeux et aventures.
- Fonds illustrés simples derrière les difficultés : chaque niveau possède une ambiance identifiable. Ascension : ciel étoilé/astral, sans arche imposée.
- Fresques validées pour mini-jeux, difficultés et aventures : continuité visuelle entre panneaux lorsque la maquette le prévoit. Ne pas remplacer une fresque approuvée par des images indépendantes sans accord.
- Les effets de lueur restent mesurés. Pas d'animation permanente sur tous les composants, de contour multicolore généralisé, de flou sur le texte ou de décoration intrusive.

### 2.5 Fabrication des assets — mode opératoire

1. Identifier usage, écran, format, ratio et zone de sécurité avant génération.
2. Consulter l'asset ou la maquette approuvée ; conserver composition et identité lorsque seule une variation est demandée.
3. Produire l'illustration sans interface factice, sans titres parasites et sans texte illisible. Pour une fresque, établir un master continu puis découper aux limites prévues ; vérifier les jonctions.
4. Conserver un master de qualité et dériver des fichiers optimisés. PNG pour transparence/pixel art si nécessaire ; WebP adapté aux illustrations et vignettes lorsque le rendu est conservé.
5. Utiliser `object-fit: contain` pour les cartes, logos et éléments complets ; `cover` pour les décors recadrables, avec position focale et zone de sécurité. Jamais `fill` ni dimensions qui écrasent le ratio natif.
6. Vérifier 3 formats (mobile portrait, tablette portrait, ordinateur paysage), silhouettes, détourage, lecture des titres, couleurs et absence de bandes indésirables.
7. Présenter l'asset avant intégration si la DA est nouvelle. Intégrer seulement sur ordre ; vérifier référence, poids, cache, chemins et erreurs 404.

**[STANDARD]** Nom de fichier stable en minuscules ASCII, mots séparés par des tirets, famille ou collection identifiable. Pas de suffixes `final-final`, `copie` ou versions concurrentes actives sans raison. Les noms existants ne sont pas renommés massivement pour satisfaire cette convention.

---

## 3. Design system et responsive — Aetherium 2.0

### 3.1 Architecture de l'expérience

**[VALIDÉ / FUTUR pour le déploiement complet]** La refonte doit préserver le contenu et les règles existants, tout en proposant une expérience compacte multiplateforme. Le Prototype V et le kit graphique validé sont les références à retrouver avant toute implémentation. Ce document ne reconstitue pas leurs dimensions pixel par pixel.

- Une seule logique métier, un seul état et une seule sauvegarde. Des compositions responsive distinctes sont possibles ; ne pas créer trois jeux divergents.
- Navigation persistante et cohérente ; accès rapide au jeu, aux boosters, au Codex/Collection, à la Forge/Atelier et aux succès selon la structure approuvée. Les accès secondaires (Chroniques, tutoriel, réglages) ne concurrencent pas les actions principales.
- **[À VÉRIFIER]** Les libellés et positions exacts du menu 2.0 doivent être repris du prototype. Le CSS consulté contient encore des destinations historiques `jouer`, `boosters`, `collection`, `atelier`. Ne pas supprimer la Forge pour introduire les succès.
- Une action primaire claire par écran. État actif identifiable, Retour cohérent dans les sous-écrans, menu de base accessible selon la maquette.

### 3.2 Trois compositions, un même jeu

| Support | Cible de composition | Contrôle obligatoire |
|---|---|---|
| Mobile portrait | Priorité verticale, commandes accessibles au pouce, inspection sous carte | Menu visible, aucun débordement horizontal |
| Tablette portrait | Répartition adaptée à la largeur, sans agrandir naïvement le mobile | Même lisibilité, mêmes actions, absence de scroll de page sur hubs compacts |
| PC paysage | Fenêtre de jeu centrée et contenue ; proportion de Chemin runique comme référence historique | Plateau + commandes utiles visibles ; aucun étirement ni scroll global imposé |
| Paysage mobile / hauteur réduite | Recomposition ou vue compacte ; accès aux fonctions sans troncature | Aucun bouton inaccessible derrière la navigation |

### 3.3 Contrat de défilement

**[VALIDÉ]** Le hub Épreuves et chaque vue de jeu active doivent tenir sur un écran complet dans les dimensions cibles. Le joueur ne doit pas descendre pour trouver le bouton Jouer, une commande essentielle, le plateau ou le retour. Les tuiles ne doivent pas obliger à scroller pour accéder au concept principal.

**[STANDARD]** Ne pas appliquer un `overflow:hidden` global pour masquer des éléments hors écran. Distinguer :

- Écrans compacts : titre, accueil, hub Épreuves, sélecteurs, plateau actif, choix de boosters lorsque la composition le permet. Contrat : pas de scroll global sur les viewports nominaux.
- Contenus naturellement longs : grille du Codex, listes de succès, Chroniques, historique, aide, notes de version et paramètres détaillés. Défilement interne ou contrôlé autorisé et nécessaire ; navigation et actions essentielles restent accessibles.
- Dimensions extrêmes, zoom ou texte agrandi : préférer un défilement accessible à une commande coupée. Ne jamais bloquer le zoom utilisateur pour atteindre une mesure visuelle.

Utiliser `dvh` avec fallback, `env(safe-area-inset-*)`, `min-width:0`, `min-height:0`, flex/grid et zones de débordement explicites. Ne pas corriger le desktop en réduisant tout via `transform: scale()` : cela floute et dégrade les interactions.

### 3.4 Matrice de recette responsive

Les quatre premières tailles sont issues des tests navigateur consultés. Les autres sont des couvertures recommandées, pas des appareils réellement testés lors de cette rédaction.

| Viewport CSS | Contrôle |
|---|---|
| 360 × 740 | Mobile compact |
| 390 × 844 | Mobile courant ; répéter DPR 3 pour le Codex |
| 768 × 1024 | Tablette portrait |
| 1440 × 900 | Bureau |
| 320 × 568 | Mobile très compact, accessibilité et repli |
| 844 × 390 | Mobile paysage |
| 1024 × 768 | Tablette paysage / petit PC |
| 1366 × 768 | Bureau à faible hauteur |
| 1824 × 1216 | Écran 3:2, simulation d'une taille logique ; vérifier aussi la taille réelle selon le zoom |
| 1920 × 1080 | Bureau large |

**[STANDARD]** Mesurer débordement horizontal `scrollWidth <= clientWidth + 2` ; pour les écrans compacts nominaux, même principe vertical. Vérifier manuellement que toutes les commandes essentielles se trouvent dans le viewport utile, menu et safe areas inclus. Minimum indicatif des cibles tactiles : 44 × 44 px CSS ; contraste texte courant 4,5:1 et grands textes/contrôles 3:1. Tester souris, clavier et tactile, focus visible, `prefers-reduced-motion` et zoom.

---

## 4. Règles par écran

| Écran | Invariants et consignes |
|---|---|
| Écran titre / PWA | **[EXISTANT]** Jouer, Nouveautés, illustration, identité studio, icône spécifique. Portrait/paysage adaptés. Pas d'écran de chargement décoratif réintroduit. Repli si l'image échoue. |
| Accueil | **[VALIDÉ]** Accès jeu et navigation ; Aide/Tutoriel et Paramètres (dont sauvegarde). Éviter les doublons avec le hub. Ne pas déplacer des fonctions vers des menus cachés sans décision. |
| Hub Épreuves | **[VALIDÉ / cible]** Difficulté, mini-jeux et Aventures accessibles sans scroll global. Fresques, titres homogènes, gradients mesurés, absence de sous-titres parasites. |
| Mini-jeu actif | Plateau lisible, règles et actions à portée, difficulté visible, records secondaires après le jeu. Fenêtres PC alignées sur la référence Chemin runique ; ne pas modifier le mobile déjà satisfaisant sans justification. |
| Aventures | Expéditions, Circuits, Confrontations : panneaux identifiables, mêmes règles de titre/action, décor spécifique. Retour clair ; ne pas afficher d'étape sélectionnée décorative non utile. |
| Boosters | Trois packagings homogènes pour la S1 ; illustration centrale distincte, noms lisibles, alignement stable malgré longueurs de texte différentes, mêmes dimensions visuelles. Aucun effet de finition active sur cartes scellées. |
| Ouverture | Révélation claire, cinq cartes, état scellé distinct, récompense attribuée une seule fois, parcours compatible tactile/clavier. Pas de double achat lors d'un clic répété. |
| Codex / Collection | Grille cohérente, filtres stables, progression exacte, inspection sous la carte sur mobile, détails de finitions uniquement si possédées. Les images se chargent sans intervention par scroll. |
| Forge / Atelier | Coût et possession lisibles avant validation, cible explicite, résultat atomique, refus clair si non éligible. Préserver ressources et inventaire. |
| Succès | **[FUTUR / intégration à confirmer]** Catalogue stable, critères vérifiables, déblocage idempotent, distinction entre réussi et verrouillé, succès secrets masqués. Aucun faux déblocage. |
| Chroniques | Contenu narratif lisible, fragments et découvertes selon progression ; aucun spoiler involontaire. Défilement de lecture autorisé. |
| Paramètres | Réglages, sauvegardes, accessibilité et éventuels sons. Confirmation avant opération destructive. Pas de perte de progression lors de la modification d'une préférence. |

Ne pas réordonner les écrans, renommer les modes ou remplacer les composants approuvés pour des raisons purement esthétiques sans accord. Vérifier la navigation après chaque changement de shell.

## 5. Cartes : modèle, recto, verso et finitions

### 5.1 Modèle de données — [EXISTANT]

Une carte possède une identité stable (`id`), un nom, un type, une rareté, un texte de lore, des statistiques (`attack`, `health` dans les données inspectées) et une collection. Les types constatés : Héros, Créature, Sort, Artefact. Les données relatives à Signature et à l'éligibilité au booster sont distinctes.

**[VALIDÉ]** Le recto approuvé comporte titre adaptatif, fenêtre d'illustration calibrée, rareté, type et trois indicateurs statistiques HD dans la présentation validée. Les valeurs et la définition du troisième indicateur doivent être confirmées dans le rendu/code avant toute évolution ; ne pas inventer une troisième statistique métier à partir de la seule maquette.

### 5.2 Raretés : valeurs canoniques constatées

| Clé | Libellé | Poids standard | 5e carte garantie | Couleur | Éclats par doublon | Forge normale |
|---|---|---:|---:|---|---:|---:|
| `common` | Commune | 55 % | 0 % | `#F9FBFF` | 5 | 20 |
| `uncommon` | Inhabituelle | 27 % | 65 % | `#59BD98` | 7 | 45 |
| `rare` | Rare | 12 % | 25 % | `#64AEED` | 10 | 100 |
| `epic` | Épique | 5 % | 8 % | `#C48BEA` | 15 | 220 |
| `legendary` | Légendaire | 1 % | 2 % | `#EEBD68` | 25 | 450 |

Source : `src/data.js`, `src/crafting.js`, `tests/duplicate-rewards.test.mjs` sur `dev`. Ces valeurs ne doivent évoluer qu'au cours d'un chantier d'équilibrage autorisé, avec simulation et tests mis à jour.

### 5.3 Finitions : indépendantes de la rareté — [EXISTANT / VALIDÉ]

| Finition | Probabilité par carte | Traitement artistique |
|---|---:|---|
| Normale | 93 % | Illustration de référence, cadre de rareté |
| Chromatique | 3 % | Reflets irisés maîtrisés, effet propre à la fenêtre d'illustration ; aucun cadre animé sur aperçu scellé |
| Holographique | 2 % | Profondeur et relief interactifs, souris/doigt/inclinaison si disponible ; décor stabilisé |
| Calligraphique | 2 % | Noir et blanc, dessin à l'encre, composition fidèle à l'identité de la carte |

Un seul tirage de finition par carte, distinct du tirage de rareté ; aucune superposition de finitions sur un exemplaire. L'ordre des commandes/onglets de finitions spéciales validé est Calligraphique → Chromatique → Holographique. Cet ordre d'affichage n'est pas la même chose que l'ordre de préférence automatique dans `preferredFinish` (Holographique → Chromatique → Calligraphique → Normale, constaté dans `src/finishes.js`). Ne pas confondre les deux.

Une finition non possédée ne doit pas être sélectionnable en aperçu de collection comme si elle était débloquée. Les exemplaires possédés sont comptés séparément ; le total par finition doit être égal au total de possessions. Préserver les données historiques `owned` et `shiny` et leur migration.

**[FUTUR] Astrale** : finition endgame envisagée, obtenue au moyen d'une monnaie différente des Éclats et d'une section alternative de Forge, avec illustration d'une réalité parallèle traversée de fissures d'Éther. Aucun taux, prix, nom de monnaie, visuel définitif ni accès n'est fixé ici. Ne pas l'insérer dans les tirages actuels ou inventer sa compatibilité Signature sans décision.

### 5.4 Recto et verso — règles de production

- Un seul gabarit recto commun à toutes les collections et finitions. Dimensions apparentes identiques dans un contexte donné ; les cartes des collections II/III ne doivent pas sembler plus petites que celles d'Origines.
- Le titre s'adapte aux noms longs sans sortir du cadre ni déplacer l'illustration. Préserver les trois indicateurs de l'habillage validé, leur alignement et leur netteté.
- Conserver les illustrations et les valeurs existantes quand seul le cadre évolue. Pas de lignes « Archive/Saison/Booster » réintroduites sur le recto validé.
- Le dos officiel est l'unique référence des cartes scellées. Pas de révélation anticipée par couleur, animation, tooltip ou chargement visible du recto.
- Même ratio de cadre, fenêtre d'art, zones de titre et de stats. Ne pas inventer de ratio numérique : mesurer le master validé et consigner la valeur dans le manifeste d'assets.
- Tester les noms les plus longs, les cinq raretés, toutes les finitions, les trois collections, le mode scellé et l'inspection mobile.

## 6. Saisons, collections et nouveaux contenus

### 6.1 Architecture actuelle — [EXISTANT]

Chaque saison comporte trois collections de 24 cartes, soit 72 cartes planifiées. Les saisons publiées restent permanentes.

| Saison | Collection | ID des cartes | État observé |
|---|---|---|---|
| I — Les Marches de Verre | Origines | 1–24 | Publiée |
| I | Les Reflets brisés | 25–48 | Publiée |
| I | Au-delà du Verre | 49–72 | Publiée, 23 en booster + Signature |
| II — Le Plateau Nébuleux | Collection I (nom de travail) | 73–96 | Réservée, non publiée |
| II | Collection II (nom de travail) | 97–120 | Réservée, non publiée |
| II | Collection III (nom de travail) | 121–144 | Réservée, non publiée ; Signature prévue dans métadonnées |

`src/seasons.js` contient la structure ; `src/collection-data.js` ne construit les catalogues et boosters jouables qu'à partir des collections marquées publiées. Un ID réservé ou un brouillon narratif ne doit jamais créer automatiquement une carte jouable. Pas de réutilisation ni de renumérotation des IDs publiés.

### 6.2 Signature

**[EXISTANT]** La carte 72, Signature de la S1, est visible dans le Codex mais exclue des boosters et de la Forge. Elle est liée à l'aventure finale Le Dernier Accord, accessible après les trois premières expéditions, avec quatre actes ; sa Chromatique est liée à la Maîtrise de cette aventure. Préserver le caractère narratif et les restrictions d'obtention. Les futures Signatures ne reprennent pas automatiquement les mêmes règles sans validation de leur scénario.

### 6.3 Procédure d'ajout d'une collection ou saison

1. Consulter bible narrative, cartes existantes, fragments, statuts de publication et slots réservés.
2. Définir région, arc narratif, trois collections, événements, catégories de cartes et éventuelle Signature ; faire approuver avant production massive.
3. Créer le catalogue de travail avec IDs, titres, types, raretés, lore et stats approuvées ; détecter doublons de noms et d'IDs.
4. Définir les règles de booster et d'exclusion, en garantissant qu'une rareté tirable a toujours une carte éligible.
5. Produire les illustrations selon un plan de lots, puis leurs vignettes et finitions. Vérifier chaque visuel contre son nom/lore.
6. Créer le packaging commun et l'identité centrale de la collection, sans déroger au gabarit des boosters validés.
7. Raccorder le registre de collection, Codex, pools, Forge, progressions, succès et sauvegardes ; ne pas coder en dur une limite à 72 hors compatibilité historique explicitement documentée.
8. Tester en état non publié et publié, avec sauvegardes anciennes et neuves, tirages, exclusions et ratios d'images. Contrôler que les anciennes collections restent accessibles.
9. Demander validation des contenus, de la DA et de la recette ; activer `released` et publier uniquement sur autorisation.

---

## 7. Boosters, Forge et économie

### 7.1 Boosters — [EXISTANT]

- Prix de base : 100 Couronnes ; cinq cartes par paquet.
- Quatre tirages de rareté standard et un cinquième garanti au moins Inhabituel selon le tableau §5.2.
- Dans un paquet, éviter de reprendre la même carte d'une rareté s'il reste une carte de cette rareté non tirée ; les doublons restent possibles lorsque la rareté est épuisée. Ne pas changer le tirage de rareté pour forcer une carte différente.
- Un tirage de finition par exemplaire. Ne pas multiplier les chances de rareté ou de finition en affichant plusieurs effets.
- Les doublons rapportent les Éclats définis au §5.2 ; la finition Chromatique ne double pas ce gain.
- Les boosters d'une collection n'utilisent que son pool publié et éligible. La Signature 72 est exclue.

### 7.2 Packaging — [VALIDÉ]

Cadre, logo, typographie, proportion, emplacement des titres, mentions de saison et « 5 cartes » communs. Seule l'illustration centrale et le nom de collection différencient naturellement les paquets. Le booster Origines est la référence historique d'harmonisation ; Reflets brisés et Au-delà du Verre reprennent ses codes. Ne pas générer trois emballages indépendants sans référence commune.

Aligner les zones texte et boutons avec une hauteur réservée identique ; éviter qu'un titre de deux lignes décale le pack en bas. Ne pas déformer le paquet pour le faire entrer dans la grille. Vérifier visuellement les trois paquets côte à côte puis en mobile.

### 7.3 Forge — [EXISTANT]

La fabrication normale cible une carte non possédée, éligible, à coût déterminé par rareté. La Signature est exclue, le solde d'Éclats est vérifié et la réussite doit produire un état cohérent. Le module `src/crafting.js` retourne un nouvel état sans tirage aléatoire ni mutation des probabilités. La Forge ciblée de finitions possède des audits dédiés dans la CI ; ses coûts exacts ne sont pas retranscrits faute de consultation complète du module correspondant. Les contrôler avant toute modification.

### 7.4 Contrat de transaction — [STANDARD]

Pour tout achat, fabrication ou récompense : vérifier l'éligibilité et le solde au moment de l'action, calculer une seule fois le résultat, enregistrer de manière cohérente inventaire et ressources, désactiver les déclenchements concurrents, puis afficher le résultat. Un rechargement, un double clic ou une fermeture d'animation ne doit pas dupliquer une récompense ou consommer deux fois le prix. Toute nouvelle source de ressources doit être évaluée sur la progression globale et non isolément.

### 7.5 Équilibrage

Ne pas augmenter ou réduire un taux parce qu'une session individuelle semble chanceuse ou malchanceuse. Comparer les audits de référence : temps d'obtention, gains par épreuve/difficulté, valeur des doublons, coût des fabrications, progression vers complétion, cas débutant et collection avancée. Utiliser des graines déterministes et documenter les hypothèses, distributions et résultats. Aucune nouvelle monnaie sans fonction identifiable, source et dépense clairement définies et approbation.

## 8. Épreuves, difficultés et aventures

### 8.1 Épreuves

**[EXISTANT]** Cinq mini-jeux apparaissent dans la structure historique et les tests. Les familles de code correspondent aux runes, mémoire, logique/verrou, fouilles et alchimie. Les noms exacts affichés et mécaniques détaillées doivent être lus dans le build cible avant de modifier le gameplay. Chemin runique, Fouilles interdites et Laboratoire arcanique sont des références établies.

Les règles de chaque épreuve restent spécifiques : l'interface commune ne doit pas supprimer sa mécanique. Pour le Laboratoire arcanique, ne pas afficher sous la recette la liste qui révèle les ingrédients recherchés ; préserver la difficulté Maîtrise réhaussée. Pour Fouilles, ne pas réintroduire les barres bleues purement décoratives retirées. Les records et récompenses ne doivent pas détourner le focus de l'action.

### 8.2 Difficultés

| Niveau | Intention | État à respecter |
|---|---|---|
| Initiation | Apprentissage et prise en main | Mode existant, conserver accessibilité |
| Maîtrise | Règles plus exigeantes et réflexion | Mode existant, équilibrage déjà travaillé |
| Aventure | Niveau / progression de difficulté nommé dans la conception | Disponibilité et comportement exacts à confirmer par épreuve |
| Ascension | Endgame, mécaniques plus riches et réflexion avancée | Concept validé, déploiement complet non attesté ; ne pas simplement augmenter les chiffres |

**[STANDARD]** Une nouvelle difficulté doit préciser : règles différentes, conditions de victoire/échec, durée cible, aides, récompenses, records, comportement lors d'un changement de mode, et compatibilité mobile. Conserver une difficulté sélectionnée de manière cohérente entre écrans lorsque le fonctionnement existant le prévoit. Pas de raccourci qui attribue une victoire d'un autre niveau.

### 8.3 Aventures — [VALIDÉ / état d'implémentation à confirmer par mode]

- Expéditions : parcours scénarisés et progression par étapes ; respecter déblocages, reprise et récompenses narratives.
- Circuits : parcours d'épreuves ; même famille de présentation et bouton d'accès qu'Expéditions. Ne pas dupliquer le système de progression sans nécessité.
- Confrontations : identité graphique propre, personnage face à un colosse comme concept de panneau validé. Règles précises à prendre dans le module existant et non inventées dans ce référentiel.
- Le Dernier Accord : finale de S1, traiter la Signature comme récompense narrative distincte.

### 8.4 Fiche obligatoire pour toute nouvelle épreuve ou aventure

Nom et identifiant ; objectif joueur ; mécanique ; commandes ; conditions de début, victoire, échec et abandon ; différences de difficulté ; récompenses et anti-duplication ; états de sauvegarde/reprise ; lien narratif ; maquette de chaque composition ; assets ; tests unitaires et navigateur ; critères de validation.

---

## 9. Codex, succès et progression

### 9.1 Archives vivantes — [EXISTANT]

L'historique de découvertes doit être borné, ignorer les entrées invalides et rester compatible avec les anciennes sauvegardes dépourvues d'historique. La progression, les raretés, vitrines et découvertes reflètent les possessions réelles, pas les entrées fictives. Seules les collections effectivement publiées sont complétables. Le filtrage n'altère pas les sauvegardes.

### 9.2 Fluidité du Codex — régressions à empêcher

**[EXISTANT / VALIDÉ]** Les tests `chromatic-browser-smoke.mjs` couvrent les 24 cartes de chaque collection S1, leur chargement sans scroll forcé, les miniatures distantes, la pause des effets hors viewport, la reprise près du viewport, la stabilité des éléments DOM et l'absence de mutation de la sauvegarde lors des filtres. Les corrections historiques ont également visé le flou d'aperçu sur mobile, les losanges parasites sur le texte et les différences de taille entre collections.

- Ne pas réintroduire un lazy-loading qui oblige à faire défiler la page pour que les cartes se chargent ; les tests actuels attendent des vignettes de collection chargées naturellement (attribut `eager` constaté).
- Charger des miniatures optimisées pour la grille, l'art HD pour inspection selon le besoin. Éviter de décoder toutes les images HD simultanément.
- Observer les cartes proches de la fenêtre pour activer les effets. Suspendre animation et GPU inutiles hors écran ; ne pas transformer/animer la page entière.
- Éviter la reconstruction intégrale du DOM lors de simples filtres ou mises à jour de progression. Conserver sélection, position de lecture et contrôles stables.
- L'inspection mobile se place sous la carte sélectionnée selon le modèle validé ; ne pas déplacer systématiquement vers une modale floue ou masquée par le menu.

### 9.3 Succès — [STANDARD / intégration à confirmer]

L'historique du projet comporte un chantier de catalogue et de raccordement des succès à Noctiloom Studio. Le texte définit ici les invariants d'intégration, pas un nouveau catalogue ni un état de livraison.

- Identifiant permanent, intitulé, description claire, catégorie, condition de déclenchement et éventuel secret.
- Évaluation à partir d'événements métier fiables et des données réelles ; état persistant, notification une seule fois ; import et réconciliation sans doublon.
- Ne pas attribuer un succès à un brouillon de saison, à une action annulée ou à un clic de navigation.
- Toute récompense de succès, si approuvée, doit être unique et testée séparément.
- Prévoir rétrocompatibilité, mode dev isolé, fonctionnement si la plateforme est indisponible et protection des spoilers. Consulter le brief et le catalogue plateforme avant branchement.

## 10. Lore et rédaction

**[VALIDÉ]** La bible narrative S1 constitue la référence canonique des futures histoires. Elle doit être consultée avant toute rédaction de saison, personnage, événement, carte, fragment, Chronique ou aventure.

- Chaque carte apporte une parcelle de l'histoire ; éviter de raconter tout le monde dans un seul texte. Respecter orthographe des noms propres, relations, événements, lieux, temporalité, règles magiques et continuité des Signatures.
- S2 — Le Plateau Nébuleux — ouvre une autre région tout en restant cohérente avec les événements des Marches de Verre. Le titre et la structure sont enregistrés ; les titres de collections et les 72 noms non validés ne doivent pas être inventés comme des faits canoniques.
- Pour un nouveau texte : relever les faits canoniques, proposer le raccord, vérifier contradictions, soumettre le lot, puis archiver le texte accepté et sa version.
- Ton joueur : français naturel, évocateur, mystérieux, précis dans les consignes et sans accumulation de formules grandiloquentes. Les règles et tutoriels privilégient la clarté ; le lore porte l'atmosphère.
- README et annonces publiques : présentation sans solutions, recettes secrètes ni révélations narratives. Détails de probabilités et procédures internes dans la documentation appropriée. Les documents techniques placés dans un dépôt public restent lisibles par les joueurs : séparer ou signaler les éléments à spoilers et ne pas publier de bible confidentielle par défaut.

## 11. Sauvegardes, PWA et intégrité des données

### 11.1 Sauvegarde — [EXISTANT]

Progression locale dans le navigateur, sans compte ni transfert automatique vers un serveur. Clé de production observée : `aetherium-save-v1`. Clé de prévisualisation dev constatée dans les tests : `aetherium-dev-save-v1`. Un export portable JSON doit conserver les données de gameplay. Les tests vérifient le format, la compatibilité, l'intégrité par checksum, les cartes connues, les valeurs incohérentes et la taille maximale prévue par le module.

La somme de contrôle ne constitue pas une preuve d'authenticité anti-triche. Elle sert à détecter une altération ou corruption du fichier. Ne pas promettre davantage.

### 11.2 Mode opératoire pour une modification de schéma

1. Inventorier champs et anciennes versions : possessions, finitions, ressources, records, succès, expéditions, alchimie et autres progressions présentes.
2. Prévoir des valeurs par défaut et migrations explicites, sans écraser un état valide. Conserver les IDs existants et la clé historique sauf migration dûment approuvée.
3. Tester ancienne sauvegarde → migration → sauvegarde → rechargement ; aller-retour export/import ; données corrompues, incomplètes, trop volumineuses ou d'origine incompatible.
4. Afficher un récapitulatif avant confirmation d'import. Capturer la sauvegarde précédente avant écriture ; si la sauvegarde de secours ou l'écriture échoue, préserver l'état précédent. Annulation du dernier import accessible.
5. Vérifier inventaire et compteurs de finitions, absence de perte de cartes, ressources, records et progressions. Interdire l'import croisé dev/production tel que couvert par les tests.
6. Avertir le joueur que l'effacement des données navigateur efface également les sauvegardes locales de secours ; encourager un fichier exporté hors navigateur.

### 11.3 Environnement de développement

**[VALIDÉ / STANDARD]** Les aides de test, soldes simulés et récompenses expérimentales restent isolés de la version publique. Lorsque des récompenses sont désactivées pour une prévisualisation, l'état doit être visible et limité à cette prévisualisation ; ne pas retirer silencieusement les gains du jeu réel. Aucun test destructif sur une vraie sauvegarde joueur.

### 11.4 PWA et écran titre

Préserver manifeste, icônes personnalisées, `viewport-fit=cover`, écran titre Jouer/Nouveautés et comportements clavier. L'écran titre ne doit pas bloquer indéfiniment l'accès au jeu si une image manque. Toute modification du manifeste, des URLs d'assets ou du cache doit être testée sur installation neuve et mise à jour existante. Ne pas promettre un fonctionnement hors ligne complet sans test du service worker et des ressources requises.

## 12. Architecture technique et performance

### 12.1 Socle constaté et conventions

**[EXISTANT]** Jeu statique HTML/CSS/JavaScript : `index.html`, `src/`, `assets/`, `tests/`, `scripts/`, manifeste et workflow GitHub Actions. Node 22 est utilisé dans le workflow consulté. Le dépôt `dev` ne renvoyait pas de `package.json` au chemin racine consulté ; ne pas inventer une commande `npm test` ou une chaîne de compilation.

**[STANDARD]** Séparer données, règles pures, gestion d'état, rendu, interactions et styles. Réutiliser les registries existants ; ne pas dupliquer les cartes, probabilités ou coûts dans plusieurs pages. Privilégier un correctif ciblé plutôt qu'une réécriture sans besoin. Centraliser progressivement les tokens et composants, sans supprimer des styles historiques avant audit de leurs usages.

### 12.2 Cartographie des références vérifiées

| Fichier | Responsabilité constatée |
|---|---|
| `index.html` | Structure, feuilles de style et écran titre |
| `src/data.js` | Cartes Origines, raretés, tirages et taux de finition |
| `src/seasons.js` | Saisons, slots et statuts de publication |
| `src/collection-data.js` | Catalogue publié, registre de boosters et exclusions |
| `src/finishes.js` | Inventaires de finitions, compatibilité historique |
| `src/crafting.js` | Fabrication normale et coûts |
| `src/living-archives.js` | Archives vivantes (module référencé par tests) |
| `src/save-backup.js` | Sauvegarde portable (module référencé par tests) |
| `src/navigation.css` | Navigation historique, Atelier et ressources |
| `src/trial-hub.css` | Hub Épreuves et sous-vues |
| `.github/workflows/verify.yml` | Pipeline de validation |

Les autres CSS et modules sont à cartographier selon les besoins. Une présence dans les imports ou les tests n'est pas une revue exhaustive de leur contenu. Inspecter le code effectif et l'ordre des styles avant ajout de règles de surcharge.

### 12.3 Performance et compatibilité

- Éviter les bibliothèques externes et dépendances lourdes sans bénéfice mesurable. Pas de framework introduit dans une simple retouche CSS.
- Images : tailles adaptées à l'usage, dimensions intrinsèques déclarées, vignettes distinctes, pas de requêtes inutiles ou d'assets manquants. Priorité au rendu immédiatement visible ; conserver le contrat de chargement du Codex.
- Effets : limiter les grandes surfaces filtrées et animations concurrentes ; utiliser `requestAnimationFrame` pour les interactions visuelles si nécessaire ; suspendre hors écran et respecter le mouvement réduit.
- Interactions : un seul listener logique par action, nettoyer observers et événements temporaires. Gérer clic, toucher, clavier et retour ; pas de fonction uniquement au survol.
- Compatibilité : chemins relatifs pour le jeu hébergé sous un sous-répertoire ; ne pas introduire d'URL locale en production. Vérifier les caches et versions d'assets après déploiement.
- Popovers et dialogues : ne pas invoquer `showPopover()` sur un élément sans attribut `popover` valide ; vérifier état et support API, prévoir fallback accessible. Ne pas avaler une exception pour faire passer un test.
- **[STANDARD]** Mesurer avant/après sur scénarios identiques (cache froid/chaud, DPR 3, mobile/desktop) : temps de chargement des vues, octets d'images, stabilité du DOM, fluidité et exceptions. Fixer un budget chiffré définitif après relevé de base, pas à partir d'une supposition.

## 13. Modes opératoires de développement

### 13.1 Demande de changement

1. Reformuler le résultat attendu et délimiter le périmètre (écran, support, branche, éléments à préserver).
2. Relire le référentiel, les maquettes, les fichiers de la branche concernée et les tests existants. Vérifier si une correction a déjà été réalisée.
3. Identifier le problème réel, son scénario reproductible et la cause. Ne pas accumuler des surcharges arbitraires.
4. Pour une demande de design seule, produire la maquette/asset sans écriture sur le dépôt. Pour une implémentation autorisée, cibler `dev` ou la branche autorisée.
5. Modifier le minimum nécessaire, préserver sauvegardes et mécanique. Si un autre changement indispensable est découvert, signaler l'écart de périmètre et obtenir l'accord avant extension.
6. Exécuter les contrôles ciblés, puis non-régression. Fournir preuves et liste des fichiers modifiés.
7. Présenter le résultat, les limites, le lien de prévisualisation réel s'il existe et l'état de la CI ; attendre ordre de fusion sauf autorisation conditionnelle explicite déjà fournie.

### 13.2 Git et publication

- **[VALIDÉ]** Dépôt cible : `Noctiloom-Studio/Aetherium`. Branches pérennes souhaitées : `main` (publique) et `dev` (travail). Branches temporaires seulement si justifiées et autorisées ; aucune suppression de branche sans ordre.
- Avant écriture, confirmer repo, branche, SHA de départ et modifications déjà présentes. Lire `main` et `dev` quand un écart de version affecte le résultat. Ne pas écraser le travail d'un autre assistant ou contributeur.
- Commits atomiques, messages explicites, pas de mélange entre chantier graphique et rééquilibrage. Préférer une PR ou une comparaison vérifiable avant fusion.
- Ne jamais déclarer qu'un upload, un commit, un push, un déploiement ou un merge est réalisé si l'action n'a pas retourné une confirmation. Ne jamais fournir un lien de déploiement inventé.
- Vérifier le pipeline de la révision effectivement candidate à la fusion. Aucun merge si contrôle rouge, test manquant critique ou régression connue, sauf décision explicite du responsable documentée avec risque ; jamais contourner un contrôle pour obtenir artificiellement du vert.
- Si incident post-publication : identifier le commit, préserver les données, proposer un revert ciblé ou correctif compatible ; ne pas pratiquer de réécriture d'historique non autorisée.

### 13.3 Travail avec plusieurs assistants IA

Les assistants doivent lire ce fichier avant intervention et citer les règles concernées dans leur compte rendu. Utiliser la dernière version validée de la DA et du code, pas une maquette reconstituée de mémoire. En cas de travail concurrent, annoncer périmètre, branche et fichiers ; vérifier le diff avant de modifier. Aucun assistant ne décide seul d'une nouvelle DA, d'une nouvelle économie, d'une publication ou d'une refonte globale.

**Format minimal de compte rendu :** demande ; branche et révision ; fichiers touchés ; règles préservées ; tests réellement exécutés et résultats ; captures ou mesures pertinentes ; points non testés ; risques restants ; statut commit/push/fusion/déploiement.

## 14. Tests et critères de recette

### 14.1 Pipeline constaté — [EXISTANT]

Workflow `Verify static game`, déclenché sur PR et push `main` dans le fichier `dev` consulté. Ne pas en déduire qu'un push direct sur `dev` déclenche forcément ce même pipeline. Le workflow comporte :

```sh
find src -name '*.js' -type f -print0 | xargs -0 -n1 node --check
node --experimental-default-type=module --test tests/living-archives.test.mjs
node --experimental-default-type=module --test tests/save-backup.test.mjs
node --experimental-default-type=module --test tests/duplicate-rewards.test.mjs
node scripts/audit-economy.mjs
node scripts/audit-finish-forge.mjs
node scripts/audit-trial-economy.mjs
```

Il exécute ensuite chaque `tests/*-smoke.mjs` et agrège les échecs. Enfin un serveur local et Chromium headless sont lancés sur les ports 8765 et 9222, avec `AETHERIUM_BROWSER_TEST=1`, pour :

- `tests/booster-browser-smoke.mjs` ;
- `tests/trial-responsive-browser-smoke.mjs` ;
- `tests/chromatic-browser-smoke.mjs` ;
- `tests/onboarding-browser-smoke.mjs`.

Sans la variable navigateur, certains scripts quittent avec succès sans effectuer le scénario Chromium. Ne jamais présenter ce saut comme un test navigateur réussi. Les tests responsives historiques peuvent attendre une composition ancienne (ex. choix défilants, portail sous le plateau) : lors d'une refonte explicitement approuvée, mettre à jour les assertions de structure pour refléter le nouveau contrat tout en conservant les contrôles de fonctionnalité et de sécurité.

### 14.2 Recette fonctionnelle transversale

| Périmètre | Contrôles minimaux |
|---|---|
| Titre et navigation | Démarrage, Jouer, Nouveautés, Retour, focus, destinations et état actif |
| Épreuves | Cinq jeux accessibles, modes disponibles, début/fin/rejouer, victoire/échec, records, récompenses uniques |
| Aventures | Déblocages, étapes, reprise, abandon, finale, Signature, refus hors conditions |
| Boosters | 5 cartes, solde exact, garantie, pools, doublons, finitions, ouverture répétée, cartes scellées |
| Codex | Trois collections de 24, filtres, possessions, ordre de finitions, aperçu, chargement naturel, absence de flou |
| Forge | Coûts, carte possédée, insuffisance, exclusion Signature, conservation des finitions |
| Saisons | Brouillons absents des tirages, anciennes saisons présentes, complétion et IDs stables |
| Sauvegarde | Neuve/ancienne, import/export, corruption, rollback, échec d'écriture, séparation dev/production |
| Succès | Si intégrés : conditions, rétrocompatibilité, événement unique, absence de faux positifs, secret |
| Technique | Pas d'exception JS non gérée, d'asset absent, de scroll interdit, de commande masquée, de perte de données |

### 14.3 Contrôles visuels de non-régression

Comparer captures avant/après aux mêmes dimensions et au même état. Vérifier : cadrage sans déformation ; couleurs non ternies ; titres uniformes ; filet doré ; icônes détourées ; alignement des trois boosters ; tailles des cartes ; netteté mobile ; absence de losanges parasites ; lisibilité du menu et des ressources ; absence de scroll de page sur hub/plateau nominal ; thème et composition de chaque aventure. Tester une partie réelle sur chaque famille de support quand le moyen de test est disponible ; sinon déclarer précisément la simulation utilisée.

### 14.4 Historique des incidents à transformer en contrôles

| Incident ou correction historique | Garde-fou |
|---|---|
| Paquets décalés selon le nom | Réserver la hauteur du titre ; comparer les trois emballages |
| Carte II/III plus petite que I | Ratio et dimensions de gabarit communs |
| Codex nécessitant un scroll pour charger | Test cache froid sans scroll et miniature distante |
| Flou de l'inspection mobile | Contrôle DPR élevé, pas de scale global |
| Effets Chromatiques indésirables | Test état scellé et pause hors viewport |
| Losanges ou symboles parasites | Inspecter couches/pseudo-éléments sur le texte |
| Mini-jeux visuellement disparates | Typographie, iconographie, gradient, gabarit communs |
| Mobile bon mais tablette/PC trop longs | Matrice multi-écrans avec contrôle hauteur utile |
| Icônes opaques sur le menu | Détourage vérifié sur fond réel |
| `showPopover` non supporté sur élément non-popover (incident rapporté le 28/11) | Contrat DOM + test onboarding Chromium sans exception ; état actuel de résolution à vérifier |

### 14.5 Définition de « terminé »

Un chantier est terminé lorsque le périmètre autorisé est réalisé, le rendu est conforme aux maquettes, les tests applicables ont réellement réussi, aucun comportement existant hors périmètre n'a régressé, les sauvegardes sont compatibles, les preuves sont fournies, les limites déclarées et le responsable valide si son accord est requis. « Modifié », « testé », « validé », « fusionné » et « publié » sont cinq états distincts.

---

## 15. Communication, licences et documentation

- **[VALIDÉ]** Noctiloom Studio : messages humains, naturels, concis, format lisible sur Discord mobile, pas de signature ni de slogan automatique dans les posts. Chaque jeu garde sa propre identité visuelle.
- Le canal/forum Codex est destiné aux découvertes, astuces et conseils ; les bugs et retours techniques relèvent de leurs espaces dédiés. Prévenir les spoilers dans les titres et annonces.
- Les annonces décrivent uniquement les changements réellement disponibles ou signalent explicitement leur statut de développement. Présenter le bénéfice joueur, pas une liste de détails CSS sans intérêt.
- README : conserver le rôle de présentation publique, l'identité du jeu, le lien officiel à vérifier avant publication, la gratuité, la sauvegarde et la découverte. Ne pas y inclure de solutions ou de bible narrative complète. Le README consulté contient déjà quelques détails sur la Signature ; une éventuelle réduction de spoilers est un chantier distinct, non effectué ici.
- Respecter la licence du dépôt : README consulté indiquant tous droits réservés et code non libre malgré un dépôt public. Vérifier le fichier `LICENSE` avant réutilisation externe. Documenter provenance et droits des nouveaux assets, sons et polices.
- **[FUTUR]** Audio : palette d'ambiance et bruitages désactivables envisagés. Aucun fournisseur, morceau ou licence n'est validé ici. Ne pas ajouter un son en lecture automatique intrusive ; prévoir contrôle utilisateur et fichier autorisé.

## 16. Points à verrouiller avant Aetherium 2.0

| Sujet | État au 30/11/2026 | Décision nécessaire |
|---|---|---|
| Kit graphique / Prototype V | Direction et travail de maquette établis dans les échanges ; fichiers non inspectés ici | Archiver le kit de référence, exporter tokens, ratios, assets et compositions |
| Navigation exacte | Historique du code et cible de refonte coexistent | Figer libellés, ordre, accès Forge/Succès et comportement mobile/tablette/PC |
| Gabarit cartes | Recto et dos validés ; mesures exactes non extraites | Consigner ratio, dimensions et zones de sécurité mesurés sur master |
| Trois indicateurs de carte | Présentation validée ; deux stats métier confirmées | Documenter sens et source du troisième indicateur |
| Responsive | Objectif sans scroll établi ; anciens tests encore visibles | Recette 2.0 et critères de compatibilité par viewport |
| Ascension et Aventure | Noms et intentions connus ; activation par mode non confirmée | Règles et récompenses approuvées, état d'activation réel |
| Astrale | Concept validé, chiffres non fixés | Monnaie, coûts, obtention, inventaire et compatibilité |
| Succès | Chantiers signalés dans les échanges | Vérifier catalogue, intégration et CI réelle |
| Forge de finitions | Audits présents, barème complet non vérifié | Relever coûts exacts dans les sources, ne pas inventer |
| S2 | Métadonnées réservées, collections non publiées | Bible, noms, illustrations, catalogue et tests de publication |
| Audio | Intention connue | Palette, droits, compression, réglages et tests |
| État main/dev et CI | Lecture partielle de `dev`, pas d'exécution | Comparaison des branches et recette de la révision de livraison |

Les points non verrouillés ne bloquent pas une correction sans rapport avec eux. Ils bloquent toute décision irréversible qui en dépend.

## 17. Fiche de validation réutilisable

À copier dans le compte rendu d'un chantier :

- [ ] Périmètre, branche et révision de départ vérifiés.
- [ ] Dernières décisions et maquettes approuvées consultées.
- [ ] Règles métier, IDs, économie et sauvegardes préservés ou changements explicitement approuvés.
- [ ] DA respectée, images non déformées, textes et icônes harmonisés.
- [ ] Mobile, tablette et PC contrôlés ; scroll conforme au type d'écran.
- [ ] Fonctionnement clavier/tactile, focus et lisibilité contrôlés.
- [ ] Cas d'échec, double action, reprise et réinitialisation contrôlés si pertinents.
- [ ] Tests ciblés puis suite de non-régression exécutés ; résultats réels consignés.
- [ ] Aucun blocage critique, exception non gérée ou perte de données constaté dans le périmètre testé.
- [ ] Diff, liste des fichiers, preuves et limites transmis.
- [ ] Autorisation obtenue pour commit/push/merge/déploiement selon périmètre.
- [ ] Documentation et communication mises à jour si nécessaire.

## 18. Sources, portée et entretien du référentiel

### Sources directes consultées le 30 novembre 2026

Dépôt : [Noctiloom-Studio/Aetherium — dev](https://github.com/Noctiloom-Studio/Aetherium/tree/dev). Lecture seule.

- [README.md](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/README.md) : identité, saisons, Signature, sauvegarde, gratuité.
- [index.html](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/index.html) (extrait) : écran titre, styles, manifeste et structure.
- [src/data.js](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/data.js), [src/seasons.js](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/seasons.js), [src/collection-data.js](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/collection-data.js), [src/crafting.js](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/crafting.js), [src/finishes.js](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/finishes.js).
- [src/trial-hub.css](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/trial-hub.css) et [src/navigation.css](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/src/navigation.css) (extraits).
- [Workflow verify.yml](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/.github/workflows/verify.yml), [duplicate-rewards.test.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/duplicate-rewards.test.mjs), [living-archives.test.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/living-archives.test.mjs), [save-backup.test.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/save-backup.test.mjs), [trial-responsive-browser-smoke.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/trial-responsive-browser-smoke.mjs), [chromatic-browser-smoke.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/chromatic-browser-smoke.mjs), [onboarding-browser-smoke.mjs](https://github.com/Noctiloom-Studio/Aetherium/blob/dev/tests/onboarding-browser-smoke.mjs) (tout ou extraits selon fichier).

### Sources de conception

Synthèse des échanges Aetherium du 20 au 29 novembre 2026 : harmonisation boosters, audit chromatique, chantiers 01 à 09, Codex 2.5, sauvegardes, PWA, recto, saisons, Épreuves, Aventures, responsive, lore S1, brainstorm Ascension/Astrale, kit graphique 2.0 et Prototype V. La bible complète, les images de référence et le prototype ne sont pas reproduits ou mesurés dans cette édition.

### Limites de cette édition

Lecture partielle de la branche `dev`, non épinglée à un SHA global ; pas d'audit complet de `main`, pas d'exécution de tests, pas de rendu du jeu, pas de vérification exhaustive des assets et modules. Plusieurs chemins sondés renvoyaient 404, notamment `AGENTS.md`, `package.json`, `docs/NOCTILOOM-PLATEFORME.md` et des chemins supposés de modules de Forge de finitions/récompenses ; cela ne prouve pas l'absence de fonctionnalités correspondantes. Les valeurs chiffrées nouvelles de responsive, accessibilité et typographie sont des standards proposés et non des mesures validées. Aucun fichier GitHub n'a été modifié.

### Entretien

Mettre à jour ce référentiel après toute décision qui change un invariant : DA, économie, sauvegarde, architecture de saison, navigation, mode de jeu ou politique de publication. Tenir un historique daté, documenter décision et justification, conserver l'ancien comportement dans les notes de migration si nécessaire. Une fois ratifié, pointer vers ce document depuis les instructions de contribution ou un `AGENTS.md` autorisé, sans dupliquer l'intégralité des règles. Ne pas exposer de secrets narratifs supplémentaires dans un dépôt public.

| Version | Date | Évolution | Validation |
|---|---|---|---|
| 1.0 | 30/11/2026 | Première consolidation des règles, DA, procédures et garde-fous | À ratifier |

**Principe final : améliorer Aetherium sans effacer ce qui fait Aetherium.**
