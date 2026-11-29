/* ---------- Affichage ---------- */
export function formatPrix(montant) {
  return new Intl.NumberFormat("fr-FR").format(montant) + " FCFA";
}

export function creerElement(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) {
    element.className = classe;
  }
  if (texte !== undefined) {
    element.textContent = texte;
  }
  return element;
}

/* ---------- Validation de formulaire ---------- */
export function estNonVide(texte) {
  return texte.trim() !== "";
}

export function estEmailValide(email) {
  const adresse = email.trim();
  const arobase = adresse.indexOf("@");
  if (arobase < 1 || adresse.includes(" ")) {
    return false;
  }
  const domaine = adresse.slice(arobase + 1);
  const point = domaine.lastIndexOf(".");
  return !domaine.includes("@") && point > 0 && point < domaine.length - 1;
}

export function nettoyerTelephone(telephone) {
  return telephone.split(" ").join("").split(".").join("").split("-").join("");
}

export function estTelephoneValide(telephone) {
  const numero = nettoyerTelephone(telephone);
  return numero.length === 10 && [...numero].every((c) => c >= "0" && c <= "9");
}