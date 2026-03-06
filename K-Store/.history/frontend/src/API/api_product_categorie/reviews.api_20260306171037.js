import axios from "axios";

const API_URL = process.env.REACT_APP_API_PRODUCT_URL;

// ⭐ Utilisateur
export const createReview = async (productId, reviewData) => {
  return axios.post(`${API_URL}/api/reviews/products/${productId}/reviews`, reviewData);
};

export const getProductReviews = async (productId) => {
  return axios.get(`${API_URL}/api/reviews/products/${productId}/reviews`);
};

export const updateReview = async (reviewId, reviewData) => {
  return axios.put(`${API_URL}/api/reviews/reviews/${reviewId}`, reviewData);
};

export const deleteReview = async (reviewId) => {
  return axios.delete(`${API_URL}/api/reviews/reviews/${reviewId}`);
};

// ⭐ Admin
export const adminListReviews = async (params = {}) => {
  return axios.get(`${API_URL}/api/reviews/admin/reviews`, { params });
};

// ⭐ Entreprise
export const getMyProductReviews = async (params = {}) => {
  return axios.get(`${API_URL}/api/reviews/entreprise/my-product-reviews`, { params });
};

export const deleteReviewAsEntreprise = async (reviewId) => {
  return axios.delete(`${API_URL}/api/reviews/entreprise/reviews/${reviewId}`);
};

export const getMyProductReviewsById = async (productId, params = {}) => {
  return axios.get(`${API_URL}/api/reviews/entreprise/reviews/product/${productId}`, { params });
};
