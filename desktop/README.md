# Aetherium · Reborn

Cette édition autonome utilise le moteur et les ressources du dépôt du studio. Le répertoire `edition` contient uniquement les fichiers ajoutés ou adaptés pour le jeu de bureau. Le script `prepare.py` les superpose à une copie locale du moteur. L’entrée web du dépôt reste indépendante.

## Construction

Sur Linux x64, avec Python 3.11 ou ultérieur, curl et unzip, depuis la racine du dépôt, exécuter

```sh
python3 desktop/build.py
```

La commande vérifie les empreintes des distributions Electron puis produit les archives Windows et Linux x64 dans `dist`. Le dossier `build` est réservé aux fichiers temporaires. Aucun envoi vers la bibliothèque ou itch.io n’est automatisé. La notice [LIRE.txt](LIRE.txt) accompagne chaque distribution.

## Vérification

Pour tester les écrans, installer Chromium, Python et le paquet Python Playwright, puis exécuter `python3 desktop/verify.py`. Le test utilise des profils temporaires isolés. Pour tester le catalogue, les règles et la sauvegarde avec Node 22 ou ultérieur, exécuter

```sh
edition=$(python3 desktop/prepare.py)
(cd "$edition" && node --test tests/*.test.mjs tests/v2-catalogue.mjs tests/v2-epreuves-moteur.mjs tests/v2-forge-economie.mjs)
```

Les réglages et la progression sont locaux. Aucun compte n’est nécessaire. Depuis le titre, la galerie présente les cinq finitions sur Astra sans les ajouter à l’inventaire. La disponibilité en jeu reste soumise aux conditions du Sanctuaire.
