import axios from "axios";

// Instance Axios pour le microservice Footer & Politique
const axiosFooterInstance = axios.create({
  baseURL: "http://localhost:8003/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Ajouter JWT depuis localStorage pour les endpoints user/admin
axiosFooterInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosFooterInstance;