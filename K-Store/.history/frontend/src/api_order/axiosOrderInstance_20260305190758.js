import axios from "axios";

const axiosOrderInstance = axios.create({
  baseURL: "http://localhost:8005/api",
  headers: { "Content-Type": "application/json" },
});

axiosOrderInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosOrderInstance;