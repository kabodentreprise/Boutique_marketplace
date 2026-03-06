import axios from "axios";

const API_FOOTER_URL = process.env.REACT_APP_API_FOOTER_URL;

// --- About ---
export const getAboutContentAdmin = async () => {
  return axios.get(`${API_FOOTER_URL}/admin/about`);
};
export const updateAboutContentAdmin = async (aboutData) => {
  return axios.put(`${API_FOOTER_URL}/admin/about`, aboutData);
};

// --- Footer ---
export const getFooterContactAdmin = async () => {
  return axios.get(`${API_FOOTER_URL}/admin/footer-contact`);
};
export const updateFooterContactAdmin = async (footerData) => {
  return axios.put(`${API_FOOTER_URL}/admin/footer-contact`, footerData);
};

// --- Politique ---
export const getAllPolitiquesAdmin = async () => {
  return axios.get(`${API_FOOTER_URL}/admin/politiques-confidentialite`);
};
export const getActivePolitiqueAdmin = async () => {
  return axios.get(`${API_FOOTER_URL}/admin/politiques-confidentialite/active`);
};
export const createPolitiqueAdmin = async (politiqueData) => {
  return axios.post(`${API_FOOTER_URL}/admin/politiques-confidentialite`, politiqueData);
};
export const desactivatePolitiqueAdmin = async (politiqueId) => {
  return axios.put(`${API_FOOTER_URL}/admin/politiques-confidentialite/${politiqueId}/desactivate`);
};
export const initializeDefaultPolitique = async () => {
  return axios.post(`${API_FOOTER_URL}/admin/initialize-default-politique`);
};

// --- Health check ---
export const healthCheckSettings = async () => {
  return axios.get(`${API_FOOTER_URL}/admin/settings/health-check`);
};