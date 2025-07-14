import React, { useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { ProductContext } from '../context/ProductContext';
import { CartContext } from '../context/CartContext';
import { NotificationContext } from '../context/NotificationContext';
import BackToAdmin from '../components/admin/BackToAdmin';
import Pagination from '../components/Pagination';
import ProductCard from '../components/ProductCard'; // Using the centralized component

import './HomePage.css';

const HomePage = () => {
    const { products, pagination, loading, error, fetchProducts, refreshProducts } = useContext(ProductContext);
    const { addToCart } = useContext(CartContext);
    const { success, error: showError } = useContext(NotificationContext);
    const location = useLocation();

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const searchQuery = urlParams.get('search');
        const categoryQuery = urlParams.get('category');
        fetchProducts(1, null, searchQuery, categoryQuery);
    }, [location.search, fetchProducts]);

    const handlePageChange = (page) => {
        const urlParams = new URLSearchParams(location.search);
        const searchQuery = urlParams.get('search');
        const categoryQuery = urlParams.get('category');
        fetchProducts(page, null, searchQuery, categoryQuery);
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
        return <p style={{ textAlign: 'center', marginTop: '2rem' }}>Chargement des produits...</p>;
    }

    if (error) {
        return <p style={{ textAlign: 'center', color: 'red', marginTop: '2rem' }}>Erreur de chargement des produits: {error}</p>;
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
            <>
                <BackToAdmin />
                <div className="home-container">


                    <div className="welcome-hero">
                        <div className="welcome-text" style={{ width: '100%', textAlign: 'center', paddingTop: '2rem', paddingBottom: '2rem' }}>
                            <h2 style={{ color: 'white', fontSize: '2.5rem', fontWeight: 'bold', textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>Bienvenue sur PamBri</h2>
                            <p style={{ color: 'white', fontSize: '1.2rem', fontStyle: 'italic', marginBottom: '3rem' }}>"La mode se démode, le style jamais."</p>
                            <p style={{ color: 'white', fontSize: '1.2rem' }}>
                                {pagination.total_items} produit{pagination.total_items > 1 ? 's' : ''} trouvé{pagination.total_items > 1 ? 's' : ''}
                            </p>
                            {(searchQuery || categoryQuery) && (
                                <p>
                                    <a href="/" style={{ color: '#aaa', textDecoration: 'underline' }}>Voir tous les produits</a>
                                </p>
                            )}
                            <button onClick={handleRefresh} className="btn btn-secondary refresh-btn" style={{ marginTop: '1rem' }}>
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
                    
                    <Pagination 
                        pagination={pagination}
                        onPageChange={handlePageChange}
                    />
                </div>
            </>
        </div>
    );
};

export default HomePage;
