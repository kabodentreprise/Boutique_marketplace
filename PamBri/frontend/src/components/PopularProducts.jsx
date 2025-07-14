import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import './PopularProducts.css';

const PopularProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetch(`${API_BASE_URL}/products/popular/`)
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching popular products:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p>Chargement des produits populaires...</p>;
  }

  if (products.length === 0) {
    return null; // Ne rien afficher si aucun produit populaire n'est trouvé
  }

  return (
    <div className="popular-products">
      <h2 className="popular-products-title">Les plus aimés</h2>
      <div className="popular-products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default PopularProducts;
