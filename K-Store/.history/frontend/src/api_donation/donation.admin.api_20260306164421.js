import axios from "axios";

const API_DONATION_URL = process.env.REACT_APP_API_DONATION_URL;

// Nombre total de dons
export const getDonationCount = async () => {
  return axios.get(`${API_DONATION_URL}/admin/don/count`);
};

// Liste tous les dons
export const listDonationsAdmin = async () => {
  return axios.get(`${API_DONATION_URL}/admin/don`);
};

// Télécharger le reçu PDF d'un don
export const adminDownloadDonationReceipt = async (donationId) => {
  return axios.get(`${API_DONATION_URL}/admin/don/${donationId}/receipt`, {
    responseType: "blob",
  });
};