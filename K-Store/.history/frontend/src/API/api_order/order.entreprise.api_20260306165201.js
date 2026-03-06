import axios from "axios";

const API_ORDER_URL = process.env.REACT_APP_API_ORDER_URL;

// --- Commandes entreprise ---
export const getEntrepriseOrders = async () => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/orders`);
};

// Récupérer les détails d’une commande spécifique
export const getEntrepriseOrder = async (orderId) => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/orders/${orderId}`);
};

// Mettre à jour le statut d’une commande
export const updateOrderStatus = async (orderId, newStatus) => {
  return axios.put(`${API_ORDER_URL}/api/entreprise/orders/${orderId}/status`, null, { params: { new_status: newStatus } });
};

// Déposer une commande (passer de "en cours de validation" à "en cours de livraison")
export const depositOrder = async (orderId) => {
  return axios.post(`${API_ORDER_URL}/api/entreprise/orders/${orderId}/deposit`);
};

// Annuler une commande
export const cancelOrder = async (orderId) => {
  return axios.post(`${API_ORDER_URL}/api/entreprise/orders/${orderId}/cancel`);
};

// Récupérer les commandes par statut
export const getOrdersByStatus = async (status) => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/orders/status/${status}`);
};


// Récupérer les commandes en attente de validation
export const getPendingOrders = async () => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/orders/pending`);
};

// Récupérer les statistiques de commandes
export const getOrderStats = async () => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/orders/stats`);
};

// --- Portefeuille entreprise ---
export const getWalletBalance = async () => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/wallet/balance`);
};

// Récupérer les transactions du portefeuille
export const getWalletTransactions = async (limit = 50) => {
  return axios.get(`${API_ORDER_URL}/api/entreprise/wallet/transactions`, { params: { limit } });
};