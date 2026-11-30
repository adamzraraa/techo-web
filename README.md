# Dar Brocart, boutique de jabadors

Site vitrine pour vendre des jabadors en brocart (haut seul, modèles femme, taille unique). Les commandes se font par WhatsApp : chaque bouton « Commander » ouvre un message déjà écrit.

Le site est fait de simples fichiers HTML, CSS et JavaScript. Il n'y a rien à installer et aucun serveur à faire tourner.

## Tenir la boutique à jour

Tout se passe dans **`js/produits.js`** :

- `whatsapp` : votre numéro au format international, sans `+` ni espaces (`33612345678` pour le 06 12 34 56 78).
- `instagram` et `email` : facultatifs, laissez `""` pour les masquer.
- `PRODUITS` : un bloc par modèle, avec son nom, sa description, son prix et `disponible: true` ou `false` (un modèle à `false` s'affiche « Épuisé »).

### Ajouter les photos

1. Déposez les photos dans le dossier `images/` (format portrait conseillé, 1000 × 1200 pixels environ).
2. Indiquez leurs noms dans le modèle : `photos: ["grenat-face.jpg", "grenat-detail.jpg"]`.

Tant qu'un modèle n'a pas de photo, une illustration de jabador dans ses couleurs est affichée à la place.

## À compléter avant la mise en ligne

- Le nom de la marque : « Dar Brocart » est provisoire. Il apparaît dans `index.html` et `mentions-legales.html`.
- Le numéro WhatsApp, les prix et les modèles dans `js/produits.js`.
- Les passages surlignés de `mentions-legales.html`.
- Les réponses de la rubrique « Questions fréquentes » dans `index.html` (paiement, livraison, retours).

## Voir le site sur son ordinateur

Ouvrez `index.html` dans un navigateur.

## Mettre en ligne

Le dossier peut être déposé tel quel chez n'importe quel hébergeur de sites statiques : GitHub Pages, Netlify, Cloudflare Pages. Aucune étape de construction n'est nécessaire.
