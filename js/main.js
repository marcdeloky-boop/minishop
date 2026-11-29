import { compterArticles } from "./cart.js";

/* ---------- Compteur du panier ---------- */
function mettreAJourCompteur() {
  const compteur = document.querySelector("#cart-count");
  if (compteur) {
    compteur.textContent = compterArticles();
  }
}

/* ---------- Menu burger (mobile) ---------- */
function creerBoutonBurger(menu) {
  const bouton = document.createElement("button");
  bouton.className = "burger";
  bouton.type = "button";
  bouton.setAttribute("aria-controls", menu.id);
  bouton.setAttribute("aria-expanded", "false");
  bouton.setAttribute("aria-label", "Ouvrir le menu");

  for (let i = 0; i < 3; i++) {
    const barre = document.createElement("span");
    barre.className = "burger-bar";
    bouton.append(barre);
  }
  return bouton;
}

function initialiserMenu() {
  const entete = document.querySelector(".header");
  const menu = document.querySelector(".nav-bar");
  if (!entete || !menu) {
    return;
  }
  if (!menu.id) {
    menu.id = "menu";
  }

  const bouton = creerBoutonBurger(menu);
  menu.before(bouton);
  entete.classList.add("header--burger");

  function definirEtat(ouvert) {
    menu.classList.toggle("open", ouvert);
    bouton.setAttribute("aria-expanded", String(ouvert));
    bouton.setAttribute(
      "aria-label",
      ouvert ? "Fermer le menu" : "Ouvrir le menu"
    );
  }

  bouton.addEventListener("click", () => {
    definirEtat(!menu.classList.contains("open"));
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      definirEtat(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      definirEtat(false);
    }
  });
}

/* ---------- Démarrage ---------- */
mettreAJourCompteur();
initialiserMenu();
document.addEventListener("panier:modifie", mettreAJourCompteur);
window.addEventListener("storage", mettreAJourCompteur);