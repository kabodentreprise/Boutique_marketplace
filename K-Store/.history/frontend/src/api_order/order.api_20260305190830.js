import axiosOrderInstance from "./axiosOrderInstance";

// --- TVA publique ---
export const getPublicTva = async () => {
  return axiosOrderInstance.get("/tva");
};

// --- Commandes utilisateur ---
export const getUserOrders = async () => {
  return axiosOrderInstance.get("/users/orders");
};

export const createOrder = async (orderData) => {
  return axiosOrderInstance.post("/orders/", orderData);
};

export const markOrderDelivered = async (orderId) => {
  return axiosOrderInstance.put(`/users/orders/${orderId}/mark-delivered`);
};

export const downloadOrderInvoice = async (orderId) => {
  return axiosOrderInstance.get(`/users/orders/${orderId}/invoice`, {
    responseType: "blob", // pour téléchargement PDF
  });
};