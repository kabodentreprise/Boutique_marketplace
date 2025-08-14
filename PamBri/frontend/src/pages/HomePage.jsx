import React, { useState, useContext, useEffect } from 'react';
import ProductDetailModal from '../components/ProductDetailModal';
import { useLocation } from 'react-router-dom';
import { ProductContext } from '../context/ProductContext';
import { CartContext } from '../context/CartContext';
import { NotificationContext } from '../context/NotificationContext';
import BackToAdmin from '../components/admin/BackToAdmin';
import Pagination from '../components/Pagination';
import ProductCard from '../components/ProductCard'; // Using the centralized component

import './HomePage.css';

const HomePage = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
    const { products, pagination, loading, error, fetchProducts, refreshProducts } = useContext(ProductContext);
    const { addToCart } = useContext(CartContext);
    const { success, error: showError } = useContext(NotificationContext);
    const location = useLocation();

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const searchQuery = urlParams.get('search');
        const categoryQuery = urlParams.get('category');
        fetchProducts(1, 12, null, searchQuery, categoryQuery);
    }, [location.search, fetchProducts]);

    const handlePageChange = (page) => {
        const urlParams = new URLSearchParams(location.search);
        const searchQuery = urlParams.get('search');
        const categoryQuery = urlParams.get('category');
        fetchProducts(page, 12, null, searchQuery, categoryQuery);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddToCart = (product) => {
        try {
            addToCart(product);
            success(`"${product.name}" a été ajouté au panier avec succès !`, 4000);
        } catch (err) {
            showError(`Erreur lors de l'ajout au panier : ${err.message}`);
        }
    };

    if (loading) {
        return <p className="loading-message">Chargement des produits...</p>;
    }

    if (error) {
        return <p className="error-message">Erreur de chargement des produits: {error.message || 'Une erreur inconnue est survenue.'}</p>;
    }

    const urlParams = new URLSearchParams(location.search);
    const searchQuery = urlParams.get('search');
    const categoryQuery = urlParams.get('category');

    const getTitle = () => {
        if (categoryQuery) return `Catégorie : ${decodeURIComponent(categoryQuery)}`;
        if (searchQuery) return `Résultats pour "${searchQuery}"`;
        return 'Notre Sélection';
    };

    const handleRefresh = () => {
        refreshProducts(pagination.current_page, null, searchQuery, categoryQuery);
    };

    return (
        <div className="home-container">
            <BackToAdmin />

            <div className="welcome-hero">
                <div className="welcome-text">
                    <h2>Bienvenue sur PamBri</h2>
                    <p>Votre nouvelle destination pour le shopping en ligne ! Avec PamBri, trouver et acheter vos produits préférés n'a jamais été aussi facile. Naviguez, ajoutez au panier et commandez en toute simplicité.</p>
                    <p>
                        {pagination.total_items} produit{pagination.total_items > 1 ? 's' : ''} trouvé{pagination.total_items > 1 ? 's' : ''}
                    </p>
                    {(searchQuery || categoryQuery) && (
                        <p>
                            <a href="/" className="view-all-products-link">Voir tous les produits</a>
                        </p>
                    )}
                    <button onClick={handleRefresh} className="btn btn-secondary refresh-btn">
                        Actualiser
                    </button>
                </div>
            </div>

            <div className="products-header-container">
                <h2 className="products-title">{getTitle()}</h2>
            </div>
                      <div className="product-grid">
                {products.length > 0 ? (
                    products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))
                ) : (
                    <div className="no-products-found">
                        {categoryQuery ? (
                            <p>Aucun produit trouvé dans la catégorie <strong>"{decodeURIComponent(categoryQuery)}"</strong>.</p>
                        ) : searchQuery ? (
                            <p>Aucun produit trouvé pour votre recherche <strong>"{searchQuery}"</strong>.</p>
                        ) : (
                            <p>Aucun produit disponible pour le moment.</p>
                        )}
                    </div>
                )}
            </div>
            
            {selectedProduct && (
                <ProductDetailModal 
                    product={selectedProduct} 
                    onClose={() => setSelectedProduct(null)} 
                />
            )}
            {pagination && pagination.total_items > pagination.items_per_page && (
                <Pagination 
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
};

export default HomePage;

