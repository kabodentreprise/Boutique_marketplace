import axios from "axios";

const API_URL = process.env.REACT_APP_API_PRODUCT_URL;

// Créer un produit
export const createOwnProduct = async (productData) => {
  return axios.post(`${API_URL}/api/entreprise/products`, productData);
};

// Lister les produits de l’entreprise
export const listOwnProducts = async (params = {}) => {
  return axios.get(`${API_URL}/api/entreprise/products`, { params });
};

// Rechercher des produits de l’entreprise
export const searchOwnProducts = async (query, limit = 10) => {
  return axios.get(`${API_URL}/api/entreprise/products/search/${query}`, {
    params: { limit },
  });
};

// Produits par catégorie
export const getOwnProductsByCategory = async (categoryId) => {
  return axios.get(`${API_URL}/api/entreprise/products/category/${categoryId}`);
};

// Récupérer un produit spécifique
export const getOwnProductById = async (productId) => {
  return axios.get(`${API_URL}/api/entreprise/products/${productId}`);
};

// Mettre à jour un produit (avec ou sans image)
export const updateOwnProduct = async (productId, formData) => {
  return axios.put(`${API_URL}/api/entreprise/products/${productId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Supprimer un produit
export const deleteOwnProduct = async (productId) => {
  return axios.delete(`${API_URL}/api/entreprise/products/${productId}`);
};

// Mettre à jour le stock
export const updateOwnProductStock = async (productId, stockData) => {
  return axios.put(`${API_URL}/api/entreprise/products/${productId}/stock`, stockData);
};

// Mettre à jour l’image d’un produit
export const updateOwnProductImage = async (productId, formData) => {
  return axios.put(`${API_URL}/api/entreprise/products/${productId}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Statistiques entreprise
export const getEntrepriseStatsOverview = async () => {
  return axios.get(`${API_URL}/api/entreprise/stats/overview`);
};

export const getProductsByCategoryStats = async () => {
  return axios.get(`${API_URL}/api/entreprise/stats/products-by-category`);
};
