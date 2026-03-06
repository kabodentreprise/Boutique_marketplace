import axios from "axios";

const API_ORDER_URL = process.env.REACT_APP_API_ORDER_URL;

// Récupérer le taux de TVA (endpoint public)
export const getTvaSettings = async () => {
  return axios.get(`${API_ORDER_URL}/api/tva`);
};

// Récupérer les commandes de l’utilisateur connecté
export const getUserOrders = async () => {
  return axios.get(`${API_ORDER_URL}/api/users/orders`);
};

// Créer une nouvelle commande
export const createOrder = async (orderData) => {
  return axios.post(`${API_ORDER_URL}/api/orders/`, orderData);
};

// Télécharger la facture PDF d’une commande
export const getOrderInvoice = async (orderId) => {
  return axios.get(`${API_ORDER_URL}/api/users/orders/${orderId}/invoice`, {
    responseType: "blob", // important pour récupérer un PDF
  });
};

// Marquer une commande comme livrée
export const markOrderAsDelivered = async (orderId) => {
  return axios.put(`${API_ORDER_URL}/api/users/orders/${orderId}/mark-delivered`);
};
