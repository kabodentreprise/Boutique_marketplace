import React, { useState, useEffect } from 'react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import ProductDetailModal from '../components/ProductDetailModal';
import { formatPrice } from '../utils/currency';
import './FavoritesPage.css';

const FavoritesPage = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
        const [error, setError] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/favorites/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('Impossible de récupérer les favoris.');
            const data = await response.json();
            console.log('API_BASE_URL:', API_BASE_URL); // DEBUG
            console.log('Favoris reçus de l_API:', data); // DEBUG
            setFavorites(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchFavorites();
        }
    }, [token]);

    const handleRemoveFavorite = async (productId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/favorites/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (!response.ok && response.status !== 204) {
                throw new Error('Impossible de retirer le favori.');
            }
            setFavorites(prevFavorites => prevFavorites.filter(p => p.id !== productId));
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div>Chargement des favoris...</div>;
    if (error) return <div className="error-message">Erreur : {error}</div>;

    return (
        <div className="favorites-page-container">
            <h1>Mes Favoris</h1>
            {favorites.length === 0 ? (
                <p>Vous n'avez aucun produit dans vos favoris pour le moment.</p>
            ) : (
                <div className="favorites-grid">
                    {favorites.map((product) => (
                        <div key={product.id} className="favorite-product-card">
                            <div className="favorite-product-info" onClick={() => setSelectedProduct(product)}>
                                <img 
                                    src={product.image_url} 
                                    alt={product.name} 
                                    className="favorite-product-image" 
                                />
                                <h3>{product.name}</h3>
                                <p>{formatPrice(product.price)}</p>
                            </div>
                            <div className="favorite-product-actions">
                                <button onClick={() => setSelectedProduct(product)} className="btn-view-details-fav">
                                    Voir les détails
                                </button>
                                <button onClick={() => handleRemoveFavorite(product.id)} className="remove-favorite-btn">
                                    Retirer
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {selectedProduct && (
                <ProductDetailModal 
                    product={selectedProduct} 
                    onClose={() => setSelectedProduct(null)} 
                />
            )}
        </div>
    );
};

export default FavoritesPage;
