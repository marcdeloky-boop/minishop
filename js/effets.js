/* Effets visuels : apparition au défilement, en-tête et compteur du panier. */

const ELEMENTS_A_REVELER = [
  ".featured-products > h2",
  ".featured-products > p",
  ".categories > h2",
  ".categories > p",
  ".categories-container a",
  ".engagements > h2",
  ".engagements-list li",
  ".faq > h2",
  ".faq-item",
  ".contact-info",
  ".footer-content > div",
];

function mouvementsReduits() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- Apparition des éléments quand on défile ---------- */
function initialiserRevelation() {
  if (mouvementsReduits() || !("IntersectionObserver" in window)) {
    return;
  }

  const observateur = new IntersectionObserver(
    (entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) {
          entree.target.classList.add("visible");
          observateur.unobserve(entree.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(ELEMENTS_A_REVELER.join(", ")).forEach((element) => {
    element.classList.add("reveal");
    observateur.observe(element);
  });
}

/* ---------- Ombre sous l'en-tête quand on a défilé ---------- */
function initialiserEntete() {
  const entete = document.querySelector(".header");
  if (!entete) {
    return;
  }

  function mettreAJour() {
    entete.classList.toggle("header--scrolled", window.scrollY > 10);
  }

  mettreAJour();
  window.addEventListener("scroll", mettreAJour, { passive: true });
}

/* ---------- Petit rebond du compteur du panier ---------- */
function initialiserCompteur() {
  const compteur = document.querySelector("#cart-count");
  if (!compteur || mouvementsReduits()) {
    return;
  }

  document.addEventListener("panier:modifie", () => {
    compteur.classList.remove("bump");
    void compteur.offsetWidth; // relance l'animation même si elle vient de jouer
    compteur.classList.add("bump");
  });
}

initialiserRevelation();
initialiserEntete();
initialiserCompteur();