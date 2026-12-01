# Journal des travaux — Aetherium

## En cours
- Reconstruction UI/UX portrait à partir de la planche validée, dans dev uniquement.
- Raccordement ultérieur du moteur existant, des véritables succès et de la forge, sans changement de sauvegarde.
- Import des autres nouveaux sprites HD individuels et production des décors spécifiques.
- Tests Chromium multi-résolutions et tests de non-régression avant toute publication.

## Journal
- 01/12/2026 : nouveau shell HTML/CSS/JS, navigation principale à quatre destinations, cinq épreuves existantes et modes annexes, catalogue officiel de 72 cartes, carrousel des trois boosters et tirages temporaires, inspection, vue de progression. Atlas des quatre icônes de navigation extrait des nouveaux sprites (40 px, palette réduite pour ce premier envoi). Visuels officiels conservés. Aucun accès aux données sauvegardées. Tests navigateur non exécutés à ce stade.
- Les travaux et résultats de la version publique restent documentés sur main.

- 01/12/2026 : habillage du HUD, boutons, onglets, modales, navigation, cartes et fenêtres. Trois sprites web supplémentaires extraits des planches originales et vérifiés par empreinte Git (profil/ressources, bouton secondaire et ornement de cadre). Les originaux HD de 80 éléments sont préparés séparément mais non transférés dans le dépôt. Aucun changement de sauvegarde. Recette navigateur encore à faire.

- 01/12/2026 : archivage des 80 PNG HD originaux, empreintes vérifiées individuellement ; manifeste d’assets et intégration des icônes de navigation, ressources, tuiles, flèches et composants secondaires. Aucun changement de sauvegarde. Recette navigateur non réalisée.

- 01/12/2026 : dossier de production du revamp ajouté dans `docs/REVAMP-2.0.md` ; inventaire Git des 80 PNG et du prototype, cible artistique, classement proposé des décors et ordre de montage. Original de la planche et décors individuels non retrouvés dans les fichiers accessibles ; import à effectuer lorsqu'ils seront disponibles. Branche dev reconstruite sans tests ni workflows dans l'arbre actuel : réintégration du moteur et recette obligatoires. Aucun code, asset, workflow ni sauvegarde modifié par ce commit ; aucune publication.

- 01/12/2026 : dix planches sources reçues, contrôlées et regroupées localement sans modification ; inventaire avec empreintes Git ajouté dans `docs/revamp/references/INVENTAIRE.md`. Transfert binaire non effectué faute de passerelle disponible. Planche 12 écrans et trois décors individuels encore absents. Aucun code, workflow ni sauvegarde modifié ; aucune publication.

- 01/12/2026 : consolidation du socle graphique commun dans `src/assets-hd.css` : variables de dimensions et couleurs, HUD sans cadre redondant autour du profil, quatre destinations avec état actif doré, boutons et onglets natifs HD, cadres extensibles, fenêtres et règles portrait compactes. Défilement de secours interne au stage si la hauteur est insuffisante ; objectif sans scroll aux tailles nominales à vérifier. Contrôle statique : toutes les références de sprites du CSS existent dans l’arbre Git, accolades équilibrées. Aucun changement de HTML, de moteur, de sauvegarde ou de workflow ; recette navigateur et validation visuelle non effectuées. Aucune publication.

- 01/12/2026 : chantier 02, habillage du hub des Épreuves. Quatre panneaux paysagers homogènes, illustrations existantes en recadrage proportionnel, bandeaux de lecture localisés, titres uniformes, icônes HD (pas d’icône redondante sur les Épreuves des Arcanes) et flèche de navigation. Les quatre destinations et leurs textes sont conservés ; aucune logique métier ni sauvegarde modifiée. Contrôles statiques : huit références d’assets présentes, feuille CSS chargée, modification JS circonscrite au rendu du hub. Rendu Chromium, absence de défilement aux tailles nominales et validation graphique encore à vérifier. Pas de publication.

- 01/12/2026 : chantier 03, catalogue des cinq mini-jeux et fiches de difficulté habillés. Réutilisation des panneaux du hub, des illustrations historiques et des trois fonds Initiation, Maîtrise, Ascension ; sélection visible, Ascension verrouillée, gain de base et règles inchangés. Le bouton Jouer reste un aperçu, moteur non raccordé. Contrôle statique : 18 références d’assets présentes et périmètre JS limité au rendu. Aucun changement de sauvegarde ni publication. Recette Chromium et absence de défilement aux tailles nominales à confirmer. Le workflow Pages de main publie main uniquement ; aucun aperçu dev hébergé vérifié.

- 01/12/2026 : chantier 04, habillage Expéditions et Circuits. Métadonnées publiques reprises des modules officiels de main (6efc1e9) : quatre expéditions, trois circuits et ordres réels des épreuves. Fiches en aperçu ; finale verrouillée dans la démonstration sans accès à la sauvegarde, aucun gain ni progression fictive. Décors existants conservés, titres, cadres et dispositions portrait harmonisés. Contrôle statique : 12 références d’assets présentes, extraction des parcours et indices vérifiés, changement limité au rendu et à ses données de lecture. Moteurs et recettes Chromium à raccorder/réaliser. Note : le mode historique Aventure existe sur main ; il faudra le restaurer dans le sélecteur au raccordement (les Circuits l’affichent déjà quand applicable). Aucun changement de sauvegarde, workflow ou publication.
