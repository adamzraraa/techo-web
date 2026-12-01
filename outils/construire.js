#!/usr/bin/env node
/*
  Fabrique le site prêt à publier dans le dossier « _site ».

  En plus de copier les fichiers, il :
    - crée une page par modèle (modeles/grenat.html, etc.), pour que le partage
      d'un modèle sur WhatsApp ou Instagram affiche son nom, son prix et sa photo ;
    - écrit les adresses complètes dont les aperçus de partage ont besoin ;
    - crée sitemap.xml et robots.txt pour les moteurs de recherche.

  Usage :  node outils/construire.js
  L'adresse du site vient de la variable SITE_URL, sinon de « adresse » dans js/produits.js.
  Aucune dépendance à installer : Node.js suffit.
*/
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RACINE = path.join(__dirname, "..");
const SORTIE = path.join(RACINE, "_site");
const A_COPIER = ["index.html", "mentions-legales.html", "conditions-de-vente.html", "404.html", "favicon.svg", "apple-touch-icon.png", "css", "js", "fonts", "images"];

/* ── Lecture de js/produits.js ── */
const contexte = {};
vm.createContext(contexte);
vm.runInContext(
  fs.readFileSync(path.join(RACINE, "js/produits.js"), "utf8") + "\n;this.BOUTIQUE = BOUTIQUE; this.PRODUITS = PRODUITS;",
  contexte
);
const BOUTIQUE = contexte.BOUTIQUE;

/* Mêmes règles que js/site.js : modèles sans nom écartés, épuisés en fin de liste,
   liens uniques. Si vous changez l'une, changez l'autre. */
function slug(nom) {
  return String(nom).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
const PRODUITS = Array.from(contexte.PRODUITS)
  .filter((m) => m && m.nom)
  .map((m) => ({
    nom: String(m.nom),
    description: m.description || "",
    photos: Array.isArray(m.photos) ? m.photos : m.photos ? [m.photos] : [],
    disponible: m.disponible === undefined ? true : !!m.disponible,
    prix: typeof m.prix === "number" && m.prix >= 0 ? m.prix : null,
  }))
  .sort((a, b) => (b.disponible ? 1 : 0) - (a.disponible ? 1 : 0));
const dejaPris = {};
for (const p of PRODUITS) {
  const base = slug(p.nom) || "modele";
  dejaPris[base] = (dejaPris[base] || 0) + 1;
  p.slug = dejaPris[base] > 1 ? base + "-" + dejaPris[base] : base;
}

/* ── Outils ── */
let SITE = (process.env.SITE_URL || BOUTIQUE.adresse || "").trim();
if (SITE && !SITE.endsWith("/")) SITE += "/";
const absolu = (chemin) => (SITE ? SITE + chemin : chemin);
const attr = (texte) => String(texte).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const euros = (prix) => prix.toLocaleString("fr-FR") + " €";

function remplacer(html, motif, valeur) {
  if (!motif.test(html)) throw new Error("Balise introuvable dans index.html : " + motif);
  return html.replace(motif, valeur);
}

/* ── Copie des fichiers ── */
fs.rmSync(SORTIE, { recursive: true, force: true });
fs.mkdirSync(path.join(SORTIE, "modeles"), { recursive: true });
for (const nom of A_COPIER) {
  const source = path.join(RACINE, nom);
  if (fs.existsSync(source)) fs.cpSync(source, path.join(SORTIE, nom), { recursive: true });
}

/* ── Page d'accueil ── */
const marque = (fs.readFileSync(path.join(RACINE, "index.html"), "utf8").match(/<a class="brand"[^>]*>([^<]+)</) || [])[1] || "";
const pasEncoreOuvert = BOUTIQUE.enPreparation !== false;

let accueil = fs.readFileSync(path.join(RACINE, "index.html"), "utf8");
accueil = remplacer(accueil, /<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="' + attr(absolu("images/partage.jpg")) + '">');
accueil = remplacer(
  accueil,
  /<\/head>/,
  (SITE ? '  <link rel="canonical" href="' + attr(SITE) + '">\n  <meta property="og:url" content="' + attr(SITE) + '">\n' : "") +
    (pasEncoreOuvert ? '  <meta name="robots" content="noindex">\n' : "") +
    '  <meta name="pages-modeles" content="1">\n</head>'
);
fs.writeFileSync(path.join(SORTIE, "index.html"), accueil);

/* ── Une page par modèle ──
   C'est la page d'accueil, avec le titre, la description et l'image du modèle,
   et sa fiche qui s'ouvre toute seule. */
for (const p of PRODUITS) {
  const titre = "Jabador " + p.nom + (marque ? ", " + marque : "");
  const resume = [p.description, "Haut de jabador en brocart pour femme, taille unique, cousu à la main au Maroc.", p.prix === null ? "" : euros(p.prix) + "."]
    .filter(Boolean)
    .join(" ");
  const image = p.photos.length ? "images/" + encodeURI(p.photos[0]) : "images/partage.jpg";
  const adresse = absolu("modeles/" + p.slug + ".html");

  let page = accueil;
  page = remplacer(page, /<html lang="fr">/, '<html lang="fr" data-modele="' + attr(p.slug) + '">');
  page = remplacer(page, /<meta charset="utf-8">/, '<meta charset="utf-8">\n  <base href="../">');
  page = remplacer(page, /<title>[^<]*<\/title>/, "<title>" + attr(titre) + "</title>");
  page = remplacer(page, /<meta name="description" content="[^"]*">/, '<meta name="description" content="' + attr(resume) + '">');
  page = remplacer(page, /<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + attr(titre) + '">');
  page = remplacer(page, /<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + attr(resume) + '">');
  page = remplacer(page, /<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="' + attr(absolu(image)) + '">');
  page = remplacer(page, /<meta property="og:image:alt" content="[^"]*">/, '<meta property="og:image:alt" content="' + attr("Jabador " + p.nom) + '">');
  if (p.photos.length) {
    /* la taille d'une photo n'est pas connue d'avance */
    page = page.replace(/\s*<meta property="og:image:(width|height)" content="[^"]*">/g, "");
  }
  if (SITE) page = remplacer(page, /<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + attr(adresse) + '">');
  fs.writeFileSync(path.join(SORTIE, "modeles", p.slug + ".html"), page);
}

/* ── Pour les moteurs de recherche ── */
if (pasEncoreOuvert) {
  for (const nom of ["conditions-de-vente.html"]) {
    const fichier = path.join(SORTIE, nom);
    const html = fs.readFileSync(fichier, "utf8");
    if (!/name="robots"/.test(html)) fs.writeFileSync(fichier, html.replace("</head>", '  <meta name="robots" content="noindex">\n</head>'));
  }
}
if (SITE) {
  const pages = [SITE, SITE + "conditions-de-vente.html"];
  fs.writeFileSync(
    path.join(SORTIE, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      pages.map((u) => "  <url><loc>" + attr(u) + "</loc></url>").join("\n") +
      "\n</urlset>\n"
  );
}
fs.writeFileSync(path.join(SORTIE, "robots.txt"), "User-agent: *\nAllow: /\n" + (SITE ? "Sitemap: " + SITE + "sitemap.xml\n" : ""));

console.log(
  "Site fabriqué dans _site : " + PRODUITS.length + " page(s) de modèle" +
    (SITE ? ", adresse " + SITE : ", sans adresse de site (aperçus de partage en adresses relatives)") +
    (pasEncoreOuvert ? ", masqué des moteurs de recherche (enPreparation)" : "") + "."
);
