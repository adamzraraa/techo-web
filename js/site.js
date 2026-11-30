(function () {
  "use strict";

  var WHATSAPP_ICON =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    '<path stroke-width="1.8" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"/>' +
    '<path stroke-width="2.6" d="M9 8.6c0 3.4 2.6 6 6 6"/></svg>';

  function euros(prix) {
    return prix.toLocaleString("fr-FR") + " €";
  }

  function lienWhatsApp(message) {
    return "https://wa.me/" + BOUTIQUE.whatsapp + "?text=" + encodeURIComponent(message);
  }

  function messageCommande(p) {
    return "Bonjour, je souhaite commander le jabador « " + p.nom + " » (" + euros(p.prix) + "). Est-il toujours disponible ?";
  }

  /* Illustration d'un jabador taillé dans le brocart du modèle,
     affichée tant qu'aucune photo n'est renseignée. */
  function illustration(p, n) {
    var id = "brocart-" + n;
    var f = p.couleurs.fond;
    var m = p.couleurs.motif;
    return (
      '<svg viewBox="0 0 300 360" role="img" aria-label="Illustration du jabador ' + p.nom + '">' +
      '<defs><pattern id="' + id + '" width="40" height="56" patternUnits="userSpaceOnUse" patternTransform="scale(.5)">' +
      '<rect width="40" height="56" fill="' + f + '"/>' +
      '<g fill="none" stroke="' + m + '" stroke-width="1.6" opacity=".55">' +
      '<path d="M20 0C34 10 40 20 40 28C40 36 34 46 20 56C6 46 0 36 0 28C0 20 6 10 20 0Z"/></g>' +
      '<g fill="' + m + '" opacity=".8">' +
      '<path d="M20 17c3 4 3 7 0 11c-3-4-3-7 0-11Z M20 39c3-4 3-7 0-11c-3 4-3 7 0 11Z M11 28c4-3 6-3 9 0c-3 3-5 3-9 0Z M29 28c-4-3-6-3-9 0c3 3 5 3 9 0Z"/>' +
      '<path d="M0 -3l2 3l-2 3l-2-3Z M40 -3l2 3l-2 3l-2-3Z M0 53l2 3l-2 3l-2-3Z M40 53l2 3l-2 3l-2-3Z"/></g>' +
      "</pattern></defs>" +
      '<path fill="url(#' + id + ')" stroke="' + m + '" stroke-width="1.5" stroke-linejoin="round" ' +
      'd="M128 30L95 42L28 200L62 214L100 122L86 335L214 335L200 122L238 214L272 200L205 42L172 30Q150 54 128 30Z"/>' +
      '<g fill="none" stroke="' + m + '" stroke-width="3" stroke-linecap="round">' +
      '<path d="M128 30Q150 54 172 30"/><path d="M146 42V210M154 42V210"/>' +
      '<path d="M32 191L67 205M268 191L233 205M87 326H213"/></g>' +
      '<g fill="' + f + '" stroke="' + m + '" stroke-width="1.2">' +
      [58, 76, 94, 112, 130, 148, 166, 184, 202]
        .map(function (y) { return '<circle cx="150" cy="' + y + '" r="2.6"/>'; })
        .join("") +
      "</g></svg>"
    );
  }

  function visuel(p, n, photo) {
    if (photo) {
      return '<img src="images/' + encodeURI(photo) + '" alt="Jabador ' + p.nom + '" loading="lazy">';
    }
    return illustration(p, n);
  }

  /* ── Liens de contact ── */
  document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
    a.href = lienWhatsApp("Bonjour, j'ai une question sur vos jabadors.");
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (BOUTIQUE.instagram) {
    document.querySelectorAll("[data-instagram]").forEach(function (a) {
      a.href = "https://ig.me/m/" + encodeURIComponent(BOUTIQUE.instagram);
      a.target = "_blank";
      a.rel = "noopener";
      a.hidden = false;
    });
  }
  if (BOUTIQUE.email) {
    document.querySelectorAll("[data-email]").forEach(function (a) {
      a.href = "mailto:" + BOUTIQUE.email;
      a.hidden = false;
    });
  }

  /* ── Grille des modèles ── */
  var grille = document.getElementById("grille-produits");
  if (!grille) return;

  if (!PRODUITS.length) {
    grille.outerHTML = '<p class="notice">Les nouveaux modèles arrivent. Écrivez-nous sur WhatsApp pour être prévenue.</p>';
    return;
  }

  grille.innerHTML = PRODUITS.map(function (p, n) {
    var commande = p.disponible
      ? '<a class="btn btn-primary btn-small" target="_blank" rel="noopener" href="' + lienWhatsApp(messageCommande(p)) + '">' + WHATSAPP_ICON + "Commander</a>"
      : '<span class="epuise">Épuisé</span>';
    return (
      '<li class="carte' + (p.disponible ? "" : " est-epuise") + '">' +
      '<button class="visuel" type="button" data-fiche="' + n + '" aria-label="Voir le jabador ' + p.nom + '">' +
      visuel(p, n, p.photos[0]) + "</button>" +
      '<div class="carte-bas"><div><h3>' + p.nom + '</h3><p class="prix">' + euros(p.prix) + "</p></div>" + commande + "</div>" +
      "</li>"
    );
  }).join("");

  /* ── Fiche détaillée ── */
  var fiche = document.getElementById("fiche");

  function ouvrirFiche(n) {
    var p = PRODUITS[n];
    var image = document.getElementById("fiche-image");
    var vignettes = document.getElementById("fiche-vignettes");

    document.getElementById("fiche-nom").textContent = "Jabador " + p.nom;
    document.getElementById("fiche-prix").textContent = euros(p.prix);
    document.getElementById("fiche-description").textContent = p.description;
    image.innerHTML = visuel(p, "fiche-" + n, p.photos[0]);

    vignettes.innerHTML =
      p.photos.length > 1
        ? p.photos.map(function (photo, i) {
            return '<button type="button" data-photo="' + i + '" aria-label="Photo ' + (i + 1) + '"' + (i ? "" : ' aria-current="true"') + '><img src="images/' + encodeURI(photo) + '" alt=""></button>';
          }).join("")
        : "";
    vignettes.onclick = function (e) {
      var b = e.target.closest("[data-photo]");
      if (!b) return;
      image.innerHTML = visuel(p, "fiche-" + n, p.photos[b.dataset.photo]);
      vignettes.querySelectorAll("button").forEach(function (v) { v.removeAttribute("aria-current"); });
      b.setAttribute("aria-current", "true");
    };

    document.getElementById("fiche-actions").innerHTML = p.disponible
      ? '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + lienWhatsApp(messageCommande(p)) + '">' + WHATSAPP_ICON + "Commander sur WhatsApp</a>"
      : '<p class="epuise">Ce modèle est épuisé.</p><a class="btn btn-outline" target="_blank" rel="noopener" href="' +
        lienWhatsApp("Bonjour, le jabador « " + p.nom + " » sera-t-il de nouveau disponible ?") + '">Demander s\'il revient</a>';

    fiche.showModal();
  }

  grille.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fiche]");
    if (b) ouvrirFiche(Number(b.dataset.fiche));
  });
  fiche.addEventListener("click", function (e) {
    if (e.target === fiche || e.target.closest("[data-fermer]")) fiche.close();
  });
})();
