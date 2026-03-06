import axios from "axios";
  
const API_CART_URL = process.env.REACT_APP_API_CART_URL;

// Voir le panier d'un utilisateur
export const getUserCartAdmin = async (userId) => {
  return axios.get(`${API_CART_URL}/admin/cart/${userId}`);
};

// Vider le panier d'un utilisateur
export const clearUserCartAdmin = async (userId) => {
  return axios.delete(`${API_CART_URL}/admin/cart/${userId}/clear`);
};

// Supprimer un article spécifique
export const removeCartItemAdmin = async (cartItemId) => {
  return axios.delete(`${API_CART_URL}/admin/cart/item/${cartItemId}`);
};