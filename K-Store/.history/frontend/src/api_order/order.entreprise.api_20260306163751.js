import axiosOrderInstance from "./axiosOrderInstance";
const API_URL = process.env.REACT_APP_API_URL;
// --- Commandes entreprise ---
export const getEntrepriseOrders = async () => {
  return axiosOrderInstance.get("/entreprise/orders");
};

export const getEntrepriseOrder = async (orderId) => {
  return axiosOrderInstance.get(`/entreprise/orders/${orderId}`);
};

export const updateOrderStatus = async (orderId, newStatus) => {
  return axiosOrderInstance.put(`/entreprise/orders/${orderId}/status`, null, { params: { new_status: newStatus } });
};

export const depositOrder = async (orderId) => {
  return axiosOrderInstance.post(`/entreprise/orders/${orderId}/deposit`);
};

export const cancelOrder = async (orderId) => {
  return axiosOrderInstance.post(`/entreprise/orders/${orderId}/cancel`);
};

export const getOrdersByStatus = async (status) => {
  return axiosOrderInstance.get(`/entreprise/orders/status/${status}`);
};

export const getPendingOrders = async () => {
  return axiosOrderInstance.get("/entreprise/orders/pending");
};

export const getOrderStats = async () => {
  return axiosOrderInstance.get("/entreprise/orders/stats");
};

// --- Portefeuille entreprise ---
export const getWalletBalance = async () => {
  return axiosOrderInstance.get("/entreprise/wallet/balance");
};

export const getWalletTransactions = async (limit = 50) => {
  return axiosOrderInstance.get("/entreprise/wallet/transactions", { params: { limit } });
};