import { formatPrix } from "./utils.js";
import { ajouterAuPanier } from "./cart.js";

const TEXTE_BOUTON = "Ajouter au panier";
const DUREE_MESSAGE = 1200;

export function creerCarte(produit) {
  const carte = document.createElement("article");
  carte.className = "product-card";

  const image = document.createElement("img");
  image.src = produit.image;
  image.alt = produit.nom;

  const info = document.createElement("div");
  info.className = "product-info";

  const titre = document.createElement("h3");
  const lien = document.createElement("a");
  lien.href = "produit.html?id=" + produit.id;
  lien.textContent = produit.nom;
  titre.append(lien);

  const description = document.createElement("p");
  description.textContent = produit.description;

  const prix = document.createElement("strong");
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.className = "btn";
  bouton.type = "button";
  bouton.dataset.id = produit.id;
  bouton.textContent = TEXTE_BOUTON;

  info.append(titre, description, prix, bouton);
  carte.append(image, info);
  return carte;
}

function signaler(bouton, texte) {
  bouton.textContent = texte;
  bouton.disabled = true;
  setTimeout(() => {
    bouton.textContent = TEXTE_BOUTON;
    bouton.disabled = false;
  }, DUREE_MESSAGE);
}

/**
 * Rend actifs tous les boutons « Ajouter au panier » d'un conteneur
 * (délégation d'événements : un seul écouteur pour toutes les cartes).
 */
export function activerAjoutRapide(conteneur, produits) {
  conteneur.addEventListener("click", (event) => {
    const bouton = event.target.closest("button[data-id]");
    if (!bouton) {
      return;
    }
    const produit = produits.find(
      (element) => element.id === Number(bouton.dataset.id)
    );
    if (!produit) {
      return;
    }
    const { ajoute } = ajouterAuPanier(produit.id, 1, produit.stock);
    signaler(bouton, ajoute > 0 ? "Ajouté ✓" : "Stock maximum atteint");
  });
}