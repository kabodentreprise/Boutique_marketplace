import axiosCartInstance from "./axiosCartInstance";

// Voir le panier d'un utilisateur
export const getUserCartAdmin = async (userId) => {
  return axiosCartInstance.get(`/admin/cart/${userId}`);
};

// Vider le panier d'un utilisateur
export const clearUserCartAdmin = async (userId) => {
  return axiosCartInstance.delete(`/admin/cart/${userId}/clear`);
};

// Supprimer un article spécifique
export const removeCartItemAdmin = async (cartItemId) => {
  return axiosCartInstance.delete(`/admin/cart/item/${cartItemId}`);
};