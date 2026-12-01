(function () {
  "use strict";

  /* Si js/produits.js contient une erreur de saisie, rien n'y est lisible :
     on l'indique à la place des modèles au lieu de laisser la page vide. */
  if (typeof BOUTIQUE === "undefined" || typeof PRODUITS === "undefined") {
    var vide = document.getElementById("grille-produits");
    if (vide) vide.outerHTML = '<p class="notice">Les modèles ne peuvent pas s\'afficher pour le moment. Revenez un peu plus tard.</p>';
    if (window.console) console.error("js/produits.js n'a pas pu être lu : vérifiez les guillemets, les virgules et les accolades.");
    return;
  }

  /* On complète ce qui manquerait dans un modèle, pour qu'un oubli ne casse pas la page. */
  for (var k = PRODUITS.length - 1; k >= 0; k--) {
    var m = PRODUITS[k];
    if (!m || !m.nom) { PRODUITS.splice(k, 1); continue; }
    m.nom = String(m.nom);
    m.description = m.description || "";
    m.photos = Array.isArray(m.photos) ? m.photos : m.photos ? [m.photos] : [];
    m.couleurs = { fond: (m.couleurs && m.couleurs.fond) || "#5e1429", motif: (m.couleurs && m.couleurs.motif) || "#c9a45c" };
    if (m.disponible === undefined) m.disponible = true;
    if (typeof m.prix !== "number" || !(m.prix >= 0)) m.prix = null; /* prix absent : « Prix sur demande » */
    if (!/^https:\/\//.test(m.lienPaiement || "")) m.lienPaiement = ""; /* seul un lien sécurisé est accepté */
  }
  /* Les modèles disponibles passent devant, les épuisés en fin de liste. */
  PRODUITS.sort(function (a, b) { return (b.disponible ? 1 : 0) - (a.disponible ? 1 : 0); });

  /* ══════════ Outils ══════════ */

  var WHATSAPP_ICON =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    '<path stroke-width="1.8" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"/>' +
    '<path stroke-width="2.6" d="M9 8.6c0 3.4 2.6 6 6 6"/></svg>';
  var PLUS_ICON =
    '<svg class="i-plus" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
    '<svg class="i-ok" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function echapper(texte) {
    return String(texte).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function euros(prix) {
    return prix.toLocaleString("fr-FR") + " €";
  }

  /* Le prix en toutes lettres pour les messages. */
  function prixTexte(p) {
    return p.prix === null ? "prix sur demande" : euros(p.prix);
  }

  /* Le prix, précédé de l'ancien prix barré s'il y a une promotion. */
  function prixHTML(p) {
    if (p.prix === null) return "Prix sur demande";
    if (p.ancienPrix && p.ancienPrix > p.prix) {
      return '<s><span class="vh">Ancien prix : </span>' + euros(p.ancienPrix) + '</s> <span class="vh">Prix actuel : </span>' + euros(p.prix);
    }
    return euros(p.prix);
  }

  /* « Bleu nuit » devient « bleu-nuit » : sert à fabriquer le lien de chaque modèle. */
  function slug(nom) {
    return String(nom).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function lienWhatsApp(message) {
    return "https://wa.me/" + BOUTIQUE.whatsapp + "?text=" + encodeURIComponent(message);
  }

  function messageCommande(p) {
    return "Bonjour, je souhaite commander le jabador « " + p.nom + " »" + (p.prix === null ? "" : " (" + euros(p.prix) + ")") + ". Est-il toujours disponible ?";
  }

  /* Le total d'une liste de modèles, ou null si l'un d'eux n'a pas de prix affiché. */
  function total(liste) {
    return liste.some(function (p) { return p.prix === null; })
      ? null
      : liste.reduce(function (somme, p) { return somme + p.prix; }, 0);
  }

  function messageSelection(liste) {
    if (liste.length === 1) return messageCommande(liste[0]);
    return (
      "Bonjour, je souhaite commander ces jabadors :\n" +
      liste.map(function (p) { return "• " + p.nom + " (" + prixTexte(p) + ")"; }).join("\n") +
      (total(liste) === null ? "" : "\nTotal : " + euros(total(liste))) + "\nSont-ils toujours disponibles ?"
    );
  }

  /* ══════════ Illustration ══════════
     Un jabador taillé dans le brocart du modèle,
     affiché tant qu'aucune photo n'est renseignée. */

  var CORPS =
    "M126 38C114 40 104 43 96 48Q62 108 36 186L78 206Q92 160 106 126C108 152 110 176 112 196" +
    "C104 250 86 304 72 348Q150 364 228 348C214 304 196 250 188 196C190 176 192 152 194 126" +
    "Q208 160 222 206L264 186Q238 108 204 48C196 43 186 40 174 38Q150 60 126 38Z";

  function illustration(p, n) {
    var id = "brocart-" + n;
    var f = p.couleurs.fond;
    var m = p.couleurs.motif;
    return (
      '<svg viewBox="0 0 300 380" role="img" aria-label="Illustration du jabador ' + echapper(p.nom) + '">' +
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
      '<ellipse cx="150" cy="364" rx="98" ry="9" fill="url(#' + id + '-ombre)"/>' +
      /* le vêtement, puis un reflet pour le relief du tissu */
      '<path fill="url(#' + id + ')" d="' + CORPS + '"/>' +
      '<path fill="url(#' + id + '-reflet)" stroke="' + m + '" stroke-width="1.3" stroke-linejoin="round" d="' + CORPS + '"/>' +
      /* encolure ronde brodée, ouverte par une petite fente boutonnée */
      '<path fill="none" stroke="' + m + '" stroke-width="5" stroke-linecap="round" opacity=".85" d="M126 38Q150 60 174 38"/>' +
      '<path fill="none" stroke="' + m + '" stroke-width="1.5" stroke-linecap="round" stroke-dasharray=".1 4" d="M120 43Q150 70 180 43"/>' +
      '<path fill="' + m + '" fill-opacity=".22" stroke="' + m + '" stroke-width="1.2" stroke-linejoin="round" d="M144 52V104L150 112L156 104V52"/>' +
      '<g fill="' + m + '">' +
      [62, 76, 90, 103]
        .map(function (y) { return '<circle cx="150" cy="' + y + '" r="2.2"/>'; })
        .join("") +
      "</g>" +
      /* fin galon au milieu, puis galons des manches et de l'ourlet arrondi */
      '<g fill="none" stroke="' + m + '" stroke-linecap="round">' +
      '<path stroke-width="1" opacity=".75" d="M150 114V352"/>' +
      '<path stroke-width="2.4" d="M41 176L84 196M259 176L216 196M75 339Q150 355 225 339"/>' +
      '<path stroke-width="1" d="M44 168L88 188M256 168L212 188M78 331Q150 347 222 331"/>' +
      "</g></svg>"
    );
  }

  function visuel(p, n, photo) {
    if (photo) {
      return '<img src="images/' + encodeURI(photo) + '" alt="Jabador ' + echapper(p.nom) + '" loading="lazy">';
    }
    return illustration(p, n);
  }

  /* ══════════ Bandeau d'annonce ══════════ */

  var annonce = document.getElementById("annonce");
  if (annonce && BOUTIQUE.annonce) {
    annonce.textContent = BOUTIQUE.annonce;
    annonce.hidden = false;
  }

  /* ══════════ Liens de contact ══════════ */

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

  /* ══════════ Avis de clientes ══════════ */

  var avis = typeof AVIS === "undefined" ? [] : AVIS;
  var listeAvis = document.getElementById("liste-avis");
  if (listeAvis && avis.length) {
    listeAvis.innerHTML = avis.map(function (a) {
      var signature = [a.prenom, a.ville].filter(Boolean).map(echapper).join(", ");
      return "<li><figure><blockquote><p>" + echapper(a.texte) + "</p></blockquote>" +
        (signature ? "<figcaption>" + signature + "</figcaption>" : "") + "</figure></li>";
    }).join("");
    document.querySelectorAll("[data-avis]").forEach(function (el) { el.hidden = false; });
  }

  /* ══════════ Demande sur mesure ══════════
     Le formulaire rédige un message WhatsApp ; rien n'est envoyé ailleurs. */

  var demande = document.getElementById("demande");
  if (BOUTIQUE.surMesure === false) {
    document.querySelectorAll("[data-sur-mesure]").forEach(function (el) { el.hidden = true; });
  } else if (demande) {
    var idee = demande.elements.idee;
    var erreur = document.getElementById("demande-erreur");

    idee.addEventListener("input", function () {
      erreur.hidden = true;
      idee.removeAttribute("aria-invalid");
    });

    demande.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (nom) { return demande.elements[nom].value.trim(); };
      if (!v("idee")) {
        erreur.hidden = false;
        idee.setAttribute("aria-invalid", "true");
        idee.focus();
        return;
      }
      var lignes = ["Bonjour, je souhaite un jabador sur mesure.", "Mon idée : " + v("idee")];
      if (v("couleur")) lignes.push("Couleur ou tissu : " + v("couleur"));
      if (v("taille")) lignes.push("Ma taille habituelle : " + v("taille"));
      var cm = function (nom) { return v(nom).replace(/\s*cm$/i, "") + " cm"; };
      if (v("poitrine")) lignes.push("Tour de poitrine : " + cm("poitrine"));
      if (v("longueur")) lignes.push("Longueur souhaitée : " + cm("longueur"));
      if (v("manche")) lignes.push("Longueur de manche : " + cm("manche"));
      if (v("date")) lignes.push("Pour : " + v("date"));
      if (v("prenom")) lignes.push("Mon prénom : " + v("prenom"));

      var url = lienWhatsApp(lignes.join("\n"));
      var lien = document.createElement("a");
      lien.href = url;
      lien.target = "_blank";
      lien.rel = "noopener";
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      /* Certains navigateurs bloquent l'ouverture automatique : on laisse un lien à toucher. */
      var etat = document.getElementById("demande-etat");
      etat.textContent = "Votre demande est prête. Si WhatsApp ne s'est pas ouvert, ";
      var secours = document.createElement("a");
      secours.href = url;
      secours.target = "_blank";
      secours.rel = "noopener";
      secours.textContent = "ouvrez-le ici";
      etat.appendChild(secours);
      etat.appendChild(document.createTextNode(", puis appuyez sur « Envoyer »."));
    });
  }

  /* ══════════ Grille des modèles ══════════ */

  var grille = document.getElementById("grille-produits");
  if (!grille) return; /* page sans catalogue (mentions légales) : on s'arrête là */

  if (!PRODUITS.length) {
    grille.outerHTML = '<p class="notice">Les nouveaux modèles arrivent. Écrivez-nous sur WhatsApp pour être prévenue.</p>';
    return;
  }

  /* Chaque modèle reçoit son lien ; deux modèles de même nom sont distingués par un numéro. */
  var dejaPris = {};
  PRODUITS.forEach(function (p) {
    var base = slug(p.nom) || "modele";
    dejaPris[base] = (dejaPris[base] || 0) + 1;
    p.slug = dejaPris[base] > 1 ? base + "-" + dejaPris[base] : base;
  });

  grille.innerHTML = PRODUITS.map(function (p, n) {
    var nom = echapper(p.nom);
    var commande = p.disponible
      ? '<a class="btn btn-outline btn-small" target="_blank" rel="noopener" href="' + lienWhatsApp(messageCommande(p)) + '">' + WHATSAPP_ICON + "Commander</a>"
      : '<span class="epuise">Épuisé</span>';
    var choisir = p.disponible
      ? '<button class="choisir" type="button" data-choisir="' + n + '" aria-pressed="false" aria-label="Ajouter le jabador ' + nom + ' à ma sélection">' + PLUS_ICON + "</button>"
      : "";
    return (
      '<li class="carte' + (p.disponible ? "" : " est-epuise") + '">' +
      '<div class="carte-visuel"><button class="visuel arche" type="button" data-fiche="' + n + '" aria-label="Voir le jabador ' + nom + '">' +
      visuel(p, n, p.photos[0]) + "</button>" + choisir +
      (p.nouveau && p.disponible ? '<span class="etiquette">Nouveau</span>' : "") + "</div>" +
      '<div class="carte-bas"><div><h3>' + nom + '</h3><p class="prix">' + prixHTML(p) + "</p></div>" + commande + "</div>" +
      "</li>"
    );
  }).join("");

  /* ── Modèle mis en avant dans l'en-tête ──
     Le premier modèle disponible s'affiche ; les pastilles de couleur
     permettent de passer d'un modèle à l'autre. */
  var vedette = document.getElementById("vedette");
  var disponibles = PRODUITS.map(function (p, n) { return n; }).filter(function (n) { return PRODUITS[n].disponible; });

  function afficherVedette(n) {
    var p = PRODUITS[n];
    var teintes =
      disponibles.length > 1
        ? '<div class="teintes" role="group" aria-label="Voir un autre modèle">' +
          disponibles.map(function (d) {
            var q = PRODUITS[d];
            return '<button class="teinte" type="button" data-teinte="' + d + '" aria-pressed="' + (d === n) + '" aria-label="' + echapper(q.nom) +
              '" style="--fond:' + q.couleurs.fond + ";--motif:" + q.couleurs.motif + '"></button>';
          }).join("") + "</div>"
        : "";
    vedette.innerHTML =
      '<button class="visuel arche" type="button" data-fiche="' + n + '" aria-label="Voir le jabador ' + echapper(p.nom) + '">' +
      visuel(p, "vedette", p.photos[0]) + "</button>" +
      "<figcaption>Jabador " + echapper(p.nom) + "<span>" + prixHTML(p) + "</span></figcaption>" + teintes;
  }

  if (vedette) {
    afficherVedette(disponibles.length ? disponibles[0] : 0);
    vedette.addEventListener("click", function (e) {
      /* Après un changement de modèle, le focus reste sur la pastille choisie. */
      var b = e.target.closest("[data-teinte]");
      if (b) setTimeout(function () {
        var actif = vedette.querySelector('[data-teinte="' + b.dataset.teinte + '"]');
        if (actif) actif.focus();
      });
    });
  }

  /* ══════════ Ma sélection ══════════
     Permet de commander plusieurs modèles dans un seul message. */

  var barre = document.getElementById("selection");
  var selection = [];
  try {
    selection = JSON.parse(localStorage.getItem("selection") || "[]");
  } catch (e) { /* navigation privée : la sélection ne sera pas mémorisée */ }
  if (!Array.isArray(selection)) selection = [];

  function produitsChoisis() {
    return PRODUITS.filter(function (p) { return p.disponible && selection.indexOf(p.slug) > -1; });
  }

  function estChoisi(p) {
    return selection.indexOf(p.slug) > -1;
  }

  function majSelection() {
    var liste = produitsChoisis();
    selection = liste.map(function (p) { return p.slug; });
    try { localStorage.setItem("selection", JSON.stringify(selection)); } catch (e) { /* idem */ }

    document.querySelectorAll("[data-choisir]").forEach(function (b) {
      var p = PRODUITS[b.dataset.choisir];
      var choisi = estChoisi(p);
      b.setAttribute("aria-pressed", choisi);
      b.setAttribute("aria-label", (choisi ? "Retirer le jabador " + p.nom + " de" : "Ajouter le jabador " + p.nom + " à") + " ma sélection");
    });

    if (!barre) return;
    barre.hidden = !liste.length;
    document.body.classList.toggle("a-selection", liste.length > 0);
    if (!liste.length) return;
    document.getElementById("selection-compte").textContent = liste.length + (liste.length > 1 ? " jabadors" : " jabador");
    document.getElementById("selection-noms").textContent = liste.map(function (p) { return p.nom; }).join(", ");
    var commander = document.getElementById("selection-commander");
    commander.href = lienWhatsApp(messageSelection(liste));
    commander.innerHTML = WHATSAPP_ICON + "Commander" + (total(liste) === null ? "" : ", " + euros(total(liste)));
  }

  function basculer(p) {
    var i = selection.indexOf(p.slug);
    if (i > -1) selection.splice(i, 1);
    else selection.push(p.slug);
    majSelection();
  }

  /* ══════════ Fiche détaillée ══════════ */

  var fiche = document.getElementById("fiche");
  var ouvert = -1;

  /* Met à jour l'adresse affichée sans recharger la page. */
  function adresse(url) {
    try { history.replaceState(null, "", url); } catch (e) { /* refusé par certains navigateurs intégrés */ }
  }

  /* Quand le site est publié avec une page par modèle (voir outils/construire.js),
     le lien partagé pointe vers cette page ; sinon vers la fiche de la page d'accueil. */
  var PAGES_MODELES = !!document.querySelector('meta[name="pages-modeles"]');

  function lienModele(p) {
    return PAGES_MODELES
      ? new URL("modeles/" + p.slug + ".html", document.baseURI).href
      : location.href.split("#")[0] + "#jabador-" + p.slug;
  }

  function actionsFiche(p) {
    if (!p.disponible) {
      return '<p class="epuise">Ce modèle est épuisé.</p><a class="btn btn-outline" target="_blank" rel="noopener" href="' +
        lienWhatsApp("Bonjour, le jabador « " + p.nom + " » sera-t-il de nouveau disponible ?") + '">Demander s\'il revient</a>';
    }
    return (
      '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + lienWhatsApp(messageCommande(p)) + '">' + WHATSAPP_ICON + "Commander sur WhatsApp</a>" +
      (p.lienPaiement ? '<a class="btn btn-outline" target="_blank" rel="noopener" href="' + echapper(p.lienPaiement) + '">Payer par carte</a>' : "") +
      '<button class="btn btn-outline" type="button" data-choisir-fiche>' + (estChoisi(p) ? "Retirer de ma sélection" : "Ajouter à ma sélection") + "</button>"
    );
  }

  var photoCourante = 0;

  /* Affiche la photo n° i du modèle ouvert (en boucle : après la dernière, la première). */
  function montrerPhoto(i) {
    var p = PRODUITS[ouvert];
    var total = p.photos.length;
    var image = document.getElementById("fiche-image");
    if (!total) {
      image.innerHTML = illustration(p, "fiche-" + ouvert);
      return;
    }
    photoCourante = (i + total) % total;
    image.innerHTML =
      '<img src="images/' + encodeURI(p.photos[photoCourante]) + '" alt="Jabador ' + echapper(p.nom) +
      (total > 1 ? ", photo " + (photoCourante + 1) + " sur " + total : "") + '">';
    document.querySelectorAll("#fiche-vignettes button").forEach(function (v, n) {
      if (n === photoCourante) v.setAttribute("aria-current", "true");
      else v.removeAttribute("aria-current");
    });
  }

  function ouvrirFiche(n) {
    var p = PRODUITS[n];
    var vignettes = document.getElementById("fiche-vignettes");
    var plusieurs = p.photos.length > 1;
    ouvert = n;

    document.getElementById("fiche-nom").textContent = "Jabador " + p.nom;
    document.getElementById("fiche-prix").innerHTML = prixHTML(p);
    document.getElementById("fiche-description").textContent = p.description;

    vignettes.innerHTML = plusieurs
      ? p.photos.map(function (photo, i) {
          return '<button type="button" data-photo="' + i + '" aria-label="Photo ' + (i + 1) + '"><img src="images/' + encodeURI(photo) + '" alt=""></button>';
        }).join("")
      : "";
    document.querySelectorAll("[data-photo-pas]").forEach(function (b) { b.hidden = !plusieurs; });
    montrerPhoto(0);

    /* Mesures, composition, entretien : affichés seulement s'ils sont renseignés. */
    var details = (BOUTIQUE.mesures || []).slice();
    if (BOUTIQUE.composition) details.push({ nom: "Composition", valeur: BOUTIQUE.composition });
    if (BOUTIQUE.entretien) details.push({ nom: "Entretien", valeur: BOUTIQUE.entretien });
    var blocDetails = document.getElementById("fiche-details");
    blocDetails.hidden = !details.length;
    blocDetails.innerHTML = details.map(function (d) {
      return "<div><dt>" + echapper(d.nom) + "</dt><dd>" + echapper(d.valeur) + "</dd></div>";
    }).join("");

    /* Les autres modèles, pour passer de l'un à l'autre sans revenir à la grille. */
    document.getElementById("fiche-autres").hidden = PRODUITS.length < 2;
    document.getElementById("fiche-autres-liste").innerHTML = PRODUITS.map(function (q, i) {
      if (i === n) return "";
      return '<li><button type="button" data-fiche="' + i + '"' + (q.disponible ? "" : ' class="est-epuise"') + '>' +
        '<span class="visuel arche">' + visuel(q, "autre-" + i, q.photos[0]).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"').replace(/ alt="[^"]*"/, ' alt=""') + "</span>" +
        "<span>" + echapper(q.nom) + (q.disponible ? "" : '<span class="vh"> (épuisé)</span>') + "</span></button></li>";
    }).join("");

    document.getElementById("fiche-actions").innerHTML = actionsFiche(p);
    document.getElementById("fiche-partager").textContent = "Partager ce modèle";
    document.getElementById("fiche-lien").hidden = true;

    if (!fiche.open) fiche.showModal();
    fiche.scrollTop = 0;
    /* En changeant de modèle depuis la rangée du bas, le bouton cliqué disparaît :
       on replace le focus sur le nom du modèle pour que le clavier reste dans la fiche. */
    if (!fiche.contains(document.activeElement)) document.getElementById("fiche-nom").focus();
    adresse("#jabador-" + p.slug);
  }

  /* Un lien qui se termine par #jabador-grenat ouvre directement la fiche du modèle. */
  function ouvrirDepuisLien() {
    /* La page propre à un modèle porte son nom dans data-modele. */
    var cible = (location.hash.match(/^#jabador-(.+)$/) || [])[1] || document.documentElement.getAttribute("data-modele");
    if (!cible) return;
    var n = PRODUITS.findIndex(function (p) { return p.slug === cible; });
    if (n > -1) ouvrirFiche(n);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fiche]");
    if (b) return ouvrirFiche(Number(b.dataset.fiche));

    b = e.target.closest("[data-choisir]");
    if (b) return basculer(PRODUITS[b.dataset.choisir]);

    b = e.target.closest("[data-teinte]");
    if (b) return afficherVedette(Number(b.dataset.teinte));

    if (e.target.closest("[data-vider]")) {
      selection = [];
      return majSelection();
    }
  });

  fiche.addEventListener("click", function (e) {
    if (e.target === fiche || e.target.closest("[data-fermer]")) return fiche.close();

    var pas = e.target.closest("[data-photo-pas]");
    if (pas) return montrerPhoto(photoCourante + Number(pas.dataset.photoPas));

    var vignette = e.target.closest("[data-photo]");
    if (vignette) return montrerPhoto(Number(vignette.dataset.photo));

    var p = PRODUITS[ouvert];

    if (e.target.closest("[data-choisir-fiche]")) {
      basculer(p);
      document.getElementById("fiche-actions").innerHTML = actionsFiche(p);
      document.querySelector("[data-choisir-fiche]").focus();
      return;
    }

    var partager = e.target.closest("#fiche-partager");
    if (partager) {
      var url = lienModele(p);
      var titre = "Jabador " + p.nom;
      var champ = document.getElementById("fiche-lien");
      /* Dernier recours : afficher le lien pour qu'il soit copié à la main. */
      var montrerLien = function () {
        champ.value = url;
        champ.hidden = false;
        champ.focus();
        champ.select();
      };
      var copier = function () {
        if (!navigator.clipboard || !navigator.clipboard.writeText) return montrerLien();
        navigator.clipboard.writeText(url).then(function () { partager.textContent = "Lien copié"; }, montrerLien);
      };
      if (navigator.share) {
        navigator.share({ title: titre, text: titre + ", " + prixTexte(p), url: url }).catch(function (err) {
          /* « AbortError » : la cliente a refermé le menu de partage, il n'y a rien à faire. */
          if (!err || err.name !== "AbortError") copier();
        });
      } else {
        copier();
      }
    }
  });

  /* Passe au modèle précédent ou suivant sans fermer la fiche. */
  function ouvrirVoisin(pas) {
    ouvrirFiche((ouvert + pas + PRODUITS.length) % PRODUITS.length);
  }
  /* Flèches du clavier : photo suivante s'il y en a plusieurs, sinon modèle suivant. */
  fiche.addEventListener("keydown", function (e) {
    var sens = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!sens || e.target.matches("input, textarea")) return;
    if (PRODUITS[ouvert].photos.length > 1) montrerPhoto(photoCourante + sens);
    else if (PRODUITS.length > 1) ouvrirVoisin(sens);
  });

  /* Sur téléphone : glisser le doigt sur la photo pour passer à la suivante. */
  var departX = null;
  var zonePhoto = document.getElementById("fiche-image");
  zonePhoto.addEventListener("touchstart", function (e) { departX = e.touches[0].clientX; }, { passive: true });
  zonePhoto.addEventListener("touchend", function (e) {
    if (departX === null || PRODUITS[ouvert].photos.length < 2) return;
    var ecart = e.changedTouches[0].clientX - departX;
    departX = null;
    if (Math.abs(ecart) > 40) montrerPhoto(photoCourante + (ecart < 0 ? 1 : -1));
  });

  fiche.addEventListener("close", function () {
    ouvert = -1;
    adresse(location.pathname + location.search);
  });

  window.addEventListener("hashchange", ouvrirDepuisLien);

  majSelection();
  ouvrirDepuisLien();

  /* ══════════ Données pour Google ══════════
     Décrit les modèles (nom, prix, disponibilité) aux moteurs de recherche. */

  var marque = (document.querySelector(".brand") || {}).textContent || "";
  var base = document.baseURI.split("#")[0];
  var donnees = document.createElement("script");
  donnees.type = "application/ld+json";
  donnees.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: PRODUITS.map(function (p, i) {
      var produit = {
        "@type": "Product",
        name: "Jabador " + p.nom,
        description: p.description,
        brand: { "@type": "Brand", name: marque.trim() },
        url: lienModele(p),
      };
      if (p.prix !== null) {
        produit.offers = {
          "@type": "Offer",
          price: p.prix,
          priceCurrency: "EUR",
          availability: "https://schema.org/" + (p.disponible ? "InStock" : "OutOfStock"),
        };
      }
      if (p.photos.length) {
        produit.image = p.photos.map(function (photo) { return new URL("images/" + encodeURI(photo), base).href; });
      }
      return { "@type": "ListItem", position: i + 1, item: produit };
    }),
  });
  document.head.appendChild(donnees);
})();

/* ══════════ Apparition des éléments au défilement ══════════
   Chaque bloc monte doucement en place quand il entre dans l'écran.
   Sans animation si la personne a demandé à réduire les mouvements. */
(function () {
  "use strict";

  var CIBLES =
    ".section-head, .carte, .porter li, .mesure > *, .atelier > *, .steps li, #commander .actions, .avis li, .faq details, .footer-in > *, .prose > *";

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var observateur = new IntersectionObserver(
    function (entrees) {
      entrees.forEach(function (entree) {
        if (!entree.isIntersecting) return;
        var el = entree.target;
        /* Les blocs d'une même rangée arrivent l'un après l'autre, de gauche à droite. */
        var retard = Math.round((el.getBoundingClientRect().left / window.innerWidth) * 320);
        el.style.transitionDelay = retard + "ms";
        el.classList.add("visible");
        observateur.unobserve(el);
        /* Une fois en place, le bloc redevient un élément ordinaire. */
        setTimeout(function () {
          el.classList.remove("apparait", "visible");
          el.style.transitionDelay = "";
        }, retard + 1300);
      });
    },
    { rootMargin: "0px 0px -7% 0px", threshold: 0.06 }
  );

  document.querySelectorAll(CIBLES).forEach(function (el) {
    el.classList.add("apparait");
    observateur.observe(el);
  });
  document.documentElement.classList.add("anime");
})();

/* ══════════ Menu sur téléphone ══════════
   Le bouton « Menu » déplie les rubriques sous la barre du haut. */
(function () {
  "use strict";

  var bouton = document.getElementById("menu-bouton");
  if (!bouton) return;
  var nav = bouton.closest(".nav");
  var libelle = bouton.querySelector("span");

  function regler(ouvert) {
    nav.classList.toggle("ouvert", ouvert);
    bouton.setAttribute("aria-expanded", ouvert);
    libelle.textContent = ouvert ? "Fermer" : "Menu";
  }

  bouton.addEventListener("click", function () {
    regler(!nav.classList.contains("ouvert"));
  });
  /* Le menu se referme quand on choisit une rubrique, qu'on touche ailleurs ou qu'on appuie sur Échap. */
  document.addEventListener("click", function (e) {
    if (!nav.classList.contains("ouvert")) return;
    if (e.target.closest("#menu a") || !e.target.closest(".nav")) regler(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("ouvert")) {
      regler(false);
      bouton.focus();
    }
  });
})();
