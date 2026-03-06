import axios from "axios";

const API_GATEWAY_URL = process.env.REACT_APP_API_GATEWAY_URL;

// LOGIN
export const login = async (data) => {
  const formData = new FormData();
  formData.append("username", data.username);
  formData.append("password", data.password);
  return axios.post(`${API_GATEWAY_URL}/users/token`, formData);
};

// LOGOUT
export const logout = async () => {
  return axios.post(`${API_GATEWAY_URL}/users/logout`);
};

// GET CURRENT USER
export const getCurrentUser = async () => {
  return axios.get(`${API_GATEWAY_URL}/users/me`);
};

// UPDATE CURRENT USER
export const updateCurrentUser = async (userData) => {
  return axios.put(`${API_GATEWAY_URL}/users/me`, userData);
};

// REGISTER USER
export const registerUser = async (userData) => {
  return axios.post(`${API_GATEWAY_URL}/users/`, userData);
};

// CREATE ENTREPRISE
export const createEntreprise = async (entrepriseData) => {
  return axios.post(`${API_GATEWAY_URL}/users/entreprise/create`, entrepriseData);
};