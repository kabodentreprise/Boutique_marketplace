import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8002/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const deliveryService = axios.create({
  baseURL: `${API_URL}/livreur`,
  headers: {
    'Content-Type': 'application/json',
  },
});

deliveryService.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Récupère la liste des commandes disponibles pour la livraison.
 */
export const getAvailableOrders = () => {
  return deliveryService.get('/orders/available');
};

/**
 * Récupère les commandes déjà assignées au livreur connecté.
 */
export const getMyOrders = () => {
  return deliveryService.get('/orders/');
};

/**
 * Permet à un livreur de prendre en charge une commande.
 * @param {number} orderId - L'ID de la commande à prendre.
 */
export const takeOrder = (orderId) => {
  return deliveryService.post(`/orders/${orderId}/take`);
};

/**
 * Met à jour le statut d'une commande par le livreur.
 * @param {number} orderId - L'ID de la commande.
 * @param {string} status - Le nouveau statut de la commande.
 */
export const updateOrderStatus = (orderId, status) => {
  return deliveryService.put(`/orders/${orderId}/status`, { status });
};
