# Succès Noctiloom — Aetherium

Proposition T-027 du 29 novembre 2026. Référence : branche `main`, commit `f57fa2a58ed25cb72ff5e86f1fef79fdbe32f3ae`. Auteur : Noctiloom Studio.

## Catalogue proposé (28 succès)

Les neuf premiers reprennent les Chroniques existantes. Les autres prolongent les objectifs déjà enregistrés dans la sauvegarde. Les descriptions sont publiques, sauf le dernier succès dont la condition narrative reste secrète. Les identifiants sont immuables après publication.

| Identifiant | Titre | Description | Secret | Condition technique |
| --- | --- | --- | --- | --- |
| `premiers-pas` | Premiers pas | Remportez votre première épreuve. | Non | Épreuves : `state.wins >= 1`. |
| `explorateur` | Explorateur | Remportez 10 épreuves. | Non | Épreuves : `state.wins >= 10`. |
| `archeologue` | Archéologue | Remportez 50 épreuves. | Non | Épreuves : `state.wins >= 50`. |
| `curieux` | Curieux | Ouvrez votre premier booster. | Non | Boosters : `state.opened >= 1`. |
| `collectionneur` | Collectionneur | Découvrez 12 cartes différentes. | Non | Collection : au moins 12 ID de cartes possédés (`owned > 0`). |
| `archiviste` | Archiviste | Découvrez 24 cartes différentes. | Non | Collection : au moins 24 ID de cartes possédés. |
| `eclat-rare` | Éclat rare | Obtenez une carte Chromatique. | Non | Finitions : `finishUnique(state.finishCounts,'chromatic',CARDS) >= 1` (équivalent du marqueur `shiny` normalisé). |
| `pactole` | Pactole | Gagnez 1 000 Couronnes au total. | Non | Économie : `state.earned >= 1000` ; gains cumulés, pas le solde. |
| `chasseur-de-legendes` | Chasseur de légendes | Obtenez une carte légendaire. | Non | Collection : une carte de `CARDS` avec `rarity === 'legendary'` et `owned[id] > 0`. |
| `premiere-carte` | Première carte | Découvrez votre première carte. | Non | Collection : au moins un ID de carte possédé. |
| `dix-boosters` | La soif de découvertes | Ouvrez 10 boosters. | Non | Boosters : `state.opened >= 10`. |
| `cinquante-boosters` | Le rituel des paquets | Ouvrez 50 boosters. | Non | Boosters : `state.opened >= 50`. |
| `origines-complete` | Aux origines | Complétez la collection Origines. | Non | Posséder chacun des ID 1 à 24 (24 cartes distinctes). |
| `reflets-brises-complet` | Miroirs réunis | Complétez la collection Les Reflets brisés. | Non | Posséder chacun des ID 25 à 48. |
| `au-dela-du-verre-complet` | L'autre horizon | Complétez la collection Au-delà du Verre. | Non | Posséder chacun des ID 49 à 72. |
| `marches-de-verre-completes` | Gardien des Marches | Découvrez les 72 cartes des Marches de Verre. | Non | Posséder chacun des ID 1 à 72 ; ne pas dépendre du nombre de cartes des futures saisons. |
| `premiere-holographique` | Reflet vivant | Obtenez une carte Holographique. | Non | `finishUnique(state.finishCounts,'holographic',CARDS) >= 1`. |
| `premiere-calligraphique` | Encre des anciens | Obtenez une carte Calligraphique. | Non | `finishUnique(state.finishCounts,'calligraphic',CARDS) >= 1`. |
| `quatre-finitions` | Les quatre visages | Possédez une même carte dans ses quatre finitions. | Non | Une carte non Signature avec `finishQuantity(state.finishCounts,f,id) > 0` pour les quatre `FINISH_KEYS` ; tirage ou Forge. |
| `cent-victoires` | Persévérance | Remportez 100 épreuves. | Non | `state.wins >= 100`. |
| `maitre-polyvalent` | Maître des Arcanes | Remportez chacune des cinq épreuves en difficulté Maîtrise. | Non | Les cinq lignes de `sanitizedTrialRecords(state.trialRecords)` ont `maitrise.wins > 0`. |
| `medaille-or` | L'épreuve parfaite | Obtenez votre première médaille d'Or. | Non | Au moins un défi `id === 'or'` acquis via `trialChallengesFor` avec statistiques et records normalisés. |
| `cinq-medailles-or` | Couronne des Arcanes | Obtenez les cinq médailles d'Or des épreuves. | Non | Les cinq épreuves ont leur défi `or` acquis via `trialChallengesFor`. |
| `premiere-expedition` | Sur les chemins | Terminez votre première expédition. | Non | `sanitizeExpedition(state.expedition).completedRoutes.length >= 1`. |
| `quatre-expeditions` | Voyageur des Marches | Terminez les quatre expéditions des Marches de Verre. | Non | Les quatre ID `verriers`, `veilleurs`, `traversee-reflets`, `dernier-accord` figurent dans les routes normalisées. |
| `quatre-fragments` | Mémoire retrouvée | Révélez quatre fragments du Journal des découvertes. | Non | Au moins quatre entrées `claimed` via `collectionMilestoneStatus` pour les trois collections de la saison I. |
| `vingt-recettes` | Grimoire arcanique | Découvrez les 20 recettes d'alchimie. | Non | `sanitizeAlchemyKnown(state.alchemyKnown).length >= 20`. |
| `serment-secret` | Le serment silencieux | Un secret des Marches attend d'être révélé. | Oui | Carte Signature ID 72 possédée et `finishQuantity(state.finishCounts,'chromatic',72) > 0`, finale et prérequis terminés. |

## JSON pour `catalog.json` (champ `succes`)

```json
[
  {
    "id": "premiers-pas",
    "titre": "Premiers pas",
    "description": "Remportez votre première épreuve.",
    "secret": false
  },
  {
    "id": "explorateur",
    "titre": "Explorateur",
    "description": "Remportez 10 épreuves.",
    "secret": false
  },
  {
    "id": "archeologue",
    "titre": "Archéologue",
    "description": "Remportez 50 épreuves.",
    "secret": false
  },
  {
    "id": "curieux",
    "titre": "Curieux",
    "description": "Ouvrez votre premier booster.",
    "secret": false
  },
  {
    "id": "collectionneur",
    "titre": "Collectionneur",
    "description": "Découvrez 12 cartes différentes.",
    "secret": false
  },
  {
    "id": "archiviste",
    "titre": "Archiviste",
    "description": "Découvrez 24 cartes différentes.",
    "secret": false
  },
  {
    "id": "eclat-rare",
    "titre": "Éclat rare",
    "description": "Obtenez une carte Chromatique.",
    "secret": false
  },
  {
    "id": "pactole",
    "titre": "Pactole",
    "description": "Gagnez 1 000 Couronnes au total.",
    "secret": false
  },
  {
    "id": "chasseur-de-legendes",
    "titre": "Chasseur de légendes",
    "description": "Obtenez une carte légendaire.",
    "secret": false
  },
  {
    "id": "premiere-carte",
    "titre": "Première carte",
    "description": "Découvrez votre première carte.",
    "secret": false
  },
  {
    "id": "dix-boosters",
    "titre": "La soif de découvertes",
    "description": "Ouvrez 10 boosters.",
    "secret": false
  },
  {
    "id": "cinquante-boosters",
    "titre": "Le rituel des paquets",
    "description": "Ouvrez 50 boosters.",
    "secret": false
  },
  {
    "id": "origines-complete",
    "titre": "Aux origines",
    "description": "Complétez la collection Origines.",
    "secret": false
  },
  {
    "id": "reflets-brises-complet",
    "titre": "Miroirs réunis",
    "description": "Complétez la collection Les Reflets brisés.",
    "secret": false
  },
  {
    "id": "au-dela-du-verre-complet",
    "titre": "L'autre horizon",
    "description": "Complétez la collection Au-delà du Verre.",
    "secret": false
  },
  {
    "id": "marches-de-verre-completes",
    "titre": "Gardien des Marches",
    "description": "Découvrez les 72 cartes des Marches de Verre.",
    "secret": false
  },
  {
    "id": "premiere-holographique",
    "titre": "Reflet vivant",
    "description": "Obtenez une carte Holographique.",
    "secret": false
  },
  {
    "id": "premiere-calligraphique",
    "titre": "Encre des anciens",
    "description": "Obtenez une carte Calligraphique.",
    "secret": false
  },
  {
    "id": "quatre-finitions",
    "titre": "Les quatre visages",
    "description": "Possédez une même carte dans ses quatre finitions.",
    "secret": false
  },
  {
    "id": "cent-victoires",
    "titre": "Persévérance",
    "description": "Remportez 100 épreuves.",
    "secret": false
  },
  {
    "id": "maitre-polyvalent",
    "titre": "Maître des Arcanes",
    "description": "Remportez chacune des cinq épreuves en difficulté Maîtrise.",
    "secret": false
  },
  {
    "id": "medaille-or",
    "titre": "L'épreuve parfaite",
    "description": "Obtenez votre première médaille d'Or.",
    "secret": false
  },
  {
    "id": "cinq-medailles-or",
    "titre": "Couronne des Arcanes",
    "description": "Obtenez les cinq médailles d'Or des épreuves.",
    "secret": false
  },
  {
    "id": "premiere-expedition",
    "titre": "Sur les chemins",
    "description": "Terminez votre première expédition.",
    "secret": false
  },
  {
    "id": "quatre-expeditions",
    "titre": "Voyageur des Marches",
    "description": "Terminez les quatre expéditions des Marches de Verre.",
    "secret": false
  },
  {
    "id": "quatre-fragments",
    "titre": "Mémoire retrouvée",
    "description": "Révélez quatre fragments du Journal des découvertes.",
    "secret": false
  },
  {
    "id": "vingt-recettes",
    "titre": "Grimoire arcanique",
    "description": "Découvrez les 20 recettes d'alchimie.",
    "secret": false
  },
  {
    "id": "serment-secret",
    "titre": "Le serment silencieux",
    "description": "Un secret des Marches attend d'être révélé.",
    "secret": true
  }
]
```

## Règles d'intégration T-026

- Évaluer sur l'état normalisé après `load`, `restoreFinishCounts`, `synchronizeFinishCounts`, `sanitizedTrialStats`, `sanitizedTrialRecords` et `sanitizeExpedition`. Ne pas déduire une victoire en Maîtrise d'un total historique.
- Compter uniquement des ID connus et des quantités positives ; figer les objectifs de saison I à leurs ID publiés. Les quatre finitions excluent la Signature, qui ne peut pas les posséder toutes.
- Utiliser les fonctions existantes de `finishes.js`, `trial-challenges.js`, `trial-records.js`, `collection-milestones.js`, `expeditions.js` et `alchemy-rituals.js`. Pour les fragments, utiliser les trois collections de `marches-de-verre` et leurs cartes via `cardsForCollection`. Pour le succès secret, vérifier aussi `canStartFinale` et `FINALE_ID`.
- Les Circuits ne conservent leurs scores que pendant la session (`arcane-circuits.js`) ; aucun succès spécifique aux Circuits n'est proposé. La Forge ne dispose pas d'un historique permanent exhaustif : les succès de finitions sont indépendants du moyen d'obtention. Les Annales et la progression narrative restent calculées à partir des états existants.
- Aucun nouveau compteur, aucune récompense économique supplémentaire. Ne pas modifier le format de sauvegarde. Les succès de plateforme ne remplacent pas les Chroniques internes.
- T-026 reste à faire sur `dev`, après validation du prérequis T-001 (trois envois consécutifs au vert). Aucun module ni code de jeu modifié par T-027.

## Vérification

Conditions rapprochées des sources `src/main.js`, `src/seasons.js`, `src/finishes.js`, `src/journey-progress.js`, `src/trial-challenges.js`, `src/trial-records.js`, `src/collection-milestones.js`, `src/expeditions.js`, `src/alchemy-rituals.js`, `src/arcane-circuits.js` et des règles de Forge. Validation structurelle du JSON : 28 objets, 28 identifiants uniques conformes, quatre champs par entrée. Non vérifié : déclenchements en jeu et synchronisation boutique (T-026).
