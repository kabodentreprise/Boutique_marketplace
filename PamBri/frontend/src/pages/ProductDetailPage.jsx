import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { formatPrice } from '../utils/currency';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart } from '@fortawesome/free-regular-svg-icons';
import { faHeart as faHeartSolid } from '@fortawesome/free-solid-svg-icons';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const { user, token } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null); // Reset error on new fetch

            // Fetch product details
            const productResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/${id}/`);
            if (!productResponse.ok) {
                throw new Error('Produit non trouvé');
            }
            const productData = await productResponse.json();
            setProduct(productData);

            // Fetch product reviews
            const reviewsResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/${id}/reviews/`);
            if (reviewsResponse.ok) {
                const reviewsData = await reviewsResponse.json();
                setReviews(reviewsData);
            }

            // Fetch favorites status
            if (token) {
                const favoritesResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/favorites/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (favoritesResponse.ok) {
                    const favoriteProducts = await favoritesResponse.json();
                    setIsFavorite(favoriteProducts.some(p => p.id === parseInt(id)));
                }
            }
        } catch (err) {
            console.error('Failed to fetch product details:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

        fetchData();
}, [id, token]);

  const getImageUrl = (url) => {
    if (!url) {
      return 'https://via.placeholder.com/300'; // Placeholder
    }
    if (url.startsWith('http')) {
      return url; // Déjà une URL absolue
    }

    let correctedUrl = url;
    if (correctedUrl.startsWith('images/')) {
      correctedUrl = `static/${correctedUrl.substring('images/'.length)}`;
    }

    const baseUrl = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, ''); // Enlève le slash final
    const imageUrl = correctedUrl.startsWith('/') ? correctedUrl.substring(1) : correctedUrl;

    return `${baseUrl}/${imageUrl}`;
  };

  const handleFavoriteToggle = () => {
    if (!token) return;

    const method = isFavorite ? 'DELETE' : 'POST';
    const url = `${import.meta.env.VITE_API_BASE_URL}/api/favorites/${id}`;
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }

    fetch(url, { method, headers })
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

    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/reviews/`, {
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

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (error) {
    return <div className="error-message">Erreur: {error}</div>;
  }

  if (!product) {
    return <div>Produit non trouvé.</div>;
  }

  return (
    <div className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-image-container">
          <img src={getImageUrl(product.image_url)} alt={product.name} className="product-detail-image" />
        </div>
        <div className="product-info-container">
          <h1>{product.name}</h1>
          <p className="product-price">{formatPrice(product.price)}</p>
          <p className="product-description">{product.description}</p>
          <div className="product-actions">
            <button onClick={() => addToCart(product)} className="add-to-cart-btn">Ajouter au panier</button>
            {user && (
              <button onClick={handleFavoriteToggle} className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`} aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
                <FontAwesomeIcon icon={isFavorite ? faHeartSolid : faHeart} />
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
