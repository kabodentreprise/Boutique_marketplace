import React from 'react';
import { formatPrice } from '../utils/currency';
import './ProductDetailModal.css';

const ProductDetailModal = ({ product, onClose }) => {
  if (!product) {
    return null;
  }

  const getImageUrl = (url) => {
    if (!url) return 'https://via.placeholder.com/400';
    if (url.startsWith('http')) return url;
    // Correction défensive pour les anciens chemins
    if (url.startsWith('images/')) {
      url = url.replace('images/', 'static/images/');
    }
    return `${import.meta.env.VITE_API_BASE_URL}/${url}`;
  };

  const imageUrl = getImageUrl(product.image_url);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <div className="modal-body">
          <img src={imageUrl} alt={product.name} className="modal-product-image" />
          <div className="modal-product-info">
            <h2 className="modal-product-title">{product.name}</h2>
            <p className="modal-product-price">{formatPrice(product.price)}</p>
            <p className="modal-product-description">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
