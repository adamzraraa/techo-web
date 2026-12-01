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
  var CORPS =
    "M124 36C112 38 100 42 92 48Q56 112 30 200L64 216Q84 162 102 130C100 204 93 282 85 348" +
    "L215 348C207 282 200 204 198 130Q216 162 236 216L270 200Q244 112 208 48C200 42 188 38 176 36Q150 52 124 36Z";

  function illustration(p, n) {
    var id = "brocart-" + n;
    var f = p.couleurs.fond;
    var m = p.couleurs.motif;
    return (
      '<svg viewBox="0 0 300 380" role="img" aria-label="Illustration du jabador ' + p.nom + '">' +
      "<defs>" +
      '<pattern id="' + id + '" width="40" height="56" patternUnits="userSpaceOnUse" patternTransform="scale(.46)">' +
      '<rect width="40" height="56" fill="' + f + '"/>' +
      '<g fill="none" stroke="' + m + '" stroke-width="1.5" opacity=".5">' +
      '<path d="M20 0C34 10 40 20 40 28C40 36 34 46 20 56C6 46 0 36 0 28C0 20 6 10 20 0Z"/></g>' +
      '<g fill="' + m + '" opacity=".8">' +
      '<path d="M20 17c3 4 3 7 0 11c-3-4-3-7 0-11Z M20 39c3-4 3-7 0-11c-3 4-3 7 0 11Z M11 28c4-3 6-3 9 0c-3 3-5 3-9 0Z M29 28c-4-3-6-3-9 0c3 3 5 3 9 0Z"/>' +
      '<path d="M0 -3l2 3l-2 3l-2-3Z M40 -3l2 3l-2 3l-2-3Z M0 53l2 3l-2 3l-2-3Z M40 53l2 3l-2 3l-2-3Z"/></g>' +
      "</pattern>" +
      '<linearGradient id="' + id + '-reflet" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>' +
      '<radialGradient id="' + id + '-ombre"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      "</defs>" +
      /* ombre au sol */
      '<ellipse cx="150" cy="356" rx="92" ry="9" fill="url(#' + id + '-ombre)"/>' +
      /* le vêtement, puis un reflet pour le relief du tissu */
      '<path fill="url(#' + id + ')" d="' + CORPS + '"/>' +
      '<path fill="url(#' + id + '-reflet)" stroke="' + m + '" stroke-width="1.3" stroke-linejoin="round" d="' + CORPS + '"/>' +
      /* col officier */
      '<path fill="' + f + '" stroke="' + m + '" stroke-width="1.3" stroke-linejoin="round" d="M124 36Q150 52 176 36L173 25Q150 39 127 25Z"/>' +
      /* plastron brodé et sa rangée de boutons */
      '<path fill="' + m + '" fill-opacity=".22" stroke="' + m + '" stroke-width="1.3" stroke-linejoin="round" d="M140 46V226L150 240L160 226V46"/>' +
      '<path fill="none" stroke="' + m + '" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 4.2" d="M136 48V228L150 247L164 228V48"/>' +
      '<g fill="' + m + '">' +
      [58, 74, 90, 106, 122, 138, 154, 170, 186, 202, 218]
        .map(function (y) { return '<circle cx="150" cy="' + y + '" r="2.3"/>'; })
        .join("") +
      "</g>" +
      /* galons des poignets et de l'ourlet */
      '<g fill="none" stroke="' + m + '" stroke-linecap="round">' +
      '<path stroke-width="2.4" d="M34 190L68 206M266 190L232 206M86 340H214"/>' +
      '<path stroke-width="1" d="M37 183L71 199M263 183L229 199M87 333H213"/>' +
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
      ? '<a class="btn btn-outline btn-small" target="_blank" rel="noopener" href="' + lienWhatsApp(messageCommande(p)) + '">' + WHATSAPP_ICON + "Commander</a>"
      : '<span class="epuise">Épuisé</span>';
    return (
      '<li class="carte' + (p.disponible ? "" : " est-epuise") + '">' +
      '<button class="visuel arche" type="button" data-fiche="' + n + '" aria-label="Voir le jabador ' + p.nom + '">' +
      visuel(p, n, p.photos[0]) + "</button>" +
      '<div class="carte-bas"><div><h3>' + p.nom + '</h3><p class="prix">' + euros(p.prix) + "</p></div>" + commande + "</div>" +
      "</li>"
    );
  }).join("");

  /* ── Modèle mis en avant dans l'en-tête : le premier modèle disponible ── */
  var vedette = document.getElementById("vedette");
  var nVedette = PRODUITS.findIndex(function (p) { return p.disponible; });
  if (vedette && nVedette > -1) {
    var pv = PRODUITS[nVedette];
    vedette.innerHTML =
      '<button class="visuel arche" type="button" data-fiche="' + nVedette + '" aria-label="Voir le jabador ' + pv.nom + '">' +
      visuel(pv, "vedette", pv.photos[0]) + "</button>" +
      "<figcaption>Jabador " + pv.nom + "<span>" + euros(pv.prix) + "</span></figcaption>";
  }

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

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fiche]");
    if (b) ouvrirFiche(Number(b.dataset.fiche));
  });
  fiche.addEventListener("click", function (e) {
    if (e.target === fiche || e.target.closest("[data-fermer]")) fiche.close();
  });
})();
