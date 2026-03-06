import axios from "axios";

const API_ORDER_URL = process.env.REACT_APP_API_ORDER_URL;

// Récupérer toutes les commandes (admin)
export const getAllOrders = async () => {
  return axios.get(`${API_ORDER_URL}/api/admin/orders`);
};

// Récupérer les statistiques de ventes
export const getSalesStats = async () => {
  return axios.get(`${API_ORDER_URL}/api/admin/stats`);
};

// Assigner un livreur à une commande
export const assignLivreur = async (orderId, livreurId) => {
  return axios.put(`${API_ORDER_URL}/api/admin/order/${orderId}/assign-livreur`, {
    livreur_id: livreurId,
  });
};

// Mettre à jour le statut d’une commande
export const updateOrderStatus = async (orderId, newStatus) => {
  return axios.put(`${API_ORDER_URL}/api/admin/order/${orderId}/status`, {
    status: newStatus,
  });
};

// Récupérer le taux de TVA
export const getTvaSettingsAdmin = async () => {
  return axios.get(`${API_ORDER_URL}/api/admin/tva`);
};

// Créer une configuration TVA
export const createTvaSettings = async (settings) => {
  return axios.post(`${API_ORDER_URL}/api/admin/tva`, settings);
};

// Mettre à jour la configuration TVA
export const updateTvaSettings = async (settings) => {
  return axios.put(`${API_ORDER_URL}/api/admin/tva`, settings);
};
