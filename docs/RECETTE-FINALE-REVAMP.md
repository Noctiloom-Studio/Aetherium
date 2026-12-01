# Recette finale du revamp Aetherium

Référence historique : `main` 6efc1e953e750e2e3ccd024566ea9f0f72da6eca. Cette recette ne constitue pas une autorisation de publication.

## Contrôles bloquants

- [ ] Recette graphique et fonctionnelle complète aux quatre résolutions.
- [ ] Compatibilité des sauvegardes : test historique, chargeur, import réel en navigateur, restauration, données corrompues et conflit d'onglet.
- [ ] PWA : installation et fonctionnement hors ligne réel ; manifest, service worker et kit officiels réintégrés sans modification.
- [ ] Succès de plateforme : module officiel, synchronisation uniquement après une écriture valide en production ; aucun partage DEV.
- [ ] Tests historiques : rétablir les contrats fonctionnels des tests dépendants de l'ancien DOM sur l'interface active. Le workflow Audit historique exécute les fichiers originaux sans les affaiblir ; des échecs sont attendus à ce stade. Les scénarios Chromium historiques nécessitent leur environnement dédié et ne sont pas remplacés par des vérifications statiques.
- [ ] Réintégrer les fonctionnalités résiduelles : guide, Annales/Archives vivantes, plan de complétion, ouverture historique des boosters, réinitialisation confirmée, plein écran et éventuels écarts issus des tests.
- [ ] Contrôle des décors définitifs manquants et validation des captures.
- [ ] Restaurer et adapter le contrôle de publication historique avant toute promotion ; aucun déploiement depuis dev.

## Règles

Les tests réimportés sont inchangés. Les contrôles spécifiques au revamp ne remplacent pas la recette historique. Les modules CSS et le contrôleur historique non utilisés ne sont pas recopiés artificiellement pour satisfaire des assertions. Aucun résultat n'est considéré comme vert sans exécution réussie. Ne pas fusionner main avant l'accord explicite du propriétaire et les contrôles bloquants au vert.
