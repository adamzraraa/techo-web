/*
  ═══════════════════════════════════════════════════════════════
  C'EST LE SEUL FICHIER À MODIFIER POUR TENIR LA BOUTIQUE À JOUR.
  ═══════════════════════════════════════════════════════════════

  Gardez bien les guillemets, les virgules et les accolades.
*/

const BOUTIQUE = {
  // Numéro WhatsApp au format international, sans « + », sans espaces.
  // Exemple pour le 06 12 34 56 78 en France : "33612345678"
  whatsapp: "33600000000",

  // Nom du compte Instagram, sans le « @ ». Laissez "" pour masquer le lien.
  instagram: "",

  // Adresse e-mail de contact. Laissez "" pour masquer le lien.
  email: "",
};

/*
  Un bloc { ... } par modèle.

  nom          Le nom affiché.
  description  Une ou deux phrases sur le modèle.
  prix         Le prix en euros, sans le symbole.
  disponible   true = en vente, false = affiché « Épuisé ».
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
