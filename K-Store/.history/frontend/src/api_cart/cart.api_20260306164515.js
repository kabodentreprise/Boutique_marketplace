import axios from "axios";

const API_CART_URL = process.env.REACT_APP_API_CART_URL;

// Récupérer le panier
export const getUserCart = async () => {
  return axios.get(`${API_CART_URL}/cart/`);
};

// Ajouter un produit au panier
export const addToCart = async (item) => {
  return axios.post(`${API_CART_URL}/cart/add`, item);
};

// Mettre à jour la quantité
export const updateCartQuantity = async (item) => {
  return axios.put(`${API_CART_URL}/cart/update`, item);
};

// Supprimer un item spécifique
export const removeFromCart = async (cartItemId) => {
  return axios.delete(`${API_CART_URL}/cart/item/${cartItemId}`);
};

// Incrémenter (+1)
export const incrementItem = async (item) => {
  return axios.post(`${API_CART_URL}/cart/increment`, item);
};

// Décrémenter (-1)
export const decrementItem = async (item) => {
  return axios.put(`${API_CART_URL}/cart/decrement`, item);
};

// Vider le panier
export const clearCart = async () => {
  return axios.delete(`${API_CART_URL}/cart/clear`);
};

// Checkout
export const checkoutCart = async (orderId) => {
  return axios.post(`${API_CART_URL}/cart/checkout/${orderId}`);
};