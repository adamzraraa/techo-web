# Dar Brocart, boutique de jabadors

Site pour vendre des jabadors en brocart pour femme (« le jabador au féminin ») : haut seul, taille unique, plus une rubrique de demandes sur mesure. Les textes s'adressent à des clientes. Les commandes se font par WhatsApp : chaque bouton ouvre un message déjà rédigé.

Le site est fait de simples fichiers HTML, CSS et JavaScript. Il n'y a rien à installer et aucun serveur à faire tourner.

## Tenir la boutique à jour

Tout se règle dans un seul fichier : **`js/produits.js`**. Gardez bien les guillemets, les virgules et les accolades. En cas d'erreur de saisie, le site affiche un message à la place des modèles au lieu de rester vide.

### Réglages généraux

| Réglage | À quoi il sert |
| --- | --- |
| `whatsapp` | Votre numéro au format international, sans `+` ni espaces (`33612345678` pour le 06 12 34 56 78). Celui du fichier est fictif. |
| `instagram`, `email` | Facultatifs. Laissez `""` pour masquer les liens. |
| `annonce` | Une phrase affichée dans un bandeau tout en haut du site. Laissez `""` pour ne rien afficher. |
| `surMesure` | `true` affiche la rubrique « Sur mesure », `false` la masque. |
| `mesures` | Les mesures du jabador, affichées dans la fiche de chaque modèle. |
| `composition`, `entretien` | Affichés dans la fiche de chaque modèle dès qu'ils sont remplis. |
| `AVIS` | Les avis de clientes. La rubrique reste cachée tant que la liste est vide. N'y mettez que de vrais avis. |

### Les modèles

Un bloc `{ ... }` par modèle dans `PRODUITS` :

| Champ | À quoi il sert |
| --- | --- |
| `nom` | Le nom affiché. Seul champ obligatoire. |
| `description` | Une ou deux phrases sur le modèle. |
| `prix` | Le prix en euros, sans le symbole. Sans prix, le site affiche « Prix sur demande ». |
| `disponible` | `false` affiche le modèle comme « Épuisé ». |
| `nouveau` | `true` ajoute l'étiquette « Nouveau ». |
| `lienPaiement` | L'adresse d'un lien de paiement par carte créé pour ce modèle (un lien de paiement Stripe, par exemple). Le bouton « Payer par carte » apparaît alors dans sa fiche. |
| `ancienPrix` | Affiche l'ancien prix barré à côté du nouveau, pour une promotion. |
| `photos` | Les fichiers placés dans le dossier `images/`. La première est la photo principale. |
| `couleurs` | Sert à dessiner l'illustration tant qu'il n'y a pas de photo. |

### Ajouter les photos

1. Déposez les photos dans le dossier `images/`. Le format portrait convient le mieux (1000 × 1250 pixels environ) : dans la grille, la photo est recadrée dans un cadre en arche.
2. Indiquez leurs noms dans le modèle : `photos: ["grenat-face.jpg", "grenat-detail.jpg"]`.

Dans la fiche d'un modèle, les photos sont montrées en entier, avec des vignettes, des flèches et le glissement du doigt sur téléphone.

## Ce que le site fait tout seul

- **Commande par WhatsApp.** Chaque modèle a son bouton « Commander », qui ouvre un message déjà rédigé avec le nom et le prix.
- **Commande de plusieurs modèles.** Le bouton + ajoute un modèle à la sélection ; la barre en bas de l'écran envoie le tout dans un seul message, avec le total.
- **Demande sur mesure.** Un formulaire rédige un message WhatsApp que la cliente n'a plus qu'à envoyer. Rien n'est stocké sur le site.
- **Un lien par modèle.** « Partager ce modèle » donne un lien qui ouvre directement la fiche (il se termine par `#jabador-grenat`, par exemple).
- **Pastilles de couleur.** Dans l'en-tête, elles font défiler les modèles disponibles dans le grand cadre.
- **Aperçu de partage.** Quand le lien du site est partagé, l'image `images/partage.jpg` s'affiche avec le titre et la description.
- **Menu sur téléphone.** La barre du haut reste visible et les rubriques se rangent derrière un bouton « Menu ».
- **Effets au défilement.** Les blocs montent en place en entrant dans l'écran, sauf si la personne a demandé à réduire les animations.
- **Page introuvable.** `404.html` s'affiche quand un lien est erroné, si l'hébergeur le prend en charge.

## À compléter avant la mise en ligne

- Le nom de la marque : « Dar Brocart » est provisoire. Il apparaît dans `index.html`, `mentions-legales.html`, `conditions-de-vente.html` et `404.html`.
- Le numéro WhatsApp, les modèles et les prix dans `js/produits.js`.
- Le bandeau « Aperçu du site en préparation » : videz `annonce` (`annonce: ""`).
- Les passages surlignés de `mentions-legales.html` et de `conditions-de-vente.html`. Les conditions de vente sont un modèle : relisez-les et faites-les vérifier si vous avez un doute.
- Les réponses de la rubrique « Questions fréquentes » dans `index.html` (paiement, livraison, retours).
- L'adresse définitive du site dans `index.html`, pour l'image de partage : `og:image` doit être une adresse complète, en `https://`.

## Voir le site et le mettre en ligne

Pour le voir sur un ordinateur, ouvrez `index.html` dans un navigateur.

Pour le mettre en ligne, déposez le dossier tel quel chez un hébergeur de sites statiques (GitHub Pages, Netlify, Cloudflare Pages). Aucune étape de construction n'est nécessaire.
