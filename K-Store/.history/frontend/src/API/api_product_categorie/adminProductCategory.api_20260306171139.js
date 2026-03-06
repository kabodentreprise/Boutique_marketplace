import axios from "axios";

const API_URL = process.env.REACT_APP_API_PRODUCT_URL;

// 📊 Dashboard stats
export const getDashboardStats = async () => {
  return axios.get(`${API_URL}/api/admin/stats`);
};

// 📚 Catégories
export const countCategories = async () => {
  return axios.get(`${API_URL}/api/admin/categories/count`);
};

export const getCategories = async () => {
  return axios.get(`${API_URL}/api/admin/categories`);
};

export const createCategory = async (categoryData) => {
  return axios.post(`${API_URL}/api/admin/categories`, categoryData);
};

export const updateCategory = async (categoryId, categoryData) => {
  return axios.put(`${API_URL}/api/admin/categories/${categoryId}`, categoryData);
};

export const deleteCategory = async (categoryId) => {
  return axios.delete(`${API_URL}/api/admin/categories/${categoryId}`);
};

// 🛍️ Produits
export const getAllProductsAdmin = async (search = null) => {
  return axios.get(`${API_URL}/api/admin/products`, { params: { search } });
};

export const deleteProductAdmin = async (productId) => {
  return axios.delete(`${API_URL}/api/admin/products/${productId}`);
};

export const deleteNonConformingProduct = async (productId) => {
  return axios.delete(`${API_URL}/api/admin/products/${productId}/non-conforming`);
};

// 📊 Statistiques
export const getProductsStats = async () => {
  return axios.get(`${API_URL}/api/admin/statistics/products`);
};

export const getReviewsStats = async () => {
  return axios.get(`${API_URL}/api/admin/statistics/reviews`);
};

export const getFavoritesStats = async () => {
  return axios.get(`${API_URL}/api/admin/statistics/favorites`);
};

// 🔍 Filtrage avancé Produits
export const getProductsByCategory = async (categoryId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/products/by-category/${categoryId}`, { params });
};

export const getProductsByEntreprise = async (entrepriseId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/products/by-entreprise/${entrepriseId}`, { params });
};

export const getProductsByCategoryAndEntreprise = async (categoryId, entrepriseId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/products/by-category/${categoryId}/by-entreprise/${entrepriseId}`, { params });
};

// 🔍 Filtrage avancé Avis
export const getReviewsByCategory = async (categoryId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/reviews/by-category/${categoryId}`, { params });
};

export const getReviewsByEntreprise = async (entrepriseId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/reviews/by-entreprise/${entrepriseId}`, { params });
};

export const getReviewsByCategoryAndEntreprise = async (categoryId, entrepriseId, params = {}) => {
  return axios.get(`${API_URL}/api/admin/reviews/by-category/${categoryId}/by-entreprise/${entrepriseId}`, { params });
};

// 🔍 Modération
export const getAllReviewsForModeration = async (params = {}) => {
  return axios.get(`${API_URL}/api/admin/reviews/moderation/all`, { params });
};

export const deleteReviewAdmin = async (reviewId) => {
  return axios.delete(`${API_URL}/api/admin/reviews/${reviewId}`);
};

export const getAllFavoritesAdmin = async (params = {}) => {
  return axios.get(`${API_URL}/api/admin/favorites/all`, { params });
};

export const deleteFavoriteAdmin = async (favoriteId) => {
  return axios.delete(`${API_URL}/api/admin/favorites/${favoriteId}`);
};
