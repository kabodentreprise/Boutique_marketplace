import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const { user, token } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    // Fetch product details
    fetch(`http://localhost:8000/api/products/${id}`)
      .then(res => res.json())
      .then(data => setProduct(data))
      .catch(err => console.error('Error fetching product:', err));

    // Fetch product reviews
    fetch(`http://localhost:8000/api/products/${id}/reviews/`)
      .then(res => res.json())
      .then(data => setReviews(data))
      .catch(err => console.error('Error fetching reviews:', err));

    // Fetch user's favorites to see if this product is a favorite
    if (token) {
      fetch('http://localhost:8000/api/me/favorites/', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(favorites => {
        if (favorites.some(fav => fav.product.id === parseInt(id))) {
          setIsFavorite(true);
        }
      })
      .catch(err => console.error('Error fetching favorites:', err));
    }
  }, [id, token]);

  const handleFavoriteToggle = () => {
    if (!token) return;

    const method = isFavorite ? 'DELETE' : 'POST';
    const url = isFavorite 
      ? `http://localhost:8000/api/favorites/${id}` 
      : 'http://localhost:8000/api/favorites/';
    
    const body = isFavorite ? null : JSON.stringify({ product_id: parseInt(id) });
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }

    fetch(url, { method, headers, body })
      .then(res => {
        if (res.ok) {
          setIsFavorite(!isFavorite);
        }
      });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (newReview.rating === 0 || !token) {
        alert("Veuillez sélectionner une note.");
        return;
    }

    fetch('http://localhost:8000/api/reviews/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ...newReview, product_id: parseInt(id) })
    })
    .then(res => {
        if (!res.ok) { throw new Error('Failed to submit review'); }
        return res.json()
    })
    .then(review => {
      setReviews([...reviews, review]);
      setNewReview({ rating: 0, comment: '' });
    })
    .catch(err => console.error("Error submitting review:", err));
  };

  if (!product) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-image-container">
          <img src={product.image_url} alt={product.name} className="product-detail-image" />
        </div>
        <div className="product-info-container">
          <h1>{product.name}</h1>
          <p className="product-price">{product.price} €</p>
          <p className="product-description">{product.description}</p>
          <div className="product-actions">
            <button onClick={() => addToCart(product)} className="add-to-cart-btn">Ajouter au panier</button>
            {user && (
              <button onClick={handleFavoriteToggle} className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}>
                ❤
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <h2>Avis des clients</h2>
        {reviews.length > 0 ? (
          reviews.map(review => (
            <div key={review.id} className="review-card">
              <p><strong>{review.user?.full_name || 'Utilisateur Anonyme'}</strong> - {new Date(review.created_at).toLocaleDateString()}</p>
              <div className="rating-display">
                {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < review.rating ? 'selected' : ''}>★</span>
                ))}
              </div>
              <p>{review.comment}</p>
            </div>
          ))
        ) : (
          <p>Il n'y a pas encore d'avis pour ce produit.</p>
        )}
      </div>

      {user && (
        <div className="add-review-section">
          <h2>Laisser un avis</h2>
          <form onSubmit={handleReviewSubmit} className="review-form">
            <div className="rating-input">
                {[1, 2, 3, 4, 5].map(star => (
                    <span 
                        key={star} 
                        className={star <= newReview.rating ? 'selected' : ''}
                        onClick={() => setNewReview({ ...newReview, rating: star })}>
                        ★
                    </span>
                ))}
            </div>
            <textarea 
              placeholder="Votre commentaire..." 
              value={newReview.comment} 
              onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
              required
            />
            <button type="submit">Envoyer l'avis</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
