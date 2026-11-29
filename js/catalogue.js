import { getProducts } from "./api.js";
import { creerCarte } from "./cards.js";

const grid = document.querySelector("#products-grid");
const count = document.querySelector("#results-count");
const searchInput = document.querySelector("#search");
const categorySelect = document.querySelector("#category");
const sortSelect = document.querySelector("#sort");

let tousLesProduits = [];

/* ---------- Recherche, filtre et tri ---------- */
function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function filtrerParRecherche(produits, motCle) {
  const recherche = normaliser(motCle.trim());
  if (recherche === "") {
    return produits;
  }
  return produits.filter((produit) =>
    normaliser(`${produit.nom} ${produit.description}`).includes(recherche)
  );
}

function filtrerParCategorie(produits, categorie) {
  if (categorie === "all") {
    return produits;
  }
  return produits.filter((produit) => produit.categorie === categorie);
}

function trier(produits, critere) {
  const copie = [...produits];
  switch (critere) {
    case "price-asc":
      return copie.sort((a, b) => a.prix - b.prix);
    case "price-desc":
      return copie.sort((a, b) => b.prix - a.prix);
    case "name":
      return copie.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    default:
      return copie;
  }
}

/* ---------- Affichage ---------- */
function afficherMessageVide() {
  const message = document.createElement("p");
  message.className = "empty-message";
  message.textContent = "Aucun produit ne correspond à votre recherche.";
  grid.replaceChildren(message);
}

function afficher(produits) {
  if (produits.length === 0) {
    afficherMessageVide();
  } else {
    grid.replaceChildren(...produits.map(creerCarte));
  }
  const pluriel = produits.length > 1 ? "s" : "";
  count.textContent = `${produits.length} produit${pluriel} trouvé${pluriel}`;
}

function mettreAJour() {
  let resultat = filtrerParRecherche(tousLesProduits, searchInput.value);
  resultat = filtrerParCategorie(resultat, categorySelect.value);
  resultat = trier(resultat, sortSelect.value);
  afficher(resultat);
}

/* ---------- Catégorie lue dans l'URL (catalogue.html?categorie=audio) ---------- */
function appliquerCategorieDepuisUrl() {
  const parametres = new URLSearchParams(window.location.search);
  const categorie = parametres.get("categorie");
  const existe = [...categorySelect.options].some(
    (option) => option.value === categorie
  );
  if (existe) {
    categorySelect.value = categorie;
  }
}

/* ---------- Démarrage ---------- */
async function init() {
  count.textContent = "Chargement des produits...";
  try {
    tousLesProduits = await getProducts();
    appliquerCategorieDepuisUrl();
    mettreAJour();
  } catch {
    count.textContent = "Impossible de charger les produits. Réessayez plus tard.";
  }
}

searchInput.addEventListener("input", mettreAJour);
categorySelect.addEventListener("change", mettreAJour);
sortSelect.addEventListener("change", mettreAJour);

init();