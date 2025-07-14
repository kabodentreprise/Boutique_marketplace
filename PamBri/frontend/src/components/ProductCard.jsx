import React, { useContext } from 'react';
import { FavoriteContext } from '../context/FavoriteContext';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
    const { favorites, toggleFavorite } = useContext(FavoriteContext);
    const isFavorite = favorites.has(product.id);
    const { id, name, description, price, image_url } = product;
  const { addToCart } = useContext(CartContext);

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img src={image_url || 'https://via.placeholder.com/150'} alt={name} className="product-image" />
      </div>
      <div className="product-info">
        <div className="product-header">
          <h3 className="product-name">{name}</h3>
          <button 
            className={`favorite-btn ${isFavorite ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); toggleFavorite(id); }}
          >
            ★
          </button>
        </div>
        <p className="product-description">{description}</p>
        <p className="product-price">{Math.round(price)} FCFA</p>
      </div>
      <div className="product-actions">
        <Link to={`/product/${product.id}`} className="btn btn-details">Voir les détails</Link>
        <button className="btn btn-add-to-cart" onClick={() => addToCart(product)}>Ajouter au panier</button>
      </div>
    </div>
  );
};

export default ProductCard;
