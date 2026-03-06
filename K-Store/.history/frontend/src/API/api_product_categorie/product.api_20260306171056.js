import axios from "axios";

const API_URL = process.env.REACT_APP_API_PRODUCT_URL;

// Récupérer tous les produits (avec filtres optionnels)
export const getAllProducts = async (search = null, categoryId = null) => {
  let url = `${API_URL}/api/products`;
  const params = {};
  if (search) params.search = search;
  if (categoryId) params.category_id = categoryId;
  return axios.get(url, { params });
};

// Récupérer un produit par ID
export const getProductById = async (productId) => {
  return axios.get(`${API_URL}/api/products/${productId}`);
};

// Récupérer les produits par catégorie
export const getProductsByCategory = async (categoryId) => {
  return axios.get(`${API_URL}/api/products/category/${categoryId}`);
};

// Rechercher des produits par mot-clé
export const searchProducts = async (query) => {
  return axios.get(`${API_URL}/api/products/search/${query}`);
};

// Récupérer toutes les catégories
export const getAllCategories = async () => {
  return axios.get(`${API_URL}/api/categories`);
};

// Récupérer une catégorie par son nom
export const getCategoryByName = async (name) => {
  return axios.get(`${API_URL}/api/categories/name/${name}`);
};