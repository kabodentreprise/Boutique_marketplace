import axios from "axios";

const API_FOOTER_URL = process.env.REACT_APP_API_FOOTER_URL;

// --- Footer & About ---
export const getAboutContent = async () => {
  return axios.get(`${API_FOOTER_URL}/about-content`);
};

export const getFooterContact = async () => {
  return axios.get(`${API_FOOTER_URL}/user/footer-contact`);
};

// --- Politique de confidentialité ---
export const getActivePolitique = async () => {
  return axios.get(`${API_FOOTER_URL}/politique-confidentialite/active`);
};

export const hasAcceptedPolitique = async () => {
  return axios.get(`${API_FOOTER_URL}/politique-confidentialite/has-accepted`);
};

export const acceptPolitique = async (userId) => {
  return axios.put(`${API_FOOTER_URL}/politique-confidentialite/accept`, {
    id_utilisateur: userId,
    lu_et_accepte: true
  });
};

// --- Profil utilisateur ---
export const getUserProfile = async () => {
  return axios.get(`${API_FOOTER_URL}/user/profile`);
};