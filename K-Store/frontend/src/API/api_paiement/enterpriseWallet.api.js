import axios from "axios";

const API_URL = process.env.REACT_APP_API_PAIEMENT_URL;

// 💰 Solde du portefeuille
export const getWalletBalance = async () => {
  return axios.get(`${API_URL}/api/entreprise/wallet/balance`);
};

// 📜 Transactions du portefeuille
export const getWalletTransactions = async () => {
  return axios.get(`${API_URL}/api/entreprise/wallet/transactions`);
};

// 🔻 Demander un retrait
export const requestWithdrawal = async (withdrawalData) => {
  return axios.post(`${API_URL}/api/entreprise/withdrawals`, withdrawalData);
};

// 📋 Liste des retraits
export const getWithdrawals = async () => {
  return axios.get(`${API_URL}/api/entreprise/withdrawals`);
};
