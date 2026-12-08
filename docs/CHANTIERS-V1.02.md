# Aetherium v1.02 — Le Sanctuaire des Vestiges

Feuille de route validée le 7 décembre 2026. Dernière grande mise à jour mécanique prévue de la saison I. Développement sur dev, publication sur main uniquement après recette et accord. La v1.01 reste le socle des Confrontations.

## Stratégie de publication validée

Les travaux v1.01 et v1.02 restent réunis sur dev. Aucune publication intermédiaire de la v1.01 ni séparation des branches. La version publique 1.0 reste inchangée jusqu'à la recette complète des deux ensembles de travaux. Une seule release globale sera ensuite publiée sur main après validation et autorisation. Le numéro définitif de cette release sera décidé ultérieurement ; v1.01 et v1.02 désignent uniquement les chantiers de développement internes.

## Architecture et contraintes

- Couronnes : Épreuves et boosters ; Éclats : doublons et Forge ; Vestiges : Confrontations et Sanctuaire.
- Vestiges persistants entre saisons, non expirants, gratuits, jamais achetés en argent réel.
- Aucun avantage statistique lié aux récompenses cosmétiques ; pas de contournement des conditions secrètes de découverte.
- HUD compact à trois ressources ; navigation basse inchangée. Sanctuaire accessible depuis Confrontations, quatre onglets : Récompenses, Aethérique, Titres, Archives.
- Pixel art HD arcanique, minuit #171326, violet #38264F, améthyste #9670C5, or #D4B477, ivoire #EFE4CD. Assets originaux soumis à validation avant intégration. Portrait sans défilement, mobile/tablette/PC, aucune déformation.
- Aucun aperçu d'une finition non possédée. Dos officiel conservé par défaut. Sauvegardes historiques, export/import, restauration, profil Noctiloom conservés. Isolation des préversions.
- Pas de spoiler dans les communications publiques ; aucun changement non nécessaire des autres modes.

## Chantiers et critères de sortie

| N° | Chantier | Livrables | Validation |
|---|---|---|---|
| 01 | Fondations et sauvegardes | Solde initial zéro, historique par identifiant stable de saison et adversaire, migration, validation stricte, sauvegarde locale et portable, synchronisation | Anciennes parties préservées, données nouvelles persistantes, victoire comptée une seule fois |
| 02 | Économie | Récompenses 30 rangs, bonus première victoire, attribution unique, aucun gain sur défaite/abandon | Tests des gains, aucune duplication par rendu/rechargement |
| 03 | UI Vestiges | Icône originale, HUD, récompense et première victoire sur sélection, gain en résultat | Recette portrait sans débordement |
| 04 | Sanctuaire | Panneau illustré, navigation interne quatre onglets, catalogue extensible, confirmation et conditions | Achats atomiques, refus solde insuffisant |
| 05 | Dos | Quatre modèles exclusifs, choix du dos actif, Codex et boosters | Dos d'origine par défaut, acquisition persistante |
| 06 | Aethérique | Effet céleste original, consécration d'une carte possédée, inventaire et Codex | Aucun bonus statistique, aucun aperçu non possédé, sauvegarde cohérente |
| 07 | Titres et reliquaires | Titres de profil, récompenses des collections accessibles, conditions | Aucun contournement de progression secrète |
| 08 | Archives | Victoires/défaites, records, progression par difficulté, Vestiges gagnés/dépensés, succès | Cohérence des compteurs et intégration profil |
| 09 | Économie finale | Simulations gains/heure et temps d'acquisition, comparaison rangs, anti-farming, ajustement tarifs | Progression gratifiante sans grind excessif |
| 10 | Illustrations des adversaires | Direction artistique, 30 fiches conceptuelles, 30 illustrations originales validées, intégration sélection/combat/archives, contrôle visuel | 30 visuels distincts et cohérents, aucun débordement ni spoiler, tests verts |
| 11 | Recette et release | Tests unitaires, Chromium, anciennes sauvegardes, nettoyage, README sans spoiler, publication après accord | Tous les contrôles requis verts |

## Grille économique historique du chantier 02 (remplacée au chantier 09)

| Rang | Initiation | Aventure | Maîtrise |
|---|---:|---:|---:|
| I | 1 | 3 | 7 |
| II | 1 | 3 | 8 |
| III | 1 | 4 | 9 |
| IV | 2 | 4 | 10 |
| V | 2 | 5 | 11 |
| VI | 2 | 5 | 12 |
| VII | 3 | 6 | 13 |
| VIII | 3 | 6 | 14 |
| IX | 3 | 7 | 15 |
| X | 5 | 15 | 30 |
| Total | 23 | 58 | 129 |

Première victoire x3 : 630 Vestiges pour les 30 premières victoires ; 210 pour une série répétée. Défaite/abandon : zéro. Catalogue proposé : dos 100–500, reliquaires 50–200, titres 150–600, Aethérique 1 000 Vestiges. Tous les coûts et rendements restent provisoires ; aucun achat ne modifie les statistiques.

### Audit économique initial du chantier 02

30 000 combats simulés (1 000 alliances mixtes distinctes, sans la carte Signature, 30 adversaires ; décision tactique heuristique, maximum 40 tours). Rendement de répétition hors menus, en Vestiges par 100 tours, défaites incluses : Initiation X 322, Aventure X 293,9, Maîtrise VII 150,2, Maîtrise X 67,8. Ce ne sont pas des gains horaires réels. La grille est activée à titre provisoire sur dev uniquement. Le rendement des rangs faciles est trop favorable aux collections avancées : correction et tests de temps réel au chantier 09 avant release, sans modifier les gains des autres modes. Les victoires déjà enregistrées sur dev avant activation ne sont pas créditées rétroactivement ; première victoire signifie premier succès enregistré.

### Intégration graphique du chantier 03

Icône officielle Vestiges : tablette runique brisée en pierre sombre, bordure or et rune turquoise, validée par le concepteur le 7 décembre 2026. Remplace les modèles cristal et médaillon, pour une identité distincte et cohérente avec les Couronnes et Éclats. PNG transparent 239 × 276 px (même format que l'Éclat), version indexée optimisée pour l'échelle HUD (239 × 276 px, transparence, proportions conservées). Les tests Chromium contrôlent le chargement du PNG, les trois compteurs, leur confinement dans le bandeau, le gain de victoire et le passage au tarif normal. Trois ressources dans le HUD existant, aucun nouvel onglet global. Récompense réelle et première victoire visibles dans le sélecteur et sur le résultat ; les adversaires non jouables restent verrouillés. Les montants ne sont pas modifiés.

### Chantier 04 — Socle du Sanctuaire

Accès secondaire depuis Confrontations, quatre onglets, aperçu des familles de récompenses et archives résumées. Dos à 100/200/350/500 Vestiges provisoires, entrées désactivées tant que les assets et effets réels ne sont pas intégrés. Moteur d'achat testé avec catalogue de test activé : aucun débit sans disponibilité, condition, solde et confirmation ; sauvegarde atomique. Illustration de Confrontations réutilisée temporairement, aucune nouvelle illustration intégrée sans validation. Aethérique, titres et reliquaires restent indisponibles jusqu'aux chantiers correspondants.

### Chantier 05 — Dos personnalisables

Quatre visuels validés : Sceau des Vestiges (100), Jardins suspendus (200), Éclipse des Marches (350), Flamme des Arcanes (500). WebP 640 × 960 px ; prix provisoires. Aperçu des dos cosmétiques autorisé (distinct des finitions). Acquisition unique et choix gratuit parmi les dos possédés. Dos original gratuit par défaut ; sauvegardes anciennes sans champ activeBack compatibles. Le dos actif apparaît sur les cartes scellées du Codex et les cartes face cachée des boosters. Aucun impact statistique.

### Chantier 06 — Direction artistique Aethérique validée

Décision du concepteur du 7 décembre 2026 : la finition Aethérique (anciennement Astrale) possède un recto **full art** exclusif, identique dans son principe au prototype interactif d'éveil validé. L'illustration couvre toute la carte jusqu'aux bordures, sans fenêtre d'illustration séparée ni bandeau opaque massif. Le cadre obsidienne et or céleste, les runes turquoise, le nom, le type, la rareté originale et les trois statistiques (Éclat, Garde, Flux) sont superposés à l'image, avec contraste et lisibilité garantis. Aucun changement de statistiques ni d'identité du sujet. Format portrait officiel 2:3 ; les 72 cartes sont éligibles, y compris les cartes communes et la Signature une fois possédée. Réutiliser les illustrations originales dans la mesure où leur cadrage le permet, sans étirement ; si une extension de décor est nécessaire, préserver le sujet et faire valider le visuel.

Éveil interactif d'environ trois secondes en inspection plein écran : illumination progressive du cadre et des runes, constellations et cercles arcaniques animés, particules franchissant le cadre, puis animation ambiante lente. Déclinaisons Héros (aura), Créature (pulsations), Sort (cercles), Artefact (runes). Son cristallin soumis aux réglages audio ; respecter la préférence de réduction des animations. Miniatures statiques dans le Codex. Aucun aperçu de la finition avant possession ; consécration au Sanctuaire d'une carte déjà possédée après le dernier adversaire de Maîtrise ; nouvel exemplaire, original conservé. Coût provisoire 1 000 Vestiges, à équilibrer au chantier 09.

Périmètre strict : les finitions Normale, Calligraphique, Chromatique et Holographique ainsi que leur présentation actuelle restent inchangées dans cette release. Leur refonte graphique fera l'objet d'une mise à jour distincte ultérieure. Le prototype validé constitue la cible visuelle et comportementale, pas une carte réelle du catalogue ni des valeurs de statistiques à recopier.

## Écrans

HUD global ; sélection adverse ; résultat de combat ; accueil Sanctuaire ; catalogue ; sélection des dos ; consécration Aethérique ; titres ; archives ; confirmation d'acquisition. Préserver les illustrations et le layout existants.

## Suivi

- [x] 01 Fondations et sauvegardes (recette GitHub Actions réussie, run 47891976357)
- [x] 02 Économie (recette GitHub Actions réussie, run 47893787403)
- [x] 03 Interface Vestiges (icône et rendu validés par le concepteur sur dev ; CI finale à confirmer)
- [x] 04 Sanctuaire (validation concepteur et recette 47913997024 ; illustration dédiée à traiter ultérieurement)
- [x] 05 Dos (visuels validés et recette intégrée)
- [x] 06 Aethérique (validation concepteur et recette 47932270395)
- [x] 07 Titres et reliquaires (recette validée par le concepteur ; CI 48007275662 verte)
- [x] 08 Archives (recette GitHub Actions réussie, run 48012733163)
- [x] 09 Équilibrage (CI 48016879238 verte ; validé par le concepteur le 8 décembre 2026)
- [ ] 10 Illustrations des adversaires (DA et 30 fiches proposées ; validation artistique avant pilotes)
- [ ] 11 Recette et release globale

Le plan décrit des cibles, pas des fonctionnalités déjà publiées. Aucun asset ni tarif définitif n'est validé par ce fichier.

## Outil de recette temporaire (DEV uniquement)

Lien de test : https://raw.githack.com/Noctiloom-Studio/Aetherium/dev/index.html?sandbox=1 . Sauvegarde distincte de DEV standard et de production, export distinct. Les 72 cartes sont disponibles en Normale ; aucune finition spéciale offerte. Les trois soldes sont portés à 999 999 minimum à chaque rechargement (dans les limites du format), sans annuler les achats ou la progression de la session de test. Débits réels pour permettre la recette économique. Aucun profil Noctiloom. À retirer au chantier 11 avant fusion globale sur main.

### Chantier 06 — première intégration sur dev

Cadre exact du prototype validé, recto Full Art à partir des illustrations du catalogue, éveil au toucher en plein écran, cinquième finition persistante et consécration unique à 1 000 Vestiges. Le mode sandbox permet de tester sans vaincre le boss ; la règle normale reste active ailleurs. Recette et audit individuel des cadrages, rituel de consécration final, son dédié et différenciation approfondie des animations restent à terminer. Aucune modification des quatre rectos historiques.

### Chantier 06 — recette renforcée

Rituel d'acquisition (élévation, anneau et révélation puis éveil), signature sonore originale liée aux réglages existants, quatre manifestations distinctes et réduction des animations. Contrôle Chromium dédié de la consécration et du plein écran à quatre résolutions, et des 72 illustrations (dimensions, source HD, ratio, textes, statistiques) ; audit JSON joint aux captures de CI. Cadrage centré par défaut, Dragon de Cristal à 58 % conformément à la démo ; contrôle artistique individuel à confirmer sur les captures. Aucun aperçu avant possession. Coût provisoire maintenu. Recette CI à confirmer.

### Correctif graphique — orbite Aethérique

Retour de recette joueur : une ellipse SVG non remplie explicitement adoptait le remplissage noir par défaut et occultait l'illustration. Remplissage transparent explicite, protection CSS ciblée et contrôles Chromium des trajectoires sur les 72 rectos, avec capture après l'éveil complet. Cadre, illustration, statistiques et autres finitions inchangés.

### Chantier 07 — Titres et reliquaires

Quatre titres uniques : Gardien du Seuil (5 adversaires distincts / 150 Vestiges), Briseur de Reflets (10 / 250), Héritier du Verre (20 / 400), Vainqueur des Marches (30 / 600). Équipement et retrait gratuits, un seul titre actif avec les titres historiques, visible au profil. Trois reliquaires à ouverture unique : Origines (1 victoire distincte / 50), Reflets (5 / 100), Verre (10 / 200). Chacun contient trois cartes normales distinctes de son pool de booster publié, avec priorité aux cartes manquantes, sinon doublons ; pas de Signature, de finition spéciale, de gain d'Éclats ni de booster comptabilisé. Aucun impact sur les statistiques de combat. Conditions ignorées uniquement en sandbox. Tarifs, quantité et conditions proposés pour la recette, à valider et équilibrer au chantier 09. Réemploi des icônes existantes. Achats et inventaire persistés ensemble ; contrôle des doubles achats et du titre actif. 

### Chantier 08 — Archives des Confrontations

Vue globale et détail des trois difficultés jouables (deux pages de cinq adversaires), taux de réussite sur combats terminés, victoires/défaites, adversaires distincts et plus haut rang vaincu, Vestiges obtenus/dépensés. Ascension reste verrouillée et exclue du dénominateur. Records indépendants : meilleur nombre de tours et meilleur pourcentage de garde à la victoire, par adversaire. Les anciennes victoires restent valides, sans records inventés. L'abandon ne compte pas comme défaite. Accès depuis le profil. Six nouveaux succès sans récompense monétaire, calculés depuis l'historique, catégorie Confrontations. Identifiants : confrontation-premiere-victoire, confrontation-cinq-adversaires, confrontation-initiation, confrontation-aventure, confrontation-maitrise, confrontation-saison-1. L'inscription au catalogue de la bibliothèque Noctiloom doit être coordonnée avant publication ; pas de modification de la bibliothèque dans ce chantier. Aucun changement de tarifs. Recette sur dev avant validation.

### Chantier 09 — Équilibrage des Vestiges

Grille active en dev (gain par victoire répétée ; première victoire ×3) :

| Rang | Initiation | Aventure | Maîtrise |
|---|---:|---:|---:|
| I | 1 | 4 | 15 |
| II | 1 | 5 | 16 |
| III | 1 | 5 | 18 |
| IV | 1 | 6 | 20 |
| V | 1 | 6 | 22 |
| VI | 2 | 7 | 25 |
| VII | 2 | 8 | 27 |
| VIII | 2 | 8 | 30 |
| IX | 2 | 9 | 35 |
| X | 3 | 12 | 60 |
| Total | 16 | 70 | 268 |

Premières victoires : 48 / 210 / 804, soit 1 062 Vestiges. Série répétée : 354. La progression vers Aventure puis Maîtrise est encouragée par les rendements plutôt que par une limite journalière, une pénalité de répétition, un délai ou un coût d'entrée. Les combats, bonus x3, conditions des acquisitions, statistiques des cartes, anciennes acquisitions et soldes restent inchangés. Aucun recalcul rétroactif.

Audit reproductible : scripts/audit-vestiges.mjs, 120 000 combats (quatre groupes de 1 000 alliances distinctes à quatre cartes, Signature exclue, chacun contre 30 adversaires). Politique tactique heuristique, maximum 60 actions par tentative, défaites incluses. Hypothèse de référence : 15 s de navigation par tentative, 5 s par action, hors autres activités. Ce sont des estimations, pas des mesures de temps de jeu humain. Meilleur rendement par palier en Vestiges/h (arrondi) :

| Alliance | Initiation | Aventure | Maîtrise |
|---|---:|---:|---:|
| Commune / peu commune | 366 | 649 | 554 |
| Peu commune / rare | 471 | 1 100 | 1 810 |
| Rare / épique / légendaire | 540 | 1 330 | 3 074 |
| Mixte | 476 | 1 068 | 1 550 |

Les tarifs restent inchangés après simulation : dos 1 150 au total, titres 1 400, reliquaires 350 (catalogue 2 900), une consécration Aethérique 1 000, 72 consécrations 72 000. Tous les achats coûtent 74 900 ; après un premier passage complet il reste 73 838 à gagner. À 1 810–3 074 Vestiges/h modélisés, cela représente environ 24–41 h de répétition après progression complète, sans compter la constitution de la collection, les premiers combats et autres activités. Une consécration seule environ 20–33 min aux mêmes rendements, si la condition de Maîtrise X est satisfaite. Aucune contrainte temporelle artificielle. Les estimations restent à confronter à la recette joueur ; aucune modification de main.


### Chantier 10 — Illustrations officielles des adversaires

**Statut :** cadrage officiel demandé le 8 décembre 2026 ; conception et production à réaliser sur dev. Ce chantier est inséré avant la recette globale, désormais chantier 11. Il ne constitue pas une release indépendante.

**Objectif :** donner une identité visuelle individuelle aux 30 adversaires jouables de la saison I, Les Marches de Verre, en cohérence avec les illustrations du catalogue et leurs identités stratégiques existantes. Les dix adversaires d'Ascension restent hors périmètre, verrouillés et sans révélation prématurée.

**Périmètre et invariants :** 10 Initiation, 10 Aventure, 10 Maîtrise. Respect des noms, rangs, identifiants, lore et comportements du moteur de combat existant. Aucun changement de statistiques, difficulté, économie, récompenses, sauvegarde ou autres modes. Pas de nouveau portrait générique réutilisé pour plusieurs adversaires. La version publique 1.0 demeure inchangée.

#### 10.1 — Direction artistique commune

Pixel art HD fantasy arcanique, détails et lumière au niveau des cartes de la saison I, silhouettes reconnaissables, matériaux de verre, silice, prismes, reflets et fractures, ruines et magie lumineuse lorsque justifiés par le lore. Éviter les rendus lissés, photoréalistes, cartoon ou simples pictogrammes. Une composition portrait de référence est proposée : buste ou mi-corps pour les humanoïdes, cadrage adapté aux grandes créatures, décor narratif intégré mais non envahissant. Prévoir des zones de sécurité pour les cadrages des panneaux horizontaux, sans écraser ni étirer les sujets. Dimensions exactes, formats d'export et budget de poids à fixer après audit des ressources existantes et validation des trois pilotes. Aucun texte, chiffre, cadre d'interface ni statistique incrustés dans les illustrations.

#### 10.2 — Hiérarchie artistique des difficultés

| Palier | Intention visuelle |
|---|---|
| Initiation | Créatures et gardiens de seuil, découverte, verre clair, silice, fragments et halos légers. |
| Aventure | Entités plus spécialisées, architectures prismatiques, reflets complexes, contrastes et couleurs plus intenses. |
| Maîtrise | Silhouettes imposantes, majesté et danger, verre sombre, lumière froide et phénomènes arcaniques puissants. |

Le rang X de chaque palier doit se distinguer par sa composition et sa présence. La diversité des sujets prime sur la répétition d'un même archétype recoloré. Ces indications sont des orientations artistiques, pas des descriptions canoniques ajoutées au lore.

#### 10.3 — Fiches conceptuelles

Extraire du dépôt la liste exacte des 30 adversaires jouables. Une fiche par identifiant stable : nom, difficulté, rang, archétype, silhouette/échelle, matériaux, palette, élément distinctif, ambiance/décor, lien au lore et au comportement de combat, cadrage et contraintes UI. Ne pas inventer de noms ni modifier les données du jeu. Faire valider les concepts avant la production des séries.

#### 10.4 — Production et validation artistique

1. Trois pilotes : un adversaire par difficulté, choisis à partir des fiches ; valider le style, les cadrages et la lisibilité en situation réelle.
2. Série Initiation : compléter les dix illustrations (pilote compris), soumettre les dix à validation.
3. Série Aventure : même procédure pour dix illustrations distinctes.
4. Série Maîtrise : même procédure pour dix illustrations distinctes.

Total attendu : 30 illustrations finales, pas 33. Chaque visuel doit être montré au concepteur avant intégration ; toute variante refusée doit être corrigée. Conserver la correspondance explicite identifiant/nom/fichier et n'intégrer que les versions approuvées. Les concepts et fichiers de travail non nécessaires restent hors de l'artefact public.

#### 10.5 — Intégration dans le jeu

Utiliser un registre d'assets indexé par identifiant d'adversaire et une stratégie de chargement adaptée au mobile. Remplacer l'illustration générique du panneau de combat par celle de l'adversaire actif ; afficher aussi l'illustration correspondant à la sélection actuelle lors de la composition d'alliance, puis dans le détail/aperçu des Archives selon les règles de découverte existantes. Réutiliser le visuel en résultat si la composition le permet. Ne jamais montrer d'illustration d'Ascension verrouillée. Préserver les commandes, les informations tactiques, le HUD, les quatre onglets globaux et l'ergonomie existante. Pas de nouveau défilement obligatoire ; images non déformées ; textes et boutons toujours lisibles. Un éventuel aperçu dédié doit être validé avant ajout d'un nouvel écran. Prévoir un visuel de secours existant si un asset ne se charge pas, sans masquer les erreurs pendant les tests.

#### 10.6 — Recette et critères de sortie

- [ ] 30 fiches conceptuelles identifiées et approuvées ; trois pilotes validés.
- [ ] 30 fichiers finaux originaux, approuvés, distincts et associés aux bons adversaires ; dix par difficulté.
- [ ] Contrôle des dimensions, formats, poids, décodage, chemins, absence de doublons et de références manquantes ; aucun fichier d'Ascension révélé.
- [ ] Vérification visuelle de chaque adversaire en sélection, combat et détail d'archives applicable ; contrôle du changement de sélection et de l'absence de flash d'un ancien portrait.
- [ ] Recette Chromium au minimum 360 × 740, 390 × 844, 768 × 1024 et 1440 × 900 : pas de débordement, de déformation, de commande masquée ou d'image cassée. Captures représentatives des trois difficultés et des rangs X ; revue artistique manuelle des 30 visuels.
- [ ] Tests de non-régression des combats, récompenses et sauvegardes ; CI dev verte ; validation explicite du concepteur.

**Livrables :** référentiel des 30 fiches, trois pilotes inclus dans les séries finales, trente illustrations optimisées, registre des assets, intégration et tests, rapport de recette. Le chantier 11 reste responsable du nettoyage global, retrait du sandbox, validation finale de l'ensemble v1.01/v1.02 et publication sur main uniquement après accord. Aucun asset ni code de jeu n'est modifié par la présente fiche.


### Chantier 10.1–10.3 — Proposition de charte et fiches individuelles (8 décembre 2026)

**Audit de l'existant :** les 30 noms, rangs et cycles ci-dessous ont été extraits et vérifiés contre `src/confrontation-engine.js`, sans modifier le moteur. Identifiants conformes à `src/confrontation-progress.js`. Les galeries de cartes utilisent du WebP HD et des miniatures 350 × 525 (2:3), et le panneau d'arène actuel est un SVG générique 640 × 224. Le panneau de sélection peut descendre à 42 px et celui de combat à 48 px sur petits écrans. Ne pas recadrer brutalement un portrait 2:3 sur ce bandeau panoramique.

**Charte proposée :** source portrait 2:3, export HD cible 1024 × 1536 WebP et miniature 350 × 525 ; budget indicatif par paire 350 Ko + 70 Ko (12,6 Mo maximum pour les 30 paires à ces cibles, à ajuster sans sacrifier les pixels). Ces dimensions et poids sont des choix de conception à valider sur les pilotes, non des mesures des fichiers existants. Pixels nets, clusters et ombres travaillés, pas de filtre pixel uniforme appliqué à une peinture lisse. Décor cohérent, perspective et lumière dirigées, silhouette lisible à 64 px ; palette par palier sans uniformiser tous les sujets. Aucun cadre, texte ni symbole d'interface incrusté. Sujet et attribut distinctif au centre, marges de sécurité de 10 %. Pour les bandeaux étroits, intégrer le portrait en proportion conservée avec décor d'arène réutilisé et texte dans une zone séparée ; possibilité d'un aperçu plein écran à valider, aucun nouvel écran obligatoire. Charger la miniature de l'adversaire courant seulement (préchargement limité des voisins si utile) et le HD à l'inspection ; pas de chargement initial des 30 HD. Référence artistique : illustrations du catalogue Origines, Reflets brisés, Au-delà du Verre ; le contrôle des pixels et de la composition par comparaison visuelle reste à faire lors des pilotes. Ne pas associer visuellement un adversaire à une carte précise au point de les confondre. Les propositions de matières, décors et apparences ne constituent pas de nouveaux événements canoniques.

**Références de fichiers proposées :** `assets/confrontations/marches-de-verre/{palier}-{rang-deux-chiffres}.webp` et variante `-thumb.webp`. Registre explicite par identifiant stable, sans dépendance au nom affiché. Aucune création d'asset ni modification de l'interface à cette étape. Les fiches ci-dessous sont soumises à validation avant génération ; les cycles et phases sont des faits du moteur, les autres colonnes des concepts visuels proposés.

#### Initiation

| Adversaire | ID stable | Silhouette / archétype | Palette, matière et décor | Signe distinctif | Cadrage | Cycle réel |
|---|---|---|---|---|---|---|
| I · Éclat errant | `marches-de-verre/initiation/1` | Petit cristal autonome, trois lamelles tournant autour d’un noyau | Verre pâle, aqua et ivoire ; sentier de galets | Lamelles rapprochées en coquille protectrice | Plan rapproché, silhouette flottante | garde → attaque → garde |
| II · Veilleur fêlé | `marches-de-verre/initiation/2` | Automate de guet mince, visage de pierre fissuré | Gris perle, cuivre patiné, lueur ambre ; niche de garde | Fissure verticale, bras replié puis prêt à charger | Mi-corps en trois quarts | attaque → garde → charge → garde |
| III · Lucioles de silice | `marches-de-verre/initiation/3` | Essaim en spirale autour d’une luciole centrale | Silice dorée, vert menthe ; herbes cristallines | Courant de particules convergeant vers le noyau, siphon | Plan large de l’essaim | attaque → attaque → siphon |
| IV · Traqueur des arches | `marches-de-verre/initiation/4` | Quadrupède de pierre et de verre, pattes longues | Ardoise, turquoise, poussière sable ; arcade ruinée | Silhouette basse prête à bondir | Trois quarts latéral | charge → attaque → garde |
| V · Sentinelle de verre | `marches-de-verre/initiation/5` | Gardien trapu, plaques transparentes superposées | Cyan clair, argent, gris bleu ; mur de verre | Deux avant-bras formant rempart | Mi-corps frontal | garde → garde → attaque |
| VI · Porte-bouclier de quartz | `marches-de-verre/initiation/6` | Protecteur massif muni d’un bouclier de quartz brut | Quartz laiteux, cuivre, lilas ; escalier taillé | Bouclier asymétrique en pointe, posture d’ancrage | Trois quarts avec bouclier entier | garde → garde → charge → garde → attaque |
| VII · Mante des vitraux | `marches-de-verre/initiation/7` | Insecte élancé aux ailes multicolores et pattes faucilles | Émeraude, rubis, ambre ; chapelle ouverte | Faisceaux attirés vers ses antennes | Plan en pied, ailes repliées | siphon → attaque → siphon → garde |
| VIII · Gardien du seuil | `marches-de-verre/initiation/8` | Statue humanoïde articulée autour d’un linteau runique | Grès clair, bleu opale, or mat ; porte isolée | Épaule de pierre et main tendue devant le passage | Mi-corps avec linteau | garde → attaque → charge → attaque |
| IX · Chevalier des tessons | `marches-de-verre/initiation/9` | Duelliste en armure de fragments superposés | Acier bleuté, rouge sombre, nacre ; cour pavée | Lame oblique de verre et posture de riposte | Mi-corps dynamique | attaque → riposte → garde → attaque |
| X · Vigile du premier pont | `marches-de-verre/initiation/10` | Grand gardien de passerelle, cape minérale et lance | Or pâle, turquoise intense, pierre blanche ; premier pont suspendu | Lance et halo de garde, fissures annonçant Assaut | Plan héroïque en légère contre-plongée | attaque → garde → attaque → charge ; phases Initiale / Assaut |

#### Aventure

| Adversaire | ID stable | Silhouette / archétype | Palette, matière et décor | Signe distinctif | Cadrage | Cycle réel |
|---|---|---|---|---|---|---|
| I · Rôdeur des corniches | `marches-de-verre/aventure/1` | Prédateur félin à crête de verre et longue queue | Indigo, jade, argent ; corniche au-dessus du vide | Queue recourbée captant un filament lumineux | Trois quarts latéral | garde → attaque → garde → siphon |
| II · Harponneur de cristal | `marches-de-verre/aventure/2` | Humanoïde élancé portant un long harpon facetté | Bleu glacier, cuivre, mauve ; quais minéraux | Harpon tendu et tension lumineuse du bras | Mi-corps diagonal | charge → attaque → charge → garde |
| III · Gardien des reflets | `marches-de-verre/aventure/3` | Automate à bouclier-miroir concave | Argent, cyan, violet ; galerie de miroirs | Reflet dévié sur un grand disque protecteur | Frontal avec disque entier | garde → garde → attaque → riposte |
| IV · Sculptrice de mirages | `marches-de-verre/aventure/4` | Magicienne aux mains entourées de facettes flottantes | Rose opale, turquoise, violet ; atelier de lumière | Deux formes de protection complémentaires, silhouette sans double identique | Mi-corps, mains visibles | garde → attaque → riposte → siphon |
| V · Chimère des passerelles | `marches-de-verre/aventure/5` | Créature composite quadrupède, ailes de verre courtes et cornes | Grenat, ambre, bleu pétrole ; passerelles fracturées | Crête lumineuse et corps tendu annonçant Frénésie | Plan large trois quarts | attaque → charge → siphon → attaque ; phases Initiale / Frénésie |
| VI · Templier de l’iris | `marches-de-verre/aventure/6` | Chevalier cérémoniel à visière irisée et grand pavois | Or antique, violet, bleu roi ; nef prismatique | Rosace optique au centre du pavois, posture de contre | Mi-corps vertical | garde → riposte → garde → charge |
| VII · Siphonneur de prismes | `marches-de-verre/aventure/7` | Entité suspendue faite de prismes reliés à un noyau creux | Violet profond, magenta, cyan ; chambre réfractive | Courants convergents nettement distincts d'un essaim | Plan rapproché du noyau | siphon → siphon → attaque → garde |
| VIII · Chasseur du défilé | `marches-de-verre/aventure/8` | Créature bipède élancée à armure naturelle et griffes | Ocre, bleu sombre, orange ; ravin de verre | Silhouette de course, épaules projetées vers l’avant | Plan en pied dynamique | attaque → attaque → charge → attaque → garde |
| IX · Dueliste des galeries | `marches-de-verre/aventure/9` | Escrimeur masqué au manteau de plaques fines | Ivoire, bordeaux, argent ; galerie étroite | Rapière cristalline et main libre en contre-garde | Mi-corps de profil trois quarts | riposte → attaque → riposte → charge |
| X · Surveillante du grand vitrail | `marches-de-verre/aventure/10` | Gardienne monumentale entourée d’une rosace brisée | Bleu royal, grenat, or ; nef du grand vitrail | Grande aile de vitrail asymétrique, fissures annonçant la seconde phase | Mi-corps majestueux et rosace | garde → riposte → siphon → charge ; phases Initiale / Vitrail brisé |

#### Maîtrise

| Adversaire | ID stable | Silhouette / archétype | Palette, matière et décor | Signe distinctif | Cadrage | Cycle réel |
|---|---|---|---|---|---|---|
| I · Colosse prismatique | `marches-de-verre/maitrise/1` | Golem colossal de blocs facettés imbriqués | Ardoise, blanc prismatique, violet ; carrière suspendue | Plaques épaisses et poings en rempart physique | Plan large en contre-plongée | attaque → garde → garde → riposte → charge |
| II · Hydre de la faille | `marches-de-verre/maitrise/2` | Créature serpentine à trois têtes visibles et corps ancré | Obsidienne, rouge corail, bleu froid ; faille lumineuse | Trois cous en mouvement et fissures de Frénésie | Plan large, têtes regroupées | attaque → charge → attaque → charge → siphon ; phases Initiale / Frénésie |
| III · Juge des miroirs | `marches-de-verre/maitrise/3` | Figure judiciaire masquée, robe minérale et lames-miroirs | Ivoire froid, noir, argent ; salle de jugement | Deux miroirs disposés comme une balance visuelle | Mi-corps symétrique | attaque → riposte → charge → attaque |
| IV · Archiviste du vide | `marches-de-verre/maitrise/4` | Silhouette encapuchonnée, feuillets de verre en orbite | Encre, bleu nuit, cyan ; archive sans horizon | Pages absorbant leur propre lumière, siphon récurrent | Mi-corps, mains et pages visibles | siphon → attaque → siphon → riposte → siphon |
| V · Cavalier des fractures | `marches-de-verre/maitrise/5` | Cavalier d’armure brisée sur monture minérale | Fer sombre, turquoise, rouge braise ; chaussée fendue | Monture cabrée et lance de fracture | Plan large diagonal | charge → attaque → attaque → siphon |
| VI · Sibylle du quartz noir | `marches-de-verre/maitrise/6` | Oracle aux yeux voilés et quartz noirs en suspension | Noir quartz, améthyste, argent ; sanctuaire obscur | Couronne de pointes formant protection magique et vortex | Mi-corps frontal | siphon → garde → siphon → charge → riposte |
| VII · Léviathan de silice | `marches-de-verre/maitrise/7` | Créature marine colossale à plaques de silice et nageoires | Bleu abyssal, ivoire, vert froid ; mer de verre | Tête massive, plaque protectrice entrouverte annonçant Assaut | Plan large, tête centrale | garde → charge → attaque → garde → charge ; phases Initiale / Assaut |
| VIII · Gardienne de l’écliptique | `marches-de-verre/maitrise/8` | Figure ailée d’armure sombre et halo d’éclipse | Indigo, or solaire, blanc lunaire ; observatoire | Deux arcs distincts évoquant protections alternées | Mi-corps axial | riposte → charge → attaque → siphon |
| IX · Héraut de la réfraction | `marches-de-verre/maitrise/9` | Émissaire à manteau en facettes et grand sceptre prisme | Turquoise intense, violet, or ; terrasse de lumière | Rayons déviés en plusieurs directions, protections changeantes | Mi-corps en trois quarts | garde → riposte → charge → attaque |
| X · Souverain des Marches | `marches-de-verre/maitrise/10` | Figure souveraine monumentale, armure de verre fracturé et couronne | Obsidienne, or pâle, blanc spectral ; salle des Marches | Trois motifs intégrés : plaques Bastion, couronne Réfraction, fissures Fracture | Portrait axial majestueux, couronne entière | riposte → garde → charge → riposte ; phases Bastion / Réfraction / Fracture |

**Décision artistique validée le 8 décembre 2026 :** les trois pilotes sont approuvés en illustrations individuelles horizontales 3:2, 1536 × 1024 px, et non en portrait ou en planche collective. Cette décision remplace le format portrait proposé ci-dessus pour les adversaires. Les exports WebP ont été préparés aux chemins `assets/confrontations/marches-de-verre/initiation-01.webp`, `aventure-04.webp` et `maitrise-10.webp` (dans le même dossier). Les PNG originaux (1536 × 1024) ont été transférés sans conversion : empreintes de blob Git identiques aux originaux. Les chemins effectifs utilisent `.png` aux mêmes emplacements ; les WebP de travail avec compression destructive ne sont pas intégrés. Registre `src/confrontation-art.js`, raccordement sélection/combat/archives après découverte, secours SVG pour les 24 adversaires restants. Chargement du visuel courant uniquement en sélection/combat. Une optimisation WebP strictement sans perte reste possible après comparaison des pixels ; la recette navigateur et la CI restent à valider. Les trois pilotes comptent dans les 30 illustrations finales. Initiation III — Lucioles de silice : PNG original approuvé, transféré via Google Drive, empreinte Git vérifiée `b1e32a8592f1157cf902c82ef0aa34d21db70271` ; Initiation II — Veilleur fêlé : PNG original approuvé, transféré via Google Drive, empreinte Git vérifiée `1d2f6cef14636366c89a269518c75fd2f2cc434d` ; Initiation IV — Traqueur des arches : PNG original approuvé, transféré via Google Drive, empreinte Git vérifiée `e931e9c3e76a8d9220e39837769288eaf6f26cb7` ; Initiation V — Sentinelle de verre : PNG original approuvé, empreinte Git `8b4c211ea3ff35b45ba567b667e5a5a222086c21` ; Initiation VI — Porte-bouclier de quartz : PNG original approuvé, empreinte Git `fcc9a60c84693fcf9d9968b230dd0e6357b5f134`. Méthode de transfert sans perte : récupérer le PNG original via Google Drive ; si la requête binaire complète échoue, découper le Base64 en blocs alignés de 750 000 caractères, créer un blob Git par bloc, reconstituer les octets sur un runner GitHub Actions et contrôler la signature PNG, les dimensions, le nombre d’octets et le SHA Git original avant création du blob final ; rattacher les blobs finaux au registre et aux tests, retirer le workflow ponctuel. Aucun bloc de travail dans les assets. Cadrage des bandeaux validé : object-fit cover, sans déformation. Initiation VII — Mante des vitraux : version 2 approuvée, PNG original transféré via Drive et reconstitué par blocs, empreinte Git `3682ae96d02c3db3fecb6025536a4f044fb339c2`. Initiation VIII — Gardien du seuil : PNG original approuvé, transféré via Drive et reconstitué par blocs, empreinte Git `f5220ca0846e47774c23df0500dec0936af632eb`. Initiation IX — Chevalier des tessons : PNG original approuvé, transféré via Drive et reconstitué par blocs, empreinte Git `bc0a0e4b33d7c45e0c5248db7e5c99441ad01f37`. Initiation X — Vigile du premier pont : PNG original approuvé, transféré via Drive et reconstitué par blocs, empreinte Git `8136ba80b19d8f696f85ba7362546c597868b023`. Aventure I — Rôdeur des corniches : dernière version approuvée, PNG original 1536 × 1024 (3 094 722 octets), transféré via Drive sans conversion, empreinte Git vérifiée `bec7d50d60627a4e4f5c6e2c1dba7ffeffc84b6e`. 13 illustrations intégrées sur 30 ; palier Initiation complet, Aventure I et IV intégrés. Aucun changement sur main.

**Pilotes proposés :** Initiation I Éclat errant (petite entité translucide et garde) ; Aventure IV Sculptrice de mirages (humanoïde et protection alternée) ; Maîtrise X Souverain des Marches (boss et phases multiples). Trois silhouettes, trois échelles et trois compositions distinctes ; vérifier comparaison avec cartes existantes, lisibilité dans le bandeau, portrait plein écran et poids avant séries. Les pilotes comptent dans les 30 visuels finaux. Validation explicite requise avant leur génération en série et avant toute intégration.


### Bandeaux du Sanctuaire — harmonisation graphique

Hauteurs communes compactes de 88/64/42 px selon la hauteur d'écran ; remplissage sans déformation. Accueil Récompenses : illustration Sanctuaire des Vestiges approuvée, PNG 1536 × 1024 original transféré via Drive par blocs, empreinte Git `c0c3cf466ae5013a433fd967a01815f69b26ba7d`. Dos de cartes : illustration de l’atelier approuvée, PNG original 1536 × 1024 transféré via Drive par blocs, empreinte Git `b8cb2eba60f6d6a4e6ea06dd066ab92c48fefd11`. Aethérique : illustration de l’autel approuvée, PNG original 1536 × 1024 transféré via Drive par blocs, empreinte Git `9f920fde58bf3ad965188c60716aa0904d94263b`. Titres : illustration de la galerie approuvée, PNG original 1536 × 1024 transféré via Drive par blocs, empreinte Git `9b622aeea9c34a8e0bca39d3c8a440ff1565bbd2`. Archives : illustration approuvée, PNG original 1536 × 1024 transféré via Drive par blocs, empreinte Git `b94dcf72e2a22ff6c0fb95963231352815e63bd7`. Les cinq bandeaux demandés sont intégrés sur dev ; contrôle visuel final à effectuer. Reliquaires hors des cinq illustrations demandées, visuel existant conservé. Aucun changement sur main.
