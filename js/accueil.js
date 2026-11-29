import { getProducts } from "./api.js";
import { creerCarte, activerAjoutRapide } from "./cards.js";

const grille = document.querySelector("#featured-grid");

function afficherMessage(texte) {
  const message = document.createElement("p");
  message.className = "empty-message";
  message.textContent = texte;
  grille.replaceChildren(message);
}

async function init() {
  try {
    const produits = await getProducts();
    const vedettes = produits.filter((produit) => produit.vedette).slice(0, 4);

    if (vedettes.length === 0) {
      afficherMessage("Aucun produit vedette pour le moment.");
      return;
    }

    grille.replaceChildren(...vedettes.map(creerCarte));
    activerAjoutRapide(grille, produits);
  } catch {
    afficherMessage("Impossible de charger les produits. Réessayez plus tard.");
  }
}

init();