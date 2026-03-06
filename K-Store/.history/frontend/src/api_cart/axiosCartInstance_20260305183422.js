import axios from "axios";

// Instance axios pour api_cart
const axiosCartInstance = axios.create({
  baseURL: "http://localhost:8001", // port de ton API cart
  headers: {
    "Content-Type": "application/json",
  },
});

// Ajouter l’intercepteur pour le token si tu utilises JWT
axiosCartInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // ou autre clé
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosCartInstance;