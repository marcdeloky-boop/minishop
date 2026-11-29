import { getProducts } from "./api.js";
import { formatPrix } from "./utils.js";
import { creerCarte, activerAjoutRapide } from "./cards.js";
import { ajouterAuPanier } from "./cart.js";

const detail = document.querySelector("#product-detail");
const similarSection = document.querySelector("#similar-section");
const similarGrid = document.querySelector("#similar-grid");

function lireIdDansUrl() {
  const parametres = new URLSearchParams(window.location.search);
  const id = Number(parametres.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

/* ---------- Erreur ---------- */
function afficherErreur(message) {
  document.title = "Produit introuvable | MiniShop";

  const bloc = document.createElement("div");
  bloc.className = "product-error";

  const titre = document.createElement("h1");
  titre.textContent = "Produit introuvable";

  const texte = document.createElement("p");
  texte.textContent = message;

  const retour = document.createElement("a");
  retour.className = "btn";
  retour.href = "catalogue.html";
  retour.textContent = "Retour au catalogue";

  bloc.append(titre, texte, retour);
  detail.replaceChildren(bloc);
}

/* ---------- Fiche produit ---------- */
function creerChampQuantite(stock) {
  const champ = document.createElement("div");
  champ.className = "quantity-field";

  const label = document.createElement("label");
  label.htmlFor = "quantity";
  label.textContent = "Quantité";

  const input = document.createElement("input");
  input.type = "number";
  input.id = "quantity";
  input.min = 1;
  input.max = stock;
  input.value = 1;

  champ.append(label, input);
  return champ;
}

function lireQuantite(input, stock) {
  const valeur = Math.trunc(Number(input.value));
  if (Number.isNaN(valeur) || valeur < 1) {
    return 1;
  }
  return Math.min(valeur, stock);
}

function afficherMessage(element, texte, avertissement = false) {
  element.textContent = texte;
  element.classList.toggle("add-message--warning", avertissement);
}

function gererAjout(produit, input, message) {
  const quantite = lireQuantite(input, produit.stock);
  input.value = quantite;

  const { ajoute, total } = ajouterAuPanier(produit.id, quantite, produit.stock);

  if (ajoute === 0) {
    afficherMessage(
      message,
      "Stock maximum atteint : " + total + " article" + (total > 1 ? "s" : "") + " déjà dans votre panier.",
      true
    );
    return;
  }

  const pluriel = ajoute > 1 ? "s" : "";
  afficherMessage(message, ajoute + " article" + pluriel + " ajouté" + pluriel + " au panier.");
}

function creerDetail(produit) {
  const carte = document.createElement("div");
  carte.className = "product-detail-card";

  const image = document.createElement("img");
  image.src = produit.image;
  image.alt = produit.nom;

  const info = document.createElement("div");
  info.className = "product-detail-info";

  const categorie = document.createElement("p");
  categorie.className = "product-category";
  categorie.textContent = produit.categorie;

  const titre = document.createElement("h1");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "product-price";
  prix.textContent = formatPrix(produit.prix);

  const description = document.createElement("p");
  description.textContent = produit.description;

  const stock = document.createElement("p");
  stock.className = "product-stock";
  stock.textContent =
    produit.stock > 0 ? "En stock : " + produit.stock : "Rupture de stock";

  info.append(categorie, titre, prix, description, stock);

  if (produit.stock > 0) {
    const input = creerChampQuantite(produit.stock);
    const bouton = document.createElement("button");
    bouton.className = "btn";
    bouton.type = "button";
    bouton.textContent = "Ajouter au panier";

    const message = document.createElement("p");
    message.className = "add-message";
    message.setAttribute("role", "status");

    bouton.addEventListener("click", () =>
      gererAjout(produit, input.querySelector("input"), message)
    );

    info.append(input, bouton, message);
  }

  carte.append(image, info);
  return carte;
}

/* ---------- Produits similaires ---------- */
function afficherSimilaires(produits, produitCourant) {
  const similaires = produits
    .filter(
      (produit) =>
        produit.categorie === produitCourant.categorie &&
        produit.id !== produitCourant.id
    )
    .slice(0, 3);

  if (similaires.length === 0) {
    return;
  }

  similarGrid.replaceChildren(...similaires.map(creerCarte));
  activerAjoutRapide(similarGrid, produits);
  similarSection.hidden = false;
}

/* ---------- Démarrage ---------- */
async function init() {
  const id = lireIdDansUrl();
  if (id === null) {
    afficherErreur("L'identifiant du produit est invalide.");
    return;
  }

  try {
    const produits = await getProducts();
    const produit = produits.find((element) => element.id === id);

    if (!produit) {
      afficherErreur("Ce produit n'existe pas ou n'est plus disponible.");
      return;
    }

    document.title = produit.nom + " | MiniShop";
    detail.replaceChildren(creerDetail(produit));
    afficherSimilaires(produits, produit);
  } catch {
    afficherErreur("Impossible de charger le produit. Réessayez plus tard.");
  }
}

init();