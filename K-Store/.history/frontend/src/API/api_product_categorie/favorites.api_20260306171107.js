import axios from "axios";

const API_URL = process.env.REACT_APP_API_PRODUCT_URL;

// ❤️ Utilisateur
export const addFavorite = async (productId) => {
  return axios.post(`${API_URL}/api/favorites/${productId}`);
};

export const removeFavorite = async (productId) => {
  return axios.delete(`${API_URL}/api/favorites/${productId}`);
};

export const getMyFavorites = async (params = {}) => {
  return axios.get(`${API_URL}/api/favorites/user/me`, { params });
};

export const checkIsFavorite = async (productId) => {
  return axios.get(`${API_URL}/api/favorites/${productId}/is-favorite`);
};

// ❤️ Admin
export const getPopularProducts = async (limit = 10) => {
  return axios.get(`${API_URL}/api/favorites/admin/stats/popular-products`, {
    params: { limit },
  });
};

export const getUserFavoritesCount = async (params = {}) => {
  return axios.get(`${API_URL}/api/favorites/admin/stats/user-favorites`, { params });
};

// ❤️ Entreprise
export const getMyProductFavoriters = async (params = {}) => {
  return axios.get(`${API_URL}/api/favorites/entreprise/my-product-favoriters`, { params });
};

export const getProductFavoriters = async (productId, params = {}) => {
  return axios.get(`${API_URL}/api/favorites/entreprise/product/${productId}/favoriters`, { params });
};
