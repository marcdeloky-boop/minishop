# MiniShop

Boutique en ligne front-end pour une jeune entreprise ivoirienne qui vend des accessoires high-tech (casques, écouteurs, montres connectées, chargeurs, sacs). Le site fonctionne entièrement dans le navigateur : il n'y a ni serveur ni base de données.

Site en ligne : https://Marc-delokky-boop.github.io/minishop/

Projet réalisé par : Koffi derrik

## Captures d'écran

Accueil

![Accueil](screenshots/accueil.png)

Catalogue

![Catalogue](screenshots/catalogue.png)

Panier

![Panier](screenshots/panier.png)

Commande

![Commande](screenshots/commande.png)

## Scores Lighthouse (mobile)

- Performance : [90]
- Accessibilité : [90]
- Bonnes pratiques : [À COMPLÉTER]
- SEO : [À COMPLÉTER]

## Technologies utilisées

- HTML5 sémantique (header, nav, main, section, article, footer)
- CSS3 : Flexbox, Grid, variables CSS, approche mobile-first (360 px, 768 px, 1024 px), transitions et animations
- JavaScript ES6+ vanilla : modules, fetch, async/await, localStorage, IntersectionObserver
- Aucun framework ni bibliothèque (ni Bootstrap, ni jQuery, ni React)

## Fonctionnalités

Sur toutes les pages :

- En-tête avec logo, navigation, lien actif mis en évidence et compteur du panier synchronisé
- Menu burger sur mobile (ouverture et fermeture en JavaScript, fermeture avec la touche Échap)
- Pied de page avec liens, coordonnées et réseaux sociaux

Accueil :

- Section héro avec bouton vers le catalogue
- Produits vedettes chargés depuis le fichier JSON
- Catégories cliquables qui ouvrent le catalogue déjà filtré
- Section « Nos engagements »

Catalogue :

- Grille responsive de produits, prix formatés en FCFA avec Intl.NumberFormat
- Recherche en temps réel (nom et description, sans tenir compte des accents)
- Filtre par catégorie et tri (prix croissant, décroissant, nom de A à Z), combinables
- Nombre de résultats, message « Aucun produit » et message d'erreur si le chargement échoue

Fiche produit :

- Page dynamique : l'identifiant est lu dans l'URL (produit.html?id=3)
- Sélecteur de quantité limité au stock, message de confirmation
- Message d'erreur clair si le produit n'existe pas
- Trois produits similaires, titre de l'onglet adapté au produit

Panier :

- Quantités modifiables avec + et −, suppression d'une ligne, total recalculé sans recharger
- Panier conservé dans le localStorage (clé minishop_panier)
- Bouton « Vider le panier » avec confirmation
- Code promo : PROMO10 donne 10 % de réduction

Commande :

- Formulaire complet avec validation en JavaScript (champs obligatoires, email valide, téléphone à 10 chiffres) et message sous chaque champ
- Frais de livraison selon le mode choisi, récapitulatif à côté du formulaire
- Écran de confirmation avec numéro de commande, puis panier vidé
- Dernière commande sauvegardée dans le localStorage

Contact :

- Formulaire avec validation et message de confirmation
- FAQ en accordéon accessible au clavier
- Carte Google Maps intégrée

Autres :

- Design soigné et animations discrètes (désactivées si le visiteur demande de réduire les mouvements)
- Favicon, balises title et meta description propres à chaque page

## Organisation du projet

Pages : index.html, catalogue.html, produit.html, panier.html, commande.html, contact.html

Styles : base.css (variables, reset), components.css (header, footer, boutons, cartes), pages.css (styles des pages) et un fichier d'animations

Données : data/products.json (18 produits)

Images : asset/assets/img

Scripts, dans le dossier js :

- api.js : chargement des produits avec fetch
- utils.js : format des prix, validateurs
- cart.js : logique du panier et code promo
- cards.js : cartes produits et ajout rapide au panier
- catalogue.js : recherche, filtres et tri
- produit.js : fiche produit
- panier.js : page panier
- commande.js et orders.js : commande, frais de livraison, sauvegarde
- contact.js : formulaire de contact et FAQ
- validation.js : validation de formulaire réutilisable
- accueil.js : produits vedettes
- main.js : compteur du panier et menu burger
- effets.js : apparition au défilement et effets de l'en-tête

## Lancer le projet en local

Le navigateur bloque fetch quand on ouvre un fichier par double-clic (protocole file). Il faut un petit serveur local :

- Avec VS Code : installer l'extension Live Server, puis clic droit sur index.html et « Open with Live Server ».
- Ou avec Node.js : dans le dossier du projet, lancer la commande suivante, puis ouvrir l'adresse affichée.

        npx serve

## Difficultés rencontrées et solutions

- fetch ne marchait pas en double-cliquant sur la page : le navigateur bloque les requêtes en file. J'ai utilisé Live Server.
- Erreurs « does not provide an export named » : un fichier JavaScript importé était une ancienne version ou avait été écrasé par erreur. J'ai appris à lire la console (F12) pour trouver le fichier en cause et à vérifier les export.
- Erreurs de syntaxe dans les textes avec des variables : les accents graves (backticks) manquaient. J'ai fait attention à leur écriture ou utilisé la concaténation avec le signe plus.
- Dépassement du stock dans le panier : la fonction ajouterAuPanier limite la quantité avec Math.min et renvoie la quantité réellement ajoutée, pour afficher le bon message.
- Combiner recherche, catégorie et tri : une petite fonction par critère et une fonction mettreAJour qui les applique à la suite.
- Prix qui changent : le panier ne stocke que l'identifiant et la quantité. Les noms, prix et images sont relus dans le JSON, donc ils restent à jour.
- Sécurité (XSS) : toutes les données saisies par l'utilisateur sont affichées avec textContent et jamais avec innerHTML.
- Majuscules dans les noms de fichiers : GitHub Pages distingue majuscules et minuscules, j'ai donc renommé les fichiers en minuscules.

## Limites

- Les commandes et le formulaire de contact sont simulés : rien n'est envoyé, car il n'y a pas de serveur.
- Les données sont stockées dans le navigateur (localStorage), elles sont donc propres à chaque visiteur.

## Pistes d'évolution

Backend PHP et MySQL, comptes utilisateurs, espace administrateur, paiement Mobile Money, avis clients, thème sombre, application web installable.

git add asset
git commit -m "Ajout des images et du logo du projet"

git add base.css
git commit -m "Ajout des variables CSS, du reset et de la typographie"

git add components.css
git commit -m "Ajout des composants CSS : header, footer, boutons et cartes"

git add index.html pages.css
git commit -m "Ajout de la page d'accueil : hero, categories et engagements"

git add data
git commit -m "Ajout du catalogue de 18 produits au format JSON"

git add js/api.js js/utils.js
git commit -m "Chargement des produits avec fetch et format des prix en FCFA"

git add js/cards.js js/accueil.js
git commit -m "Affichage dynamique des produits vedettes sur l'accueil"

git add catalogue.html js/catalogue.js
git commit -m "Ajout du catalogue : grille, recherche, filtre par categorie et tri"

git add produit.html js/produit.js
git commit -m "Ajout de la fiche produit dynamique et des produits similaires"

git add js/cart.js
git commit -m "Ajout de la logique du panier avec localStorage"

git add panier.html js/panier.js
git commit -m "Ajout de la page panier : quantites, total et code promo"

git add js/main.js
git commit -m "Ajout du compteur du panier et du menu burger"

git add js/validation.js
git commit -m "Ajout d'une validation de formulaire reutilisable"

git add commande.html js/commande.js js/orders.js
git commit -m "Ajout de la commande : formulaire, livraison et confirmation"

git add contact.html js/contact.js
git commit -m "Ajout de la page contact : formulaire, FAQ et carte"

git add animation.css js/effets.js
git commit -m "Ajout des animations et des effets visuels"

git add favicon.svg
git commit -m "Ajout du favicon"

git add README.md screenshots
git commit -m "Ajout du README et des captures d'ecran"
