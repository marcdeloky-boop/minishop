const PRODUCTS_URL = "data/products.json";

export async function getProducts() {
  try {
    const response = await fetch(PRODUCTS_URL);
    if (!response.ok) {
      throw new Error("Erreur HTTP " + response.status);
    }
    return await response.json();
  } catch (error) {
    console.error("Impossible de charger les produits :", error);
    throw error;
  }
}