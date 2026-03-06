import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

// Créer un paiement
export const createPayment = async (paymentData) => {
  return axios.post(`${API_URL}/api/payements/`, paymentData);
};

// 🚨 Callback FedaPay
export const fedapayCallback = async (data) => {
  return axios.post(`${API_URL}/api/payements/callback`, data);
};

// Lire un paiement par ID
export const getPaymentById = async (paymentId) => {
  return axios.get(`${API_URL}/api/payements/${paymentId}`);
};

// Lire tous les paiements (optionnellement par commande)
export const getAllPayments = async (params = {}) => {
  return axios.get(`${API_URL}/api/payements/`, { params });
};

// Mettre à jour un paiement
export const updatePayment = async (paymentId, paymentData) => {
  return axios.put(`${API_URL}/api/payements/${paymentId}`, paymentData);
};

// Supprimer un paiement
export const deletePayment = async (paymentId) => {
  return axios.delete(`${API_URL}/api/payements/${paymentId}`);
};

// Callback FedaPay
export const fedapayCallback = async (data) => {
  return axios.post(`${API_URL}/api/payements/callback`, data);
};

// Récupérer mes paiements (utilisateur connecté)
export const getMyPayments = async () => {
  return axios.get(`${API_URL}/api/payements/mes-paiements/`);
};
