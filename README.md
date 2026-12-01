# Dar Brocart, boutique de jabadors

Site vitrine pour vendre des jabadors en brocart (haut seul, modèles femme, taille unique). Les commandes se font par WhatsApp : chaque bouton « Commander » ouvre un message déjà écrit.

Le site est fait de simples fichiers HTML, CSS et JavaScript. Il n'y a rien à installer et aucun serveur à faire tourner.

## Tenir la boutique à jour

Tout se passe dans **`js/produits.js`** :

- `whatsapp` : votre numéro au format international, sans `+` ni espaces (`33612345678` pour le 06 12 34 56 78).
- `instagram` et `email` : facultatifs, laissez `""` pour les masquer.
- `PRODUITS` : un bloc par modèle, avec son nom, sa description, son prix et `disponible: true` ou `false` (un modèle à `false` s'affiche « Épuisé »).
- `annonce` : une phrase courte affichée dans un bandeau tout en haut du site. Laissez `""` pour ne rien afficher.
- Dans un modèle, `nouveau: true` affiche l'étiquette « Nouveau », et `ancienPrix: 109` affiche l'ancien prix barré à côté du nouveau.
- `surMesure` : `true` affiche la rubrique « Sur mesure », `false` la masque.
- `mesures`, `composition`, `entretien` : s'affichent dans la fiche de chaque modèle dès qu'ils sont remplis.
- `AVIS` : les avis de clientes. La rubrique « Avis » reste cachée tant que la liste est vide.

### Ce que le site fait tout seul

- **Un lien par modèle.** Dans la fiche d'un modèle, « Partager ce modèle » donne un lien qui ouvre directement ce jabador (il se termine par `#jabador-grenat`, par exemple). Pratique pour une story ou un message.
- **Commande de plusieurs modèles.** Le bouton + ajoute un modèle à la sélection ; la barre en bas de l'écran envoie toute la sélection dans un seul message WhatsApp, avec le total.
- **Demande sur mesure.** Un formulaire (idée, couleur ou tissu, taille, date, prénom) rédige un message WhatsApp que la cliente n'a plus qu'à envoyer. Rien n'est stocké sur le site.
- **Pastilles de couleur.** Dans l'en-tête, elles font défiler les modèles disponibles dans le grand cadre.
- **Modèle précédent et suivant.** Dans une fiche, les flèches (ou les flèches du clavier) passent d'un modèle à l'autre.
- **Page introuvable.** `404.html` s'affiche quand un lien est erroné, si l'hébergeur le prend en charge.
- **Aperçu de partage.** Quand le lien du site est partagé, l'image `images/partage.jpg` s'affiche avec le titre et la description.

### Ajouter les photos

1. Déposez les photos dans le dossier `images/` (format portrait conseillé, 1000 × 1200 pixels environ).
2. Indiquez leurs noms dans le modèle : `photos: ["grenat-face.jpg", "grenat-detail.jpg"]`.

Tant qu'un modèle n'a pas de photo, une illustration de jabador dans ses couleurs est affichée à la place.

## À compléter avant la mise en ligne

- Le nom de la marque : « Dar Brocart » est provisoire. Il apparaît dans `index.html`, `mentions-legales.html` et `404.html`.
- Le numéro WhatsApp (celui du fichier est fictif), les prix et les modèles dans `js/produits.js`.
- Le bandeau « Aperçu du site en préparation » : videz `annonce` dans `js/produits.js` (`annonce: ""`).
- Les passages surlignés de `mentions-legales.html`.
- Les réponses de la rubrique « Questions fréquentes » dans `index.html` (paiement, livraison, retours).
- À la mise en ligne : indiquer l'adresse définitive du site dans `index.html` pour l'image de partage (`og:image` doit être une adresse complète, en `https://`), puis remplacer `images/partage.jpg` par une vraie photo si vous le souhaitez (1200 × 630 pixels).

## Voir le site sur son ordinateur

Ouvrez `index.html` dans un navigateur.

## Mettre en ligne

Le dossier peut être déposé tel quel chez n'importe quel hébergeur de sites statiques : GitHub Pages, Netlify, Cloudflare Pages. Aucune étape de construction n'est nécessaire.
