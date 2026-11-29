const CLE_PANIER = "minishop_panier";
const CLE_PROMO = "minishop_promo";
const CODES_PROMO = { PROMO10: 0.1 };

/* ---------- Lecture / écriture ---------- */
export function lirePanier() {
  try {
    const donnees = JSON.parse(localStorage.getItem(CLE_PANIER));
    return Array.isArray(donnees) ? donnees : [];
  } catch {
    return [];
  }
}

function sauvegarderPanier(panier) {
  localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
  document.dispatchEvent(new CustomEvent("panier:modifie"));
}

export function compterArticles() {
  return lirePanier().reduce((total, ligne) => total + ligne.quantite, 0);
}

/* ---------- Modification du panier ---------- */

/**
 * Ajoute un produit au panier sans dépasser le stock.
 * Retourne { ajoute, total } : la quantité réellement ajoutée
 * et la quantité totale de ce produit dans le panier.
 */
export function ajouterAuPanier(id, quantite, stock) {
  const panier = lirePanier();
  const ligne = panier.find((element) => element.id === id);
  const dejaDansLePanier = ligne ? ligne.quantite : 0;

  const total = Math.min(dejaDansLePanier + quantite, stock);
  const ajoute = total - dejaDansLePanier;

  if (ajoute > 0) {
    if (ligne) {
      ligne.quantite = total;
    } else {
      panier.push({ id, quantite: total });
    }
    sauvegarderPanier(panier);
  }

  return { ajoute, total };
}

/** Fixe la quantité d'une ligne, entre 1 et le stock. */
export function modifierQuantite(id, quantite, stock) {
  const panier = lirePanier();
  const ligne = panier.find((element) => element.id === id);
  if (!ligne) {
    return;
  }
  ligne.quantite = Math.max(1, Math.min(quantite, stock));
  sauvegarderPanier(panier);
}

export function supprimerDuPanier(id) {
  const panier = lirePanier().filter((ligne) => ligne.id !== id);
  sauvegarderPanier(panier);
}

export function viderPanier() {
  localStorage.removeItem(CLE_PROMO);
  sauvegarderPanier([]);
}

/* ---------- Code promo ---------- */

/** Retourne true si le code est valide (et le mémorise), sinon false. */
export function appliquerCodePromo(code) {
  const codeNormalise = code.trim().toUpperCase();
  if (!Object.hasOwn(CODES_PROMO, codeNormalise)) {
    return false;
  }
  localStorage.setItem(CLE_PROMO, codeNormalise);
  return true;
}

export function lireCodePromo() {
  const code = localStorage.getItem(CLE_PROMO);
  return code && Object.hasOwn(CODES_PROMO, code) ? code : null;
}

export function lireTauxPromo() {
  const code = lireCodePromo();
  return code ? CODES_PROMO[code] : 0;
}