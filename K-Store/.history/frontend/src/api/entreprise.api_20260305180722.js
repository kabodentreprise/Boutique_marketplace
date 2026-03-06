import axiosInstance from "./axiosInstance";

// Récupérer les infos de l'entreprise de l'utilisateur
export const getMyEntreprise = async () => {
  return axiosInstance.get("/entreprise/my-entreprise");
};

// Mettre à jour les infos de l'entreprise
export const updateMyEntreprise = async (entrepriseData) => {
  return axiosInstance.put("/entreprise/my-entreprise", entrepriseData);
};