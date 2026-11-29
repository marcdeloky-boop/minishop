import { getProducts } from "./api.js";
import {
  formatPrix,
  creerElement,
  estEmailValide,
  estTelephoneValide,
  nettoyerTelephone,
} from "./utils.js";
import { lirePanier, viderPanier, lireCodePromo, lireTauxPromo } from "./cart.js";
import {
  FRAIS_LIVRAISON,
  LIBELLES_LIVRAISON,
  LIBELLES_PAIEMENT,
  genererNumeroCommande,
  sauvegarderCommande,
  lireDerniereCommande,
} from "./orders.js";

const checkout = document.querySelector("#checkout");
const formulaire = document.querySelector("#order-form");
const resume = document.querySelector("#order-summary");
const confirmation = document.querySelector("#confirmation");

let lignes = [];

const CHAMPS = [
  { id: "prenom" },
  { id: "nom" },
  {
    id: "email",
    test: estEmailValide,
    message: "Veuillez saisir une adresse email valide (ex : nom@exemple.com).",
  },
  {
    id: "telephone",
    test: estTelephoneValide,
    message: "Le numéro de téléphone doit contenir 10 chiffres.",
  },
  { id: "adresse" },
  { id: "ville" },
];

/* ---------- Validation ---------- */
function lireMessageErreur(champ, valeur) {
  if (valeur.trim() === "") {
    return "Ce champ est obligatoire.";
  }
  if (champ.test && !champ.test(valeur)) {
    return champ.message;
  }
  return "";
}

function afficherErreur(champ, message) {
  const input = document.querySelector("#" + champ.id);
  const zone = document.querySelector("#erreur-" + champ.id);
  zone.textContent = message;
  input.classList.toggle("input-error", message !== "");
  if (message !== "") {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function validerChamp(champ) {
  const valeur = document.querySelector("#" + champ.id).value;
  const message = lireMessageErreur(champ, valeur);
  afficherErreur(champ, message);
  return message === "";
}

function validerFormulaire() {
  let premierInvalide = null;
  CHAMPS.forEach((champ) => {
    if (!validerChamp(champ) && !premierInvalide) {
      premierInvalide = champ;
    }
  });
  if (premierInvalide) {
    document.querySelector("#" + premierInvalide.id).focus();
    return false;
  }
  return true;
}

/* ---------- Calculs ---------- */
function lireChoix(nom) {
  return formulaire.querySelector('input[name="' + nom + '"]:checked').value;
}

function versLignesCommande() {
  return lignes.map((ligne) => ({
    id: ligne.produit.id,
    nom: ligne.produit.nom,
    prix: ligne.produit.prix,
    quantite: ligne.quantite,
  }));
}

function calculerTotaux() {
  const sousTotal = lignes.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
  const remise = Math.round(sousTotal * lireTauxPromo());
  const frais = FRAIS_LIVRAISON[lireChoix("livraison")];
  return { sousTotal, remise, frais, total: sousTotal - remise + frais };
}

/* ---------- Récapitulatif (aperçu et confirmation) ---------- */
function creerLigneTotal(libelle, valeur, classe) {
  const bloc = creerElement("div", classe);
  bloc.append(creerElement("dt", "", libelle), creerElement("dd", "", valeur));
  return bloc;
}

function creerBlocRecapitulatif(lignesCommande, totaux, codePromo, livraison) {
  const bloc = creerElement("div", "order-recap");

  const liste = creerElement("ul", "order-lines");
  lignesCommande.forEach((ligne) => {
    const item = creerElement("li", "order-line");
    item.append(
      creerElement("span", "", ligne.nom + " × " + ligne.quantite),
      creerElement("span", "", formatPrix(ligne.prix * ligne.quantite))
    );
    liste.append(item);
  });

  const totauxListe = creerElement("dl", "cart-totals");
  totauxListe.append(creerLigneTotal("Sous-total", formatPrix(totaux.sousTotal)));
  if (totaux.remise > 0) {
    totauxListe.append(
      creerLigneTotal(
        "Réduction (" + codePromo + ")",
        "− " + formatPrix(totaux.remise)
      )
    );
  }
  totauxListe.append(
    creerLigneTotal(
      "Livraison (" + LIBELLES_LIVRAISON[livraison] + ")",
      formatPrix(totaux.frais)
    )
  );
  totauxListe.append(creerLigneTotal("Total", formatPrix(totaux.total), "cart-total"));

  bloc.append(liste, totauxListe);
  return bloc;
}

function afficherRecapitulatif() {
  const bloc = creerBlocRecapitulatif(
    versLignesCommande(),
    calculerTotaux(),
    lireCodePromo(),
    lireChoix("livraison")
  );
  resume.replaceChildren(creerElement("h2", "", "Récapitulatif"), bloc);
}

/* ---------- Confirmation ---------- */
function creerDetail(libelle, valeur) {
  const paragraphe = creerElement("p");
  paragraphe.append(creerElement("strong", "", libelle + " : "));
  paragraphe.append(document.createTextNode(valeur));
  return paragraphe;
}

function afficherConfirmation(commande) {
  checkout.hidden = true;

  const carte = creerElement("div", "confirmation-card");

  const titre = creerElement("h1", "", "Merci pour votre commande !");
  titre.tabIndex = -1;

  const numero = creerElement("p", "order-number", "Numéro de commande : ");
  numero.append(creerElement("strong", "", commande.numero));

  const note = creerElement(
    "p",
    "",
    "Commande simulée : aucun paiement n'a été effectué."
  );

  const details = creerElement("div", "confirmation-details");
  const client = commande.client;
  details.append(
    creerDetail("Client", client.prenom + " " + client.nom),
    creerDetail("Email", client.email),
    creerDetail("Téléphone", client.telephone),
    creerDetail("Adresse", client.adresse + ", " + client.ville),
    creerDetail("Livraison", LIBELLES_LIVRAISON[commande.livraison]),
    creerDetail("Paiement", LIBELLES_PAIEMENT[commande.paiement])
  );

  const recapitulatif = creerBlocRecapitulatif(
    commande.lignes,
    commande,
    commande.codePromo,
    commande.livraison
  );

  const actions = creerElement("div", "confirmation-actions");
  const accueil = creerElement("a", "btn", "Retour à l'accueil");
  accueil.href = "index.html";
  const catalogue = creerElement("a", "btn btn--secondary", "Continuer mes achats");
  catalogue.href = "catalogue.html";
  actions.append(accueil, catalogue);

  carte.append(
    titre,
    numero,
    note,
    details,
    creerElement("h2", "", "Récapitulatif"),
    recapitulatif,
    actions
  );
  confirmation.replaceChildren(carte);
  confirmation.hidden = false;

  document.title = "Commande confirmée | MiniShop";
  window.scrollTo(0, 0);
  titre.focus();
}

/* ---------- Commande ---------- */
function construireCommande() {
  const valeur = (id) => document.querySelector("#" + id).value.trim();
  return {
    numero: genererNumeroCommande(),
    date: new Date().toISOString(),
    client: {
      prenom: valeur("prenom"),
      nom: valeur("nom"),
      email: valeur("email"),
      telephone: nettoyerTelephone(valeur("telephone")),
      adresse: valeur("adresse"),
      ville: valeur("ville"),
    },
    livraison: lireChoix("livraison"),
    paiement: lireChoix("paiement"),
    codePromo: lireCodePromo(),
    lignes: versLignesCommande(),
    ...calculerTotaux(),
  };
}

function gererSoumission(event) {
  event.preventDefault();
  if (lignes.length === 0 || !validerFormulaire()) {
    return;
  }

  const commande = construireCommande();
  sauvegarderCommande(commande);
  viderPanier();
  window.history.replaceState(null, "", "commande.html?confirmation=1");
  afficherConfirmation(commande);
}

function trouverChamp(cible) {
  return CHAMPS.find((champ) => champ.id === cible.id);
}

/* ---------- Démarrage ---------- */
async function init() {
  const parametres = new URLSearchParams(window.location.search);
  const derniereCommande = lireDerniereCommande();

  if (parametres.get("confirmation") === "1" && derniereCommande) {
    afficherConfirmation(derniereCommande);
    return;
  }

  if (lirePanier().length === 0) {
    window.location.replace("panier.html");
    return;
  }

  try {
    const produits = await getProducts();
    lignes = lirePanier()
      .map((ligne) => ({
        produit: produits.find((element) => element.id === ligne.id),
        quantite: ligne.quantite,
      }))
      .filter((ligne) => ligne.produit);

    if (lignes.length === 0) {
      window.location.replace("panier.html");
      return;
    }
    afficherRecapitulatif();
  } catch {
    resume.textContent = "Impossible de charger le récapitulatif. Réessayez plus tard.";
  }
}

formulaire.addEventListener("submit", gererSoumission);

formulaire.addEventListener("focusout", (event) => {
  const champ = trouverChamp(event.target);
  if (champ) {
    validerChamp(champ);
  }
});

formulaire.addEventListener("input", (event) => {
  const champ = trouverChamp(event.target);
  if (champ && event.target.classList.contains("input-error")) {
    validerChamp(champ);
  }
});

formulaire.addEventListener("change", (event) => {
  if (event.target.name === "livraison" && lignes.length > 0) {
    afficherRecapitulatif();
  }
});

init();