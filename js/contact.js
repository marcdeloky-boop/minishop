import { estEmailValide } from "./utils.js";
import { creerValidateur } from "./validation.js";

const LONGUEUR_MIN_MESSAGE = 10;

const formulaire = document.querySelector("#contact-form");
const succes = document.querySelector("#contact-success");
const faq = document.querySelector("#faq-list");

const validateur = creerValidateur([
  { id: "nom" },
  {
    id: "email",
    test: estEmailValide,
    message: "Veuillez saisir une adresse email valide (ex : nom@exemple.com).",
  },
  { id: "sujet", messageVide: "Veuillez choisir un sujet." },
  {
    id: "message",
    test: (valeur) => valeur.trim().length >= LONGUEUR_MIN_MESSAGE,
    message:
      "Votre message doit contenir au moins " + LONGUEUR_MIN_MESSAGE + " caractères.",
  },
]);

/* ---------- Formulaire ---------- */
function gererSoumission(event) {
  event.preventDefault();
  succes.textContent = "";

  if (!validateur.validerTout()) {
    return;
  }

  const nom = formulaire.querySelector("#nom").value.trim();
  formulaire.reset();
  validateur.reinitialiser();
  succes.textContent =
    "Merci " + nom + ", votre message a bien été envoyé. Nous vous répondrons sous 48 h.";
}

/* ---------- FAQ en accordéon ---------- */
function basculerQuestion(bouton) {
  const ouvert = bouton.getAttribute("aria-expanded") === "true";
  const reponse = document.getElementById(bouton.getAttribute("aria-controls"));
  bouton.setAttribute("aria-expanded", String(!ouvert));
  reponse.hidden = ouvert;
}

function gererClicFaq(event) {
  const bouton = event.target.closest(".faq-question");
  if (bouton) {
    basculerQuestion(bouton);
  }
}

/* ---------- Démarrage ---------- */
validateur.brancher(formulaire);
formulaire.addEventListener("submit", gererSoumission);
faq.addEventListener("click", gererClicFaq);