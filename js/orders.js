const CLE_COMMANDE = "minishop_derniere_commande";

export const FRAIS_LIVRAISON = { domicile: 2000, relais: 1000 };

export const LIBELLES_LIVRAISON = {
  domicile: "Livraison à domicile",
  relais: "Point relais",
};

export const LIBELLES_PAIEMENT = {
  livraison: "Paiement à la livraison",
  mobile: "Mobile Money",
  carte: "Carte bancaire",
};

export function genererNumeroCommande() {
  const maintenant = new Date();
  const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
  const jour = String(maintenant.getDate()).padStart(2, "0");
  const aleatoire = Math.floor(1000 + Math.random() * 9000);
  return "MS-" + maintenant.getFullYear() + mois + jour + "-" + aleatoire;
}

export function sauvegarderCommande(commande) {
  localStorage.setItem(CLE_COMMANDE, JSON.stringify(commande));
}

export function lireDerniereCommande() {
  try {
    const commande = JSON.parse(localStorage.getItem(CLE_COMMANDE));
    const valide =
      commande && commande.numero && Array.isArray(commande.lignes);
    return valide ? commande : null;
  } catch {
    return null;
  }
}