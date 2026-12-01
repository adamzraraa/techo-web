/*
  ═══════════════════════════════════════════════════════════════
  C'EST LE SEUL FICHIER À MODIFIER POUR TENIR LA BOUTIQUE À JOUR.
  ═══════════════════════════════════════════════════════════════

  Gardez bien les guillemets, les virgules et les accolades.
*/

const BOUTIQUE = {
  // Numéro WhatsApp au format international, sans « + », sans espaces.
  // Exemple pour le 06 12 34 56 78 en France : "33612345678"
  // (Le numéro ci-dessous est un numéro fictif, à remplacer par le vôtre.)
  whatsapp: "33639980000",

  // Nom du compte Instagram, sans le « @ ». Laissez "" pour masquer le lien.
  instagram: "",

  // Adresse e-mail de contact. Laissez "" pour masquer le lien.
  email: "",

  // true tant que la boutique n'est pas ouverte : une fois le site en ligne,
  // Google ne l'affiche pas dans ses résultats. Passez à false le jour de l'ouverture.
  enPreparation: true,

  // Adresse définitive du site, avec https:// (par exemple "https://www.monsite.fr/").
  // Sert aux aperçus de partage. Laissez "" si vous ne l'avez pas encore.
  adresse: "",

  // Bandeau d'annonce tout en haut du site (une phrase courte).
  // Laissez "" pour ne rien afficher. Exemple : "Nouveaux modèles disponibles"
  annonce: "Aperçu du site en préparation : le nom, les modèles et les prix sont provisoires.",

  // Rubrique « Sur mesure » : true pour l'afficher, false pour la masquer.
  surMesure: true,

  // Mesures du jabador (taille unique), affichées dans la fiche de chaque modèle.
  // Laissez [] tant que vous ne les avez pas. Exemple :
  //   mesures: [
  //     { nom: "Longueur", valeur: "95 cm" },
  //     { nom: "Tour de poitrine", valeur: "110 cm" },
  //   ],
  mesures: [],

  // Composition du tissu et conseils d'entretien. Laissez "" pour ne rien afficher.
  composition: "",
  entretien: "",
};

/*
  Avis de clientes. La rubrique « Avis » n'apparaît que s'il y en a au moins un.
  N'y mettez que de vrais avis. Exemple :
    const AVIS = [
      { texte: "Le tissu est magnifique.", prenom: "Salma", ville: "Lyon" },
    ];
*/
const AVIS = [];

/*
  Un bloc { ... } par modèle.

  nom          Le nom affiché. Il sert aussi à fabriquer le lien du modèle
               (« Bleu nuit » donne un lien qui se termine par #jabador-bleu-nuit).
  description  Une ou deux phrases sur le modèle.
  prix         Le prix en euros, sans le symbole.
  disponible   true = en vente, false = affiché « Épuisé ».
  nouveau      Facultatif. Ajoutez  nouveau: true,  pour afficher l'étiquette « Nouveau ».
  lienPaiement Facultatif. L'adresse d'un lien de paiement par carte créé pour ce modèle
               (par exemple un lien de paiement Stripe, qui commence par https://).
               Le bouton « Payer par carte » apparaît alors dans la fiche du modèle.
  ancienPrix   Facultatif. Ajoutez  ancienPrix: 109,  pour afficher l'ancien prix barré
               à côté du nouveau (pour une promotion).
  couleurs     Sert seulement à dessiner l'illustration tant qu'il n'y a pas de photo.
  photos       Les fichiers placés dans le dossier « images », par exemple
               ["grenat-face.jpg", "grenat-detail.jpg"]. La première est la photo principale.
*/

const PRODUITS = [
  {
    nom: "Grenat",
    description: "Brocart grenat à motifs dorés.",
    prix: 89,
    disponible: true,
    couleurs: { fond: "#5e1429", motif: "#c9a45c" },
    photos: [],
  },
  {
    nom: "Émeraude",
    description: "Brocart vert émeraude à motifs dorés.",
    prix: 89,
    disponible: true,
    couleurs: { fond: "#0f4a3c", motif: "#c9a45c" },
    photos: [],
  },
  {
    nom: "Bleu nuit",
    description: "Brocart bleu nuit à motifs argentés.",
    prix: 89,
    disponible: true,
    couleurs: { fond: "#172a52", motif: "#c3c8d2" },
    photos: [],
  },
  {
    nom: "Vieux rose",
    description: "Brocart vieux rose à motifs dorés.",
    prix: 89,
    disponible: true,
    couleurs: { fond: "#b9737c", motif: "#f0dcae" },
    photos: [],
  },
  {
    nom: "Ivoire",
    description: "Brocart ivoire à motifs dorés.",
    prix: 89,
    disponible: true,
    couleurs: { fond: "#e9dfc8", motif: "#b08a3c" },
    photos: [],
  },
  {
    nom: "Noir",
    description: "Brocart noir à motifs dorés.",
    prix: 89,
    disponible: false,
    couleurs: { fond: "#1d1a1b", motif: "#c9a45c" },
    photos: [],
  },
];
