import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { FavoriteContext } from '../context/FavoriteContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart as faHeartSolid } from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { formatPrice } from '../utils/currency';
import './ProductCard.css';

const ProductCard = ({ product, onViewDetails }) => {
  const { addToCart } = useContext(CartContext);
  const { isAuthenticated } = useContext(AuthContext);
  const { favoriteIds, toggleFavorite } = useContext(FavoriteContext);

  const isFavorite = favoriteIds.has(product.id);

  if (!product) {
    return null;
  }

  // Construire l'URL complète de l'image
  const getImageUrl = (url) => {
    if (!url) {
      return 'https://via.placeholder.com/300'; // Placeholder
    }
    if (url.startsWith('http')) {
      return url; // Déjà une URL absolue
    }

    let correctedUrl = url;
    // Correction défensive pour les anciens chemins qui utiliseraient 'images/'
    if (correctedUrl.startsWith('images/')) {
      correctedUrl = `static/${correctedUrl.substring('images/'.length)}`;
    }

    const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, ''); // Enlève le slash final
    const imageUrl = correctedUrl.startsWith('/') ? correctedUrl.substring(1) : correctedUrl;

    return `${baseUrl}/${imageUrl}`;
  };

  const imageUrl = getImageUrl(product.image_url);

  return (
    <div className="product-card">
      {isAuthenticated && (
        <button 
          className="favorite-btn" 
          onClick={(e) => {
            e.stopPropagation(); // Empêche de naviguer vers le détail du produit
            toggleFavorite(product.id);
          }}
        >
          <FontAwesomeIcon icon={isFavorite ? faHeartSolid : faHeartRegular} />
        </button>
      )}
      <div className="product-link" onClick={() => onViewDetails(product)}>
        <img src={imageUrl} alt={product.name} className="product-image" />
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
      </div>
      <div className="product-actions">
        <button onClick={(e) => { e.stopPropagation(); onViewDetails(product); }} className="btn-view-details">Voir les détails</button>
        <button onClick={(e) => { e.stopPropagation(); addToCart(product); }} className="btn-add-to-cart">Ajouter au panier</button>
      </div>
    </div>
  );
};

export default ProductCard;
