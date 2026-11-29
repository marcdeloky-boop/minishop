import { getProducts } from "./api.js";
import { formatPrix } from "./utils.js";
import {
  lirePanier,
  modifierQuantite,
  supprimerDuPanier,
  viderPanier,
  appliquerCodePromo,
  lireCodePromo,
  lireTauxPromo,
} from "./cart.js";

const contenu = document.querySelector("#cart-content");

let produits = [];
let messagePromo = null; // { texte, erreur }

/* ---------- Outils ---------- */
function creerElement(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) {
    element.className = classe;
  }
  if (texte !== undefined) {
    element.textContent = texte;
  }
  return element;
}

function creerBouton(texte, classe, action, id, labelAccessible) {
  const bouton = creerElement("button", classe, texte);
  bouton.type = "button";
  bouton.dataset.action = action;
  if (id !== undefined) {
    bouton.dataset.id = id;
  }
  if (labelAccessible) {
    bouton.setAttribute("aria-label", labelAccessible);
  }
  return bouton;
}

/* ---------- Données ---------- */
function lireLignes() {
  return lirePanier()
    .map((ligne) => ({
      produit: produits.find((element) => element.id === ligne.id),
      quantite: ligne.quantite,
    }))
    .filter((ligne) => ligne.produit);
}

/** Retire les produits disparus du catalogue et ajuste les quantités au stock. */
function nettoyerPanier() {
  lirePanier().forEach((ligne) => {
    const produit = produits.find((element) => element.id === ligne.id);
    if (!produit || produit.stock < 1) {
      supprimerDuPanier(ligne.id);
    } else if (ligne.quantite > produit.stock) {
      modifierQuantite(ligne.id, produit.stock, produit.stock);
    }
  });
}

function calculerTotaux(lignes) {
  const sousTotal = lignes.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
  const remise = Math.round(sousTotal * lireTauxPromo());
  return { sousTotal, remise, total: sousTotal - remise };
}

/* ---------- Construction de l'interface ---------- */
function creerLigne({ produit, quantite }) {
  const article = creerElement("article", "cart-line");

  const image = document.createElement("img");
  image.src = produit.image;
  image.alt = produit.nom;

  const info = creerElement("div", "cart-line-info");
  const titre = creerElement("h2", "cart-line-title");
  const lien = creerElement("a", "", produit.nom);
  lien.href = "produit.html?id=" + produit.id;
  titre.append(lien);
  const prix = creerElement(
    "p",
    "cart-line-price",
    "Prix unitaire : " + formatPrix(produit.prix)
  );
  info.append(titre, prix);

  const actions = creerElement("div", "cart-line-actions");
  const controles = creerElement("div", "quantity-controls");
  const moins = creerBouton(
    "−",
    "",
    "diminuer",
    produit.id,
    "Diminuer la quantité de " + produit.nom
  );
  moins.disabled = quantite <= 1;
  const valeur = creerElement("span", "quantity-value", String(quantite));
  const plus = creerBouton(
    "+",
    "",
    "augmenter",
    produit.id,
    "Augmenter la quantité de " + produit.nom
  );
  plus.disabled = quantite >= produit.stock;
  controles.append(moins, valeur, plus);

  const sousTotal = creerElement(
    "p",
    "cart-line-subtotal",
    formatPrix(produit.prix * quantite)
  );
  const supprimer = creerBouton(
    "Supprimer",
    "cart-remove",
    "supprimer",
    produit.id,
    "Supprimer " + produit.nom + " du panier"
  );

  actions.append(controles, sousTotal, supprimer);
  article.append(image, info, actions);
  return article;
}

function creerFormulairePromo() {
  const formulaire = creerElement("form", "promo-form");
  formulaire.id = "promo-form";

  const label = creerElement("label", "", "Code promo");
  label.htmlFor = "promo-code";

  const ligne = creerElement("div", "promo-row");
  const champ = document.createElement("input");
  champ.type = "text";
  champ.id = "promo-code";
  champ.autocomplete = "off";
  champ.value = lireCodePromo() ?? "";
  const bouton = creerElement("button", "btn btn--secondary", "Appliquer");
  bouton.type = "submit";
  ligne.append(champ, bouton);

  const message = creerElement(
    "p",
    "promo-message",
    messagePromo ? messagePromo.texte : ""
  );
  message.setAttribute("role", "status");
  if (messagePromo && messagePromo.erreur) {
    message.classList.add("promo-message--error");
  }

  formulaire.append(label, ligne, message);
  return formulaire;
}

function creerLigneTotal(libelle, valeur, classe) {
  const bloc = creerElement("div", classe);
  bloc.append(creerElement("dt", "", libelle), creerElement("dd", "", valeur));
  return bloc;
}

function creerTotaux({ sousTotal, remise, total }) {
  const liste = creerElement("dl", "cart-totals");
  liste.append(creerLigneTotal("Sous-total", formatPrix(sousTotal)));
  if (remise > 0) {
    liste.append(
      creerLigneTotal(
        "Réduction (" + lireCodePromo() + ")",
        "− " + formatPrix(remise)
      )
    );
  }
  liste.append(creerLigneTotal("Total", formatPrix(total), "cart-total"));
  return liste;
}

function creerRecapitulatif(lignes) {
  const resume = creerElement("aside", "cart-summary");
  resume.setAttribute("aria-label", "Récapitulatif du panier");

  const commander = creerElement("a", "btn", "Passer la commande");
  commander.href = "commande.html";
  const vider = creerBouton("Vider le panier", "btn btn--secondary", "vider");

  resume.append(
    creerElement("h2", "", "Récapitulatif"),
    creerFormulairePromo(),
    creerTotaux(calculerTotaux(lignes)),
    commander,
    vider
  );
  return resume;
}

function creerPanierVide() {
  const bloc = creerElement("div", "cart-empty");
  const lien = creerElement("a", "btn", "Voir le catalogue");
  lien.href = "catalogue.html";
  bloc.append(creerElement("p", "", "Votre panier est vide."), lien);
  return bloc;
}

function afficher(focus) {
  const lignes = lireLignes();

  if (lignes.length === 0) {
    contenu.replaceChildren(creerPanierVide());
    return;
  }

  const liste = creerElement("div", "cart-lines");
  liste.append(...lignes.map(creerLigne));

  const mise = creerElement("div", "cart-layout");
  mise.append(liste, creerRecapitulatif(lignes));
  contenu.replaceChildren(mise);

  if (focus) {
    const cible = contenu.querySelector(
      'button[data-action="' + focus.action + '"][data-id="' + focus.id + '"]'
    );
    if (cible) {
      cible.focus();
    }
  }
}

/* ---------- Événements ---------- */
function gererClic(event) {
  const bouton = event.target.closest("button[data-action]");
  if (!bouton) {
    return;
  }

  const { action } = bouton.dataset;

  if (action === "vider") {
    if (window.confirm("Voulez-vous vraiment vider votre panier ?")) {
      viderPanier();
      messagePromo = null;
      afficher();
    }
    return;
  }

  const id = Number(bouton.dataset.id);
  const ligne = lireLignes().find((element) => element.produit.id === id);
  if (!ligne) {
    return;
  }

  if (action === "diminuer") {
    modifierQuantite(id, ligne.quantite - 1, ligne.produit.stock);
  } else if (action === "augmenter") {
    modifierQuantite(id, ligne.quantite + 1, ligne.produit.stock);
  } else if (action === "supprimer") {
    supprimerDuPanier(id);
  }

  messagePromo = null;
  afficher({ action, id });
}

function gererPromo(event) {
  if (!event.target.matches("#promo-form")) {
    return;
  }
  event.preventDefault();

  const code = event.target.querySelector("#promo-code").value;
  if (appliquerCodePromo(code)) {
    const pourcentage = Math.round(lireTauxPromo() * 100);
    messagePromo = { texte: "Code appliqué : " + pourcentage + " % de réduction." };
  } else {
    messagePromo = { texte: "Ce code promo n'est pas valide.", erreur: true };
  }
  afficher();
}

/* ---------- Démarrage ---------- */
async function init() {
  contenu.textContent = "Chargement du panier...";
  try {
    produits = await getProducts();
    nettoyerPanier();
    afficher();
  } catch {
    contenu.textContent = "Impossible de charger le panier. Réessayez plus tard.";
  }
}

contenu.addEventListener("click", gererClic);
contenu.addEventListener("submit", gererPromo);

init();