import axios from "axios";

const API_GATEWAY_URL = process.env.REACT_APP_API_GATEWAY_URL;

// Récupérer tous les utilisateurs
export const getAllUsers = async () => {
  return axios.get(`${API_GATEWAY_URL}/admin/users`);
};

// Récupérer un utilisateur par ID
export const getUserById = async (userId) => {
  return axios.get(`${API_GATEWAY_URL}/admin/users/${userId}`);
};

// Créer un nouvel utilisateur
export const createUser = async (userData) => {
  return axios.post(`${API_GATEWAY_URL}/admin/users`, userData);
};

// Mettre à jour plusieurs champs d'un utilisateur
export const updateUser = async (userId, updateData) => {
  return axios.put(`${API_GATEWAY_URL}/admin/users/${userId}`, updateData);
};

// Changer le statut admin d'un utilisateur
export const setAdminStatus = async (userId, isAdmin) => {
  return axios.put(`${API_GATEWAY_URL}/admin/users/${userId}/set-admin-status`, { is_admin: isAdmin });
};

// Changer le statut entreprise d'un utilisateur
export const setEntrepriseStatus = async (userId, isEntreprise) => {
  return axios.put(`${API_GATEWAY_URL}/admin/users/${userId}/set-entreprise-status`, { is_entreprise: isEntreprise });
};

// Changer le statut livreur d'un utilisateur
export const setLivreurStatus = async (userId, isLivreur) => {
  return axios.put(`${API_GATEWAY_URL}/admin/users/${userId}/set-livreur-status`, { is_livreur: isLivreur });
};

// Activer ou désactiver un utilisateur
export const setActiveStatus = async (userId, isActive) => {
  return axios.put(`${API_GATEWAY_URL}/admin/users/${userId}/set-active-status`, { is_active: isActive });
};

// 🔹 Livreurs
export const getLivreurs = async () => {
  return axios.get(`${API_GATEWAY_URL}/admin/livreurs`);
};

// 🔹 Profil admin connecté
export const getAdminProfile = async () => {
  return axios.get(`${API_GATEWAY_URL}/admin/me`);
};

// 🔹 Supprimer l'entreprise d'un utilisateur
export const deleteUserEntreprise = async (userId) => {
  return axios.delete(`${API_GATEWAY_URL}/admin/users/${userId}/entreprise`);
};