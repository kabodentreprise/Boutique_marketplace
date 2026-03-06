import axios from "axios";

const API_GATEWAY_URL = process.env.REACT_APP_API_GATEWAY_URL;

// Récupérer les infos de l'entreprise de l'utilisateur
export const getMyEntreprise = async () => {
  return axiosInstance.get("/entreprise/my-entreprise");
};

// Mettre à jour les infos de l'entreprise
export const updateMyEntreprise = async (entrepriseData) => {
  return axiosInstance.put("/entreprise/my-entreprise", entrepriseData);
};