import axios from "axios";

const API_URL = process.env.REACT_APP_API_LIVRAISON_URL;

// 🚚 Utilisateur
export const getAllDeliveryPricesUser = async () => {
  return axios.get(`${API_URL}/api/prixlivraison/`);
};

// 👨‍💼 Admin
export const getAllDeliveryPricesAdmin = async () => {
  return axios.get(`${API_URL}/api/admin/prixlivraison/`);
};

export const createDeliveryPrice = async (data) => {
  return axios.post(`${API_URL}/api/admin/prixlivraison/`, data);
};

export const updateDeliveryPrice = async (priceId, data) => {
  return axios.put(`${API_URL}/api/admin/prixlivraison/${priceId}`, data);
};

export const deleteDeliveryPrice = async (priceId) => {
  return axios.delete(`${API_URL}/api/admin/prixlivraison/${priceId}`);
};
