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

const ProductCard = ({ product }) => {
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

  const truncateDescription = (text, maxLength) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substr(0, text.lastIndexOf(' ', maxLength)) + '...';
  };

  return (
    <div className="product-card">
      {isAuthenticated && (
        <button 
          onClick={(e) => { 
            e.stopPropagation(); 
            toggleFavorite(product.id); 
          }} 
          className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <FontAwesomeIcon icon={isFavorite ? faHeartSolid : faHeartRegular} />
        </button>
      )}
      <Link to={`/product/${product.id}`} className="product-image-container">
        <img src={imageUrl} alt={product.name} className="product-image" />
      </Link>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">{product.price} FCFA</p>
      </div>
      <div className="product-actions">
        <Link to={`/product/${product.id}`} className="btn-view-details">Voir les détails</Link>
        <button onClick={(e) => { e.stopPropagation(); addToCart(product); }} className="btn-add-to-cart">Ajouter au panier</button>
      </div>
    </div>
  );
};

export default ProductCard;
