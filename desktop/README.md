# Aetherium · Reborn

Cette édition autonome utilise le moteur et les ressources du dépôt du studio. Le répertoire `edition` contient uniquement les fichiers ajoutés ou adaptés pour le jeu de bureau. Le script `prepare.py` les superpose à une copie locale du moteur. L’entrée web du dépôt reste indépendante.

## Construction

Sur Linux x64, avec Python 3.11 ou ultérieur, Pillow avec prise en charge de WebP, curl et unzip, depuis la racine du dépôt, exécuter

```sh
python3 -m pip install "Pillow>=10"
python3 desktop/build.py
```

La préparation optimise les décors et les icônes dans le dossier de sortie. Elle conserve les illustrations de cartes en pleine définition. La construction vérifie les empreintes des distributions Electron puis produit les archives Windows et Linux x64 dans `dist`. Le dossier `build` est réservé aux fichiers temporaires. Aucun envoi vers la bibliothèque ou itch.io n’est automatisé. La notice [LIRE.txt](LIRE.txt) accompagne chaque distribution.

## Vérification

Pour tester les écrans, installer Chromium, Python et le paquet Python Playwright, puis exécuter `python3 desktop/verify.py`. Le test utilise des profils temporaires isolés. Pour tester le catalogue, les règles et la sauvegarde avec Node 22 ou ultérieur, exécuter

```sh
edition=$(python3 desktop/prepare.py)
(cd "$edition" && node --test tests/*.test.mjs tests/v2-catalogue.mjs tests/v2-epreuves-moteur.mjs tests/v2-forge-economie.mjs)
```

Les réglages et la progression sont locaux. Aucun compte n’est nécessaire. Depuis le titre, la galerie présente les cinq finitions sur Astra sans les ajouter à l’inventaire. La disponibilité en jeu reste soumise aux conditions du Sanctuaire.

## Aperçu HTTP privé

Pour limiter le nombre de requêtes sur une connexion mobile, installer esbuild (testé avec 0.25.12) dans le chemin de recherche des commandes puis exécuter `python3 desktop/preview.py build/apercu` depuis la racine du dépôt. Choisir un dossier de destination neuf. La commande regroupe les modules et les styles sans démarrer de serveur. Cette étape facultative concerne uniquement l’aperçu HTTP.
