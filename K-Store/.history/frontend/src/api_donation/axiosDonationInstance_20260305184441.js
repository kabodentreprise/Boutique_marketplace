import axios from "axios";

// Instance Axios pour le microservice Donations
const axiosDonationInstance = axios.create({
  baseURL: "http://localhost:8002/api", // port de ton API donation
  headers: {
    "Content-Type": "application/json",
  },
});

// Ajouter JWT depuis localStorage
axiosDonationInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosDonationInstance;