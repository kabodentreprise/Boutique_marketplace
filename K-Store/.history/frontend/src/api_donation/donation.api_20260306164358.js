import axios from "axios";

const API_DONATION_URL = process.env.REACT_APP_API_DONATION_URL;

// Faire un don
export const createDonation = async (donationData) => {
  return axios.post(`${API_DONATION_URL}/user/don`, donationData);
};

// Récupérer ses dons
export const getMyDonations = async () => {
  return axios.get(`${API_DONATION_URL}/user/don/me`);
};

// Télécharger un reçu PDF
export const downloadDonationReceipt = async (donationId) => {
  return axios.get(`${API_DONATION_URL}/user/don/${donationId}/receipt`, {
    responseType: "blob", // Important pour les fichiers
  });
};